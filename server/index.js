// Rastgele grup sunucusu: arkadaş gruplarının ortak meralarını ve avlarını saklar.
// Telefonlar bu sunucuyla konuşur; MongoDB şifresi yalnızca burada (Render ortam değişkeni) durur.
//
// Ortam değişkenleri (Render → Environment):
//   MONGODB_URI      MongoDB bağlantı adresi (zorunlu; yoksa test için bellekte çalışır)
//   MONGODB_DB       veritabanı adı (varsayılan: rastgele)
//   ALLOWED_ORIGINS  izin verilen site adresleri, virgülle (varsayılan: https://rastgele-nsyh.onrender.com)
//   PORT             Render kendisi verir
'use strict';
const http = require('node:http');
const crypto = require('node:crypto');

const PORT = process.env.PORT || 8787;
const ORIGINS = (process.env.ALLOWED_ORIGINS || 'https://rastgele-nsyh.onrender.com').split(',').map(s => s.trim()).filter(Boolean);
const STORES = new Set(['spots', 'catches']);
const CODE_RE = /^[A-Za-z0-9]{16,40}$/;
const ID_RE = /^[A-Za-z0-9._:-]{1,80}$/;
const MAX_BODY = 24 * 1024; // bir kayıt en fazla 24 KB (fotoğraflar Cloudinary'de)
const MAX_ITEMS = 5000;      // grup başına en fazla kayıt (veritabanı doldurulamasın)
const MAX_MEMBERS = 100;     // grup başına en fazla üye
const MAX_GROUPS_DAY = 200;  // sunucu genelinde günde en fazla yeni grup

// ——— Kayıt doğrulama: yalnız beklenen alanlar, beklenen tiplerde saklanır ———
const str = (v, n) => (v == null ? '' : String(v)).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ' ').slice(0, n);
const num = (v, min = -Infinity, max = Infinity) => { const x = typeof v === 'number' ? v : parseFloat(v); return Number.isFinite(x) && x >= min && x <= max ? x : null; };
const oneOf = (v, list, d) => (list.includes(v) ? v : d);
const stamp = v => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v.slice(0, 40) : undefined);
const photoUrl = u => (typeof u === 'string' && u.length < 500 && /^https:\/\/res\.cloudinary\.com\/[A-Za-z0-9_-]+\/image\/upload\/[A-Za-z0-9_.,\/%:-]+$/.test(u) ? u
  : (process.env.ALLOW_LOCAL_PHOTOS && typeof u === 'string' && /^http:\/\/localhost:\d+\/[\w./-]+$/.test(u) ? u : null));
function cleanDoc(store, d, id) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return null;
  const out = { id };
  for (const k of ['createdAt', 'updatedAt']) { const t = stamp(d[k]); if (t !== undefined) out[k] = t; }
  if (store === 'spots') {
    const lat = num(d.lat, -90, 90), lng = num(d.lng, -180, 180);
    if (lat == null || lng == null) return null;
    const sm = d.shoreManual;
    Object.assign(out, { name: str(d.name, 60).trim() || 'Mera', lat, lng, type: str(d.type, 30) || 'Diğer',
      water: oneOf(d.water, ['auto', 'sea', 'lake', 'river'], 'auto'), notes: str(d.notes, 2000),
      shoreManual: sm === 'none' || sm === 'auto' ? sm : num(sm, 0, 360) != null ? String(num(sm, 0, 360)) : 'auto',
      lakeSize: oneOf(d.lakeSize, ['auto', 'small', 'medium', 'large'], 'auto') });
    if (d.shore && typeof d.shore === 'object') out.shore = { bearing: num(d.shore.bearing, 0, 360), ...(d.shore.open ? { open: true } : {}) };
    return out;
  }
  const lat = num(d.lat, -90, 90), lng = num(d.lng, -180, 180);
  Object.assign(out, { species: str(d.species, 60).trim() || 'Balık', length: num(d.length, 0, 1000), weight: num(d.weight, 0, 1e6),
    count: Math.max(1, Math.min(9999, Math.round(num(d.count) ?? 1))),
    date: typeof d.date === 'string' && !Number.isNaN(Date.parse(d.date)) ? new Date(d.date).toISOString() : new Date().toISOString(),
    bait: str(d.bait, 60), method: str(d.method, 60), spotId: d.spotId != null && ID_RE.test(String(d.spotId)) ? String(d.spotId) : null,
    lat: lat != null && lng != null ? lat : null, lng: lat != null && lng != null ? lng : null, released: !!d.released, notes: str(d.notes, 2000) });
  if (Array.isArray(d.photos)) out.photos = d.photos.slice(0, 6).map((p, i) => (p && photoUrl(p.url) ? { id: ID_RE.test(String(p.id ?? '')) ? String(p.id).slice(0, 40) : 'p' + i, url: photoUrl(p.url) } : null)).filter(Boolean);
  const pu = photoUrl(d.photoUrl) || out.photos?.[0]?.url;
  if (pu) out.photoUrl = pu;
  return out;
}

