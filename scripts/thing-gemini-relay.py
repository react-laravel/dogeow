#!/usr/bin/env python3
"""Forward authenticated loopback requests to one Gemini model on server B."""

import hmac
import os
import socket
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer

MAX_REQUEST_BYTES = 768 * 1024
MAX_RESPONSE_BYTES = 64 * 1024
MODEL = 'gemini-3-flash-preview'
ENDPOINT = f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent'


class RejectRedirects(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class RelayHandler(BaseHTTPRequestHandler):
    def setup(self):
        super().setup()
        self.connection.settimeout(18)

    def reply(self, status, body=b'{}'):
        try:
            self.send_response(status)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError, socket.timeout):
            pass

    def do_POST(self):
        if self.path != '/recognize':
            self.reply(404)
            return
        auth = self.headers.get('Authorization', '').encode()
        expected = f"Bearer {os.environ['THING_GEMINI_RELAY_TOKEN']}".encode()
        if not hmac.compare_digest(auth, expected):
            self.reply(401)
            return
        if self.headers.get_content_type() != 'application/json':
            self.reply(415)
            return

        try:
            size = int(self.headers.get('Content-Length', '0'))
            if not 0 < size <= MAX_REQUEST_BYTES:
                self.reply(413)
                return
            body = self.rfile.read(size)
            if len(body) != size:
                self.reply(400)
                return
        except (ValueError, socket.timeout):
            self.reply(400)
            return

        request = urllib.request.Request(ENDPOINT, data=body, method='POST', headers={
            'Content-Type': 'application/json',
            'x-goog-api-key': os.environ['GEMINI_API_KEY'],
        })
        try:
            with urllib.request.build_opener(RejectRedirects()).open(request, timeout=16) as response:
                body = response.read(MAX_RESPONSE_BYTES + 1)
            if len(body) > MAX_RESPONSE_BYTES:
                self.reply(502)
                return
        except urllib.error.HTTPError as error:
            self.log_message('Gemini HTTP status %s', error.code)
            self.reply(429 if error.code == 429 else 502)
            return
        except (urllib.error.URLError, OSError):
            self.reply(502)
            return

        self.reply(200, body)


if __name__ == '__main__':
    if not os.environ.get('GEMINI_API_KEY') or not os.environ.get('THING_GEMINI_RELAY_TOKEN'):
        raise SystemExit('Gemini relay credentials are required')
    with HTTPServer(('127.0.0.1', 18742), RelayHandler) as server:
        server.serve_forever()
