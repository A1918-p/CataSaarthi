@echo off
setlocal
cd /d "%~dp0"
set "PYTHON=.venv\Scripts\python.exe"

if not exist "%PYTHON%" (
    py -3.13 -m venv .venv
    if errorlevel 1 python -m venv .venv
    if errorlevel 1 goto failed
)

"%PYTHON%" -c "import flask, numpy, PIL, torch, torchvision" >nul 2>&1
if errorlevel 1 (
    "%PYTHON%" -m pip install torch==2.15.0 torchvision==0.29.2 --index-url https://download.pytorch.org/whl/cpu
    if errorlevel 1 goto failed
    "%PYTHON%" -m pip install -r requirements-demo.txt
    if errorlevel 1 goto failed
)

echo Open http://127.0.0.1:8000 after the server starts.
"%PYTHON%" server.py
if errorlevel 1 goto failed
exit /b 0

:failed
echo CataSaarthi could not start. Check the error above.
pause
exit /b 1
