"""Build data/ev-models.json from EPA vehicles.csv.  Usage: python3 scripts/prep_models.py vehicles.csv"""
import pandas as pd, json, re, sys
df = pd.read_csv(sys.argv[1], low_memory=False)
ev = df[(df.atvType == 'EV') & (df.year >= 2018) & (df.combE > 0)].copy()
ev['make'] = ev.make.str.strip()
ev['bm'] = ev.baseModel.fillna(ev.model).str.strip()
SKIP = {('Kandi', 'K27'), ('Lordstown', 'Endurance'), ('BYD', 'e6')}
NAMES = {
 ('Chevrolet','BOLT'):'Bolt',('Chevrolet','Bolt EV'):'Bolt EV (2017-2023)',('Chevrolet','Bolt EUV'):'Bolt EUV',
 ('Chevrolet','Blazer'):'Blazer EV',('Chevrolet','Equinox'):'Equinox EV',('Chevrolet','Silverado'):'Silverado EV',
 ('GMC','Sierra'):'Sierra EV',('Dodge','Charger'):'Charger Daytona',('Jeep','Wagoneer'):'Wagoneer S',
 ('Hyundai','Kona'):'Kona Electric',('Hyundai','Ioniq'):'Ioniq Electric',('Kia','Niro'):'Niro EV',('Kia','Soul'):'Soul EV',
 ('Mercedes-Benz','CLA-Class'):'CLA Electric',('Mercedes-Benz','GLC-Class'):'GLC Electric',('Mercedes-Benz','GLB-Class'):'GLB Electric',
 ('Mercedes-Benz','G-Class'):'G-Class Electric',('Mercedes-Benz','AMG GT'):'AMG GT Electric',
 ('Porsche','Cayenne'):'Cayenne Electric',('Porsche','Macan'):'Macan Electric',
 ('MINI','Countryman'):'Countryman SE',('MINI','Cooper'):'Cooper SE',('Lexus','ES'):'ES Electric',
 ('Cadillac','CELESTIQ'):'Celestiq',('Cadillac','LYRIQ'):'Lyriq',('Cadillac','OPTIQ'):'Optiq',('Cadillac','VISTIQ'):'Vistiq',
 ('Nissan','ARIYA'):'Ariya',('Nissan','LEAF'):'Leaf',('Nissan','Leaf'):'Leaf',('Toyota','C-HR'):'C-HR Electric',
 ('Volvo','XC40'):'XC40 Recharge',('Volvo','C40'):'C40 Recharge',('Honda','Clarity'):'Clarity Electric',
 ('smart','fortwo'):'EQ fortwo',('Volkswagen','Golf/GTI'):'e-Golf',('Ford','Focus'):'Focus Electric',
}
ev['name'] = [NAMES.get((m, b), b) for m, b in zip(ev.make, ev.bm)]
ev = ev[[(m, b) not in SKIP for m, b in zip(ev.make, ev.bm)]]
def cat(v):
    v = v.lower()
    if 'pickup' in v: return 'truck'
    if 'van' in v: return 'van'
    if 'sport utility' in v: return 'suv'
    return 'car'
out = []
for (mk, nm), g in ev.groupby(['make', 'name']):
    y = g.year.max(); gy = g[g.year == y]
    out.append(dict(
        slug=re.sub(r'[^a-z0-9]+', '-', f'{mk} {nm}'.lower()).strip('-'), make=mk, model=nm,
        year=int(y), firstYear=int(g.year.min()), used=bool(y < 2025),
        kwh100mi=round(float(gy.combE.median()), 1), kwh100miMin=round(float(gy.combE.min()), 1),
        kwh100miMax=round(float(gy.combE.max()), 1), rangeMi=int(gy['range'].max()), trims=int(len(gy)),
        vclass=str(gy.VClass.iloc[0]), category=cat(str(gy.VClass.iloc[0]))))
assert len({o['slug'] for o in out}) == len(out)
out.sort(key=lambda o: (o['make'], o['model']))
json.dump(out, open('data/ev-models.json', 'w'), indent=1)
print(len(out), 'models,', sum(o['used'] for o in out), 'used;', {c: sum(o['category'] == c for o in out) for c in ['car','suv','truck','van']})