// ——— Depolama: MongoDB ya da (test için) bellek ———
async function makeStore() {
  if (!process.env.MONGODB_URI) {
    // Render'da veritabanı adresi unutulursa veriler her uykuda silinirdi: hiç başlama
    if (process.env.RENDER) { console.error('HATA: MONGODB_URI ayarlı değil. Render → Environment bölümüne ekleyin.'); process.exit(1); }
    console.warn('UYARI: MONGODB_URI yok, veriler bellekte tutuluyor (yalnızca test için).');
    const groups = new Map(), items = new Map(), members = new Map();
    return {
      putMember: async m => { members.set(m._id, m); },
      getMember: async id => members.get(id) || null,
      members: async g => [...members.values()].filter(m => m.g === g),
      authorCounts: async g => {
        const out = {};
        for (const x of items.values()) if (x.g === g && !x.deleted && x.createdBy) { const o = out[x.createdBy] ||= { spots: 0, catches: 0 }; o[x.store === 'spots' ? 'spots' : 'catches']++; }
        return out;
      },
      getGroup: async code => groups.get(code) || null,
      addGroup: async g => { groups.set(g._id, g); },
      getItem: async id => items.get(id) || null,
      put: async it => { items.set(it._id, it); },
      changes: async (g, since, after, limit) => [...items.values()]
        .filter(x => x.g === g && (x.updatedAt > since || (after && x.updatedAt === since && x._id > after)))
        .sort((a, b) => a.updatedAt - b.updatedAt || (a._id < b._id ? -1 : a._id > b._id ? 1 : 0)).slice(0, limit),
      count: async g => [...items.values()].filter(x => x.g === g && !x.deleted).length,
    };
  }
  const { MongoClient } = require('mongodb');
  const client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || 'rastgele');
  const groups = db.collection('groups'), items = db.collection('items'), members = db.collection('members');
  await items.createIndex({ g: 1, updatedAt: 1, _id: 1 });
  await members.createIndex({ g: 1 });
  return {
    putMember: m => members.replaceOne({ _id: m._id }, m, { upsert: true }),
    getMember: id => members.findOne({ _id: id }),
    members: g => members.find({ g }).toArray(),
    authorCounts: async g => {
      const rows = await items.aggregate([{ $match: { g, deleted: { $ne: true }, createdBy: { $type: 'string' } } },
        { $group: { _id: { by: '$createdBy', s: '$store' }, n: { $sum: 1 } } }]).toArray();
      const out = {};
      for (const r of rows) { const o = out[r._id.by] ||= { spots: 0, catches: 0 }; o[r._id.s === 'spots' ? 'spots' : 'catches'] += r.n; }
      return out;
    },
    getGroup: code => groups.findOne({ _id: code }),
    addGroup: g => groups.insertOne(g),
    getItem: id => items.findOne({ _id: id }),
    put: it => items.replaceOne({ _id: it._id }, it, { upsert: true }),
    changes: (g, since, after, limit) => items.find(after
      ? { g, $or: [{ updatedAt: { $gt: since } }, { updatedAt: since, _id: { $gt: after } }] }
      : { g, updatedAt: { $gt: since } }).sort({ updatedAt: 1, _id: 1 }).limit(limit).toArray(),
    count: g => items.countDocuments({ g, deleted: { $ne: true } }),
  };
}

// ——— Basit istek sınırlama (IP başına) ———
const hits = new Map();
function limited(ip, key, max, windowMs) {
  const k = ip + '|' + key, now = Date.now();
  const h = hits.get(k);
  if (!h || now - h.t > windowMs) { if (hits.size > 50000) hits.clear(); hits.set(k, { t: now, n: 1 }); return false; }
  h.n += 1;
  return h.n > max;
}
setInterval(() => { const now = Date.now(); for (const [k, h] of hits) if (now - h.t > 3600e3) hits.delete(k); }, 600e3).unref();

