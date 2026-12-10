@echo off
cd /d "%~dp0python_backend"
if not exist .venv\Scripts\python.exe (
  echo Creating Python environment...
  py -m venv .venv
)
.venv\Scripts\python.exe -m pip install --upgrade pip
.venv\Scripts\python.exe -m pip install -r requirements.txt
if errorlevel 1 (echo Installation failed. Check your internet connection and Python installation. pause & exit /b 1)
echo.
echo CWITS backend is starting at http://127.0.0.1:8000
.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
pause
