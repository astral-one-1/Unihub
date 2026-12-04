# UniHub — Django + original frontend integration

Ushbu paket original UniHub HTML/CSS/JavaScript interfeyslarini Django templates va static tizimiga ulaydi. Django session login va role-based page routing ishlatiladi. REST API `/api/` ostida.

## Stack
- Python 3.11+
- Django 5.2
- Django REST Framework
- PostgreSQL (sozlamalar `.env` orqali o‘qiladi)
- `django-filter`, `Pillow`, `openpyxl`

## Setup (Windows CMD)
```bat
py -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```
`.env` ichida PostgreSQL sozlamalarini kiriting (`DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`). Ushbu loyiha uchun PostgreSQL porti `8000` qilib belgilangan (`DB_PORT=8000`); pgAdmin/PostgreSQL serveringiz ham shu portda tinglayotgan bo‘lishi kerak. Keyin:
```bat
py manage.py makemigrations
py manage.py migrate
py manage.py create_admin
py manage.py runserver 8001
```

## URLlar
- Login: `http://127.0.0.1:8001/login.html`
- Admin frontend: `/admin/dashboard.html`
- Tutor frontend: `/tutor/dashboard.html`
- Student frontend: `/student/dashboard.html`
- Django admin: `/django-admin/`
- API root: `/api/`
- Session user: `/accounts/me/`

## Demo ma’lumotlar
- Faol frontendda demo login, demo foydalanuvchilar, demo import yoki demo reset funksiyalari yo‘q.
- Demo fixture repozitoriydan o‘chirildi. Yangi o‘rnatishda foydalanuvchilarni `py manage.py create_admin` va Django admin orqali haqiqiy ma’lumotlar bilan yarating.

## Integratsiya holati
Original UI markup saqlangan va Django templates/static bilan xizmat qilinadi. Login Django sessiyasi bilan ishlaydi; role routing serverda tekshiriladi. Biroq eski frontend JS modullarining ko'p qismi demo `Store/localStorage` ga bog'langan. API client qo'shilgan, ammo barcha ekranlardagi ma'lumotlarni server API ga ko'chirish tugallanmagan. Productionga chiqarishdan oldin endpointlar uchun obyekt darajasidagi ruxsatlar, testlar, CSRF/session sozlamalari, HTTPS va frontend CRUD integratsiyasi yakunlanishi shart. Batafsil: `INTEGRATION_STATUS.md`.
