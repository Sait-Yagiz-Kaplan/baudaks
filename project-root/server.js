import express from "express";
import fs from "fs";
import path from "path";
import cors from "cors";
import multer from "multer";
import slugify from "slugify";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

const ADMIN_USER = process.env.ADMIN_USER || "sait";
const ADMIN_PASS = process.env.ADMIN_PASS || "saitharika0123";
const SESSION_TIMEOUT = 1000 * 60 * 60 * 8; // 8 saat
const sessions = new Map();

function extractToken(req) {
  const auth = req.headers["authorization"] || "";
  if (typeof auth === "string" && auth.toLowerCase().startsWith("bearer ")) {
    return auth.slice(7).trim();
  }
  if (req.headers["x-admin-token"]) return String(req.headers["x-admin-token"]);
  if (req.body?.token) return String(req.body.token);
  if (req.query?.token) return String(req.query.token);
  return null;
}

function getSession(token) {
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (Date.now() - session.createdAt > SESSION_TIMEOUT) {
    sessions.delete(token);
    return null;
  }
  return session;
}

function requireAuth(req, res, next) {
  const token = extractToken(req);
  const session = getSession(token);
  if (!session) return res.status(401).json({ error: "Yetkisiz" });
  req.admin = session;
  req.adminToken = token;
  next();
}

// Statik dosyalar
// Ana site kökü (üst dizindeki HTML ve assets klasörü)
const ROOT_DIR = path.join(__dirname, "..");
app.use(express.static(ROOT_DIR));

// Admin paneli /admin altında servis edilsin
app.use("/admin", express.static(path.join(__dirname, "admin")));

// Yüklenen dosyalar
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Kök isteklerde açıkça index.html dön (bazı barındırma ortamları için güvenli)
app.get("/", (_req, res) => {
  res.sendFile(path.join(ROOT_DIR, "index.html"));
});
// Pretty post URLs: /p/:slug -> single-post.html
app.get("/p/:slug", (_req, res) => {
  res.sendFile(path.join(ROOT_DIR, "single-post.html"));
});

const DATA_FILE = path.join(__dirname, "data", "posts.json");
const CATEGORIES_FILE = path.join(__dirname, "data", "categories.json");
const COVERS_FILE = path.join(__dirname, "data", "covers.json");
const SLIDER_FILE = path.join(__dirname, "data", "slider.json");
const SITE_FILE = path.join(__dirname, "data", "site.json");
const DEFAULT_SLIDER = [
  "assets/img/bg-1.jpeg",
  "assets/img/bg-2.jpg",
  "assets/img/bg-3.jpeg",
  "assets/img/bg-4.png"
];

const DEFAULT_SOCIALS = {
  instagram: "",
  facebook: "",
  twitter: "",
  linkedin: ""
};

const DEFAULT_SITE = {
  about: {
    whoWeAre: "Biz Kimiz",
    headline: "Yaratıcı Stratejiyle Potansiyeli Açığa Çıkarıyoruz",
    intro: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
    bullets: [
      "Ullamco laboris nisi ut aliquip ex ea commodo consequat.",
      "Duis aute irure dolor in reprehenderit in voluptate velit.",
      "Ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate trideta storacalaperda mastiro dolore eu fugiat nulla pariatur."
    ],
    images: {
      main: "assets/img/about-company-1.jpg",
      secondary: [
        "assets/img/about-company-2.jpg",
        "assets/img/about-company-3.jpg"
      ]
    }
  },
  team: [
    {
      id: "team-1",
      name: "Walter White",
      role: "Genel Müdür",
      bio: "Explicabo voluptatem mollitia et repellat qui dolorum quasi",
      photo: "assets/img/team/team-1.jpg",
      social: { ...DEFAULT_SOCIALS }
    },
    {
      id: "team-2",
      name: "Sarah Jhonson",
      role: "Ürün Yöneticisi",
      bio: "Aut maiores voluptates amet et quis praesentium qui senda para",
      photo: "assets/img/team/team-2.jpg",
      social: { ...DEFAULT_SOCIALS }
    },
    {
      id: "team-3",
      name: "William Anderson",
      role: "Teknoloji Direktörü",
      bio: "Quisquam facilis cum velit laborum corrupti fuga rerum quia",
      photo: "assets/img/team/team-3.jpg",
      social: { ...DEFAULT_SOCIALS }
    },
    {
      id: "team-4",
      name: "Amanda Jepson",
      role: "Muhasebeci",
      bio: "Dolorum tempora officiis odit laborum officiis et et accusamus",
      photo: "assets/img/team/team-4.jpg",
      social: { ...DEFAULT_SOCIALS }
    }
  ].map(member => ({ ...member, social: { ...DEFAULT_SOCIALS, ...(member.social || {}) } })),
  contact: {
    addressLines: [
      "Balıkesir Üniversitesi Çağış Kampüsü",
    ],
    phone: "+90 (546) 594 99 72",
    email: "info@baudaks.com",
    mapEmbed: "https://www.google.com/maps?q=39.537528,28.010889&hl=tr&z=15&output=embed"
  },
  socials: { ...DEFAULT_SOCIALS, instagram: "https://www.instagram.com/baudaks/" }
};

