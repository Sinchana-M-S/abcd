@echo off
echo Starting MongoDB...
echo Data Directory: "%~dp0database_data"
"C:\Program Files\MongoDB\Server\8.0\bin\mongod.exe" --dbpath "%~dp0database_data" --bind_ip 127.0.0.1
pause

