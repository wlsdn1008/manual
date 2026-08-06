# ==========================================================================
# 백엔드 전용 .env 로더 파이썬 서버 (server.py)
# ==========================================================================
# 이 서버는 .env 파일에서 GEMINI_API_KEY를 안전하게 로드하고,
# 웹 앱의 정적 파일 제공 및 /api/config 엔드포인트를 제공합니다.

import http.server
import socketserver
import os
import json

# .env 파일에서 환경변수를 파싱하는 함수
def load_env():
    env_data = {}
    env_path = os.path.join(os.path.dirname(__file__), '.env')
    if os.path.exists(env_path):
        with open(env_path, 'r', encoding='utf-8') as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#') and '=' in line:
                    key, val = line.split('=', 1)
                    env_data[key.strip()] = val.strip()
    return env_data

ENV_VARS = load_env()
PORT = int(ENV_VARS.get('PORT', 8085))

class EnvRequestHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        # /api/config 엔드포인트 요청 시 .env 파일의 API 키 반환
        if self.path == '/api/config':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            
            response_data = {
                'apiKey': ENV_VARS.get('GEMINI_API_KEY', '')
            }
            self.wfile.write(json.dumps(response_data).encode('utf-8'))
        else:
            # 일반 정적 파일 제공 (index.html, style.css, app.js)
            super().do_GET()

if __name__ == '__main__':
    os.chdir(os.path.dirname(__file__))
    with socketserver.TCPServer(("", PORT), EnvRequestHandler) as httpd:
        print(f"[서버 구동 완료] http://localhost:{PORT} 에서 .env 연동 서버가 동작 중입니다.")
        httpd.serve_forever()
