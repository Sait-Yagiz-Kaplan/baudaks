(async function(){
  await AdminAuth.ensureAuth();

  const API = API_BASE;
  const $  = (s, p=document) => p.querySelector(s);
  const $$ = (s, p=document) => [...p.querySelectorAll(s)];

  const rows = $("#rows");
  const filterCategory = $("#filterCategory");
  const categorySelect = $("#category");
  const FIXED_CATEGORIES = ["Tırmanış","Yürüyüş","Etkinlik","Duyuru","Diğer"];
  const trendingChk = $("#trending");
  const trendingOrderInp = $("#trendingOrder");
  const sliderUrlInp = $("#sliderUrl");
  const sliderList = $("#sliderList");

  const logoutBtn = $("#btnLogout");
  logoutBtn?.addEventListener('click', () => AdminAuth.logout());

  // Listele
  async function list() {
    const q = filterCategory?.value ? `?category=${encodeURIComponent(filterCategory.value)}` : "";
    const res = await fetch(`${API}/posts${q}`);
    const data = await res.json();
    renderRows(data);
  }

  // Kategorileri sabit olarak ayarla
  function initFixedCategories() {
    if (!categorySelect || !filterCategory) return;
    categorySelect.innerHTML = FIXED_CATEGORIES.map(c => `<option>${c}</option>`).join("");
    const selVal = filterCategory.value;
    filterCategory.innerHTML = `<option value="">Tümü</option>` + FIXED_CATEGORIES.map(c => `<option${selVal===c?" selected":""}>${c}</option>`).join("");
  }

  function renderRows(items) {
    if (!rows) return;
    rows.innerHTML = items.map(p => `
      <tr>
        <td>${p.id}</td>
        <td>
          <div class="small mb-1"><a href="/single-post.html?slug=${encodeURIComponent(p.slug)}" target="_blank">${p.title}</a></div>
          <div class="text-secondary small">${p.slug}</div>
        </td>
        <td>${p.category}</td>
        <td>${p.published ? "✔️" : "—"}</td>
        <td>${p.featured ? "⭐" : ""}</td>
        <td>
          ${p.trending ? `⭐ (${p.trendingOrder ?? 0})` : "—"}
          <button class="btn btn-sm btn-outline-secondary ms-2" data-trend-toggle="${p.id}">${p.trending?"Kaldır":"Ekle"}</button>
        </td>
        <td>${p.order ?? 0}</td>
        <td class="d-flex gap-2">
          <button class="btn btn-sm btn-outline-light" data-edit="${p.id}">Düzenle</button>
          <button class="btn btn-sm btn-outline-danger" data-del="${p.id}">Sil</button>
        </td>
      </tr>
    `).join("");
  }

  // Kaydet/Güncelle
  async function createOrUpdate(e) {
    e.preventDefault();
    const payload = {
      title: $("#title")?.value.trim(),
      slug: $("#slug")?.value.trim(),
      category: $("#category")?.value,
      author: $("#author")?.value.trim() || "Admin",
      date: $("#date")?.value || new Date().toISOString().slice(0,10),
      image: $("#image")?.value.trim(),
      excerpt: $("#excerpt")?.value,
      content: $("#content")?.value,
      featured: $("#featured")?.checked,
      order: Number($("#order")?.value || 0),
      published: $("#published")?.checked,
      trending: $("#trending")?.checked,
      trendingOrder: Number($("#trendingOrder")?.value || 0)
    };
    if (!payload.title) return alert("Başlık gerekli");

    const id = $("#postId")?.value;
    try {
      if (id) {
        const res = await AdminAuth.authFetch(`${API}/posts/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('Güncelleme hatası');
      } else {
        const res = await AdminAuth.authFetch(`${API}/posts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (!res.ok) {
          const err = await res.json().catch(()=>({}));
          throw new Error(err.error || 'Kaydetme hatası');
        }
      }
    } catch (err) {
      alert(err.message || 'İstek hatası');
      return;
    }
    resetForm();
    await list();
  }

  function resetForm() {
    const postId = $("#postId");
    if (postId) postId.value = "";
    const postForm = $("#postForm");
    postForm?.reset();
    const author = $("#author");
    if (author) author.value = "Admin";
    const order = $("#order");
    if (order) order.value = "0";
    const published = $("#published");
    if (published) published.checked = true;
  }

  // Tablo butonları
  rows?.addEventListener("click", async (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    const idEdit = target.getAttribute("data-edit");
    const idDel  = target.getAttribute("data-del");
    const idTrend = target.getAttribute("data-trend-toggle");

    if (idEdit) {
      const res = await fetch(`${API}/posts`);
      const data = await res.json();
      const p = data.find(x => String(x.id) === String(idEdit));
      if (!p) return;
      $("#postId").value = p.id;
      $("#title").value = p.title;
      $("#slug").value = p.slug || "";
      const chosen = FIXED_CATEGORIES.includes(p.category) ? p.category : "Diğer";
      categorySelect.value = chosen;
      $("#author").value = p.author || "Admin";
      $("#date").value = (p.date || "").slice(0,10);
      $("#image").value = p.image || "";
      $("#excerpt").value = p.excerpt || "";
      $("#content").value = p.content || "";
      $("#featured").checked = !!p.featured;
      $("#order").value = p.order ?? 0;
      $("#published").checked = !!p.published;
      if (trendingChk) trendingChk.checked = !!p.trending;
      if (trendingOrderInp) trendingOrderInp.value = p.trendingOrder ?? 0;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (idDel) {
      if (!confirm("Silinsin mi?")) return;
      const res = await AdminAuth.authFetch(`${API}/posts/${idDel}`, { method: "DELETE" });
      if (!res.ok) {
        alert("Silme hatası");
      }
      await list();
    }

    if (idTrend) {
      const resAll = await fetch(`${API}/posts`);
      const data = await resAll.json();
      const p = data.find(x => String(x.id) === String(idTrend));
      if (!p) return;
      const body = { trending: !p.trending };
      if (!p.trending) {
        const input = prompt("Trend sırası (küçük sayılar üstte)", p.trendingOrder ?? 0);
        if (input !== null) body.trendingOrder = Number(input) || 0;
      }
      const r = await AdminAuth.authFetch(`${API}/posts/${p.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (!r.ok) alert('Trend güncellenemedi');
      await list();
    }
  });

  // Upload
  $("#btnUpload")?.addEventListener("click", () => $("#fileInput")?.click());
  $("#fileInput")?.addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const fd = new FormData();
    fd.append("file", f);
    const res = await AdminAuth.authFetch(`${API}/upload`, { method: "POST", body: fd });
    if (!res.ok) return alert("Yükleme hatası");
    const json = await res.json();
    $("#image").value = json.url;
  });

  // Form & filtre
  $("#postForm")?.addEventListener("submit", createOrUpdate);
  $("#btnReset")?.addEventListener("click", resetForm);
  $("#btnReload")?.addEventListener("click", list);
  filterCategory?.addEventListener("change", list);

  // Başlangıç
  initFixedCategories();
  list();

  // Slider yönetimi
  async function loadSlider() {
    if (!sliderList) return;
    try {
      const r = await fetch(`${API}/slider`);
      const list = await r.json();
      sliderList.innerHTML = (list||[]).map(url => `
        <div class="col-md-3 col-6">
          <div class="position-relative border rounded overflow-hidden">
            <img src="${url}" class="img-fluid" style="height:120px;object-fit:cover;width:100%">
            <button class="btn btn-sm btn-danger position-absolute top-0 end-0 m-1" data-del-slide="${encodeURIComponent(url)}">Sil</button>
          </div>
          <div class="small text-muted mt-1 text-truncate" title="${url}">${url}</div>
        </div>
      `).join("");
    } catch (err) {
      console.warn('slider yüklenemedi', err);
    }
  }

  if (sliderList) {
    document.getElementById('btnSliderUpload')?.addEventListener('click', ()=> document.getElementById('sliderFile')?.click());
    document.getElementById('sliderFile')?.addEventListener('change', async (e)=>{
      const f = e.target.files?.[0];
      if (!f) return;
      const fd = new FormData();
      fd.append('file', f);
      const res = await AdminAuth.authFetch(`${API}/upload`, { method: 'POST', body: fd });
      if (!res.ok) return alert('Yükleme hatası');
      const json = await res.json();
      if (sliderUrlInp) sliderUrlInp.value = json.url;
    });
    document.getElementById('btnSliderAdd')?.addEventListener('click', async ()=>{
      const url = sliderUrlInp?.value.trim();
      if (!url) return;
      const r = await AdminAuth.authFetch(`${API}/slider`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      if (!r.ok) return alert('Eklenemedi');
      sliderUrlInp.value = '';
      await loadSlider();
    });
    sliderList.addEventListener('click', async (event)=>{
      const btn = event.target.closest('[data-del-slide]');
      if (!btn) return;
      const url = decodeURIComponent(btn.getAttribute('data-del-slide'));
      if (!confirm('Silinsin mi?')) return;
      const r = await AdminAuth.authFetch(`${API}/slider?url=${encodeURIComponent(url)}`, { method: 'DELETE' });
      if (!r.ok) return alert('Silinemedi');
      await loadSlider();
    });
    loadSlider();
  }
})();
