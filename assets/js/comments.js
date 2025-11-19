(function(){
  if (!document.body.classList.contains('single-post-page')) return;

  const article = document.querySelector('#blog-details .article');
  const postIdInput = document.getElementById('postIdHidden');
  const commentsWrap = document.getElementById('dynamic-comments');
  const countEl = document.querySelector('.comments-count');
  const form = document.getElementById('commentForm');
  const nameInput = document.getElementById('commentName');
  const emailInput = document.getElementById('commentEmail');
  const messageInput = document.getElementById('commentMessage');

  if (!article || !postIdInput || !commentsWrap || !form) return;

  const postSlug = new URL(location.href).searchParams.get('slug') || (location.pathname.match(/\/p\/(.+)$/) || [])[1] || '';

  async function loadPost() {
    if (!postSlug) return;
    try {
      const res = await fetch(`/api/posts/${encodeURIComponent(postSlug)}`);
      if (!res.ok) return;
      const post = await res.json();
      postIdInput.value = post.id;
      await loadComments(post.id);
    } catch (err) {
      console.warn('post yüklenemedi', err);
    }
  }

  async function loadComments(postId) {
    try {
      const res = await fetch(`/api/posts/${postId}/comments`);
      if (!res.ok) throw new Error('yorum alınamadı');
      const list = await res.json();
      renderComments(list);
    } catch (err) {
      console.warn('Yorum listesi alınamadı', err);
    }
  }

  function renderComments(list) {
    if (!Array.isArray(list) || !list.length) {
      commentsWrap.innerHTML = '<p class="text-muted small">Henüz yorum yok.</p>';
      if (countEl) countEl.textContent = '0 Yorum';
      return;
    }
    if (countEl) countEl.textContent = `${list.length} Yorum`;
    commentsWrap.innerHTML = list.map(comment => `
      <div class="comment">
        <div class="d-flex">
          <div class="comment-img"><img src="assets/img/baüdaks logo.png" alt="Baüdaks"></div>
          <div>
            <h5>${comment.name}</h5>
            <time>${new Date(comment.createdAt).toLocaleString()}</time>
            <p>${comment.message}</p>
          </div>
        </div>
      </div>
    `).join('');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!postIdInput.value) {
      alert('Gönderi bilgisi alınamadı.');
      return;
    }
    const payload = {
      postId: Number(postIdInput.value),
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      message: messageInput.value.trim()
    };
    if (!payload.name || !payload.email || !payload.message) {
      alert('Lütfen tüm alanları doldurun.');
      return;
    }
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Yorum gönderilemedi');
      }
      const json = await res.json();
      nameInput.value = '';
      emailInput.value = '';
      messageInput.value = '';
      await loadComments(payload.postId);
      alert('Yorumunuz alındı, teşekkürler!');
    } catch (err) {
      console.error(err);
      alert(err.message || 'Yorum gönderilirken bir hata oluştu.');
    }
  });

  loadPost();
})();