// Yardımcılar
function readPosts() {
  if (!fs.existsSync(DATA_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
  } catch {
    return [];
  }
}
function writePosts(posts) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(posts, null, 2), "utf-8");
}

function readCategories() {
  try {
    if (!fs.existsSync(CATEGORIES_FILE)) return [];
    const arr = JSON.parse(fs.readFileSync(CATEGORIES_FILE, "utf-8"));
    if (Array.isArray(arr)) return arr;
    return [];
  } catch { return []; }
}
function writeCategories(arr) {
  fs.mkdirSync(path.dirname(CATEGORIES_FILE), { recursive: true });
  fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(arr, null, 2), "utf-8");
}

function readCovers() {
  try {
    if (!fs.existsSync(COVERS_FILE)) return {};
    const obj = JSON.parse(fs.readFileSync(COVERS_FILE, "utf-8"));
    return obj && typeof obj === 'object' ? obj : {};
  } catch { return {}; }
}
function writeCovers(obj) {
  fs.mkdirSync(path.dirname(COVERS_FILE), { recursive: true });
  fs.writeFileSync(COVERS_FILE, JSON.stringify(obj, null, 2), "utf-8");
}

function readSlider() {
  try {
    if (!fs.existsSync(SLIDER_FILE)) return [];
    const arr = JSON.parse(fs.readFileSync(SLIDER_FILE, 'utf-8'));
    if (Array.isArray(arr) && arr.length) return arr;
    // Eğer boşsa varsayılanlarla doldur
    writeSlider(DEFAULT_SLIDER);
    return DEFAULT_SLIDER;
  } catch { return []; }
}
function writeSlider(arr) {
  fs.mkdirSync(path.dirname(SLIDER_FILE), { recursive: true });
  fs.writeFileSync(SLIDER_FILE, JSON.stringify(arr, null, 2), 'utf-8');
}

function normalizeTeamMember(member, index = 0) {
  if (!member || typeof member !== 'object') member = {};
  return {
    id: member.id || randomUUID(),
    name: member.name || `Üye ${index + 1}`,
    role: member.role || '',
    bio: member.bio || '',
    photo: member.photo || '',
    social: { ...DEFAULT_SOCIALS, ...(member.social || {}) }
  };
}

function normalizeSite(data) {
  const source = data && typeof data === 'object' ? data : {};
  const about = source.about && typeof source.about === 'object' ? source.about : {};
  const contact = source.contact && typeof source.contact === 'object' ? source.contact : {};
  const socials = source.socials && typeof source.socials === 'object' ? source.socials : {};

  const normalized = {
    about: {
      ...DEFAULT_SITE.about,
      ...about,
      bullets: Array.isArray(about.bullets) && about.bullets.length
        ? about.bullets.map(String)
        : [...DEFAULT_SITE.about.bullets],
      images: {
        ...DEFAULT_SITE.about.images,
        ...(about.images || {}),
        secondary: Array.isArray(about.images?.secondary) && about.images.secondary.length
          ? about.images.secondary.map(String)
          : [...DEFAULT_SITE.about.images.secondary]
      }
    },
    team: Array.isArray(source.team) && source.team.length
      ? source.team.map((m, i) => normalizeTeamMember(m, i))
      : DEFAULT_SITE.team.map((m, i) => normalizeTeamMember(m, i)),
    contact: {
      ...DEFAULT_SITE.contact,
      ...contact,
      addressLines: Array.isArray(contact.addressLines) && contact.addressLines.length
        ? contact.addressLines.map(String)
        : [...DEFAULT_SITE.contact.addressLines]
    },
    socials: { ...DEFAULT_SOCIALS, ...socials }
  };

  return normalized;
}

