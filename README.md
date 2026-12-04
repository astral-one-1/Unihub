# UniHub — Django + original frontend integration

UniHub Django templates va REST API orqali xizmat ko‘rsatadi. Login Django session asosida, rollar va obyektga kirish huquqlari backendda tekshiriladi.

## Texnologiyalar
- Python 3.11+
- Django 5.2
- Django REST Framework
- SQLite3 (db.sqlite3) — hozirgi konfiguratsiya
- django-axes — login urinishlarini cheklash
- django-filter, Pillow, openpyxl, Gunicorn

## Lokal o‘rnatish (Windows CMD)

~~~bat
py -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
~~~

Lokal ishlash uchun .env ichida quyidagilarni sozlang:

~~~env
DJANGO_SECRET_KEY=local-development-key-change-me
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=127.0.0.1,localhost
DJANGO_SECURE_SSL_REDIRECT=False
DJANGO_SESSION_COOKIE_SECURE=False
DJANGO_CSRF_COOKIE_SECURE=False
~~~

Keyin:

~~~bat
py manage.py migrate
py manage.py check
py manage.py runserver 8000
~~~

## Production serverga joylashtirish

**Production serverda .env.example qiymatlarini ko‘r-ko‘rona ishlatmang.** Domen nomlarini va maxfiy kalitni o‘zingiznikiga almashtiring. .env faylini GitHub'ga yubormang.

1. Yangi, tasodifiy Django secret key yarating:

   ~~~bash
   python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
   ~~~

2. Serverdagi .env faylida quyidagilarni belgilang:

   ~~~env
   DJANGO_SECRET_KEY=<unique-random-secret>
   DJANGO_DEBUG=False
   DJANGO_ALLOWED_HOSTS=unihub.example.uz
   DJANGO_CSRF_TRUSTED_ORIGINS=https://unihub.example.uz
   DJANGO_SECURE_SSL_REDIRECT=True
   DJANGO_SECURE_PROXY_SSL_HEADER=True
   DJANGO_SESSION_COOKIE_SECURE=True
   DJANGO_CSRF_COOKIE_SECURE=True
   DJANGO_SECURE_HSTS_SECONDS=31536000
   ~~~

   DJANGO_SECURE_PROXY_SSL_HEADER=True ni faqat ishonchli Nginx/reverse proxy tashqi HTTPS so‘rovlarini X-Forwarded-Proto: https bilan Django'ga uzatayotgan bo‘lsa yoqing. Proxy bu headerni mijozdan kelgan qiymat sifatida qabul qilmasdan o‘zi belgilashi kerak.

3. Paketlarni o‘rnating va migratsiyalarni bajaring:

   ~~~bash
   pip install -r requirements.txt
   python manage.py migrate
   python manage.py check --deploy
   python manage.py collectstatic --noinput
   ~~~

4. WSGI ilovasini Gunicorn bilan ishga tushiring:

   ~~~bash
   gunicorn config.wsgi:application --bind 127.0.0.1:8001 --workers 2
   ~~~

5. Nginx yoki boshqa reverse proxy orqali HTTPS, staticfiles/ va media/ fayllariga xizmat ko‘rsating. Media fayllari va db.sqlite3 doimiy diskda saqlansin va muntazam backup qilinsin.

### Muhim SQLite cheklovi

Hozirgi loyiha SQLite3 bilan sozlangan. Bu bitta server instansiyasi va kam/orta yozuv yuklamali MVP uchun qulay. Bir nechta app server, yuqori parallel yozuv yoki ko‘p foydalanuvchili production yuklamasida PostgreSQL'ga rejalashtirilgan migratsiya kerak bo‘ladi. Bir nechta server instansiyasida SQLite faylini umumiy tarmoq diskidan ishlatmang.

## Xavfsizlik himoyalari

- Productionda DEBUG=False; SECRET_KEY yoki ALLOWED_HOSTS noto‘g‘ri bo‘lsa ilova ishga tushmaydi.
- Browser API uchun SessionAuthentication va CSRF ishlatiladi; HTTP Basic Authentication o‘chirilgan.
- django-axes noto‘g‘ri login urinishlarini username + IP bo‘yicha 5 urinishdan keyin 1 soat bloklaydi.
- REST API uchun anonim va autentifikatsiyalangan so‘rovlar throttling bilan cheklanadi.
- Birinchi login parolini yangilash middleware orqali majburiy qilinadi.
- Fayl yuklash hajmi va rasm formatlari backendda tekshiriladi.
- API queryset va serializer darajasida foydalanuvchi roli hamda obyekt egaligi tekshiriladi.

## URLlar
- Login: /login.html
- Admin frontend: /admin/dashboard.html
- Tutor frontend: /tutor/dashboard.html
- Student frontend: /student/dashboard.html
- Django admin: /django-admin/
- API root: /api/
- Session user: /accounts/me/
- Health check: /health/

## Demo ma’lumotlar
- Faol frontendda demo login, demo foydalanuvchilar, demo import yoki demo reset funksiyalari yo‘q.
- Demo fixture repozitoriydan o‘chirildi. Yangi o‘rnatishda administratorni loyiha boshqaruv buyrug‘i yoki Django admin orqali yarating.

## Integratsiya holati

Original UI markup Django templates/static bilan xizmat qilinadi. Login Django sessiyasi bilan ishlaydi; role routing serverda tekshiriladi. Biroq eski frontend JS modullarining ayrimlari hali demo Store/localStorage ga bog‘langan. Chat ham server API bilan yakuniy integratsiya qilinmagan. Productionga chiqarishdan oldin qolgan CRUD integratsiyalari, browser testlari, backup/restore mashqi va real server konfiguratsiyasi tekshirilishi shart. Batafsil: INTEGRATION_STATUS.md.
