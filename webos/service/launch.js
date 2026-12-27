process.env.NODE_PATH = (process.env.NODE_PATH || '') + ':/usr/lib/node_modules:/usr/lib/nodejs';
require('module').Module._initPaths();

var http = require('http');
var fs = require('fs');
var path = require('path');

process.env.APP_PATH = process.env.APP_PATH || path.join(__dirname, 'data');
process.env.NO_CORS = process.env.NO_CORS || '1';
process.env.CASTING_DISABLED = process.env.CASTING_DISABLED || '1';

try {
    if (!fs.existsSync(process.env.APP_PATH)) {
        fs.mkdirSync(process.env.APP_PATH);
    }
} catch (_) {}

var Service = null;
try {
    Service = require('webos-service');
} catch (_) {
    // Allows local Node smoke testing outside a webOS TV
}

var ready = false;
var pendingMessages = [];

if (Service) {
    var service = new Service('com.castore.tv.server');
    // Keep the Luna service alive while the user watches
    try {
        service.activityManager.create('keepAlive', function () {});
    } catch (_) {}

    service.register('start', function (message) {
        if (ready) {
            message.respond({ ready: true, port: 8080, streamingPort: 11470 });
        } else {
            pendingMessages.push(message);
        }
    });

    service.register('status', function (message) {
        message.respond({ ready: ready, port: 8080, streamingPort: 11470 });
    });
}

var wwwDir = path.join(__dirname, 'www');
var mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.ico': 'image/x-icon',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.ttf': 'font/ttf',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.svg': 'image/svg+xml',
    '.wasm': 'application/wasm',
    '.json': 'application/json; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.mp3': 'audio/mpeg',
    '.vtt': 'text/vtt; charset=utf-8'
};

function serveStatic(urlPath, res, next) {
    var cleanPath = urlPath === '/' ? '/index.html' : urlPath;
    try {
        cleanPath = decodeURIComponent(cleanPath);
    } catch (_) {}
    var filePath = path.resolve(wwwDir, '.' + cleanPath);
    if (filePath.indexOf(wwwDir) !== 0) return next();

    fs.stat(filePath, function (err, stat) {
        if (err || !stat.isFile()) return next();
        var ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
            'Content-Type': mimeTypes[ext] || 'application/octet-stream',
            'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=86400'
        });
        var stream = fs.createReadStream(filePath);
        stream.on('error', function () { try { res.end(); } catch (_) {} });
        stream.pipe(res);
    });
}

function proxyToStreaming(req, res) {
    var opts = {
        hostname: '127.0.0.1',
        port: 11470,
        path: req.url,
        method: req.method,
        headers: req.headers
    };
    var proxy = http.request(opts, function (proxyRes) {
        var headers = Object.assign({}, proxyRes.headers, {
            'Access-Control-Allow-Origin': '*'
        });
        res.writeHead(proxyRes.statusCode, headers);
        proxyRes.pipe(res);
    });
    proxy.on('error', function () {
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end('{"error":"Streaming server not ready"}');
    });
    req.pipe(proxy);
}

var httpPort = parseInt(process.env.CASTORE_HTTP_PORT || '8080', 10);

http.createServer(function (req, res) {
    var urlPath = (req.url || '/').split('?')[0];
    if (urlPath === '/__castore_health') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, service: 'com.castore.tv.server', streamingPort: 11470 }));
        return;
    }
    serveStatic(urlPath, res, function () {
        proxyToStreaming(req, res);
    });
}).listen(httpPort, '127.0.0.1', function () {
    ready = true;
    for (var i = 0; i < pendingMessages.length; i++) {
        try {
            pendingMessages[i].respond({ ready: true, port: httpPort, streamingPort: 11470 });
        } catch (_) {}
    }
    pendingMessages = [];
});

// Start embedded official Stremio webOS streaming server (listens on 127.0.0.1:11470)
require('./server.js');
