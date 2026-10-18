import http from 'node:http';
import { createReadStream, statSync } from 'node:fs';
const filepath = '/app/NazarSaathi-debug.apk';
const size = statSync(filepath).size;
const port = Number(process.env.PORT || 8080);
const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  if (req.url === '/health') {
    res.writeHead(200, {'Content-Type':'application/json','Cache-Control':'no-store'});
    if (req.method === 'GET') res.end(JSON.stringify({ready:true,bytes:size}));
    else res.end();
    return;
  }
  if (req.url === '/NazarSaathi-debug.apk') {
    res.writeHead(200,{
      'Content-Type':'application/vnd.android.package-archive',
      'Content-Disposition':'attachment; filename="NazarSaathi-debug.apk"',
      'Content-Length':size,
      'Cache-Control':'no-store'
    });
    if (req.method === 'HEAD') return res.end();
    createReadStream(filepath).pipe(res);
    return;
  }
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  if (req.method === 'HEAD') return res.end();
  res.end('<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>NazarSaathi Mobile APK</title><body style="font:16px system-ui;max-width:44rem;margin:3rem auto;padding:1rem"><h1>NazarSaathi Android debug APK</h1><p>Research prototype: not a navigation-safety device. Verify application source and build settings before installation.</p><p><a href="/NazarSaathi-debug.apk">Download Android debug APK</a></p></body></html>');
});
server.listen(port,'0.0.0.0',()=>console.log('APK artifact server listening on',port));
