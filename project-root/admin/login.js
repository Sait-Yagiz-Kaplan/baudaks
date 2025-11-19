(async function(){
  const form = document.getElementById('loginForm');
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');

  async function checkExistingSession() {
    const token = AdminAuth.getToken();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/session`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        location.href = './posts.html';
      } else {
        AdminAuth.clearToken();
      }
    } catch (_) {
      AdminAuth.clearToken();
    }
  }

  await checkExistingSession();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      return;
    }

    const payload = {
      username: usernameInput.value.trim(),
      password: passwordInput.value
    };

    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        form.classList.add('was-validated');
        alert('Giriş başarısız. Bilgileri kontrol edin.');
        return;
      }
      const data = await res.json();
      AdminAuth.setToken(data.token);
      location.href = './posts.html';
    } catch (err) {
      console.error(err);
      alert('Sunucuya bağlanırken bir sorun oluştu.');
    }
  });
})();
