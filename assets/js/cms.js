// assets/js/cms.js
(async function () {
  const API = location.origin + "/api";
  let cachedPosts = [];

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

  let siteSettings = null;

  async function loadSiteSettings() {
    try {
      const res = await fetch(`${API}/site`);
      if (!res.ok) return;
      const site = await res.json();
      siteSettings = site;
      applySiteSettings(site);
    } catch (err) {
      console.warn('Site ayarları yüklenemedi', err);
    }
  }

  function applySiteSettings(site) {
    if (!site) return;
    applyAboutSection(site.about);
    applyTeamSection(site.team);
    applyContactSection(site.contact);
    applyFooterSection(site.contact, site.socials);
    applyHeaderSocials(site.socials);
  }

  function applyHeaderSocials(socials = {}) {
    document.querySelectorAll('.header-social-links a').forEach(link => {
      const icon = link.querySelector('i');
      if (icon?.classList.contains('bi-instagram')) {
        if (socials.instagram) link.href = socials.instagram;
      }
      if (icon?.classList.contains('bi-twitter-x')) {
        if (socials.twitter) link.href = socials.twitter;
      }
      if (icon?.classList.contains('bi-facebook')) {
        if (socials.facebook) link.href = socials.facebook;
      }
      if (icon?.classList.contains('bi-linkedin')) {
        if (socials.linkedin) link.href = socials.linkedin;
      }
    });
  }

  function applyAboutSection(about = {}) {
    const who = document.querySelector('#about .who-we-are');
    if (who && about.whoWeAre) who.textContent = about.whoWeAre;
    const headline = document.querySelector('#about .content h3');
    if (headline && about.headline) headline.textContent = about.headline;
    const intro = document.querySelector('#about .content .fst-italic');
    if (intro && about.intro) intro.textContent = about.intro;
    const bullets = Array.isArray(about.bullets) ? about.bullets : [];
    const list = document.querySelector('#about .content ul');
    if (list && bullets.length) {
      list.innerHTML = bullets.map(item => `<li><i class="bi bi-check-circle"></i> <span>${item}</span></li>`).join('');
    }
    const images = document.querySelectorAll('#about .about-images img');
    if (images.length) {
      const main = about.images?.main;
      const secondary = Array.isArray(about.images?.secondary) ? about.images.secondary : [];
      images.forEach((img, idx) => {
        if (idx === 0 && main) img.src = main;
        if (idx > 0 && secondary[idx - 1]) img.src = secondary[idx - 1];
      });
    }
  }

  function applyTeamSection(teamData = []) {
    const wrap = document.querySelector('#team .row');
    if (!wrap) return;
    const team = Array.isArray(teamData) ? teamData : [];
    if (!team.length) {
      wrap.innerHTML = '<div class="col-12 text-muted">Şu an ekip üyesi eklenmemiş.</div>';
      return;
    }
    wrap.innerHTML = team.map((member, idx) => {
      const socials = member.social || {};
      const socialLinks = [
        { icon: 'bi bi-twitter-x', url: socials.twitter },
        { icon: 'bi bi-facebook', url: socials.facebook },
        { icon: 'bi bi-instagram', url: socials.instagram },
        { icon: 'bi bi-linkedin', url: socials.linkedin }
      ].filter(item => item.url).map(item => `<a href="${item.url}" target="_blank" rel="noopener"><i class="${item.icon}"></i></a>`).join('');
      return `
        <div class="col-lg-6" data-aos="fade-up" data-aos-delay="${100 + idx * 100}">
          <div class="team-member d-flex align-items-start">
            <div class="pic"><img src="${member.photo || 'assets/img/baüdaks logo.png'}" class="img-fluid" alt="${member.name || ''}"></div>
            <div class="member-info">
              <h4>${member.name || ''}</h4>
              <span>${member.role || ''}</span>
              ${member.bio ? `<p>${member.bio}</p>` : ''}
              <div class="social">${socialLinks}</div>
            </div>
          </div>
        </div>`;
    }).join('');
  }

  function applyContactSection(contact = {}) {
    const map = document.querySelector('#contact iframe');
    if (map && contact.mapEmbed) map.src = contact.mapEmbed;
    const infoItems = document.querySelectorAll('#contact .info-item');
    if (infoItems.length && Array.isArray(contact.addressLines)) {
      const addr = infoItems[0]?.querySelector('p');
      if (addr) addr.textContent = contact.addressLines.filter(Boolean).join(', ');
    }
    const phoneP = infoItems[1]?.querySelector('p');
    if (phoneP && contact.phone) phoneP.textContent = contact.phone;
    const emailP = infoItems[2]?.querySelector('p');
    if (emailP && contact.email) emailP.textContent = contact.email;
  }

  function applyFooterSection(contact = {}, socials = {}) {
    document.querySelectorAll('footer .footer-contact').forEach(box => {
      const paragraphs = box.querySelectorAll('p');
      if (Array.isArray(contact.addressLines)) {
        if (paragraphs[0] && contact.addressLines[0]) paragraphs[0].textContent = contact.addressLines[0];
        if (paragraphs[1] && contact.addressLines[1]) paragraphs[1].textContent = contact.addressLines[1];
      }
      const phoneRow = Array.from(paragraphs).find(p => p.textContent.trim().toLowerCase().includes('telefon'));
      const emailRow = Array.from(paragraphs).find(p => p.textContent.trim().toLowerCase().includes('e-posta'));
      if (phoneRow) {
        const span = phoneRow.querySelector('span');
        if (span && contact.phone) span.textContent = contact.phone;
      }
      if (emailRow) {
        const span = emailRow.querySelector('span');
        if (span && contact.email) span.textContent = contact.email;
      }

      box.parentElement?.querySelectorAll('.social-links a').forEach(anchor => {
        const icon = anchor.querySelector('i');
        if (!icon) return;
        if (icon.classList.contains('bi-twitter-x')) anchor.href = socials.twitter || '#';
        if (icon.classList.contains('bi-facebook')) anchor.href = socials.facebook || '#';
        if (icon.classList.contains('bi-instagram')) anchor.href = socials.instagram || '#';
        if (icon.classList.contains('bi-linkedin')) anchor.href = socials.linkedin || '#';
      });
    });

    // header instagram butonu daha önce ayarlandı
    if (document.body.classList.contains('contact-page') && contact.mapEmbed) {
      const iframe = document.querySelector('#contact iframe');
      if (iframe) iframe.src = contact.mapEmbed;
    }
  }

  function initSearch(posts) {
    cachedPosts = Array.isArray(posts) ? posts.filter(p => p.published) : [];
    const widgets = document.querySelectorAll('.search-widget');
    if (!widgets.length) return;

    const stripHtml = (value) => (value || '').toString().replace(/<[^>]*>/g, ' ');
    const tidy = (value) => (value || '').toString().trim().replace(/\s+/g, ' ');
    const snippetFrom = (post) => {
      const base = tidy(stripHtml(post.excerpt || post.content || ''));
      if (!base) return '';
      if (base.length <= 120) return base;
      return base.slice(0, 110).replace(/\s+\S*$/, '').trim() + '…';
    };
    const searchableText = (post) => {
      const parts = [
        post.title,
        post.excerpt,
        post.content,
        post.category,
        post.author,
        Array.isArray(post.tags) ? post.tags.join(' ') : post.tags
      ];
      return parts.map(val => (val || '').toString().toLowerCase()).join(' ');
    };
    const sortByRecency = (a, b) => {
      const time = (p) => new Date(p.date || p.createdAt || 0).getTime();
      return time(b) - time(a);
    };

    widgets.forEach(widget => {
      const form = widget.querySelector('form');
      const input = form?.querySelector('input');
      const results = widget.querySelector('.search-results');
      if (!form || !input || !results) return;

      const render = (query) => {
        const q = (query || '').trim().toLowerCase();
        const tokens = q.split(/\s+/).filter(Boolean);
        results.classList.remove('has-results', 'is-empty');

        if (!tokens.length) {
          results.innerHTML = '';
          results.classList.add('is-empty');
          return;
        }

        const matches = cachedPosts
          .filter(post => {
            const haystack = searchableText(post);
            return tokens.every(token => haystack.includes(token));
          })
          .sort(sortByRecency);

        if (!matches.length) {
          results.innerHTML = '<p class="search-empty">Sonuç bulunamadı.</p>';
          results.classList.add('is-empty');
          return;
        }

        const limit = 6;
        const items = matches.slice(0, limit).map(post => {
          const url = post.slug ? `/p/${encodeURIComponent(post.slug)}` : '#';
          const dateLabel = datePretty(post.date) || datePretty(post.createdAt);
          const excerpt = snippetFrom(post);
          const image = post.image || 'assets/img/baüdaks logo.png';
          return `
            <div class="post-item">
              <img src="${image}" alt="" class="flex-shrink-0">
              <div>
                <h4><a href="${url}">${post.title || 'Başlıksız içerik'}</a></h4>
                ${dateLabel ? `<time>${dateLabel}</time>` : ''}
                ${excerpt ? `<p class="search-snippet">${excerpt}</p>` : ''}
              </div>
            </div>`;
        }).join('');

        const moreCount = Math.max(matches.length - limit, 0);
        const summary = `<p class="search-summary">${matches.length} sonuç bulundu${moreCount > 0 ? `, ilk ${limit} tanesi gösteriliyor.` : '.'}</p>`;

        results.innerHTML = items + summary;
        results.classList.add('has-results');
      };

      const perform = () => render(input.value);

      if (widget.dataset.searchBound === 'true') {
        perform();
        return;
      }

      form.addEventListener('submit', evt => {
        evt.preventDefault();
        perform();
      });

      let timer;
      input.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(perform, 200);
      });

      widget.dataset.searchBound = 'true';
    });
  }

  function renderRecentWidget(categoryName, posts) {
    const widget = document.querySelector('.recent-posts-widget');
    if (!widget) return;
    const title = widget.querySelector('.widget-title');
    if (title) title.textContent = 'Son Yayınlar';

    const recent = [...posts]
      .filter(p => (p.category||'').toLowerCase() === (categoryName||'').toLowerCase())
      .sort((a,b)=> new Date(b.date||0) - new Date(a.date||0))
      .slice(0,5);

    const html = recent.map(p => `
      <div class=\"post-item\">
        <img src=\"${p.image || 'assets/img/baüdaks logo.png'}\" alt=\"\" class=\"flex-shrink-0\">
        <div>
          <h4><a href=\"/p/${encodeURIComponent(p.slug)}\">${p.title}</a></h4>
          <time>${(p.date||'').slice(0,10)}</time>
        </div>
      </div>`).join('');

    // Eski item'ları temizle ve yeni içeriği yerleştir
    // Başlığı korumak için sadece item'ları yeniden yazalım
    // Basit yol: widget içini başlık + items ile değiştir
    widget.innerHTML = `<h3 class=\"widget-title\">Son Yayınlar</h3>${html}`;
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
      seeAll.textContent = `TÜMÜNÜ GÖR`;
      seeAll.href = `category.html?name=${encodeURIComponent(rawLabel)}`;
    }

    const hero = posts[0] ? heroPick(posts) : null;
    const rest = posts.filter(p => p !== hero);

    const heroHTML = hero ? `
      <div class="post-entry mb-4">
        <a href="/p/${encodeURIComponent(hero.slug)}" class="d-block mb-3">
          <img src="${hero.image || 'assets/img/baüdaks logo.png'}" alt="" class="img-fluid w-100" style="max-height:420px;object-fit:cover;border-radius:8px;">
        </a>
        <div>
          <div class="post-meta"><span class="date">${hero.category}</span> <span class="mx-1">•</span> <span>${datePretty(hero.date)}</span></div>
          <h3><a href="/p/${encodeURIComponent(hero.slug)}">${hero.title}</a></h3>
          ${hero.excerpt ? `<p>${hero.excerpt}</p>` : ''}
        </div>
      </div>
    ` : '';

    const gridHTML = rest.map(p => `
      <div class="col-md-6 col-lg-4">
        <div class="post-list">
          <a href="/p/${encodeURIComponent(p.slug)}">
            <img src="${p.image || 'assets/img/baüdaks logo.png'}" alt="" class="img-fluid w-100" style="height:220px;object-fit:cover;border-radius:6px;">
          </a>
          <div class="post-meta"><span class="date">${p.category}</span> <span class="mx-1">•</span> <span>${datePretty(p.date)}</span></div>
          <h2 class="mb-2"><a href="/p/${encodeURIComponent(p.slug)}">${p.title}</a></h2>
          <span class="author mb-3 d-block">${p.author || ''}</span>
          ${p.excerpt ? `<p class="mb-4 d-block">${p.excerpt}</p>` : ''}
        </div>
      </div>
    `).join('');

    // Bölümün mevcut yapısını aynen üretelim (senin HTML mimarisi)
    // Kapak özelliği kaldırıldı: varsa temizlik yap
    const oldCover = section.querySelector('.category-cover');
    if (oldCover) oldCover.remove();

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
      <div class="row"><div class="col-12">${heroHTML}</div></div>
      <div class="row g-4">${gridHTML}</div>
    `;
  }

  // Tekil sayfa (post detay) içini doldur
  function renderSingleIfNeeded() {
    if (!document.body.classList.contains("single-post-page")) return;
    const url = new URL(location.href);
    let slug = url.searchParams.get("slug");
    if (!slug) {
      // Pretty URL /p/:slug desteği
      const m = location.pathname.match(/\/p\/(.+)$/);
      if (m) slug = decodeURIComponent(m[1]);
    }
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
            <li class="d-flex align-items-center"><i class="bi bi-folder2"></i> <a href="category.html?name=${encodeURIComponent(p.category||'')}">${p.category || ''}</a></li>
            <li class="d-flex align-items-center"><i class="bi bi-person"></i> <a href="#">${p.author || "Admin"}</a></li>
            <li class="d-flex align-items-center"><i class="bi bi-clock"></i> <a href="#"><time>${datePretty(p.date)}</time></a></li>
          `;
        }
        const content = article.querySelector(".content");
        if (content) content.innerHTML = p.content || "";
        // Üst sayfa başlığı ve breadcrumbs'u kategori sayfasına benzet
        const pageTitle = document.querySelector('.page-title h1');
        if (pageTitle) pageTitle.textContent = p.category || 'Yazı';
        const bc = document.querySelector('.breadcrumbs ol');
        if (bc) {
          bc.innerHTML = `
            <li><a href="index.html">Ana Sayfa</a></li>
            <li><a href="category.html?name=${encodeURIComponent(p.category||'')}">${p.category || 'Kategori'}</a></li>
            <li class="current">${p.title}</li>
          `;
        }

        // Sidebar Son Yayınlar: aynı kategoriye ait son 5
        fetch(`${API}/posts?published=true`).then(r=>r.json()).then(all => {
          renderRecentWidget(p.category, all);
          initSearch(all);
        }).catch(()=>{});
      })
      .catch(()=>{/* yoksa statik kalır */});
  }

  // Ana sayfa kategorilerini doldur
  function ensureSection(id) {
    let sec = document.getElementById(id);
    if (!sec) {
      sec = document.createElement('section');
      sec.id = id;
      // Varsayılan görünüm için Lifestyle stilini miras al
      sec.className = 'lifestyle-category section';
      const main = document.querySelector('main.main') || document.body;
      const parent = main;
      // Önce en son kategori bölümünü bul, varsa onun ARDINA ekle
      const existing = parent.querySelectorAll('section[id$="-category"]');
      const last = existing[existing.length - 1];
      if (last) {
        last.insertAdjacentElement('afterend', sec);
      } else {
        const trending = document.getElementById('trending-category');
        const slider = document.getElementById('slider');
        if (trending && trending.parentNode === parent) {
          trending.insertAdjacentElement('afterend', sec);
        } else if (slider && slider.parentNode === parent) {
          slider.insertAdjacentElement('afterend', sec);
        } else {
          parent.appendChild(sec);
        }
      }
    }
    return sec;
  }

  // TR sabit kategoriler
  const FIXED = ["Duyuru","Etkinlik","Tırmanış","Yürüyüş","Diğer"];
  const slugify = (s) => s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ğ/g, 'g').replace(/Ğ/g,'G')
    .replace(/ü/g, 'u').replace(/Ü/g,'U')
    .replace(/ş/g, 's').replace(/Ş/g,'S')
    .replace(/ı/g, 'i').replace(/İ/g,'I')
    .replace(/ö/g, 'o').replace(/Ö/g,'O')
    .replace(/ç/g, 'c').replace(/Ç/g,'C')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  async function renderHome(all) {
    if (!document.body.classList.contains("index-page")) return;
    // Eski sabit bölümleri kaldır
    ["culture-category","business-category","lifestyle-category"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });
    FIXED.forEach(name => {
      const id = slugify(name) + '-category';
      ensureSection(id);
      renderCategory(id, byCat(all, name));
      // Başlığa doğru label'ı yazdır
      const sec = document.getElementById(id);
      const title = sec?.querySelector('.section-title h2');
      if (title) title.textContent = name;
      const link = sec?.querySelector('.section-title a');
      if (link) {
        link.textContent = `${name} ile ilgili tüm postları gör`;
        link.href = `category.html?name=${encodeURIComponent(name)}`;
      }
    });
  }

  // Trending ve üst grid
  function renderTop(all) {
    const sec = document.getElementById('trending-category');
    if (!sec) return;
    const container = sec.querySelector('.container[data-aos-delay="100"]') || sec.querySelector('.container[data-aos]');
    if (!container) return;

    // Slider görsellerini yükle ve DOM hazır olmadan yerleştir
    const swiper = document.querySelector('#slider .swiper');
    const wrapper = document.querySelector('#slider .swiper-wrapper');
    const configScript = document.querySelector('#slider .swiper-config');
    if (swiper && wrapper && configScript) {
      fetch(`${API}/slider`).then(r=>r.json()).then(urls => {
        if (Array.isArray(urls) && urls.length) {
          wrapper.innerHTML = urls.map(u => `<div class=\"swiper-slide\" style=\"background-image: url('${u}');\"><div class=\"content\"></div></div>`).join('');
          if (swiper.swiper && typeof swiper.swiper.update === 'function') {
            swiper.swiper.update();
          }
        }
      }).catch(()=>{});
    }

    // En yeni yazılar (yayında olanlar)
    const latest = [...all].sort((a,b)=>{
      const ad = new Date(a.date||0).getTime(), bd = new Date(b.date||0).getTime();
      if (ad !== bd) return bd - ad;
      return (b.createdAt||0) - (a.createdAt||0);
    });
    const hero = latest[0];
    // Toplam SON 8 içerik: 1 hero + 4 sol küçük + 3 orta küçük
    const leftSmalls = latest.slice(1,5); // 4 adet (sol kareler)
    const mids = latest.slice(5,8); // 3 adet (orta kartlar)

    const heroHTML = hero ? `
      <div class="post-entry lg">
        <a href="/p/${encodeURIComponent(hero.slug)}"><img src="${hero.image || 'assets/img/baüdaks logo.png'}" alt="" class="img-fluid"></a>
        <div class="post-meta"><span class="date">${hero.category||''}</span> <span class="mx-1">•</span> <span>${datePretty(hero.date)}</span></div>
        <h2><a href="/p/${encodeURIComponent(hero.slug)}">${hero.title}</a></h2>
        ${hero.excerpt ? `<p class="mb-4 d-block">${hero.excerpt}</p>` : ''}
        <div class="d-flex align-items-center author">
          <div class="photo"><img src="${hero.image || 'assets/img/baüdaks logo.png'}" alt="" class="img-fluid"></div>
          <div class="name"><h3 class="m-0 p-0">${hero.author||''}</h3></div>
        </div>
      </div>` : '';

    const leftGridHTML = leftSmalls.map(p => `
      <div class="col-6">
        <div class="post-entry">
          <a href="/p/${encodeURIComponent(p.slug)}"><img src="${p.image || 'assets/img/baüdaks logo.png'}" alt="" class="img-fluid w-100" style="height:150px;object-fit:cover;border-radius:6px;"></a>
          <div class="post-meta"><span class="date">${p.category||''}</span> <span class="mx-1">•</span> <span>${datePretty(p.date)}</span></div>
          <h2 class="mb-0" style="font-size:1.05rem;"><a href="/p/${encodeURIComponent(p.slug)}">${p.title}</a></h2>
        </div>
      </div>
    `).join('');
    const leftHTML = `${heroHTML}${leftSmalls.length ? `<div class=\"row g-3 mt-2\">${leftGridHTML}</div>` : ''}`;

    const midsHTML = mids.map(p => `
      <div class="post-entry">
        <a href="/p/${encodeURIComponent(p.slug)}"><img src="${p.image || 'assets/img/baüdaks logo.png'}" alt="" class="img-fluid"></a>
        <div class="post-meta"><span class="date">${p.category||''}</span> <span class="mx-1">•</span> <span>${datePretty(p.date)}</span></div>
        <h2><a href="/p/${encodeURIComponent(p.slug)}">${p.title}</a></h2>
      </div>
    `).join('');

    // Admin’den seçilen trending
    const trending = all.filter(p => p.trending).sort((a,b)=> (a.trendingOrder||0) - (b.trendingOrder||0)).slice(0,5);
    const trendingHTML = trending.map((p)=>`
      <li>
        <a href="/p/${encodeURIComponent(p.slug)}">
          <h3>${p.title}</h3>
          <span class="author">${p.author||''}</span>
        </a>
      </li>
    `).join('');

    // Yapıyı üret
    container.innerHTML = `
      <div class="container" data-aos="fade-up">
        <div class="row g-5">
          <div class="col-lg-6">${leftHTML}</div>
          <div class="col-lg-4 border-start custom-border">${midsHTML}</div>
          <div class="col-lg-2">
            <div class="trending">
              <h3>Gündem</h3>
              <ul class="trending-post">${trendingHTML}</ul>
            </div>
          </div>
        </div>
      </div>`;
  }

  // Kategori sayfası: ?name= parametresi ile listele
  async function renderCategoryPage() {
    if (!document.body.classList.contains('category-page')) return;
    const params = new URL(location.href).searchParams;
    const rawName = (params.get('name') || '').trim();
    const page = Math.max(1, parseInt(params.get('page')||'1',10));
    const perPage = Math.max(1, parseInt(params.get('perPage')||'10',10));
    const h1 = document.querySelector('.page-title h1');
    if (h1) h1.textContent = rawName || 'Kategori';

    try {
      const res = await fetch(`${API}/posts?published=true`);
      const all = await res.json();
      initSearch(all);
      const filtered = all.filter(p => (p.category||'').toLowerCase() === rawName.toLowerCase());

      const grid = document.querySelector('#blog-posts .row') || document.querySelector('#blog-posts .container .row');
      if (!grid) return;
      if (!filtered.length) {
        grid.innerHTML = `<div class=\"col-12 text-center text-muted\">Bu kategoride içerik yok.</div>`;
        const pagWrap = document.getElementById('blog-pagination');
        if (pagWrap) pagWrap.style.display = 'none';
        return;
      }

      const total = filtered.length;
      const totalPages = Math.ceil(total / perPage);
      const start = (page - 1) * perPage;
      const pageItems = filtered.slice(start, start + perPage);

      const html = pageItems.map(p => `
        <div class=\"col-lg-6\">
          <article class=\"position-relative h-100\">
            <div class=\"post-img position-relative overflow-hidden\">
              <img src=\"${p.image || 'assets/img/baüdaks logo.png'}\" class=\"img-fluid\" alt=\"\">
              <span class=\"post-date\">${(p.date||'').slice(0,10)}</span>
            </div>
            <div class=\"post-content d-flex flex-column\">
              <h3 class=\"post-title\">${p.title}</h3>
              <div class=\"meta d-flex align-items-center\">
                <div class=\"d-flex align-items-center\">
                  <i class=\"bi bi-person\"></i> <span class=\"ps-2\">${p.author || 'Admin'}</span>
                </div>
                <span class=\"px-3 text-black-50\">/</span>
                <div class=\"d-flex align-items-center\">
                  <i class=\"bi bi-folder2\"></i> <span class=\"ps-2\">${p.category || ''}</span>
                </div>
              </div>
              ${p.excerpt ? `<p>${p.excerpt}</p>` : ''}
              <hr>
              <a href=\"/p/${encodeURIComponent(p.slug)}\" class=\"readmore stretched-link\"><span>Devamını Oku</span><i class=\"bi bi-arrow-right\"></i></a>
            </div>
          </article>
        </div>`).join('');

      grid.innerHTML = html;

      // Sidebar Son Yayınlar
      renderRecentWidget(rawName, all);

      const pagination = document.querySelector('#blog-pagination .d-flex ul');
      const pagWrap = document.getElementById('blog-pagination');
      if (pagination && pagWrap) {
        if (totalPages <= 1) {
          pagWrap.style.display = 'none';
        } else {
          pagWrap.style.display = '';
          const base = `category.html?name=${encodeURIComponent(rawName)}&perPage=${perPage}`;
          const prev = page > 1 ? `<li><a href=\"${base}&page=${page-1}\"><i class=\"bi bi-chevron-left\"></i></a></li>` : '';
          const next = page < totalPages ? `<li><a href=\"${base}&page=${page+1}\"><i class=\"bi bi-chevron-right\"></i></a></li>` : '';
          const numbers = Array.from({length: totalPages}, (_,i)=>{
            const n = i+1;
            const cls = n===page ? ' class=\\"active\\"' : '';
            return `<li><a href=\"${base}&page=${n}\"${cls}>${n}</a></li>`;
          }).join('');
          pagination.innerHTML = `${prev}${numbers}${next}`;
        }
      }
    } catch (e) {
      // sessiz
    }
  }

  // Site ayarlarını yükle
  loadSiteSettings();

  // Başlat
  try {
    const res = await fetch(`${API}/posts?published=true`);
    const all = await res.json();
    initSearch(all);
    await renderHome(all);
    renderTop(all);
    renderSingleIfNeeded();
    renderCategoryPage();
  } catch (e) {
    console.warn("CMS bağlanamadı", e);
  }
})();
