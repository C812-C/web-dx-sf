#!/usr/bin/env python3
# Simple HTTP Server for SMS Management Platform
import http.server
import socketserver
import os
import sys

PORT = 8000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class MyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)
    
    def do_GET(self):
        if self.path == '/':
            self.path = '/preview.html'
        return super().do_GET()

def main():
    print('')
    print('╔═══════════════════════════════════════════════════════════╗')
    print('║                                                           ║')
    print('║    🚀 SMS Management Platform is now running!            ║')
    print('║                                                           ║')
    print('║    🌐 Local:      http://localhost:' + str(PORT) + '                 ║')
    print('║    🌐 Network:    http://[your-local-ip]:' + str(PORT) + '             ║')
    print('║                                                           ║')
    print('║    Press Ctrl+C to stop the server                      ║')
    print('║                                                           ║')
    print('╚═══════════════════════════════════════════════════════════╝')
    print('')
    
    try:
        with socketserver.TCPServer(('0.0.0.0', PORT), MyHTTPRequestHandler) as httpd:
            httpd.serve_forever()
    except KeyboardInterrupt:
        print('\nServer stopped!')
        sys.exit(0)

if __name__ == '__main__':
    main()
