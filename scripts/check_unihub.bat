@echo off
echo Checking Django configuration...
py manage.py check
if errorlevel 1 exit /b 1
echo Checking migrations...
py manage.py makemigrations --check --dry-run
if errorlevel 1 exit /b 1
echo Checks passed. Run: py manage.py runserver
