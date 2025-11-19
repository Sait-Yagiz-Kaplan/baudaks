(async function(){
  await AdminAuth.ensureAuth();

  const API = API_BASE;
  const $  = (s, p=document) => p.querySelector(s);
  const $$ = (s, p=document) => [...p.querySelectorAll(s)];

  $('#btnLogout')?.addEventListener('click', () => AdminAuth.logout());

  let siteData = await fetchSite();

  function fetchSite() {
    return fetch(`${API}/site`).then(r => r.json());
  }

  function showToast(message, type = 'success') {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} py-1 px-2 position-fixed top-0 start-50 translate-middle-x mt-3 shadow`; 
    alert.textContent = message;
    document.body.appendChild(alert);
    setTimeout(() => {
      alert.classList.add('opacity-0');
      setTimeout(() => alert.remove(), 200);
    }, 2500);
  }

  function joinLines(arr) {
    return Array.isArray(arr) ? arr.filter(Boolean).join('\n') : '';
  }

  function splitLines(str) {
    return (str || '')
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);
  }

  function fillAboutForm() {
    const about = siteData.about || {};
    $('#aboutWho').value = about.whoWeAre || '';
    $('#aboutHeadline').value = about.headline || '';
    $('#aboutIntro').value = about.intro || '';
    $('#aboutBullets').value = joinLines(about.bullets);
    $('#aboutImageMain').value = about.images?.main || '';
    $('#aboutImageSecondary').value = joinLines(about.images?.secondary || []);
  }

  function fillContactForm() {
    const contact = siteData.contact || {};
    $('#contactAddress').value = joinLines(contact.addressLines);
    $('#contactPhone').value = contact.phone || '';
    $('#contactEmail').value = contact.email || '';
    $('#contactMap').value = contact.mapEmbed || '';
    const socials = siteData.socials || {};
    $('#socialInstagram').value = socials.instagram || '';
    $('#socialFacebook').value = socials.facebook || '';
    $('#socialTwitter').value = socials.twitter || '';
    $('#socialLinkedin').value = socials.linkedin || '';
  }

  function renderTeamList() {
    const tbody = $('#teamRows');
    if (!tbody) return;
    const team = siteData.team || [];
    if (!team.length) {
      tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted small">Henüz ekip üyesi yok</td></tr>';
      return;
    }
    tbody.innerHTML = team.map(member => `
      <tr>
        <td>${member.name}</td>
        <td>${member.role || ''}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-secondary" data-edit-team="${member.id}">Düzenle</button>
        </td>
      </tr>
    `).join('');
  }

  function fillTeamForm(member) {
    $('#teamId').value = member?.id || '';
    $('#teamName').value = member?.name || '';
    $('#teamRole').value = member?.role || '';
    $('#teamBio').value = member?.bio || '';
    $('#teamPhoto').value = member?.photo || '';
    $('#teamInstagram').value = member?.social?.instagram || '';
    $('#teamFacebook').value = member?.social?.facebook || '';
    $('#teamTwitter').value = member?.social?.twitter || '';
    $('#teamLinkedin').value = member?.social?.linkedin || '';
  }

  function clearTeamForm() {
    fillTeamForm(null);
  }

  async function saveSite(silent = false) {
    const res = await AdminAuth.authFetch(`${API}/site`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(siteData)
    });
    if (!res.ok) {
      const err = await res.json().catch(()=>({}));
      throw new Error(err.error || 'Kaydetme hatası');
    }
    const json = await res.json();
    siteData = json.site;
    if (!silent) showToast('Değişiklikler kaydedildi');
    return siteData;
  }

  $('#aboutForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const about = siteData.about || {};
    about.whoWeAre = $('#aboutWho').value.trim();
    about.headline = $('#aboutHeadline').value.trim();
    about.intro = $('#aboutIntro').value.trim();
    about.bullets = splitLines($('#aboutBullets').value);
    about.images = about.images || {};
    about.images.main = $('#aboutImageMain').value.trim();
    about.images.secondary = splitLines($('#aboutImageSecondary').value);
    siteData.about = about;
    try {
      await saveSite();
    } catch (err) {
      alert(err.message);
    }
  });

  $('#contactForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    siteData.contact = siteData.contact || {};
    siteData.contact.addressLines = splitLines($('#contactAddress').value);
    siteData.contact.phone = $('#contactPhone').value.trim();
    siteData.contact.email = $('#contactEmail').value.trim();
    siteData.contact.mapEmbed = $('#contactMap').value.trim();
    siteData.socials = siteData.socials || {};
    siteData.socials.instagram = $('#socialInstagram').value.trim();
    siteData.socials.facebook = $('#socialFacebook').value.trim();
    siteData.socials.twitter = $('#socialTwitter').value.trim();
    siteData.socials.linkedin = $('#socialLinkedin').value.trim();
    try {
      await saveSite();
    } catch (err) {
      alert(err.message);
    }
  });

  $('#teamRows')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-edit-team]');
    if (!btn) return;
    const id = btn.getAttribute('data-edit-team');
    const member = (siteData.team || []).find(m => m.id === id);
    if (member) {
      fillTeamForm(member);
    }
  });

  $('#btnNewMember')?.addEventListener('click', () => {
    clearTeamForm();
    $('#teamName').focus();
  });

  $('#btnTeamReset')?.addEventListener('click', clearTeamForm);

  $('#btnTeamDelete')?.addEventListener('click', async () => {
    const id = $('#teamId').value;
    if (!id) return alert('Silmek için önce bir üyeyi seçin');
    if (!confirm('Bu ekip üyesi silinsin mi?')) return;
    siteData.team = (siteData.team || []).filter(m => m.id !== id);
    try {
      await saveSite();
      renderTeamList();
      clearTeamForm();
    } catch (err) {
      alert(err.message);
    }
  });

  $('#teamForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = $('#teamId').value || (self.crypto?.randomUUID ? self.crypto.randomUUID() : `team-${Date.now()}`);
    const payload = {
      id,
      name: $('#teamName').value.trim(),
      role: $('#teamRole').value.trim(),
      bio: $('#teamBio').value.trim(),
      photo: $('#teamPhoto').value.trim(),
      social: {
        instagram: $('#teamInstagram').value.trim(),
        facebook: $('#teamFacebook').value.trim(),
        twitter: $('#teamTwitter').value.trim(),
        linkedin: $('#teamLinkedin').value.trim()
      }
    };
    if (!payload.name || !payload.role) {
      alert('Ad ve görev zorunludur');
      return;
    }
    const existingIdx = (siteData.team || []).findIndex(m => m.id === id);
    if (existingIdx >= 0) {
      siteData.team[existingIdx] = payload;
    } else {
      siteData.team = siteData.team || [];
      siteData.team.push(payload);
    }
    try {
      await saveSite();
      renderTeamList();
      fillTeamForm(siteData.team.find(m => m.id === id));
    } catch (err) {
      alert(err.message);
    }
  });

  fillAboutForm();
  fillContactForm();
  renderTeamList();
  clearTeamForm();
})();
