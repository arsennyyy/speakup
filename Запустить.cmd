@echo off
setlocal
set "SPEAKUP_EXE=%~dp0SpeakUp-win32-x64\SpeakUp.exe"
if not exist "%SPEAKUP_EXE%" (
    echo SpeakUp.exe is missing. Keep this launcher next to the SpeakUp-win32-x64 folder.
    pause
    exit /b 1
)
start "" /D "%~dp0SpeakUp-win32-x64" "%SPEAKUP_EXE%"
