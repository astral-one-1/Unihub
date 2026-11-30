from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
class Command(BaseCommand):
    help="Create a UniHub administrator interactively."
    def handle(self,*args,**options):
        User=get_user_model()
        username=input("Admin login: ").strip()
        if not username: self.stderr.write("Login bo'sh bo'lmasin."); return
        if User.objects.filter(username=username).exists():
            self.stderr.write("Bu login allaqachon mavjud."); return
        full_name=input("F.I.Sh: ").strip()
        email=input("Email (ixtiyoriy): ").strip()
        password=input("Kuchli parol (kamida 10 belgi): ")
        if len(password)<10: self.stderr.write("Parol kamida 10 belgidan iborat bo'lishi kerak."); return
        user=User.objects.create_user(username=username,email=email,password=password,full_name=full_name,role="admin",is_staff=True,is_superuser=True)
        self.stdout.write(self.style.SUCCESS(f"Administrator yaratildi: {user.username}"))
