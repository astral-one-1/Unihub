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

## Demo ma’lumotlar va integratsiya holati
- Faol frontendda demo loginlar, demo foydalanuvchilar, demo import/reset tugmalari va demo ma’lumot generatori olib tashlangan.
- Browser localStorage'dagi eski `unihub_ecosystem_v1` demo bazasi `Store` orqali tozalanadi; autentifikatsiya faqat Django sessiyasidan olinadi.
- Public repozitoriydan demo fixture fayli ham o‘chirildi. Joriy branchda demo fixture yo‘q.
- Eski `frontend_original/` papkasi faqat UI arxivi. Uning login sahifasi demo autentifikatsiyasiz, Store esa bo‘sh holatda. Django sahifalari `templates/` va `static/` dagi faol fayllarni yuklaydi.
- Admin, tutor, student va chat modullarining barcha CRUD amallari hali REST API ga to‘liq ko‘chirilmagan. Store'ga tayangan ayrim ekranlar bo‘sh ko‘rinishi yoki saqlamasligi mumkin; bu demo emas, integratsiya tugallanmaganini bildiradi.
- `.env` ichida `DB_NAME` mavjud bo‘lsa PostgreSQL ishlatiladi; bo‘lmasa SQLite fallback qoladi.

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