const newCode = () => {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  return [...crypto.randomBytes(20)].map(b => abc[b % abc.length]).join('');
};
const cleanText = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);

function send(res, status, body, origin) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', Vary: 'Origin' };
  if (origin) Object.assign(headers, { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' });
  res.writeHead(status, headers);
  res.end(body === undefined ? '' : JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    let tooBig = false;
    req.on('data', c => { size += c.length; if (size > MAX_BODY) { tooBig = true; chunks.length = 0; if (size > 2e6) req.destroy(); } else if (!tooBig) chunks.push(c); });
    req.on('end', () => { if (tooBig) return reject(Object.assign(new Error('Kayıt çok büyük (not çok uzun olabilir)'), { status: 413 })); try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch { reject(Object.assign(new Error('Geçersiz veri'), { status: 400 })); } });
    req.on('error', reject);
  });
}

async function main() {
  const store = await makeStore();
  const server = http.createServer(async (req, res) => {
    const reqOrigin = req.headers.origin;
    const origin = reqOrigin && (ORIGINS.includes('*') || ORIGINS.includes(reqOrigin)) ? reqOrigin : null;
    // İstemci X-Forwarded-For'u kendisi yazabilir; güvenilir olan, proxy'nin (Render) eklediği SON değerdir
    const xff = String(req.headers['x-forwarded-for'] || '').split(',').map(x => x.trim()).filter(Boolean);
    const ip = xff[xff.length - 1] || req.socket.remoteAddress || '';
    try {
      const url = new URL(req.url, 'http://x');
      const p = url.pathname.split('/').filter(Boolean);
      if (req.method === 'OPTIONS') return send(res, 204, undefined, origin);
      if (url.pathname === '/' || url.pathname === '/health') return send(res, 200, { ok: true, app: 'rastgele-api' }, origin);
      if (reqOrigin && !origin) return send(res, 403, { error: 'Bu adresten erişime izin yok' });
      if (limited(ip, 'all', 240, 60e3)) return send(res, 429, { error: 'Çok fazla istek, biraz bekleyin' }, origin);

      // Grup oluştur: POST /api/groups {name}
      if (req.method === 'POST' && p[0] === 'api' && p[1] === 'groups' && p.length === 2) {
        if (limited(ip, 'create', 10, 3600e3) || limited('*', 'create-all', MAX_GROUPS_DAY, 86400e3)) return send(res, 429, { error: 'Çok fazla grup oluşturuldu, sonra deneyin' }, origin);
        const body = (await readBody(req)) || {};
        const name = cleanText(body.name, 40) || 'Balık grubu';
        const g = { _id: newCode(), name, createdAt: Date.now(), by: cleanText(body.by, 30) };
        await store.addGroup(g);
        return send(res, 201, { code: g._id, name: g.name }, origin);
      }

      if (p[0] !== 'api' || p[1] !== 'g' || !CODE_RE.test(p[2] || '')) return send(res, 404, { error: 'Bulunamadı' }, origin);
      const code = p[2];
      const group = await store.getGroup(code);
      if (!group) return send(res, 404, { error: 'Grup bulunamadı. Link doğru mu?' }, origin);

      // Grup bilgisi + üyeler: GET /api/g/:code
      if (req.method === 'GET' && p.length === 3) {
        const [count, mem, counts] = await Promise.all([store.count(code), store.members(code), store.authorCounts(code)]);
        const members = mem.sort((a, b) => b.lastSeen - a.lastSeen).map(m => ({ id: m.id, name: m.name, lastSeen: m.lastSeen, joinedAt: m.joinedAt, ...(counts[m.name] || { spots: 0, catches: 0 }) }));
        return send(res, 200, { name: group.name, count, members, now: Date.now() }, origin);
      }

      // Üye bildirimi (gruba girince / arada bir): POST /api/g/:code/members {id, name}
      if (req.method === 'POST' && p[3] === 'members' && p.length === 4) {
        if (limited(ip, 'member', 60, 60e3)) return send(res, 429, { error: 'Çok fazla istek' }, origin);
        const body = (await readBody(req)) || {};
        const id = String(body.id || ''), name = cleanText(body.name, 30);
        if (!/^[A-Za-z0-9-]{8,40}$/.test(id) || !name) return send(res, 400, { error: 'Geçersiz üye' }, origin);
        const _id = `${code}:${id}`;
        const old = await store.getMember(_id);
        if (!old && (await store.members(code)).length >= MAX_MEMBERS) return send(res, 403, { error: 'Grup üye sınırına ulaştı' }, origin);
        await store.putMember({ _id, g: code, id, name, lastSeen: Date.now(), joinedAt: old?.joinedAt || Date.now() });
        return send(res, 200, { ok: true }, origin);
      }

      // Değişiklikler: GET /api/g/:code/changes?since=ms
      if (req.method === 'GET' && p[3] === 'changes' && p.length === 4) {
        const since = Math.max(0, Number(url.searchParams.get('since')) || 0);
        const after = String(url.searchParams.get('after') || '').slice(0, 200);
        const now = Date.now();
        const PAGE = 500;
        const list = await store.changes(code, since, after, PAGE);
        const more = list.length === PAGE;
        const last = list[list.length - 1];
        return send(res, 200, {
          items: list.map(x => ({ store: x.store, id: x.id, doc: x.deleted ? null : x.doc, deleted: !!x.deleted, updatedAt: x.updatedAt, by: x.by, createdBy: x.createdBy, createdAt: x.createdAt })),
          // Sayfa varsa: kaldığı yer (zaman + kimlik). Yoksa 30 sn geriden başla: o sırada yazılmakta olan kayıtlar kaçmasın
          // (istemci aynı kaydı ikinci kez alırsa zaten atlar).
          now: more ? last.updatedAt : Math.max(0, now - 30000), after: more ? last._id : '', more,
        }, origin);
      }

      // Kaydet / sil: PUT|DELETE /api/g/:code/:store/:id
      if (p.length === 5 && STORES.has(p[3]) && ID_RE.test(p[4]) && (req.method === 'PUT' || req.method === 'DELETE')) {
        // Arkadaşlar aynı ağdan (tek IP) toparlanırken birbirini kilitlemesin: sınır IP + grup başına
        if (limited(ip + ':' + code, 'write', 300, 60e3)) return send(res, 429, { error: 'Çok fazla kayıt, biraz bekleyin' }, origin);
        const [, , , st, id] = p;
        const _id = `${code}:${st}:${id}`;
        const body = req.method === 'PUT' ? ((await readBody(req)) || {}) : {};
        const by = cleanText(body.by ?? url.searchParams.get('by'), 30);
        const prev = await store.getItem(_id);
        const now = Date.now();
        // Hiç olmayan kaydı silmek iz bırakmasın (sınıra sayılmayan sahte silmelerle veritabanı şişirilemesin)
        if (req.method === 'DELETE' && !prev) return send(res, 200, { ok: true, updatedAt: now }, origin);
        const item = { _id, g: code, store: st, id, updatedAt: now, by, createdBy: prev?.createdBy || by, createdAt: prev?.createdAt || now };
        // Silinen kaydın içeriği saklanır (yanlışlıkla silmede veritabanından geri getirilebilsin)
        if (req.method === 'DELETE') Object.assign(item, { deleted: true, doc: null, deletedDoc: prev?.doc || prev?.deletedDoc || null });
        else {
          const doc = cleanDoc(st, body.doc, id); // yalnız beklenen alanlar ve tipler
          if (!doc) return send(res, 400, { error: 'Kayıt geçersiz' }, origin);
          if (!prev && (await store.count(code)) >= MAX_ITEMS) return send(res, 403, { error: 'Grup kayıt sınırına ulaştı' }, origin);
          item.doc = doc;
        }
        await store.put(item);
        return send(res, 200, { ok: true, updatedAt: now }, origin);
      }
      return send(res, 404, { error: 'Bulunamadı' }, origin);
    } catch (e) {
      console.error(e);
      return send(res, e.status || 500, { error: e.status ? e.message : 'Sunucu hatası' }, origin);
    }
  });
  server.requestTimeout = 30000; server.headersTimeout = 15000;
  server.listen(PORT, () => console.log(`rastgele-api ${PORT} portunda; izinli siteler: ${ORIGINS.join(', ')}`));
}

main().catch(e => { console.error('Başlatılamadı:', e); process.exit(1); });
