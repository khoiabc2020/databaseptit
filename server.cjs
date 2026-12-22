const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createHash, timingSafeEqual } = require('node:crypto');

const hosted = process.env.CSDL_MODE === 'hosted' || Boolean(process.env.SERVER_PORT);
const host = hosted ? '0.0.0.0' : '127.0.0.1';
const port = Number(process.env.SERVER_PORT || 4317);
const origin = hosted ? process.env.APP_ORIGIN : 'http://127.0.0.1:4317';
const judgeEnabled = !hosted || Boolean(process.env.MYSQL_HOST);
const accessUser = process.env.CSDL_ACCESS_USER;
const accessPassword = process.env.CSDL_ACCESS_PASSWORD;
const mysqlPort = Number(process.env.MYSQL_PORT || 3306);

if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('SERVER_PORT không hợp lệ.');
if (hosted && Boolean(accessUser) !== Boolean(accessPassword)) {
  throw Error('Cần đặt đủ CSDL_ACCESS_USER và CSDL_ACCESS_PASSWORD.');
}
if (hosted && judgeEnabled && (
  !origin || !/^https:\/\/[^/]+$/.test(origin) ||
  !accessUser || !accessPassword || accessUser.includes(':') ||
  !process.env.MYSQL_USER || !process.env.MYSQL_PASSWORD ||
  !Number.isInteger(mysqlPort) || mysqlPort < 1 || mysqlPort > 65535
)) {
  throw Error('Cần APP_ORIGIN HTTPS, tài khoản truy cập web và cấu hình MySQL đầy đủ.');
}

const digest = value => createHash('sha256').update(value).digest();
const accessDigest = hosted && accessUser
  ? digest('Basic ' + Buffer.from(accessUser + ':' + accessPassword).toString('base64'))
  : null;
const notes = hosted ? null : openLocalNotes();
const types = {
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
};
const judgeSlots = hosted ? 2 : 4;
const maxWaiting = 8;
const waiting = [];
let active = 0;

function takeJudgeSlot(res) {
  if (res.destroyed) return Promise.resolve(false);
  if (active < judgeSlots) {
    active++;
    return Promise.resolve(true);
  }
  if (waiting.length >= maxWaiting) return Promise.resolve(false);
  return new Promise(resolve => {
    const grant = () => {
      clearTimeout(timer);
      res.off('close', cancel);
      resolve(true);
    };
    const cancel = () => {
      const index = waiting.indexOf(grant);
      if (index < 0) return;
      waiting.splice(index, 1);
      clearTimeout(timer);
      res.off('close', cancel);
      resolve(false);
    };
    const timer = setTimeout(cancel, 2500);
    waiting.push(grant);
    res.once('close', cancel);
  });
}

function releaseJudgeSlot() {
  const next = waiting.shift();
  if (next) next();
  else active--;
}

function openLocalNotes() {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(path.join(__dirname, 'study.sqlite'));
  db.exec('CREATE TABLE IF NOT EXISTS notes (id TEXT PRIMARY KEY, draft TEXT, done INTEGER, marked INTEGER)');
  return {
    put: db.prepare('INSERT OR REPLACE INTO notes VALUES(?,?,?,?)'),
    read: db.prepare('SELECT * FROM notes'),
  };
}

async function jsonBody(req, limit) {
  let size = 0;
  let data = '';
  req.setEncoding('utf8');
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += Buffer.byteLength(chunk);
    if (size > limit) return null;
    data += chunk;
  }
  return JSON.parse(data);
}

http.createServer({ requestTimeout: 15000 }, async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'same-origin');
  const send = (status, obj) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(req.method === 'HEAD' ? undefined : JSON.stringify(obj));
  };
  try {
    if (!hosted && req.headers.host !== '127.0.0.1:4317') return send(403, {});
    if (req.headers.origin && req.headers.origin !== origin) return send(403, {});
    const route = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (route === '/health' && ['GET', 'HEAD'].includes(req.method)) return send(200, { ok: true });
    if (accessDigest && !timingSafeEqual(accessDigest, digest(req.headers.authorization || ''))) {
      res.setHeader('WWW-Authenticate', 'Basic realm="CSDL Study", charset="UTF-8"');
      return send(401, {});
    }

    if (route === '/api/mysql') {
      if (!judgeEnabled) return send(503, { error: 'Máy chủ chưa bật trình chấm MySQL.' });
      if (req.method !== 'POST' || req.headers.origin !== origin || req.headers['content-type'] !== 'application/json') {
        return send(403, {});
      }
      const packet = await jsonBody(req, 500000);
      if (!packet) return send(413, {});
      if (typeof packet.sql !== 'string' || !packet.sql.trim() || packet.sql.length > 60000) return send(400, {});
      const slot = await takeJudgeSlot(res);
      if (res.destroyed) {
        if (slot) releaseJudgeSlot();
        return;
      }
      if (!slot) {
        res.setHeader('Retry-After', '3');
        return send(429, { error: 'Bộ chấm đang bận. Bài làm vẫn được lưu, vui lòng thử lại sau vài giây.' });
      }
      try {
        return send(200, await require('./mysql-local.cjs')(packet));
      } catch (error) {
        if (hosted && !error.sqlState && !error.userMessage) {
          console.error('MySQL judge error:', error.code || error.name);
          return send(503, { error: 'Không kết nối được trình chấm MySQL.' });
        }
        return send(400, { error: error.sqlMessage || error.message });
      } finally {
        releaseJudgeSlot();
      }
    }
    if (route === '/api/notes') {
      if (!notes) return send(404, {});
      if (req.method === 'GET') return send(200, notes.read.all());
      if (req.method !== 'PUT' || req.headers['content-type'] !== 'application/json' ||
          req.headers.origin !== origin) return send(405, {});
      const note = await jsonBody(req, 150000);
      if (!note) return send(413, {});
      const { id, draft, done, marked } = note;
      if (!/^(CT[0-9]{1,3}|SQL[0-9]{4})$/.test(id) || typeof draft !== 'string' || draft.length > 60000) {
        return send(400, {});
      }
      notes.put.run(id, draft, done ? 1 : 0, marked ? 1 : 0);
      return send(200, { ok: true });
    }

    if (!['GET', 'HEAD'].includes(req.method)) return send(405, {});
    const file = route === '/' ? 'index.html' : route.slice(1);
    const type = types[path.extname(file).toLowerCase()];
    if (!type || file.includes('..') || /[\\:]/.test(file) ||
        !/^([a-zA-Z0-9_.-]+|(?:assets|vendor|data)\/.+)$/.test(file)) return send(404, {});
    const full = path.join(__dirname, file);
    const stat = fs.statSync(full, { throwIfNoEntry: false });
    if (!stat?.isFile()) return send(404, {});
    res.writeHead(200, {
      'Content-Type': type,
      'Content-Length': stat.size,
      'Cache-Control': file.startsWith('assets/') ? 'private, max-age=3600' : 'no-cache',
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(full).on('error', () => res.destroy()).pipe(res);
  } catch {
    if (res.headersSent) res.destroy();
    else send(400, {});
  }
}).listen(port, host, () => console.log('CSDL Study listening on ' + host + ':' + port));

