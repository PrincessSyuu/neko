@echo off
echo Starting MiawGame Backend...
cd python
if not exist "venv" (
    python -m venv venv
    call venv\Scripts\activate
    pip install -r requirements.txt
) else (
    call venv\Scripts\activate
    pip install -r requirements.txt --upgrade
)
python server.py
pause

