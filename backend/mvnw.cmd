@ECHO OFF
SETLOCAL

SET "WRAPPER_DIR=%~dp0.mvn\wrapper"
SET "PROPERTIES_FILE=%WRAPPER_DIR%\maven-wrapper.properties"
SET "DIST_URL="
SET "DIST_BASE=.mvn/wrapper/dist"

FOR /F "usebackq tokens=1,* delims==" %%A IN ("%PROPERTIES_FILE%") DO (
  IF /I "%%A"=="distributionUrl" SET "DIST_URL=%%B"
  IF /I "%%A"=="distributionBase" SET "DIST_BASE=%%B"
)

IF "%DIST_URL%"=="" (
  ECHO distributionUrl was not found in %PROPERTIES_FILE%
  EXIT /B 1
)

SET "DIST_DIR=%~dp0%DIST_BASE%"
IF NOT EXIST "%DIST_DIR%" MKDIR "%DIST_DIR%"

FOR %%F IN ("%DIST_URL%") DO SET "DIST_FILE=%%~nxF"
SET "ZIP_PATH=%DIST_DIR%\%DIST_FILE%"
SET "EXTRACT_DIR=%DIST_DIR%\apache-maven-3.9.9"
SET "MVN_CMD=%EXTRACT_DIR%\bin\mvn.cmd"

IF NOT EXIST "%MVN_CMD%" (
  ECHO Downloading Maven distribution...
  powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "$ProgressPreference='SilentlyContinue';" ^
    "Invoke-WebRequest -Uri '%DIST_URL%' -OutFile '%ZIP_PATH%';" ^
    "if (Test-Path '%EXTRACT_DIR%') { Remove-Item -Recurse -Force '%EXTRACT_DIR%' };" ^
    "Expand-Archive -Path '%ZIP_PATH%' -DestinationPath '%DIST_DIR%' -Force;"
  IF ERRORLEVEL 1 EXIT /B %ERRORLEVEL%
)

CALL "%MVN_CMD%" %*
EXIT /B %ERRORLEVEL%
