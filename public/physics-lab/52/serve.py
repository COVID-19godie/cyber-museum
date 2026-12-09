#!/usr/bin/env python3
"""在项目根目录启动本地静态服务，并提供电路视觉识别 API。"""

import json
import os
import socketserver
import sys
import webbrowser
from email.parser import BytesParser
from email.policy import default
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler

from vision_recognition import RecognitionError, normalize_rules, recognize_circuit_image


PORT = 8000
DIR = os.path.dirname(os.path.abspath(__file__))


def json_response(handler, status, payload):
    body = json.dumps(payload, ensure_ascii=False).encode('utf-8')
    handler.send_response(status)
    handler.send_header('Content-Type', 'application/json; charset=utf-8')
    handler.send_header('Content-Length', str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)


def parse_json_body(handler):
    length = int(handler.headers.get('Content-Length', '0') or 0)
    raw = handler.rfile.read(length) if length > 0 else b'{}'
    if not raw:
        return {}
    try:
        return json.loads(raw.decode('utf-8'))
    except json.JSONDecodeError as exc:
        raise RecognitionError(f'请求体不是合法 JSON：{exc}')


def parse_multipart_form(handler):
    content_type = handler.headers.get('Content-Type') or ''
    length = int(handler.headers.get('Content-Length', '0') or 0)
    raw = handler.rfile.read(length) if length > 0 else b''
    message = BytesParser(policy=default).parsebytes(
        (
            f'Content-Type: {content_type}\r\n'
            'MIME-Version: 1.0\r\n'
            '\r\n'
        ).encode('utf-8') + raw
    )

    fields = {}
    for part in message.iter_parts():
        if part.get_content_disposition() != 'form-data':
            continue
        name = part.get_param('name', header='content-disposition')
        if not name:
            continue
        payload = part.get_payload(decode=True) or b''
        filename = part.get_filename()
        if filename:
            fields[name] = {
                'filename': filename,
                'content_type': part.get_content_type() or 'application/octet-stream',
                'content': payload,
            }
        else:
            charset = part.get_content_charset() or 'utf-8'
            fields[name] = payload.decode(charset, errors='replace')
    return fields


class CircuitLabRequestHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path in ('/favicon.ico', '/favicon.ico/'):
            self.send_response(HTTPStatus.NO_CONTENT)
            self.end_headers()
            return
        super().do_GET()

    def do_POST(self):
        if self.path.rstrip('/') == '/api/circuit-recognize':
            self.handle_circuit_recognize()
            return
        json_response(self, HTTPStatus.NOT_FOUND, {'error': '未找到该接口。'})

    def handle_circuit_recognize(self):
        try:
            content_type = self.headers.get('Content-Type') or ''
            if content_type.startswith('multipart/form-data'):
                form = parse_multipart_form(self)
                image_info = form.get('image')
                if not isinstance(image_info, dict):
                    raise RecognitionError('请在 multipart/form-data 中提供 image 文件字段。')
                raw_rules = form.get('rules')
                rules = json.loads(raw_rules) if raw_rules else None
                image_bytes = image_info.get('content') or b''
                filename = image_info.get('filename') or 'upload.png'
                mime_type = image_info.get('content_type') or 'application/octet-stream'
            else:
                payload = parse_json_body(self)
                image_data = payload.get('imageBase64') or payload.get('image')
                if not image_data:
                    raise RecognitionError('JSON 请求缺少 imageBase64 字段。')
                if isinstance(image_data, str) and image_data.startswith('data:'):
                    header, encoded = image_data.split(',', 1)
                    mime_type = header.split(';', 1)[0][5:] if header.startswith('data:') else 'image/png'
                else:
                    encoded = image_data
                    mime_type = payload.get('mimeType') or 'image/png'
                image_bytes = _decode_base64(encoded)
                filename = payload.get('filename') or 'upload.png'
                rules = payload.get('rules')

            result = recognize_circuit_image(
                image_bytes,
                mime_type=mime_type,
                filename=filename,
                rules=normalize_rules(rules),
            )
            json_response(self, HTTPStatus.OK, result)
        except RecognitionError as exc:
            json_response(self, HTTPStatus.BAD_REQUEST, {'error': str(exc)})
        except Exception as exc:
            json_response(self, HTTPStatus.INTERNAL_SERVER_ERROR, {'error': f'识别服务内部错误：{exc}'})


class ThreadingHTTPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    daemon_threads = True
    allow_reuse_address = True


def _decode_base64(text):
    import base64

    try:
        return base64.b64decode(text, validate=True)
    except Exception as exc:
        raise RecognitionError(f'imageBase64 不是合法的 base64 字符串：{exc}')


def main():
    os.chdir(DIR)
    handler = CircuitLabRequestHandler
    try:
        with ThreadingHTTPServer(('', PORT), handler) as httpd:
            url = f'http://127.0.0.1:{PORT}/index.html'
            print(f'本地服务已启动: {url}')
            print('按 Ctrl+C 停止')
            webbrowser.open(url)
            httpd.serve_forever()
    except OSError as exc:
        if exc.errno == 10048 or 'Address already in use' in str(exc):
            print(f'端口 {PORT} 已被占用，可改用: python -m http.server 8080')
            sys.exit(1)
        raise


if __name__ == '__main__':
    main()
