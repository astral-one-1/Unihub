const AdminApp = {
  init(page) {
    this.user = UI.requireAuth('admin');
    if (!this.user) return;
    const routes = {
      dashboard: () => this.renderDashboard(),
      tutors: () => this.renderTutors(),
      groups: () => this.renderGroups(),
      students: () => this.renderStudents(),
      activity: () => this.renderActivity(),
      reports: () => this.renderReports(),
      settings: () => this.renderSettings()
    };
    (routes[page] || routes.dashboard)();
  },

  async renderDashboard() {
    const db = Store.get();
    const students = db.users.filter(u => u.role === 'student');
    const tutors = db.users.filter(u => u.role === 'tutor');
    let sharedSurveys = [];
    let sharedSubmissions = [];
    try {
      const [surveyResponse, submissionResponse] = await Promise.all([
        UniHubAPI.get('surveys/'), UniHubAPI.get('submissions/')
      ]);
      sharedSurveys = Array.isArray(surveyResponse) ? surveyResponse : (surveyResponse.results || []);
      sharedSubmissions = Array.isArray(submissionResponse) ? submissionResponse : (submissionResponse.results || []);
    } catch (error) {
      console.error('Umumiy so‘rovnomalarni yuklashda xatolik:', error);
    }
    const activeSurveys = sharedSurveys.filter(s => s.status === 'published');

    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Administrator Boshqaruv Paneli</h1>
          <p class="page-subtitle">Sun’iy intellekt va raqamli texnologiyalar fakulteti umumiy ko‘rsatkichlari</p>
        </div>
        <div class="header-actions">
          <a href="tutors.html" class="btn btn-primary"><i data-lucide="user-plus"></i> Tyutor qo‘shish</a>
          <a href="groups.html" class="btn btn-secondary"><i data-lucide="plus"></i> Yangi guruh</a>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div>
            <div class="stat-label">Jami talabalar</div>
            <div class="stat-value">${students.length}</div>
            <div class="stat-meta"><i data-lucide="trending-up" style="width:14px;height:14px;"></i> 100% tizimga ulangan</div>
          </div>
          <div class="stat-icon"><i data-lucide="users"></i></div>
        </div>
        <div class="stat-card">
          <div>
            <div class="stat-label">Jami tyutorlar</div>
            <div class="stat-value">${tutors.length}</div>
            <div class="stat-meta">${tutors.filter(t => t.status === 'active').length} nafar faol tyutor</div>
          </div>
          <div class="stat-icon success"><i data-lucide="user-check"></i></div>
        </div>
        <div class="stat-card">
          <div>
            <div class="stat-label">Jami guruhlar</div>
            <div class="stat-value">${db.groups.length}</div>
            <div class="stat-meta">3 ta ta’lim yo‘nalishi</div>
          </div>
          <div class="stat-icon navy"><i data-lucide="layers"></i></div>
        </div>
        <div class="stat-card">
          <div>
            <div class="stat-label">Faol so‘rovnomalar</div>
            <div class="stat-value">${activeSurveys.length}</div>
            <div class="stat-meta">${sharedSubmissions.length} ta javob kelib tushgan</div>
          </div>
          <div class="stat-icon warning"><i data-lucide="clipboard-list"></i></div>
        </div>
        <div class="stat-card">
          <div>
            <div class="stat-label">Startap loyihalar</div>
            <div class="stat-value">${db.startups.length}</div>
            <div class="stat-meta">Talabalar tashabbuslari</div>
          </div>
          <div class="stat-icon"><i data-lucide="rocket"></i></div>
        </div>
      </div>

      <div class="card mb-3">
        <div class="card-header">
          <span class="card-title">Tyutorlar yuborgan so‘rovnomalar</span>
          <span class="badge badge-primary">${sharedSurveys.length} ta</span>
        </div>
        ${sharedSurveys.length ? `
          <div class="table-wrap"><table>
            <thead><tr><th>So‘rovnoma</th><th>Holat</th><th>Maqsadli guruhlar ID</th><th>Javoblar</th></tr></thead>
            <tbody>${sharedSurveys.map(survey => `
              <tr>
                <td class="fw-600">${survey.title}</td>
                <td>${UI.statusBadge(survey.status)}</td>
                <td>${(survey.target_groups || []).join(', ') || '—'}</td>
                <td>${sharedSubmissions.filter(item => String(item.survey) === String(survey.id)).length}</td>
              </tr>`).join('')}</tbody>
          </table></div>
        ` : '<p class="text-muted text-sm">Hozircha umumiy bazada so‘rovnoma yo‘q.</p>'}
      </div>

      <div class="grid-main-side">
        <div class="card">
          <div class="card-header">
            <span class="card-title">Guruhlar va yo‘nalishlar kesimida faollik</span>
            <span class="badge badge-primary">2026 Kuzgi semestr</span>
          </div>
          <div class="bar-chart">
            ${db.groups.map(g => {
              const count = students.filter(s => s.group_id === g.id).length;
              const apps = db.applications.filter(a => {
                const st = Store.getUserById(a.student_id);
                return st && st.group_id === g.id;
              }).length;
              const pct = Math.min(100, (count * 25) + (apps * 15));
              return `
                <div class="bar-col">
                  <div class="bar-fill" style="height:${pct}%;">
                    <span class="bar-val">${count} talaba</span>
                  </div>
                  <div class="bar-lbl">${g.name}<br><span style="font-size:10.5px;">${g.direction}</span></div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <span class="card-title">So‘nggi platforma faolligi</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            ${db.activity_logs.slice(0, 5).map(l => `
              <div style="padding-bottom:10px;border-bottom:1px solid var(--border-light);">
                <div class="fw-600 text-sm">${l.actor}</div>
                <div class="text-muted" style="font-size:12.5px;">${l.action}</div>
                <div class="text-muted" style="font-size:11px;margin-top:2px;">${l.time}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    UI.renderShell('dashboard', html);
  },

  async renderTutors() {
    UI.renderShell('tutors', `
      <div class="page-header">
        <div>
          <h1 class="page-title">Tyutorlar boshqaruvi</h1>
          <p class="page-subtitle">Tyutor hisoblarini yaratish, tahrirlash va faollashtirish</p>
        </div>
        <button class="btn btn-primary" onclick="AdminApp.openTutorModal()"><i data-lucide="user-plus"></i> Yangi tyutor qo‘shish</button>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Tyutor F.I.Sh</th><th>Login / Email</th><th>Lavozim</th><th>Holat</th><th>Amallar</th></tr></thead>
            <tbody id="tutors-table-body"><tr><td colspan="5">Tyutorlar yuklanmoqda...</td></tr></tbody>
          </table>
        </div>
      </div>
      <div class="modal-backdrop" id="tutor-modal">
        <div class="modal-box">
          <div class="modal-header">
            <span class="modal-title" id="tutor-modal-title">Yangi tyutor qo‘shish</span>
            <button class="icon-btn" onclick="UI.closeModal('tutor-modal')"><i data-lucide="x" style="width:16px;height:16px;"></i></button>
          </div>
          <form onsubmit="AdminApp.saveTutor(event)">
            <div class="modal-body">
              <input type="hidden" id="edit-tutor-id">
              <div class="form-group">
                <label class="form-label">F.I.Sh</label>
                <input type="text" id="tut-name" class="form-control" required placeholder="Masalan: Xolmatov Jasur Akmalovich">
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Login (Username)</label>
                  <input type="text" id="tut-username" class="form-control" required placeholder="tyutor4" autocomplete="username">
                </div>
                <div class="form-group">
                  <label class="form-label">Parol</label>
                  <input type="password" id="tut-password" class="form-control" autocomplete="new-password">
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Lavozimi</label>
                  <input type="text" id="tut-position" class="form-control" value="Tyutor">
                </div>
                <div class="form-group">
                  <label class="form-label">Telefon raqam</label>
                  <input type="text" id="tut-phone" class="form-control" placeholder="+998 90 000 00 00">
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Elektron pochta</label>
                <input type="email" id="tut-email" class="form-control" placeholder="tyutor@unihub.uz">
              </div>
              <p class="text-muted text-sm" id="tutor-password-hint">Parol kamida 10 belgidan iborat bo‘lishi kerak.</p>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" onclick="UI.closeModal('tutor-modal')">Bekor qilish</button>
              <button type="submit" class="btn btn-primary" id="save-tutor-button">Saqlash</button>
            </div>
          </form>
        </div>
      </div>
    `);
    try {
      const response = await UniHubAPI.get('tutors/');
      this.tutors = Array.isArray(response) ? response : (response.results || []);
      this.renderTutorRows();
    } catch (error) {
      const body = document.getElementById('tutors-table-body');
      if (body) body.innerHTML = '<tr><td colspan="5">Tyutorlarni yuklab bo‘lmadi. ' + this.escapeHtml(error.message) + '</td></tr>';
      UI.toast('Tyutorlar ro‘yxatini olishda xatolik: ' + error.message);
    }
  },

  escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
  },

  renderTutorRows() {
    const body = document.getElementById('tutors-table-body');
    if (!body) return;
    if (!this.tutors || !this.tutors.length) {
      body.innerHTML = '<tr><td colspan="5">Hozircha tyutorlar mavjud emas.</td></tr>';
      return;
    }
    body.innerHTML = this.tutors.map(t => {
      const active = t.status === 'active';
      return `
        <tr>
          <td><div class="fw-600">${this.escapeHtml(t.full_name)}</div></td>
          <td><div>${this.escapeHtml(t.username)}</div><div class="text-muted text-sm">${this.escapeHtml(t.email || '')}</div></td>
          <td>${this.escapeHtml(t.position || 'Tyutor')}</td>
          <td>${UI.statusBadge(t.status)}</td>
          <td><div class="flex-center">
            <button class="btn btn-secondary btn-sm" onclick="AdminApp.openTutorModal('${t.id}')">Tahrirlash</button>
            <button class="btn ${active ? 'btn-danger' : 'btn-success'} btn-sm" onclick="AdminApp.toggleTutorStatus('${t.id}')">${active ? 'Nofaol qilish' : 'Faollashtirish'}</button>
          </div></td>
        </tr>`;
    }).join('');
  },

  openTutorModal(id = '') {
    const tutor = id ? (this.tutors || []).find(item => String(item.id) === String(id)) : null;
    if (id && !tutor) {
      UI.toast('Tyutor topilmadi. Ro‘yxatni yangilang.');
      return;
    }
    document.getElementById('edit-tutor-id').value = id;
    const password = document.getElementById('tut-password');
    if (tutor) {
      document.getElementById('tutor-modal-title').textContent = 'Tyutor ma’lumotlarini tahrirlash';
      document.getElementById('tut-name').value = tutor.full_name || '';
      document.getElementById('tut-username').value = tutor.username || '';
      document.getElementById('tut-position').value = tutor.position || 'Tyutor';
      document.getElementById('tut-phone').value = tutor.phone || '';
      document.getElementById('tut-email').value = tutor.email || '';
      password.value = '';
      password.required = false;
      password.placeholder = 'O‘zgartirmaslik uchun bo‘sh qoldiring';
      document.getElementById('tutor-password-hint').textContent = 'Parolni almashtirmasangiz, maydonni bo‘sh qoldiring.';
    } else {
      document.getElementById('tutor-modal-title').textContent = 'Yangi tyutor yaratish';
      document.getElementById('tut-name').value = '';
      document.getElementById('tut-username').value = '';
      document.getElementById('tut-position').value = 'Tyutor';
      document.getElementById('tut-phone').value = '';
      document.getElementById('tut-email').value = '';
      password.value = '';
      password.required = true;
      password.placeholder = 'Kamida 10 belgi';
      document.getElementById('tutor-password-hint').textContent = 'Parol kamida 10 belgidan iborat bo‘lishi kerak.';
    }
    UI.openModal('tutor-modal');
  },

  async saveTutor(e) {
    e.preventDefault();
    const id = document.getElementById('edit-tutor-id').value;
    const payload = {
      full_name: document.getElementById('tut-name').value.trim(),
      username: document.getElementById('tut-username').value.trim(),
      position: document.getElementById('tut-position').value.trim(),
      phone: document.getElementById('tut-phone').value.trim(),
      email: document.getElementById('tut-email').value.trim()
    };
    const password = document.getElementById('tut-password').value;
    if (password) payload.password = password;
    if (!id && !password) {
      UI.toast('Yangi tyutor uchun parol kiriting.');
      return;
    }
    const button = document.getElementById('save-tutor-button');
    button.disabled = true;
    try {
      if (id) {
        await UniHubAPI.patch('tutors/' + id + '/', payload);
        UI.toast('Tyutor ma’lumotlari yangilandi');
      } else {
        await UniHubAPI.post('tutors/', payload);
        UI.toast('Yangi tyutor Django bazasida yaratildi');
      }
      UI.closeModal('tutor-modal');
      await this.renderTutors();
    } catch (error) {
      UI.toast('Saqlashda xatolik: ' + error.message);
    } finally {
      button.disabled = false;
    }
  },

  async toggleTutorStatus(id) {
    const tutor = (this.tutors || []).find(item => String(item.id) === String(id));
    if (!tutor) return;
    try {
      await UniHubAPI.patch('tutors/' + id + '/', { is_active: tutor.status !== 'active' });
      UI.toast('Tyutor holati yangilandi');
      await this.renderTutors();
    } catch (error) {
      UI.toast('Holatni o‘zgartirib bo‘lmadi: ' + error.message);
    }
  },

  async renderGroups() {
    UI.renderShell('groups', `
      <div class="page-header">
        <div>
          <h1 class="page-title">Guruhlar boshqaruvi</h1>
          <p class="page-subtitle">SQLite bazasidagi guruhlar va tyutor biriktirishlarini boshqarish</p>
        </div>
        <button class="btn btn-primary" onclick="UI.openModal('group-modal')"><i data-lucide="plus"></i> Yangi guruh yaratish</button>
      </div>
      <div id="admin-groups-list"><div class="card">Guruhlar yuklanmoqda...</div></div>
      <div class="modal-backdrop" id="group-modal">
        <div class="modal-box">
          <div class="modal-header">
            <span class="modal-title">Yangi universitet guruhi</span>
            <button class="icon-btn" onclick="UI.closeModal('group-modal')"><i data-lucide="x" style="width:16px;height:16px;"></i></button>
          </div>
          <form onsubmit="AdminApp.createGroup(event)">
            <div class="modal-body">
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Guruh nomi</label>
                  <input type="text" id="grp-name" class="form-control" required placeholder="Masalan: 109-guruh">
                </div>
                <div class="form-group">
                  <label class="form-label">Kurs</label>
                  <select id="grp-course" class="form-control">
                    <option value="1">1-kurs</option><option value="2">2-kurs</option>
                    <option value="3">3-kurs</option><option value="4">4-kurs</option>
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Ta’lim yo‘nalishi</label>
                <select id="grp-direction" class="form-control" required><option value="">Yo‘nalishlar yuklanmoqda...</option></select>
              </div>
              <div class="form-group">
                <label class="form-label">Mas’ul tyutor</label>
                <select id="grp-tutor" class="form-control"><option value="">Tyutorsiz yaratish</option></select>
              </div>
              <div class="form-group">
                <label class="form-label">O‘quv yili</label>
                <input type="text" id="grp-year" class="form-control" placeholder="2026-2027">
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" onclick="UI.closeModal('group-modal')">Bekor qilish</button>
              <button type="submit" class="btn btn-primary" id="create-group-button">Guruhni yaratish</button>
            </div>
          </form>
        </div>
      </div>
    `);

    const unwrap = response => Array.isArray(response) ? response : (response?.results || []);
    try {
      const [groupsResponse, tutorsResponse, assignmentsResponse, directionsResponse, studentsResponse] = await Promise.all([
        UniHubAPI.get('groups/'), UniHubAPI.get('tutors/'),
        UniHubAPI.get('tutor-groups/'), UniHubAPI.get('directions/'), UniHubAPI.get('students/')
      ]);
      this.groups = unwrap(groupsResponse);
      this.tutors = unwrap(tutorsResponse);
      this.groupAssignments = unwrap(assignmentsResponse);
      this.directions = unwrap(directionsResponse);
      const students = unwrap(studentsResponse);
      const studentCounts = new Map();
      students.forEach(student => {
        const key = String(student.group);
        studentCounts.set(key, (studentCounts.get(key) || 0) + 1);
      });

      const directionById = new Map(this.directions.map(item => [String(item.id), item]));
      const tutorById = new Map(this.tutors.map(item => [String(item.id), item]));
      const directionSelect = document.getElementById('grp-direction');
      const tutorSelect = document.getElementById('grp-tutor');
      if (directionSelect) directionSelect.innerHTML =
        '<option value="">Yo‘nalishni tanlang</option>' + this.directions.map(d =>
          `<option value="${d.id}">${this.escapeHtml(d.name)}</option>`).join('');
      if (tutorSelect) tutorSelect.innerHTML =
        '<option value="">Tyutorsiz yaratish</option>' + this.tutors.filter(t => t.status === 'active').map(t =>
          `<option value="${t.id}">${this.escapeHtml(t.full_name)} (${this.escapeHtml(t.username)})</option>`).join('');

      const host = document.getElementById('admin-groups-list');
      if (!host) return;
      if (!this.groups.length) {
        host.innerHTML = '<div class="card text-muted">Bazaga hali guruh kiritilmagan.</div>';
        return;
      }
      host.innerHTML = `<div class="grid-3">${this.groups.map(group => {
        const assignments = this.groupAssignments.filter(item => String(item.group) === String(group.id));
        const assignedTutorIds = new Set(assignments.map(item => String(item.tutor)));
        const assignedNames = [...assignedTutorIds].map(id => tutorById.get(id)?.full_name || 'Noma’lum tyutor');
        const direction = directionById.get(String(group.direction));
        const selectedTutor = assignments.length ? String(assignments[0].tutor) : '';
        const studentCount = studentCounts.get(String(group.id)) || 0;
        return `
          <div class="card card-hover">
            <div class="flex-between mb-2">
              <span class="badge badge-primary">${group.course}-kurs</span>
              <span class="fw-700 text-sm">${studentCount} talaba</span>
            </div>
            <h3 style="font-size:18px;font-weight:800;">${this.escapeHtml(group.name)}</h3>
            <p class="text-muted text-sm mb-3">${this.escapeHtml(direction?.name || group.direction_name || 'Yo‘nalish ko‘rsatilmagan')}</p>
            <div class="form-group">
              <label class="form-label text-sm">Mas’ul tyutor</label>
              <select class="form-control" onchange="AdminApp.reassignGroup('${group.id}', this.value)">
                <option value="">— Biriktirilmagan —</option>
                ${this.tutors.filter(t => t.status === 'active').map(t =>
                  `<option value="${t.id}" ${selectedTutor === String(t.id) ? 'selected' : ''}>${this.escapeHtml(t.full_name)}</option>`).join('')}
              </select>
            </div>
            <div class="text-muted text-sm">Biriktirilgan tyutor: <b>${this.escapeHtml(assignedNames.join(', ') || 'Yo‘q')}</b></div>
          </div>`;
      }).join('')}</div>`;
    } catch (error) {
      const host = document.getElementById('admin-groups-list');
      if (host) host.innerHTML = `<div class="card text-danger">Guruhlarni yuklab bo‘lmadi: ${this.escapeHtml(error.message)}</div>`;
      UI.toast('Guruhlar yoki tyutorlar ro‘yxatini yuklashda xatolik: ' + error.message);
    }
  },

  async createGroup(e) {
    e.preventDefault();
    const button = document.getElementById('create-group-button');
    const payload = {
      name: document.getElementById('grp-name').value.trim(),
      course: Number(document.getElementById('grp-course').value),
      direction: Number(document.getElementById('grp-direction').value),
      academic_year: document.getElementById('grp-year').value.trim()
    };
    const tutorId = document.getElementById('grp-tutor').value;
    if (!payload.name || !payload.direction) {
      UI.toast('Guruh nomi va ta’lim yo‘nalishini tanlang.');
      return;
    }
    button.disabled = true;
    try {
      const group = await UniHubAPI.post('groups/', payload);
      if (tutorId) {
        await UniHubAPI.post('tutor-groups/', { group: group.id, tutor: Number(tutorId), is_primary: true });
      }
      UI.closeModal('group-modal');
      UI.toast(tutorId ? 'Guruh yaratildi va tyutorga biriktirildi.' : 'Guruh yaratildi.');
      await this.renderGroups();
    } catch (error) {
      UI.toast('Guruhni yaratishda xatolik: ' + error.message);
    } finally {
      button.disabled = false;
    }
  },

  async reassignGroup(groupId, newTutorId) {
    const current = (this.groupAssignments || []).filter(item => String(item.group) === String(groupId));
    const target = newTutorId ? String(newTutorId) : '';
    if (current.length === 1 && String(current[0].tutor) === target) return;
    try {
      // Avval yangi biriktirishni yaratamiz; muvaffaqiyatsiz bo‘lsa eski biriktirish saqlanadi.
      if (target && !current.some(item => String(item.tutor) === target)) {
        await UniHubAPI.post('tutor-groups/', {
          group: Number(groupId), tutor: Number(target), is_primary: true
        });
      }
      for (const assignment of current) {
        if (!target || String(assignment.tutor) !== target) {
          await UniHubAPI.delete('tutor-groups/' + assignment.id + '/');
        }
      }
      UI.toast(target ? 'Guruh tyutorga biriktirildi.' : 'Guruh tyutordan ajratildi.');
      await this.renderGroups();
    } catch (error) {
      UI.toast('Tyutorni biriktirib bo‘lmadi: ' + error.message);
      await this.renderGroups();
    }
  },

  renderStudents() {
    const db = Store.get();
    const students = db.users.filter(u => u.role === 'student');
    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Talabalar umumiy ko‘rinishi</h1>
          <p class="page-subtitle">Barcha guruhlardagi talabalar ro‘yxati, o‘zlashtirish va startap faolligi</p>
        </div>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Talaba F.I.Sh</th>
                <th>ID raqam</th>
                <th>Guruh</th>
                <th>Yo‘nalish</th>
                <th>GPA</th>
                <th>Startaplar</th>
              </tr>
            </thead>
            <tbody>
              ${students.map(s => {
                const grp = Store.getGroupById(s.group_id);
                return `
                  <tr>
                    <td>
                      <div class="flex-center">
                        ${UI.renderAvatar(s, 'avatar-sm')}
                        <div>
                          <div class="fw-600">${s.full_name}</div>
                          <div class="text-muted text-sm">${s.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td><span class="badge badge-neutral">${s.student_id_num}</span></td>
                    <td><span class="badge badge-primary">${grp ? grp.name : '-'}</span></td>
                    <td>${s.direction}</td>
                    <td class="fw-700">${s.gpa}</td>
                    <td><span class="badge badge-success">${Store.getStudentStartupsCount(s.id)} ta loyiha</span></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    UI.renderShell('students', html);
  },

  renderActivity() {
    const db = Store.get();
    const tutors = db.users.filter(u => u.role === 'tutor');
    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Tyutorlar faolligi monitoringi</h1>
          <p class="page-subtitle">Har bir tyutorning guruhlar bilan ishlash samaradorligi va so‘rovnoma statistikasi</p>
        </div>
      </div>
      <div class="grid-3 mb-3">
        ${tutors.map(t => {
          const groups = db.groups.filter(g => g.tutor_id === t.id);
          const surveys = db.surveys.filter(s => s.tutor_id === t.id);
          const reviewed = db.applications.filter(a => surveys.some(s => s.id === a.survey_id) && a.status !== 'pending').length;
          return `
            <div class="card">
              <div class="flex-between mb-2">
                <div class="flex-center">
                  ${UI.renderAvatar(t)}
                  <div>
                    <div class="fw-700">${t.full_name}</div>
                    <div class="text-muted text-sm">${t.position}</div>
                  </div>
                </div>
                ${UI.statusBadge(t.status)}
              </div>
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;background:var(--surface-alt);padding:12px;border-radius:12px;margin-top:12px;">
                <div><div class="fw-800" style="font-size:18px;">${groups.length}</div><div class="text-muted" style="font-size:11px;">Guruh</div></div>
                <div><div class="fw-800" style="font-size:18px;">${surveys.length}</div><div class="text-muted" style="font-size:11px;">So‘rovnoma</div></div>
                <div><div class="fw-800" style="font-size:18px;">${reviewed}</div><div class="text-muted" style="font-size:11px;">Ko‘rilgan ariza</div></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <div class="card">
        <div class="card-header"><span class="card-title">Tizimdagi harakatlar jurnali</span></div>
        ${db.activity_logs.map(l => `
          <div class="flex-between" style="padding:10px 0;border-bottom:1px solid var(--border-light);">
            <div><span class="fw-600">${l.actor}:</span> <span class="text-muted">${l.action}</span></div>
            <span class="text-muted text-sm">${l.time}</span>
          </div>
        `).join('')}
      </div>
    `;
    UI.renderShell('activity', html);
  },

  renderReports() {
    const db = Store.get();
    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Hisobotlar va statistika</h1>
          <p class="page-subtitle">Yuborilgan arizalar, tasdiqlash ko‘rsatkichlari va startap loyihalar tahlili</p>
        </div>
        <button class="btn btn-primary" onclick="AdminApp.exportSummaryCSV()"><i data-lucide="download"></i> Umumiy CSV yuklash</button>
      </div>
      <div class="grid-2">
        <div class="card">
          <div class="card-header"><span class="card-title">Arizalar holati bo‘yicha taqsimot</span></div>
          <div class="bar-chart">
            ${[
              { label: 'Tasdiqlangan', val: db.applications.filter(a => a.status === 'approved').length, color: 'var(--success)' },
              { label: 'Kutilmoqda', val: db.applications.filter(a => a.status === 'pending').length, color: 'var(--warning)' },
              { label: 'Ma’lumot so‘ralgan', val: db.applications.filter(a => a.status === 'info_requested').length, color: 'var(--primary)' },
              { label: 'Rad etilgan', val: db.applications.filter(a => a.status === 'rejected').length, color: 'var(--danger)' }
            ].map(item => `
              <div class="bar-col">
                <div class="bar-fill" style="height:${Math.max(15, item.val * 35)}%;background:${item.color};">
                  <span class="bar-val">${item.val}</span>
                </div>
                <div class="bar-lbl">${item.label}</div>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-header"><span class="card-title">Startap loyihalar reyestri</span></div>
          ${db.startups.map(st => `
            <div style="padding:10px 0;border-bottom:1px solid var(--border-light);">
              <div class="flex-between">
                <span class="fw-700">${st.title}</span>
                <span class="badge badge-primary">${st.status}</span>
              </div>
              <div class="text-muted text-sm mt-1">${st.category} • Jamoa a’zolari: ${st.members.length} nafar</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    UI.renderShell('reports', html);
  },

  exportSummaryCSV() {
    const db = Store.get();
    const rows = [['Guruh', 'Yonalish', 'Kurs', 'Talabalar soni']];
    db.groups.forEach(g => {
      const cnt = db.users.filter(u => u.role === 'student' && u.group_id === g.id).length;
      rows.push([g.name, g.direction, g.course, cnt]);
    });
    const csv = '﻿' + rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'unihub_fakultet_hisobot.csv';
    a.click();
    UI.toast('CSV hisobot yuklab olindi');
  },

  renderSettings() {
    const db = Store.get();
    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Admin Profili, Bildirishnomalar va Sozlamalar</h1>
          <p class="page-subtitle">Shaxsiy ma’lumotlar va tizim parametrlarini boshqarish</p>
        </div>
      </div>
      <div class="grid-2">
        <div class="card" id="profile">
          <div class="card-header"><span class="card-title">Administrator profili</span></div>
          <div class="flex-center mb-3">
            ${UI.renderAvatar(this.user, 'avatar-lg')}
            <div>
              <div class="fw-700" style="font-size:16px;">${this.user.full_name}</div>
              <div class="text-muted text-sm">${this.user.position}</div>
            </div>
          </div>
          <form onsubmit="AdminApp.saveProfile(event)">
            <div class="form-group">
              <label class="form-label">F.I.Sh</label>
              <input type="text" id="adm-fullname" class="form-control" value="${this.user.full_name}">
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Email</label>
                <input type="email" id="adm-email" class="form-control" value="${this.user.email}">
              </div>
              <div class="form-group">
                <label class="form-label">Telefon</label>
                <input type="text" id="adm-phone" class="form-control" value="${this.user.phone}">
              </div>
            </div>
            <button type="submit" class="btn btn-primary">Ma’lumotlarni saqlash</button>
          </form>
          ${UI.renderAvatarColorPicker(this.user)}
        </div>

        <div class="card" id="notifications">
          <div class="card-header">
            <span class="card-title">Tizim bildirishnomalari</span>
            <button class="btn btn-secondary btn-sm" onclick="UI.markAllNotifsRead()">Barchasini o‘qish</button>
          </div>
          ${db.notifications.map(n => `
            <div style="padding:10px;border-radius:10px;background:${n.read ? 'var(--surface-alt)' : 'var(--primary-light)'};margin-bottom:8px;">
              <div class="fw-600 text-sm">${n.title}</div>
              <div class="text-muted text-sm">${n.text}</div>
              <div class="text-muted" style="font-size:11px;margin-top:3px;">${n.time}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    UI.renderShell('settings', html);
  },

  saveProfile(e) {
    e.preventDefault();
    const db = Store.get();
    const u = db.users.find(x => x.id === this.user.id);
    u.full_name = document.getElementById('adm-fullname').value.trim();
    u.email = document.getElementById('adm-email').value.trim();
    u.phone = document.getElementById('adm-phone').value.trim();
    Store.save(db);
    UI.toast('Profil ma’lumotlari saqlandi');
    this.renderSettings();
  }
};
