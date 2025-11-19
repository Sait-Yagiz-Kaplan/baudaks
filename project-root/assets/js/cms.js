// assets/js/cms.js
(async function () {
  const API = location.origin + "/api";

  // Yardımcılar
  const byCat = (all, cat) => all.filter(p => p.published && (p.category||"").toLowerCase() === cat.toLowerCase());
  const sortForPage = (arr) => {
    const copy = [...arr];
    copy.sort((a,b)=>{
      const ao = Number(a.order||0), bo = Number(b.order||0);
      if (ao !== bo) return ao - bo;
      const ad = new Date(a.date||0).getTime(), bd = new Date(b.date||0).getTime();
      if (ad !== bd) return bd - ad;
      return (b.createdAt||0) - (a.createdAt||0);
    });
    return copy;
  };
  const heroPick = (arr) => arr.find(p=>p.featured) || arr[0];

  const titleCase = (s) => {
    if (!s) return s;
    return s.replace(/\w\S*/g, t => t.charAt(0).toUpperCase() + t.slice(1));
  };

  function datePretty(iso) {
    if (!iso) return "";
    try {
      const d = new Date(iso);
      return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "2-digit" });
    } catch { return iso; }
  }

  // Kategori render
  function renderCategory(sectionId, posts) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    posts = sortForPage(posts);

    // Başlık bloğunu güncelle/oluştur
    const rawLabel = posts[0]?.category || sectionId.replace("-category"," ").replace(/-/g, " ").trim();
    const label = titleCase(rawLabel);
    let titleWrap = section.querySelector('.section-title');
    if (!titleWrap) {
      titleWrap = document.createElement('div');
      titleWrap.className = 'container section-title';
      titleWrap.setAttribute('data-aos', 'fade-up');
      titleWrap.innerHTML = `
        <div class="section-title-container d-flex align-items-center justify-content-between">
          <h2></h2>
          <p><a href="categories.html">Tümünü Gör</a></p>
        </div>`;
      section.prepend(titleWrap);
    }
    const h2 = titleWrap.querySelector('h2');
    if (h2) h2.textContent = label;
    const seeAll = titleWrap.querySelector('p a');
    if (seeAll) {
      seeAll.textContent = `${label} için tümünü gör`;
      seeAll.href = `category.html?name=${encodeURIComponent(rawLabel)}`;
    }

    const hero = posts[0] ? heroPick(posts) : null;
    const rest = posts.filter(p => p !== hero);
    const smalls = rest.slice(0, 3);
    const side = rest.slice(3, 9); // 6 adet

    const heroHTML = `
      <div class="d-lg-flex post-entry">
        <a href="single-post.html?slug=${encodeURIComponent(hero.slug)}" class="me-4 thumbnail mb-4 mb-lg-0 d-inline-block">
          <img src="${hero.image || "assets/img/baüdaks logo.png"}" alt="" class="img-fluid">
        </a>
        <div>
          <div class="post-meta"><span class="date">${hero.category}</span> <span class="mx-1">•</span> <span>${datePretty(hero.date)}</span></div>
          <h3><a href="single-post.html?slug=${encodeURIComponent(hero.slug)}">${hero.title}</a></h3>
          <p>${hero.excerpt || ""}</p>
          <div class="d-flex align-items-center author">
            <div class="photo"><img src="${hero.image || "assets/img/baüdaks logo.png"}" alt="" class="img-fluid"></div>
            <div class="name"><h3 class="m-0 p-0">${hero.author || ""}</h3></div>
          </div>
        </div>
      </div>
    `;

    const smallsHTML = smalls.map(p => `
      <div class="post-list border-bottom">
        <a href="single-post.html?slug=${encodeURIComponent(p.slug)}"><img src="${p.image || "assets/img/baüdaks logo.png"}" alt="" class="img-fluid"></a>
        <div class="post-meta"><span class="date">${p.category}</span> <span class="mx-1">•</span> <span>${datePretty(p.date)}</span></div>
        <h2 class="mb-2"><a href="single-post.html?slug=${encodeURIComponent(p.slug)}">${p.title}</a></h2>
        <span class="author mb-3 d-block">${p.author || ""}</span>
        ${p.excerpt ? `<p class="mb-4 d-block">${p.excerpt}</p>` : ""}
      </div>
    `).join("");

    const sideHTML = side.map(p => `
      <div class="post-list border-bottom">
        <div class="post-meta"><span class="date">${p.category}</span> <span class="mx-1">•</span> <span>${datePretty(p.date)}</span></div>
        <h2 class="mb-2"><a href="single-post.html?slug=${encodeURIComponent(p.slug)}">${p.title}</a></h2>
        <span class="author mb-3 d-block">${p.author || ""}</span>
      </div>
    `).join("");

    // Bölümün mevcut yapısını aynen üretelim (senin HTML mimarisi)
    let container = section.querySelector(".container[data-aos][data-aos-delay='100']") || section.querySelector(".container[data-aos]");
    if (!container) {
      container = document.createElement('div');
      container.className = 'container';
      container.setAttribute('data-aos', 'fade-up');
      container.setAttribute('data-aos-delay', '100');
      section.appendChild(container);
    }

    if (!posts.length) {
      container.innerHTML = '';
      return;
    }

    container.innerHTML = `
      <div class="row">
        <div class="col-md-9">
          ${heroHTML}
          <div class="row">
            <div class="col-lg-4">${smallsHTML}</div>
            <div class="col-lg-8">
              ${rest[3] ? `
                <div class="post-list">
                  <a href="single-post.html?slug=${encodeURIComponent(rest[3].slug)}"><img src="${rest[3].image || "assets/img/baüdaks logo.png"}" alt="" class="img-fluid"></a>
                  <div class="post-meta"><span class="date">${rest[3].category}</span> <span class="mx-1">•</span> <span>${datePretty(rest[3].date)}</span></div>
                  <h2 class="mb-2"><a href="single-post.html?slug=${encodeURIComponent(rest[3].slug)}">${rest[3].title}</a></h2>
                  <span class="author mb-3 d-block">${rest[3].author || ""}</span>
                  ${rest[3].excerpt ? `<p class="mb-4 d-block">${rest[3].excerpt}</p>` : ""}
                </div>` : ``}
            </div>
          </div>
        </div>
        <div class="col-md-3">
          ${sideHTML}
        </div>
      </div>
    `;
  }

  // Tekil sayfa (single-post.html) içini doldur
  function renderSingleIfNeeded() {
    if (!document.body.classList.contains("single-post-page")) return;
    const url = new URL(location.href);
    const slug = url.searchParams.get("slug");
    if (!slug) return;
    fetch(`${API}/posts/${encodeURIComponent(slug)}`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(p => {
        const article = document.querySelector("#blog-details .article");
        if (!article) return;
        article.querySelector(".post-img img").src = p.image || "assets/img/blog/blog-1.jpg";
        article.querySelector(".title").textContent = p.title;
        const meta = article.querySelector(".meta-top ul");
        if (meta) {
          meta.innerHTML = `
            <li class="d-flex align-items-center"><i class="bi bi-person"></i> <a href="#">${p.author || "Admin"}</a></li>
            <li class="d-flex align-items-center"><i class="bi bi-clock"></i> <a href="#"><time>${datePretty(p.date)}</time></a></li>
          `;
        }
        const content = article.querySelector(".content");
        if (content) content.innerHTML = p.content || "";
      })
      .catch(()=>{/* yoksa statik kalır */});
  }

  // Ana sayfa kategorilerini doldur
  function ensureSection(id) {
    let sec = document.getElementById(id);
    if (!sec) {
      sec = document.createElement('section');
      sec.id = id;
      sec.className = 'section';
      const main = document.querySelector('main.main') || document.body;
      main.appendChild(sec);
    }
    return sec;
  }

  async function renderHome(all) {
    if (!document.body.classList.contains("index-page")) return;
    let cats = [];
    try {
      const r = await fetch(`${API}/categories`);
      cats = await r.json();
    } catch {}
    if (!Array.isArray(cats)) cats = [];
    // Postlardan mevcut kategorileri de topla
    const postCats = Array.from(new Set((all||[])
      .map(p => (p.category || "").trim())
      .filter(Boolean)));
    // Varsayılanlar
    const defaults = ["Culture","Business","Lifestyle"];
    // Birleştir ve tekilleştir (sırayla: API -> defaults -> postCats)
    const seen = new Set();
    cats = [...cats, ...defaults, ...postCats].filter(c => {
      const key = c.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    cats.forEach(name => {
      const id = name.toLowerCase() + '-category';
      ensureSection(id);
      renderCategory(id, byCat(all, name));
    });
  }

  // Kategori sayfası: ?name= parametresi ile listele
  async function renderCategoryPage() {
    if (!document.body.classList.contains('category-page')) return;
    const params = new URL(location.href).searchParams;
    const rawName = (params.get('name') || '').trim();
    const h1 = document.querySelector('.page-title h1');
    if (h1) h1.textContent = rawName || 'Category';

    try {
      const res = await fetch(`${API}/posts?published=true`);
      const all = await res.json();
      const filtered = all.filter(p => (p.category||'').toLowerCase() === rawName.toLowerCase());

      const grid = document.querySelector('#blog-posts .row') || document.querySelector('#blog-posts .container .row');
      if (!grid) return;
      if (!filtered.length) {
        grid.innerHTML = `<div class="col-12 text-center text-muted">Bu kategoride içerik yok.</div>`;
        return;
      }

      const html = filtered.map(p => `
        <div class="col-lg-6">
          <article class="position-relative h-100">
            <div class="post-img position-relative overflow-hidden">
              <img src="${p.image || 'assets/img/baüdaks logo.png'}" class="img-fluid" alt="">
              <span class="post-date">${(p.date||'').slice(0,10)}</span>
            </div>
            <div class="post-content d-flex flex-column">
              <h3 class="post-title">${p.title}</h3>
              <div class="meta d-flex align-items-center">
                <div class="d-flex align-items-center">
                  <i class="bi bi-person"></i> <span class="ps-2">${p.author || 'Admin'}</span>
                </div>
                <span class="px-3 text-black-50">/</span>
                <div class="d-flex align-items-center">
                  <i class="bi bi-folder2"></i> <span class="ps-2">${p.category || ''}</span>
                </div>
              </div>
              ${p.excerpt ? `<p>${p.excerpt}</p>` : ''}
              <hr>
              <a href="single-post.html?slug=${encodeURIComponent(p.slug)}" class="readmore stretched-link"><span>Read More</span><i class="bi bi-arrow-right"></i></a>
            </div>
          </article>
        </div>`).join('');

      grid.innerHTML = html;
    } catch (e) {
      // sessiz
    }
  }

  // Başlat
  try {
    const res = await fetch(`${API}/posts?published=true`);
    const all = await res.json();
    await renderHome(all);
    renderSingleIfNeeded();
    renderCategoryPage();
  } catch (e) {
    console.warn("CMS bağlanamadı", e);
  }
})();
