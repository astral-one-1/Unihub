/* UniHub Shared UI, Navigation, Theme, Modals & Helpers */
const UI = {
  getRootPath() { return '/'; },

  initTheme() {
    const saved = localStorage.getItem('unihub_theme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);
  },

  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('unihub_theme', next);
    const icon = document.getElementById('theme-icon');
    if (icon) {
      icon.setAttribute('data-lucide', next === 'dark' ? 'sun' : 'moon');
      if (window.lucide) lucide.createIcons();
    }
  },

  toast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    const icon = document.createElement('i');
    icon.setAttribute('data-lucide', type === 'danger' ? 'alert-circle' : type === 'warning' ? 'alert-triangle' : 'check-circle-2');
    icon.style.width = '18px';
    icon.style.height = '18px';
    const text = document.createElement('span');
    text.textContent = String(message ?? '');
    el.append(icon, text);
    container.appendChild(el);
    if (window.lucide) lucide.createIcons();
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      el.style.transition = '0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3200);
  },

  getInitials(name) {
    if (!name) return 'UH';
    return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
  },

  renderAvatar(user, sizeClass = '') {
    if (!user) return `<div class="avatar ${sizeClass}">UH</div>`;
    const color = /^#[0-9A-F]{6}$/i.test(user.avatar_border_color || '') ? user.avatar_border_color : '';
    const ringStyle = color ? `style="--avatar-ring-color:${color};border:3px solid ${color};box-shadow:0 0 0 2px var(--surface),0 0 0 4px ${color};"` : '';
    if (user.avatar) {
      return `<img src="${user.avatar}" alt="${user.full_name || 'Avatar'}" class="avatar ${sizeClass}" ${ringStyle}>`;
    }
    return `<div class="avatar ${sizeClass}" ${ringStyle}>${this.getInitials(user.full_name)}</div>`;
  },

  getAvatarColorHue(hex) {
    const value = hex.replace('#', '');
    const r = parseInt(value.slice(0, 2), 16) / 255;
    const g = parseInt(value.slice(2, 4), 16) / 255;
    const b = parseInt(value.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;
    if (delta === 0) return 0;
    let hue;
    if (max === r) hue = ((g - b) / delta) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
    return (hue * 60 + 360) % 360;
  },

  getAvatarColors() {
    const rainbowColors = [
      '#FF1744', '#FF5252', '#FF3D00', '#FF9100', '#FFC400',
      '#FFEA00', '#C6FF00', '#76FF03', '#00E676', '#00BFA5',
      '#00E5FF', '#00B0FF', '#2979FF', '#3D5AFE', '#651FFF',
      '#7C4DFF', '#D500F9', '#E040FB', '#F50057'
    ];
    let customColors = [];
    try {
      customColors = JSON.parse(localStorage.getItem('unihub_avatar_custom_colors') || '[]');
    } catch (error) {
      customColors = [];
    }
    const validColors = [...rainbowColors, ...(Array.isArray(customColors) ? customColors : [])]
      .filter(color => typeof color === 'string' && /^#[0-9A-F]{6}$/i.test(color))
      .map(color => color.toUpperCase());
    return [...new Set(validColors)].sort((a, b) => this.getAvatarColorHue(a) - this.getAvatarColorHue(b));
  },

  renderAvatarColorPicker(user) {
    const selected = (user && user.avatar_border_color || '').toUpperCase();
    const colors = this.getAvatarColors();
    if (selected && /^#[0-9A-F]{6}$/.test(selected) && !colors.includes(selected)) colors.push(selected);
    return `<section class="card mt-3 avatar-color-card">
      <div class="card-header"><span class="card-title">Avatar ranglari</span><span class="text-muted text-sm">Kamalak tartibida</span></div>
      <p class="text-muted text-sm mb-3">Avatar chegarasi rangini tanlang. Tanlov akkauntingizda saqlanadi.</p>
      <div class="avatar-color-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(30px,34px));gap:12px;max-width:100%;align-items:center;">
        ${colors.map((color, index) => `
        <button type="button" class="avatar-color-option ${selected === color ? 'active' : ''}" style="--swatch:${color};display:inline-flex;width:34px;height:34px;min-width:34px;min-height:34px;padding:0;align-items:center;justify-content:center;border-radius:50%;border:3px solid var(--surface,#fff);background:${color};color:#fff;cursor:pointer;box-shadow:0 0 0 1px ${color};" aria-label="${color} rang" title="${color}" onclick="UI.setAvatarBorderColor('${color}')">
          ${selected === color ? '<i data-lucide="check"></i>' : ''}
        </button>`).join('')}
      </div>
      <div class="avatar-color-custom mt-3" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <label for="avatar-custom-color" class="text-sm fw-600">Yangi rang:</label>
        <input id="avatar-custom-color" type="color" value="#6750A4" aria-label="Yangi avatar rangini tanlash" style="width:46px;height:38px;padding:3px;border:1px solid var(--border);border-radius:8px;background:var(--surface);cursor:pointer;">
        <button type="button" class="btn btn-secondary btn-sm" onclick="UI.addAvatarCustomColor()">+ Rang qo‘shish</button>
      </div>
      <button type="button" class="btn btn-ghost btn-sm mt-2" onclick="UI.setAvatarBorderColor('')">Rangni olib tashlash</button>
    </section>`;
  },

  addAvatarCustomColor() {
    const input = document.getElementById('avatar-custom-color');
    const color = (input && input.value || '').toUpperCase();
    if (!/^#[0-9A-F]{6}$/.test(color)) {
      this.toast('Rang kodi noto‘g‘ri', 'danger');
      return;
    }
    const colors = this.getAvatarColors();
    if (colors.includes(color)) {
      this.toast('Bu rang palitrada mavjud', 'warning');
      return;
    }
    let customColors = [];
    try {
      customColors = JSON.parse(localStorage.getItem('unihub_avatar_custom_colors') || '[]');
    } catch (error) {
      customColors = [];
    }
    customColors = Array.isArray(customColors) ? customColors : [];
    customColors.push(color);
    localStorage.setItem('unihub_avatar_custom_colors', JSON.stringify(customColors));
    if (window.StudentApp && StudentApp.user) StudentApp.renderProfile();
    else if (window.TutorApp && TutorApp.user) TutorApp.renderProfile();
    this.toast('Yangi rang palitraga qo‘shildi');
  },

  async setAvatarBorderColor(color) {
    try {
      const csrf = document.cookie.split('; ').find(row => row.startsWith('csrftoken='))?.split('=')[1] || '';
      const response = await fetch('/accounts/avatar-color/', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': decodeURIComponent(csrf) },
        body: JSON.stringify({ color })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || 'Rangni saqlashda xatolik');
      const current = Store.getCurrentUser();
      if (current) current.avatar_border_color = result.avatar_border_color;
      if (window.UNIHUB_SERVER_USER) window.UNIHUB_SERVER_USER.avatar_border_color = result.avatar_border_color;
      if (window.StudentApp && StudentApp.user) {
        StudentApp.user.avatar_border_color = result.avatar_border_color;
        StudentApp.renderProfile();
      } else if (window.TutorApp && TutorApp.user) {
        TutorApp.user.avatar_border_color = result.avatar_border_color;
        TutorApp.renderProfile();
      } else {
        location.reload();
      }
      this.toast(color ? 'Avatar rangi saqlandi' : 'Avatar rangi olib tashlandi');
    } catch (error) {
      this.toast(error.message || 'Rangni saqlashda xatolik', 'danger');
    }
  },

  roleLabel(role) {
    return role === 'admin' ? 'Administrator' : role === 'tutor' ? 'Tyutor' : 'Talaba';
  },

  statusBadge(status) {
    const map = {
      approved: ['Tasdiqlangan', 'badge-success'],
      pending: ['Ko‘rib chiqilmoqda', 'badge-warning'],
      rejected: ['Rad etilgan', 'badge-danger'],
      info_requested: ['Qo‘shimcha ma’lumot so‘ralgan', 'badge-primary'],
      published: ['Faol (Ochiq)', 'badge-success'],
      closed: ['Yopilgan', 'badge-neutral'],
      active: ['Faol', 'badge-success'],
      inactive: ['Nofaol', 'badge-danger']
    };
    const [label, cls] = map[status] || [status, 'badge-neutral'];
    return `<span class="badge ${cls}">${label}</span>`;
  },

  requireAuth(expectedRole = null) {
    this.initTheme();
    const user = Store.getCurrentUser();
    const root = this.getRootPath();
    if (!user) {
      window.location.href = `${root}login.html`;
      return null;
    }
    if (expectedRole && user.role !== expectedRole) {
      window.location.href = `${root}${user.role}/dashboard.html`;
      return null;
    }
    return user;
  },

  getNavItems(role) {
    const root = this.getRootPath();
    if (role === 'admin') {
      return [
        { section: 'Asosiy boshqaruv' },
        { id: 'dashboard', label: 'Admin Dashboard', icon: 'layout-dashboard', href: `${root}admin/dashboard.html` },
        { id: 'tutors', label: 'Tyutorlar boshqaruvi', icon: 'user-check', href: `${root}admin/tutors.html` },
        { id: 'groups', label: 'Guruhlar boshqaruvi', icon: 'layers', href: `${root}admin/groups.html` },
        { id: 'students', label: 'Talabalar umumiy ko‘rinishi', icon: 'users', href: `${root}admin/students.html` },
        { section: 'Monitoring va tahlil' },
        { id: 'activity', label: 'Tyutor faolligi monitoringi', icon: 'activity', href: `${root}admin/activity.html` },
        { id: 'reports', label: 'Hisobotlar va statistika', icon: 'bar-chart-3', href: `${root}admin/reports.html` },
        { section: 'Tizim' },
        { id: 'notifications', label: 'Bildirishnomalar', icon: 'bell', href: `${root}admin/settings.html#notifications` },
        { id: 'profile', label: 'Admin profili', icon: 'user-cog', href: `${root}admin/settings.html#profile` },
        { id: 'settings', label: 'Sozlamalar', icon: 'settings', href: `${root}admin/settings.html` }
      ];
    }
    if (role === 'tutor') {
      return [
        { section: 'Asosiy' },
        { id: 'dashboard', label: 'Tyutor Dashboard', icon: 'layout-dashboard', href: `${root}tutor/dashboard.html` },
        { id: 'groups', label: 'Mening guruhlarim', icon: 'layers', href: `${root}tutor/groups.html` },
        { id: 'students', label: 'Talabalar boshqaruvi', icon: 'users', href: `${root}tutor/students.html` },
        { section: 'So‘rov va arizalar' },
        { id: 'surveys', label: 'So‘rovnomalar', icon: 'clipboard-list', href: `${root}tutor/surveys.html` },
        { id: 'applications', label: 'Arizalarni ko‘rib chiqish', icon: 'file-check-2', href: `${root}tutor/applications.html` },
        { id: 'reports', label: 'Excel hisobotlar', icon: 'file-spreadsheet', href: `${root}tutor/reports.html` },
        { section: 'Talabalar hayoti' },
        { id: 'activity', label: 'Talabalar faolligi', icon: 'sparkles', href: `${root}tutor/students.html#activity` },
        { id: 'startups', label: 'Startap loyihalar', icon: 'rocket', href: `${root}tutor/students.html#startups` },
        { id: 'chat', label: 'Ichki xabarlar (Chat)', icon: 'message-square', href: `${root}tutor/chat.html` },
        { section: 'Shaxsiy' },
        { id: 'notifications', label: 'Bildirishnomalar', icon: 'bell', href: `${root}tutor/profile.html#notifications` },
        { id: 'profile', label: 'Tyutor profili', icon: 'user', href: `${root}tutor/profile.html` },
        { id: 'settings', label: 'Sozlamalar', icon: 'settings', href: `${root}tutor/profile.html#settings` }
      ];
    }
    return [
      { section: 'Asosiy' },
      { id: 'dashboard', label: 'Talaba Dashboard', icon: 'layout-dashboard', href: `${root}student/dashboard.html` },
      { id: 'profile', label: 'Mening profilim', icon: 'user', href: `${root}student/profile.html` },
      { id: 'group', label: 'Mening guruhim', icon: 'users', href: `${root}student/group.html` },
      { section: 'Faollik va loyihalar' },
      { id: 'surveys', label: 'So‘rov va arizalar', icon: 'clipboard-check', href: `${root}student/surveys.html` },
      { id: 'social', label: 'Ijtimoiy faollik', icon: 'award', href: `${root}student/social.html` },
      { id: 'startups', label: 'Startap loyihalar', icon: 'rocket', href: `${root}student/startups.html` },
      { section: 'Tarmoq va aloqa' },
      { id: 'feed', label: 'Talabalar lentasi', icon: 'newspaper', href: `${root}student/feed.html` },
      { id: 'following', label: 'Obunalar (Following)', icon: 'user-plus', href: `${root}student/feed.html#following` },
      { id: 'chat', label: 'Ichki xabarlar (Chat)', icon: 'message-square', href: `${root}student/chat.html` },
      { section: 'Shaxsiy' },
      { id: 'notifications', label: 'Bildirishnomalar', icon: 'bell', href: `${root}student/settings.html#notifications` },
      { id: 'settings', label: 'Sozlamalar', icon: 'settings', href: `${root}student/settings.html` }
    ];
  },

  renderShell(activePageId, contentHtml) {
    const user = Store.getCurrentUser();
    if (!user) return;
    const root = this.getRootPath();
    const db = Store.get();
    const navItems = this.getNavItems(user.role);
    const unreadNotifs = db.notifications.filter(n => !n.read && (n.role === 'all' || n.role === user.role)).length;
    const unreadMsgs = db.messages.filter(m => m.to === user.id && !m.read).length;
    const isCollapsed = localStorage.getItem('unihub_sidebar_collapsed') === 'true';
    const theme = document.documentElement.getAttribute('data-theme') || 'light';

    const navHtml = navItems.map(item => {
      if (item.section) {
        return `<div class="nav-section-title">${item.section}</div>`;
      }
      const isActive = item.id === activePageId;
      let badge = '';
      if (item.id === 'chat' && unreadMsgs > 0) badge = `<span class="nav-badge">${unreadMsgs}</span>`;
      if (item.id === 'notifications' && unreadNotifs > 0) badge = `<span class="nav-badge">${unreadNotifs}</span>`;
      return `
        <a href="${item.href}" class="nav-item ${isActive ? 'active' : ''}" data-nav-id="${item.id}">
          <i data-lucide="${item.icon}"></i>
          <span class="nav-label">${item.label}</span>
          ${badge}
        </a>
      `;
    }).join('');

    const profileHref = user.role === 'admin' ? `${root}admin/settings.html#profile` :
                        user.role === 'tutor' ? `${root}tutor/profile.html` : `${root}student/profile.html`;
    const settingsHref = user.role === 'admin' ? `${root}admin/settings.html` :
                         user.role === 'tutor' ? `${root}tutor/profile.html#settings` : `${root}student/settings.html`;
    const notifHref = user.role === 'admin' ? `${root}admin/settings.html#notifications` :
                      user.role === 'tutor' ? `${root}tutor/profile.html#notifications` : `${root}student/settings.html#notifications`;

    document.body.innerHTML = `
      <div class="app-shell ${isCollapsed ? 'sidebar-collapsed' : ''}" id="app-shell">
        <div class="sidebar-backdrop" onclick="UI.toggleMobileSidebar()"></div>
        <aside class="sidebar">
          <div class="sidebar-header">
            <a href="${root}${user.role}/dashboard.html" class="brand-logo">
              <div class="brand-icon"><i data-lucide="graduation-cap" style="width:20px;height:20px;"></i></div>
              <span class="brand-text">UniHub</span>
            </a>
            <button class="sidebar-toggle-btn" title="Yon panelni yig‘ish" onclick="UI.toggleSidebar()">
              <i data-lucide="panel-left-close" style="width:17px;height:17px;"></i>
            </button>
          </div>

          <div class="sidebar-user-card">
            ${this.renderAvatar(user)}
            <div class="sidebar-user-info">
              <div class="sidebar-user-name">${user.full_name}</div>
              <span class="sidebar-user-role">${this.roleLabel(user.role)}</span>
            </div>
          </div>

          <nav class="sidebar-nav">${navHtml}</nav>

          <div class="sidebar-footer">
            <button class="logout-btn" onclick="UI.handleLogout()">
              <i data-lucide="log-out" style="width:18px;height:18px;"></i>
              <span class="nav-label">Tizimdan chiqish</span>
            </button>
          </div>
        </aside>

        <div class="main-wrapper">
          <header class="topbar">
            <div class="topbar-left">
              <button class="mobile-menu-btn" onclick="UI.toggleMobileSidebar()">
                <i data-lucide="menu" style="width:20px;height:20px;"></i>
              </button>
              <div class="global-search">
                <i data-lucide="search"></i>
                <input type="text" id="global-search-input" placeholder="Talaba, guruh, startap yoki so‘rovnoma qidirish..." oninput="UI.handleGlobalSearch(this.value)">
                <div class="search-results-dropdown" id="global-search-results"></div>
              </div>
            </div>

            <div class="topbar-right">
              <button class="icon-btn" title="Mavzuni almashtirish (Yorug‘ / Tungi)" onclick="UI.toggleTheme()">
                <i id="theme-icon" data-lucide="${theme === 'dark' ? 'sun' : 'moon'}" style="width:18px;height:18px;"></i>
              </button>

              <div class="dropdown-wrapper">
                <button class="icon-btn" title="Bildirishnomalar" onclick="UI.toggleDropdown('notif-dropdown')">
                  <i data-lucide="bell" style="width:18px;height:18px;"></i>
                  ${unreadNotifs > 0 ? '<span class="notif-dot"></span>' : ''}
                </button>
                <div class="dropdown-menu" id="notif-dropdown" style="min-width:300px;padding:10px;">
                  <div class="flex-between mb-2" style="padding:0 4px;">
                    <span class="fw-700 text-sm">Bildirishnomalar (${unreadNotifs})</span>
                    <button class="text-sm" style="color:var(--primary);font-weight:600;" onclick="UI.markAllNotifsRead()">O‘qilgan deb belgilash</button>
                  </div>
                  <div id="topbar-notif-list">
                    ${db.notifications.filter(n => n.role === 'all' || n.role === user.role).slice(0, 4).map(n => `
                      <div style="padding:8px 10px;border-radius:8px;background:${n.read ? 'transparent' : 'var(--primary-light)'};margin-bottom:4px;">
                        <div class="fw-600 text-sm">${n.title}</div>
                        <div class="text-muted" style="font-size:12px;">${n.text}</div>
                        <div class="text-muted" style="font-size:11px;margin-top:2px;">${n.time}</div>
                      </div>
                    `).join('')}
                  </div>
                  <a href="${notifHref}" class="btn btn-secondary btn-sm" style="width:100%;margin-top:6px;">Barchasini ko‘rish</a>
                </div>
              </div>

              <div class="dropdown-wrapper">
                <button class="profile-trigger" onclick="UI.toggleDropdown('profile-dropdown')">
                  ${this.renderAvatar(user, 'avatar-sm')}
                  <span class="fw-600 text-sm" style="max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${user.full_name.split(' ')[0]}</span>
                  <i data-lucide="chevron-down" style="width:15px;height:15px;color:var(--text-secondary);"></i>
                </button>
                <div class="dropdown-menu" id="profile-dropdown">
                  <div style="padding:8px 12px;border-bottom:1px solid var(--border-light);margin-bottom:4px;">
                    <div class="fw-600 text-sm">${user.full_name}</div>
                    <div class="text-muted" style="font-size:11.5px;">${this.roleLabel(user.role)}</div>
                  </div>
                  <a href="${profileHref}" class="dropdown-item"><i data-lucide="user" style="width:16px;height:16px;"></i> Profil</a>
                  <a href="${settingsHref}" class="dropdown-item"><i data-lucide="settings" style="width:16px;height:16px;"></i> Sozlamalar</a>
                  <button class="dropdown-item" style="color:var(--danger);" onclick="UI.handleLogout()"><i data-lucide="log-out" style="width:16px;height:16px;"></i> Chiqish</button>
                </div>
              </div>
            </div>
          </header>

          <main class="page-content">
            ${contentHtml}
          </main>
        </div>
      </div>
    `;

    if (window.lucide) lucide.createIcons();
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.dropdown-wrapper')) {
        document.querySelectorAll('.dropdown-menu.open').forEach(el => el.classList.remove('open'));
      }
      if (!e.target.closest('.global-search')) {
        const res = document.getElementById('global-search-results');
        if (res) res.classList.remove('open');
      }
    });
  },

  toggleSidebar() {
    const shell = document.getElementById('app-shell');
    if (!shell) return;
    shell.classList.toggle('sidebar-collapsed');
    localStorage.setItem('unihub_sidebar_collapsed', shell.classList.contains('sidebar-collapsed'));
  },

  toggleMobileSidebar() {
    const shell = document.getElementById('app-shell');
    if (shell) shell.classList.toggle('mobile-open');
  },

  toggleDropdown(id) {
    const target = document.getElementById(id);
    document.querySelectorAll('.dropdown-menu.open').forEach(el => {
      if (el.id !== id) el.classList.remove('open');
    });
    if (target) target.classList.toggle('open');
  },

  markAllNotifsRead() {
    const db = Store.get();
    db.notifications.forEach(n => n.read = true);
    Store.save(db);
    this.toast('Barcha bildirishnomalar o‘qilgan deb belgilandi');
    location.reload();
  },

  handleLogout() {
    const csrf = document.cookie.split('; ').find(row => row.startsWith('csrftoken='))?.split('=')[1] || '';
    fetch('/accounts/logout/', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'X-CSRFToken': csrf }
    }).finally(() => { window.location.href = '/login.html'; });
  },

  handleGlobalSearch(query) {
    const box = document.getElementById('global-search-results');
    if (!box) return;
    const q = query.trim().toLowerCase();
    if (!q) {
      box.classList.remove('open');
      return;
    }
    const db = Store.get();
    const user = Store.getCurrentUser();
    const root = this.getRootPath();
    const results = [];

    db.users.filter(u => u.role === 'student' && u.full_name.toLowerCase().includes(q)).slice(0, 3).forEach(s => {
      const grp = Store.getGroupById(s.group_id);
      const href = user.role === 'admin' ? `${root}admin/students.html` :
                   user.role === 'tutor' ? `${root}tutor/students.html` : `${root}student/feed.html`;
      results.push({ title: s.full_name, sub: `Talaba • ${grp ? grp.name : ''}`, href });
    });

    db.groups.filter(g => g.name.toLowerCase().includes(q) || g.direction.toLowerCase().includes(q)).slice(0, 2).forEach(g => {
      const href = user.role === 'admin' ? `${root}admin/groups.html` :
                   user.role === 'tutor' ? `${root}tutor/groups.html` : `${root}student/group.html`;
      results.push({ title: g.name, sub: g.direction, href });
    });

    db.startups.filter(st => st.title.toLowerCase().includes(q)).slice(0, 2).forEach(st => {
      const href = user.role === 'student' ? `${root}student/startups.html` :
                   user.role === 'tutor' ? `${root}tutor/students.html#startups` : `${root}admin/reports.html`;
      results.push({ title: st.title, sub: 'Startap loyiha', href });
    });

    if (results.length === 0) {
      box.innerHTML = `<div style="padding:14px;text-align:center;" class="text-muted text-sm">Hech narsa topilmadi</div>`;
    } else {
      box.innerHTML = results.map(r => `
        <a href="${r.href}" class="search-result-item">
          <div>
            <div class="fw-600 text-sm">${r.title}</div>
            <div class="text-muted" style="font-size:11.5px;">${r.sub}</div>
          </div>
          <i data-lucide="arrow-up-right" style="width:15px;height:15px;color:var(--primary);"></i>
        </a>
      `).join('');
    }
    box.classList.add('open');
    if (window.lucide) lucide.createIcons();
  },

  openModal(modalId) {
    const m = document.getElementById(modalId);
    if (m) m.classList.add('open');
  },

  closeModal(modalId) {
    const m = document.getElementById(modalId);
    if (m) m.classList.remove('open');
  },

  readFileAsDataURL(file, callback) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => callback(e.target.result);
    reader.readAsDataURL(file);
  }
};