function readSite() {
  try {
    if (!fs.existsSync(SITE_FILE)) {
      writeSite(DEFAULT_SITE);
      return DEFAULT_SITE;
    }
    const parsed = JSON.parse(fs.readFileSync(SITE_FILE, 'utf-8'));
    return normalizeSite(parsed);
  } catch (err) {
    console.warn('site.json okunamadı', err);
    return DEFAULT_SITE;
  }
}

function writeSite(site) {
  const normalized = normalizeSite(site);
  fs.mkdirSync(path.dirname(SITE_FILE), { recursive: true });
  fs.writeFileSync(SITE_FILE, JSON.stringify(normalized, null, 2), 'utf-8');
  return normalized;
}

// Upload ayarı
const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, path.join(__dirname, "uploads")),
  filename: (_, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = slugify(path.basename(file.originalname, ext), { lower: true, strict: true });
    cb(null, `${base}-${Date.now()}${ext}`);
  }
});
const upload = multer({ storage });

// ---- API ----

// Listeleme (opsiyonel filtreler: category, published)
app.get("/api/posts", (req, res) => {
  const { category, published } = req.query;
  let posts = readPosts();

  if (category) posts = posts.filter(p => (p.category || "").toLowerCase() === category.toLowerCase());
  if (published !== undefined) posts = posts.filter(p => String(!!p.published) === String(published === "true"));

  // Sıralama: önce order (ASC), sonra date (desc), sonra createdAt
  posts.sort((a, b) => {
    const ao = Number(a.order || 0), bo = Number(b.order || 0);
    if (ao !== bo) return ao - bo;
    const ad = new Date(a.date || 0).getTime(), bd = new Date(b.date || 0).getTime();
    if (ad !== bd) return bd - ad;
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  res.json(posts);
});

// Kategoriler
app.get("/api/categories", (_req, res) => {
  res.json(readCategories());
});
app.post("/api/categories", requireAuth, (req, res) => {
  let { name } = req.body || {};
  if (!name || typeof name !== "string") return res.status(400).json({ error: "Name required" });
  name = name.trim();
  if (!name) return res.status(400).json({ error: "Name required" });
  const cats = readCategories();
  if (cats.some(c => c.toLowerCase() === name.toLowerCase())) return res.status(400).json({ error: "Already exists" });
  cats.push(name);
  writeCategories(cats);
  res.json({ ok: true, name });
});
app.delete("/api/categories/:name", requireAuth, (req, res) => {
  const target = (req.params.name || "").toLowerCase();
  const cats = readCategories().filter(c => c.toLowerCase() !== target);
  writeCategories(cats);
  res.json({ ok: true });
});

// Kategori kapakları
app.get("/api/covers", (_req, res) => {
  res.json(readCovers());
});
app.put("/api/covers", requireAuth, (req, res) => {
  const { category, url } = req.body || {};
  if (!category) return res.status(400).json({ error: "category required" });
  const covers = readCovers();
  covers[category] = String(url || "");
  writeCovers(covers);
  res.json({ ok: true, covers });
});

// Slider görselleri
app.get('/api/slider', (_req, res) => {
  const list = readSlider();
  if (!Array.isArray(list) || !list.length) {
    writeSlider(DEFAULT_SLIDER);
    return res.json(DEFAULT_SLIDER);
  }
  res.json(list);
});
app.post('/api/slider', requireAuth, (req, res) => {
  const { url } = req.body || {};
  if (!url) return res.status(400).json({ error: 'url required' });
  const list = readSlider();
  if (!list.includes(url)) list.push(url);
  writeSlider(list);
  res.json({ ok: true, list });
});
app.delete('/api/slider', requireAuth, (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: 'url required' });
  const list = readSlider().filter(x => String(x) !== String(url));
  writeSlider(list);
  res.json({ ok: true, list });
});

// Opsiyonel: slider'ı varsayılanlara sıfırla
app.post('/api/slider/reset', requireAuth, (_req, res) => {
  writeSlider(DEFAULT_SLIDER);
  res.json({ ok: true, list: DEFAULT_SLIDER });
});

// Site ayarları
app.get('/api/site', (_req, res) => {
  res.json(readSite());
});

app.put('/api/site', requireAuth, (req, res) => {
  const updated = writeSite(req.body || {});
  res.json({ ok: true, site: updated });
});

// Auth
app.post('/api/login', (req, res) => {
  let { username, password } = req.body || {};
  username = (username || '').trim().toLowerCase();
  password = (password || '').trim();
  if (username === ADMIN_USER.toLowerCase() && password === ADMIN_PASS) {
    const token = randomUUID();
    sessions.set(token, { username: ADMIN_USER, createdAt: Date.now() });
    res.json({ token, user: { username: ADMIN_USER } });
  } else {
    res.status(401).json({ error: 'Geçersiz kimlik bilgileri' });
  }
});

