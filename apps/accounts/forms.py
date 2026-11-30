from django import forms
from django.contrib.auth.forms import AuthenticationForm
class UniHubLoginForm(AuthenticationForm):
    username=forms.CharField(label="Login", widget=forms.TextInput(attrs={"class":"form-control","autofocus":True}))
    password=forms.CharField(label="Parol", widget=forms.PasswordInput(attrs={"class":"form-control"}))
