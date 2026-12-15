# Muhammadrizo Rustamov — Akademik Portfel (Supabase versiyasi)

React + Vite + Tailwind + Framer Motion. Ma'lumotlar va rasmlar **Supabase**'da saqlanadi (bepul, karta talab qilmaydi), sayt esa avvalgidek **Firebase Hosting**'da turadi (`mukhammadrizos-portfolio.web.app`).

Eski Firebase bazangizdagi barcha matnlar (biografiya, ta'lim, loyiha, yutuq, ko'nikmalar, qiziqishlar, ijtimoiy tarmoqlar) `src/data/initialData.ts` ichiga ko'chirilgan. Admin paneldagi bitta tugma ularni Supabase'ga yozadi.

---

## 1-qadam. Supabase loyihasi (✅ tayyor: `portfolio`, Frankfurt)

1. <https://supabase.com> → **Start your project** → GitHub bilan kiring.
2. **New project**: nom `portfolio`, kuchli **Database password** yozing (saqlab qo'ying), **Region**: `Central EU (Frankfurt)` yoki sizga yaqinroq bo'lgani → **Create**.
3. Loyiha tayyor bo'lgach, **SQL Editor** → **New query** → `supabase/setup.sql` faylining hammasini nusxalab qo'ying → **Run**. "Success" chiqishi kerak.

## 2-qadam. O'zingizga admin hisob ochish

1. **Authentication → Users → Add user → Create new user**: emailingiz va parol. **Auto Confirm User** belgisini qo'ying.
2. **SQL Editor**'da quyidagini ishga tushiring (emailni o'zingiznikiga almashtiring):

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'rustamovmuhammadrizo21@gmail.com'
   on conflict do nothing;
   ```

3. Xavfsizlik uchun: **Authentication → Sign In / Providers → Email** bo'limida **Allow new users to sign up** ni o'chiring. Shunda boshqa hech kim hisob ocha olmaydi. Ochgan taqdirda ham admin bo'lmagani uchun hech narsani o'zgartira olmaydi.

## 3-qadam. Kalitlar

Loyiha manzili va ommaviy (publishable) kalit `src/lib/supabase.ts` ichida yozilgan, `.env` shart emas. Boshqa Supabase loyihasiga o'tmoqchi bo'lsangiz, `.env.example` dan nusxa olib `.env` yarating, u ustun turadi.

⚠️ `service_role` / `secret` kalitni hech qachon kodga yoki `.env` ga qo'ymang.

## 4-qadam. Ishga tushirish va deploy

```bash
npm install          # bir marta
npm run dev          # kompyuterda ko'rish: http://localhost:5173
npm run deploy       # build qilib, Firebase Hosting'ga joylaydi
```

`firebase` buyrug'i topilmasa: `npm install -g firebase-tools`, keyin `firebase login`.

## 5-qadam. Ma'lumotlarni import qilish va to'ldirish

1. `https://mukhammadrizos-portfolio.web.app/admin` → email va parol bilan kiring.
2. **"Ma'lumotlarni import qilish"** tugmasini bosing. Eski saytdagi hamma narsa bazaga ko'chadi.
3. Endi chap menyudan bo'limni tanlab tahrirlang:
   - **Profil**: profil rasmi, ism, biografiya va boshqalar
   - **Sertifikatlar**: rasm (va ixtiyoriy PDF), nomi, tashkilot, yil
   - **Galereya**: "Bir nechta rasm yuklash" orqali bir yo'la ko'p rasm qo'shing, keyin ✏️ bilan izoh yozing
   - 👁 belgisi yozuvni yashiradi yoki ko'rsatadi, ↑↓ tartibni o'zgartiradi

Rasmlar yuklashdan oldin brauzerning o'zida avtomatik kichraytiriladi (WebP, eng ko'pi 1800px), shuning uchun telefon rasmini bemalol yuklayvering. Supabase bepul tarifida 1 GB joy bor, bu bir necha ming rasmga yetadi.

Admin panelda qilingan o'zgarishlar saytda **darhol** ko'rinadi, qayta deploy qilish shart emas.

---

## Bilish foydali

- **Supabase "pause".** Bepul loyiha 7 kun davomida hech qanday so'rov olmasa, vaqtincha to'xtatiladi. Sayt baribir ochilaveradi: oxirgi saqlangan nusxa yoki `initialData` ko'rsatiladi. Supabase dashboard'da **Restore** tugmasini bossangiz, yana ishlaydi. Buning oldini olish uchun chatda yuborilgan `supabase-keep-alive.yml` faylini `.github/workflows/` papkasiga qo'ying, loyihani GitHub'ga yuklab, repo **Secrets**'ga `SUPABASE_URL` va `SUPABASE_ANON_KEY` qo'shsangiz, u har 3 kunda bazani "uyg'otib" turadi.
- **Animatsiyalar.** Agar qurilmada "Reduce motion" yoqilgan bo'lsa, animatsiyalar avtomatik o'chadi.
- **Mavzu va til.** Yuqori o'ng burchakda UZ/EN va qorong'i/yorug' rejim almashtirgichlari bor.

## Papka tuzilishi

```
src/
  sections/        Bosh sahifa bo'limlari (Hero, About, Projects, Certificates, Gallery ...)
  components/
    motion/        Animatsiya komponentlari (SplitText, SpotlightCard, ParticleField ...)
    ui/            Tugma, karta, modal, sarlavha
    navigation/    Navbar, Footer
  pages/admin/     Admin panel (login, tahrirlash formalari, yuklash)
  services/        Supabase bilan ishlash (o'qish, yozish, fayl yuklash)
  data/            Eski Firebase'dan ko'chirilgan ma'lumotlar
  styles/          Ranglar (tokens.css) va effektlar (surfaces.css)
supabase/setup.sql Jadval, xavfsizlik qoidalari va rasm ombori
```