app.get('/api/session', requireAuth, (req, res) => {
  res.json({ username: req.admin.username });
});

app.post('/api/logout', requireAuth, (req, res) => {
  if (req.adminToken) {
    sessions.delete(req.adminToken);
  }
  res.json({ ok: true });
});

// Tekil getir (slug)
app.get("/api/posts/:slug", (req, res) => {
  const post = readPosts().find(p => p.slug === req.params.slug);
  if (!post) return res.status(404).json({ error: "Not found" });
  res.json(post);
});

// Oluştur
app.post("/api/posts", requireAuth, (req, res) => {
  const posts = readPosts();
  const {
    title, slug, category, author, date, image, excerpt, content,
    featured, order, published
  } = req.body;

  if (!title) return res.status(400).json({ error: "Title required" });
  const finalSlug = slug
    ? slugify(slug, { lower: true, strict: true })
    : slugify(title, { lower: true, strict: true });

  if (posts.some(p => p.slug === finalSlug)) {
    return res.status(400).json({ error: "Slug already exists" });
  }

  const id = posts.length ? Math.max(...posts.map(p => p.id || 0)) + 1 : 1;
  const now = Date.now();
  const post = {
    id,
    title,
    slug: finalSlug,
    category: category || "Culture",
    author: author || "Admin",
    date: date || new Date().toISOString().slice(0, 10),
    image: image || "",
    excerpt: excerpt || "",
    content: content || "",
    featured: !!featured,
    order: Number(order || 0),
    published: published !== undefined ? !!published : true,
    trending: req.body?.trending ? true : false,
    trendingOrder: Number(req.body?.trendingOrder || 0),
    createdAt: now,
    updatedAt: now
  };

  posts.push(post);
  writePosts(posts);
  res.json(post);
});

// Güncelle
app.put("/api/posts/:id", requireAuth, (req, res) => {
  const posts = readPosts();
  const idx = posts.findIndex(p => String(p.id) === String(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  const next = { ...posts[idx], ...req.body, updatedAt: Date.now() };

  if (req.body.slug) {
    const newSlug = slugify(req.body.slug, { lower: true, strict: true });
    if (posts.some(p => p.slug === newSlug && p.id !== posts[idx].id)) {
      return res.status(400).json({ error: "Slug already exists" });
    }
    next.slug = newSlug;
  }
  posts[idx] = next;
  writePosts(posts);
  res.json(next);
});

// Sil
app.delete("/api/posts/:id", requireAuth, (req, res) => {
  const posts = readPosts();
  const after = posts.filter(p => String(p.id) !== String(req.params.id));
  writePosts(after);
  res.json({ ok: true });
});

// Upload
app.post("/api/upload", requireAuth, upload.single("file"), (req, res) => {
  res.json({ url: `/uploads/${req.file.filename}` });
});

// Comments (in-memory placeholder; extend if persistence needed)
const COMMENTS_FILE = path.join(__dirname, "data", "comments.json");

function readComments() {
  try {
    if (!fs.existsSync(COMMENTS_FILE)) return [];
    const arr = JSON.parse(fs.readFileSync(COMMENTS_FILE, 'utf-8'));
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function writeComments(list) {
  fs.mkdirSync(path.dirname(COMMENTS_FILE), { recursive: true });
  fs.writeFileSync(COMMENTS_FILE, JSON.stringify(list, null, 2), 'utf-8');
}

app.get('/api/posts/:id/comments', (req, res) => {
  const postId = Number(req.params.id);
  const postComments = readComments().filter(c => c.postId === postId);
  res.json(postComments);
});

app.post('/api/comments', (req, res) => {
  const { postId, name, email, message } = req.body || {};
  if (!postId || !name || !email || !message) {
    return res.status(400).json({ error: 'Eksik alanlar var' });
  }
  const current = readComments();
  const comment = {
    id: current.length ? Math.max(...current.map(c => c.id || 0)) + 1 : 1,
    postId: Number(postId),
    name: String(name).trim(),
    email: String(email).trim(),
    message: String(message).trim(),
    createdAt: new Date().toISOString()
  };
  current.push(comment);
  writeComments(current);
  res.json({ ok: true, comment });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Running: http://localhost:${PORT}`);
  console.log(`Admin:   http://localhost:${PORT}/admin`);
});
