# UniHub integratsiya paketi

## Nimalar ulandi
- Original admin, tutor va student HTML sahifalari Django templates ichiga ko'chirildi; sahifalarning original markup va dizayni saqlandi.
- CSS/JS asset manzillari Django `{% static %}` tizimiga moslandi.
- Login endi Django `AuthenticationForm` orqali POST qiladi; demo `admin/123`, `tyutor1/123`, `talaba1/123` tekshiruvi olib tashlandi.
- Foydalanuvchi roli backend sessiyasidan aniqlanadi. Admin, tutor va student sahifalari serverda rol bo'yicha tekshiriladi.
- Eski sahifa URLlari saqlandi: `/admin/dashboard.html`, `/tutor/dashboard.html`, `/student/dashboard.html`.
- `/accounts/me/` sessiyadagi foydalanuvchi profilini JSON qaytaradi.
- `static/assets/js/api.js` same-origin, CSRF himoyali API client qo'shildi.
- UI logout Django sessiyasini POST orqali tugatadi.
- Django admin URLi `/django-admin/` ga ko'chirildi, chunki `/admin/...` original frontend sahifalari uchun ishlatiladi.

## Muhim cheklov — ma'lumotlar logikasi
Original `admin.js`, `tutor.js`, `student.js`, `chat.js` sahifalarining katta qismi eski demo `Store` ma'lumotlar modeli va `localStorage` ga tayangan. Ushbu paket login/sahifalar marshrutlari/static fayllarni Django bilan ulaydi va API client beradi, lekin har bir modulning barcha CRUD amallari avtomatik ravishda REST API ga ko'chirilgan deb hisoblanmasin. Bu ish alohida modulma-modul yakunlanishi va API ruxsat testlaridan o'tishi kerak. Demo ma'lumotlari faqat frontend prototipining qolgan qismida ko'rinishi mumkin; backend autentifikatsiya manbai emas.

## Ishga tushirish
1. `.env.example` dan `.env` yarating va PostgreSQL sozlamalarini kiriting.
2. `py -m venv .venv`
3. `.\.venv\Scriptsctivate`
4. `pip install -r requirements.txt`
5. `py manage.py makemigrations`
6. `py manage.py migrate`
7. `py manage.py create_admin`
8. `py manage.py runserver`

Sayt: `http://127.0.0.1:8000/login.html`
Admin frontend: `/admin/dashboard.html`
Tyutor frontend: `/tutor/dashboard.html`
Talaba frontend: `/student/dashboard.html`
Django admin: `/django-admin/`
API: `/api/`
