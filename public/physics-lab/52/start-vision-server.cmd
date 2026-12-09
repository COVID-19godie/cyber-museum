@echo off
setlocal
cd /d "%~dp0"

set "VISION_API_BASE_URL=https://api.siliconflow.cn/v1"
set "VISION_MODEL=Qwen/Qwen3-VL-32B-Instruct"
set "VISION_TIMEOUT_MS=180000"

if "%VISION_API_KEY%"=="" (
  set "VISION_API_KEY=sk-lcqssrdlvzfmoahcigpxejovzubytgzfwzszqbytlqevqprc"
)

echo Starting vision server at http://127.0.0.1:8000/index.html
python serve.py
