# APEX MOTORS — Premium Avto Salon (React + Vite Multi-Page)

5 ta alohida HTML sahifadan iborat zamonaviy va premium avto salon veb-sayti.

## Sahifalar (5 ta HTML)
1. `index.html` — Bosh sahifa (Hero, tanlangan modellar, brendlar, kredit kalkulyatori, sharhlar)
2. `catalog.html` — Avtomobillar katalogi (qidiruv, ko‘p toifali filtrlar, grid/list, taqqoslash)
3. `about.html` — Biz haqimizda & Xizmatlar (tarix, Trade-In baholash, kredit kalkulyatori, jamoa)
4. `contact.html` — Bog‘lanish & Test-drayv (filiallar, test-drayv va xabar shakllari, FAQ)
5. `admin.html` — Boshqaruv paneli (Login, yig‘iluvchi Sidebar, Dashboard, Avtomobillar CRUD, Buyurtmalar, CRM, Xabarlar, Analitika, Sozlamalar)

## Asosiy imkoniyatlar
- **3 ta til:** O‘zbek (`UZ`), Rus (`RU`), Ingliz (`EN`)
- **Dark / Light rejim:** Doiraviy to‘lqin (View Transitions API radial wipe) animatsiyasi bilan almashish
- **Qor yog‘ish effekti:** HTML5 Canvas asosidagi silliq qor effekti (yoqish/o‘chirish tugmasi mavjud)
- **Jonli sinxronizatsiya:** Barcha 5 ta HTML sahifa `localStorage` orqali bir-biri bilan real vaqtda bog‘langan
- **Tezkor qidiruv (`Ctrl+K`)**, **Taqqoslash (3 tagacha avtomobil)** va **Saralanganlar (Wishlist)**
- **Lokal studiya rasmlari:** `public/images/` papkasida offline ham ishlaydigan rasmlar

## Asosiy fayllar
- `src/App.jsx` & `src/App.css`
- `src/components/Header.jsx`
- `src/components/Footer.jsx`
- `src/components/ProductCard.jsx`
- `src/pages/AdminPage.jsx`

## Ishga tushirish
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
```
