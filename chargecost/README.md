# ChargeCost

EV charging cost site: 117 US models x 51 states, car-vs-car comparisons, road trips, guides, UK and Germany sections (~8,600 pages).

## Bilgisayarında çalıştırmak
1. Node.js 20+ kur (nodejs.org).
2. Bu klasörde terminal aç:
   npm install
   npm run dev
3. Tarayıcıda http://localhost:3000 aç.

## Yayına almak (Cloudflare Pages)
Site statik HTML olarak üretilir (npm run build -> out klasörü).
Cloudflare > Workers & Pages > Create > Pages > Connect to Git > repoyu seç:
- Framework preset: Next.js (Static HTML Export)
- Build command: npx next build
- Build output directory: out
- Root directory: chargecost (dosyalar repo içinde bu klasördeyse)
- Environment variables: NODE_VERSION = 22, NEXT_PUBLIC_SITE_URL = https://alan-adin.com
  NEXT_PUBLIC_ADSENSE_CLIENT = ca-pub-... (AdSense açılınca), NEXT_PUBLIC_CONTACT_EMAIL (istersen)
Not: Cloudflare Pages ücretsiz planda tek yayında en fazla 20.000 dosya var; şu an ~17.200.

## Veriler
- data/ev-models.json : EPA fueleconomy.gov (vehicles.csv), 2025-2027 elektrikli modeller
- data/us-states.json : EIA 2024 eyalet ortalama konut elektrik fiyatı
- Benzin fiyatı ve varsayımlar: lib/data.ts
- data/us-cities.json : yol tarifi sayfaları için şehirler ve rotalar (mesafe tahmini = kuş uçuşu x 1,2)
- data/europe.json : İngiltere (Ofgem fiyat tavanı Ocak-Mart 2027) ve Almanya (Eurostat) elektrik fiyatları, benzin fiyatları
- lib/guides.ts : rehber yazıları
- scripts/prep_models.py : yeni EPA dosyası gelince araç listesini yeniden üretir
