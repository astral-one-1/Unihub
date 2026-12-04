/* UniHub API client: same-origin Django session authentication. */
window.UniHubAPI = (() => {
  const base = '/api/';
  function csrfToken() {
    const item = document.cookie.split('; ').find(row => row.startsWith('csrftoken='));
    return item ? decodeURIComponent(item.split('=').slice(1).join('=')) : '';
  }
  async function request(resource, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const headers = new Headers(options.headers || {});
    headers.set('Accept', 'application/json');
    if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) headers.set('X-CSRFToken', csrfToken());
    const response = await fetch(base + resource.replace(/^\/+/, ''), {
      ...options, method, headers, credentials: 'same-origin'
    });
    if (response.status === 401 || response.status === 403) {
      const body = await response.text();
      throw new Error(body || 'Ushbu amal uchun ruxsat yo‘q.');
    }
    if (!response.ok) {
      const body = await response.text();
      throw new Error(body || `API xatosi: ${response.status}`);
    }
    if (response.status === 204) return null;
    return response.json();
  }
  return {
    get: resource => request(resource),
    post: (resource, data) => request(resource, { method: 'POST', body: JSON.stringify(data) }),
    postForm: (resource, formData) => request(resource, { method: 'POST', body: formData }),
    patchForm: (resource, formData) => request(resource, { method: 'PATCH', body: formData }),
    patch: (resource, data) => request(resource, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: resource => request(resource, { method: 'DELETE' }),
    uploadAvatar: file => {
      const formData = new FormData();
      formData.append('avatar', file);
      return fetch('/accounts/avatar/', {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'X-CSRFToken': csrfToken() },
        body: formData,
        credentials: 'same-origin'
      }).then(async response => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.detail || 'Rasmni yuklashda xatolik yuz berdi.');
        return data;
      });
    },
    me: () => fetch('/accounts/me/', { credentials: 'same-origin' }).then(r => {
      if (!r.ok) throw new Error('Sessiya topilmadi');
      return r.json();
    })
  };
})();
