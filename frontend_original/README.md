# UniHub — Universitet Raqamli Ekotizimi (Frontend Prototype)

UniHub — universitet administratorlari, tyutorlar va talabalarni yagona raqamli muhitda birlashtiruvchi zamonaviy veb-platforma prototipi.

## Ishga tushirish

1. `unihub` papkasini istalgan lokal veb-server orqali oching:
   ```bash
   cd unihub
   python -m http.server 8000
   ```
2. Brauzerda `http://localhost:8000` manziliga kiring.

## Demo kirish ma’lumotlari

| Rol | Login | Parol | F.I.Sh |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin` | `123` | Rustamov Dilshod Karimovich |
| **Tyutor** | `tyutor1` | `123` | Karimova Nilufar Azizovna (109, 110-guruhlar) |
| **Tyutor 2** | `tyutor2` | `123` | Tursunov Behzod Shavkatovich (201-guruh) |
| **Talaba** | `talaba1` | `123` | Xudoyberdiyev Sardorbek (109-guruh sardori) |
| **Talaba 2** | `talaba2` | `123` | Abdullayeva Malika (109-guruh) |
| **Talaba 3** | `talaba4` | `123` | Nazarova Sevinch (110-guruh) |

## Arxitektura

- **HTML5 / CSS3 / Vanilla ES6+ JavaScript** (hech qanday tashqi framework talab qilinmaydi).
- **localStorage** orqali barcha demo ma’lumotlar (talabalar, guruhlar, so‘rovnomalar, arizalar, startaplar, ijtimoiy lenta va chat) saqlanadi.
- **Django REST Framework (DRF)** bilan keyingi bosqichda integratsiya qilish uchun `assets/js/store.js` ma’lumotlar tuzilmasi serializer formatiga moslashtirilgan.
