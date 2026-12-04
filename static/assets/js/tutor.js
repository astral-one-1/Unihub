const TutorApp = {
  builderQuestions: [],
  backendGroups: [],
  backendStudents: [],
  backendSurveys: [],
  backendSubmissions: [],

  async init(page) {
    this.user = UI.requireAuth('tutor');
    if (!this.user) return;

    try {
      // Backend sessiyasidagi haqiqiy foydalanuvchini olish
      const me = await UniHubAPI.me();
      this.user = { ...this.user, ...me };

      // Backenddan guruhlar ro'yxatini olish
      const [groupsResponse, studentsResponse, surveysResponse, submissionsResponse] = await Promise.all([
        UniHubAPI.get('groups/'),
        UniHubAPI.get('students/'),
        UniHubAPI.get('surveys/'),
        UniHubAPI.get('submissions/')
      ]);

      const groups = Array.isArray(groupsResponse) ? groupsResponse : (groupsResponse.results || []);

      // accounts/me dagi assigned_groups — guruh ID'lari
      const assignedIds = new Set(
        (me.assigned_groups || []).map(item => String(typeof item === 'object' ? item.id : item))
      );

      // Faqat shu tyutorga biriktirilgan guruhlar
      this.backendGroups = groups
        .filter(group => assignedIds.has(String(group.id)))
        .map(group => ({
          ...group,
          id: group.id,
          name: group.name,
          direction: group.direction_name || (typeof group.direction === 'object' ? (group.direction.name || '') : group.direction) || '',
          course: group.course || '',
          tutor_id: this.user.id
        }));

      const students = Array.isArray(studentsResponse) ? studentsResponse : (studentsResponse.results || []);
      this.backendStudents = students.map(student => ({
        ...student,
        id: String(student.id),
        group_id: String(student.group),
        avatar: student.avatar || '',
        avatar_border_color: student.avatar_border_color || '',
        student_id_num: student.student_number,
        full_name: student.full_name,
        phone: student.phone || '',
        username: student.username
      }));

      const surveys = Array.isArray(surveysResponse) ? surveysResponse : (surveysResponse.results || []);
      this.backendSurveys = surveys.map(survey => ({
        ...survey,
        id: String(survey.id),
        tutor_id: String(survey.created_by),
        target_groups: (survey.target_groups || []).map(id => String(id)),
        deadline: survey.ends_at ? survey.ends_at.slice(0, 10) : '',
        questions: (survey.questions || []).map(question => ({
          ...question, id: String(question.id), type: question.kind
        }))
      }));

      const submissions = Array.isArray(submissionsResponse) ? submissionsResponse : (submissionsResponse.results || []);
      this.backendSubmissions = submissions.map(item => ({
        ...item,
        id: String(item.id),
        survey_id: String(item.survey),
        student_id: String(item.student),
        submitted_at: item.submitted_at,
        student_name: item.student_name || '',
        group_name: item.group_name || '',
        answers: Object.fromEntries((item.answers || []).map(answer => [
          String(answer.question), answer.json_value !== null && answer.json_value !== undefined
            ? answer.json_value : answer.text_value
        ]))
      }));

    } catch (error) {
      console.error('Tyutor ma’lumotlarini yuklashda xatolik:', error);
      UI.toast('Guruhlarni backenddan yuklab bo‘lmadi', 'error');
      this.backendGroups = [];
      this.backendSurveys = [];
      this.backendSubmissions = [];
    }

    const routes = {
      dashboard: () => this.renderDashboard(),
      groups: () => this.renderGroups(),
      students: () => this.renderStudents(),
      surveys: () => this.renderSurveys(),
      applications: () => this.renderApplications(),
      reports: () => this.renderReports(),
      profile: () => this.renderProfile()
    };

    (routes[page] || routes.dashboard)();
  },

  getMyGroups() {
    return this.backendGroups || [];
  },

  getMyStudents() {
    return this.backendStudents || [];
  },


  renderDashboard() {
    const db = Store.get();
    const myGroups = this.getMyGroups();
    const myStudents = this.getMyStudents();
    const mySurveys = this.backendSurveys || [];
    const myApps = this.backendSubmissions || [];
    const pendingApps = myApps.filter(a => a.status === 'pending');

    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Xush kelibsiz, ${this.user.full_name.split(' ')[1] || this.user.full_name}!</h1>
          <p class="page-subtitle">Sizga biriktirilgan guruhlar, arizalar va talabalar faolligi boshqaruvi</p>
        </div>
        <div class="header-actions">
          <a href="surveys.html" class="btn btn-primary"><i data-lucide="plus"></i> Yangi so‘rovnoma</a>
          <a href="reports.html" class="btn btn-secondary"><i data-lucide="file-spreadsheet"></i> Excel hisobot</a>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div><div class="stat-label">Mening guruhlarim</div><div class="stat-value">${myGroups.length}</div><div class="stat-meta">${myGroups.map(g => g.name).join(', ') || 'Yo‘q'}</div></div>
          <div class="stat-icon"><i data-lucide="layers"></i></div>
        </div>
        <div class="stat-card">
          <div><div class="stat-label">Talabalar soni</div><div class="stat-value">${myStudents.length}</div><div class="stat-meta">Faol talabalar bazasi</div></div>
          <div class="stat-icon success"><i data-lucide="users"></i></div>
        </div>
        <div class="stat-card">
          <div><div class="stat-label">Faol so‘rovnomalar</div><div class="stat-value">${mySurveys.filter(s => s.status === 'published').length}</div><div class="stat-meta">Jami ${mySurveys.length} ta yaratilgan</div></div>
          <div class="stat-icon navy"><i data-lucide="clipboard-list"></i></div>
        </div>
        <div class="stat-card">
          <div><div class="stat-label">Yangi arizalar</div><div class="stat-value">${pendingApps.length}</div><div class="stat-meta">Ko‘rib chiqish kutilmoqda</div></div>
          <div class="stat-icon warning"><i data-lucide="file-check-2"></i></div>
        </div>
      </div>

      <div class="grid-main-side">
        <div class="card">
          <div class="card-header">
            <span class="card-title">So‘nggi kelib tushgan arizalar</span>
            <a href="applications.html" class="text-sm fw-600" style="color:var(--primary);">Barchasi →</a>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Talaba</th><th>Guruh</th><th>So‘rovnoma</th><th>Holat</th></tr></thead>
              <tbody>
                ${myApps.slice(0, 5).map(a => {
                  const srv = mySurveys.find(s => String(s.id) === String(a.survey_id));
                  return `
                    <tr>
                      <td class="fw-600">${a.student_name || '-'}</td>
                      <td><span class="badge badge-primary">${a.group_name || '-'}</span></td>
                      <td>${srv ? srv.title : '-'}</td>
                      <td>${UI.statusBadge(a.status)}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><span class="card-title">Mening guruhlarim</span></div>
          ${myGroups.map(g => {
            const cnt = myStudents.filter(s => String(s.group_id) === String(g.id)).length;
            return `
              <div style="padding:12px;border:1px solid var(--border);border-radius:12px;margin-bottom:10px;">
                <div class="flex-between">
                  <span class="fw-700">${g.name}</span>
                  <span class="badge badge-success">${cnt} talaba</span>
                </div>
                <div class="text-muted text-sm mt-1">${g.direction} • ${g.course}-kurs</div>
                <a href="students.html?group=${g.id}" class="btn btn-secondary btn-sm mt-2" style="width:100%;">Talabalarni boshqarish</a>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    UI.renderShell('dashboard', html);
  },

  renderGroups() {
    const myGroups = this.getMyGroups();
    const myStudents = this.getMyStudents();
    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Mening guruhlarim va guruh tafsilotlari</h1>
          <p class="page-subtitle">Faqat sizga biriktirilgan guruhlar ro‘yxati va tarkibi</p>
        </div>
      </div>
      <div class="grid-2">
        ${myGroups.map(g => {
          const list = myStudents.filter(s => String(s.group_id) === String(g.id));
          return `
            <div class="card">
              <div class="flex-between mb-2">
                <h3 style="font-size:18px;font-weight:800;">${g.name}</h3>
                <span class="badge badge-primary">${g.direction}</span>
              </div>
              <p class="text-muted text-sm mb-3">Guruh sardori: <b>${g.leader_name}</b> • Talabalar: <b>${list.length} nafar</b></p>
              <div class="table-wrap">
                <table>
                  <thead><tr><th>F.I.Sh</th><th>ID</th><th>GPA</th><th>Startaplar</th></tr></thead>
                  <tbody>
                    ${list.map(s => `
                      <tr>
                        <td class="fw-600">${s.full_name}</td>
                        <td>${s.student_id_num}</td>
                        <td>${s.gpa}</td>
                        <td>${Store.getStudentStartupsCount(s.id)} ta</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
              <a href="students.html?group=${g.id}" class="btn btn-secondary btn-sm mt-2" style="width:100%;">Shu guruh talabalarini ko‘rish</a>
            </div>
          `;
        }).join('')}
      </div>
    `;
    UI.renderShell('groups', html);
  },

  renderStudents() {
    const db = Store.get();
    const myGroups = this.getMyGroups();
    const allStudents = this.getMyStudents();
    const requestedGroupId = new URLSearchParams(window.location.search).get('group');
    const selectedGroup = requestedGroupId
      ? myGroups.find(group => String(group.id) === String(requestedGroupId))
      : null;
    const myStudents = requestedGroupId
      ? (selectedGroup ? allStudents.filter(student => String(student.group_id) === String(selectedGroup.id)) : [])
      : allStudents;

    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">${requestedGroupId ? (selectedGroup ? selectedGroup.name + ' guruhi talabalari' : 'Guruh topilmadi') : 'Talabalar, Faollik va Startaplar boshqaruvi'}</h1>
          <p class="page-subtitle">${requestedGroupId ? (selectedGroup ? 'Faqat ushbu guruhga biriktirilgan talabalar ko‘rsatilmoqda.' : 'Bu guruh sizga biriktirilmagan yoki mavjud emas.') : 'Talaba qo‘shish, tahrirlash, guruhlararo ko‘chirish va Excel/CSV import'}</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" onclick="UI.openModal('import-modal')"><i data-lucide="upload"></i> Excel/CSV import</button>
          <button class="btn btn-primary" onclick="TutorApp.openStudentModal()"><i data-lucide="user-plus"></i> Yangi talaba</button>
        </div>
      </div>

      <div class="card mb-3">
        <div class="card-header"><span class="card-title">${selectedGroup ? selectedGroup.name + " guruhi" : "Barcha biriktirilgan guruhlar"} — ${myStudents.length} nafar talaba</span><a href="students.html" class="text-sm fw-600" style="color:var(--primary);">${selectedGroup ? "Barcha guruhlar" : "Filtrni tozalash"} →</a></div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Talaba</th><th>Guruh</th><th>ID raqam</th><th>GPA</th><th>Startaplar</th><th>Amallar</th></tr>
            </thead>
            <tbody>
              ${myStudents.map(s => {
                const grp = this.getMyGroups().find(g => String(g.id) === String(s.group_id));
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
                    <td><span class="badge badge-primary">${grp ? grp.name : '-'}</span></td>
                    <td>${s.student_id_num}</td>
                    <td class="fw-700">${s.gpa}</td>
                    <td><span class="badge badge-success">${Store.getStudentStartupsCount(s.id)} ta</span></td>
                    <td>
                      <div class="flex-center">
                        <button class="btn btn-secondary btn-sm" onclick="TutorApp.openStudentModal('${s.id}')">Tahrirlash</button>
                        <button class="btn btn-ghost btn-sm" onclick="TutorApp.openTransferModal('${s.id}')">Ko‘chirish</button>
                        <button class="btn btn-danger btn-sm" onclick="TutorApp.removeStudent('${s.id}')">O‘chirish</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="grid-2" id="activity">
        <div class="card">
          <div class="card-header"><span class="card-title">Talabalarning ijtimoiy faolliklari</span></div>
          ${db.social_activities.filter(a => myStudents.some(s => s.id === a.student_id)).map(act => {
            const st = Store.getUserById(act.student_id);
            return `
              <div style="padding:12px;border:1px solid var(--border-light);border-radius:12px;margin-bottom:10px;">
                <div class="flex-between">
                  <span class="fw-700">${st ? st.full_name : ''}</span>
                  <span class="badge badge-primary">${act.category}</span>
                </div>
                <div class="fw-600 text-sm mt-1">${act.title}</div>
                <p class="text-muted text-sm">${act.description}</p>
              </div>
            `;
          }).join('')}
        </div>

        <div class="card" id="startups">
          <div class="card-header"><span class="card-title">Talabalar startap loyihalari</span></div>
          ${db.startups.map(stp => `
            <div style="padding:12px;border:1px solid var(--border-light);border-radius:12px;margin-bottom:10px;">
              <div class="flex-between">
                <span class="fw-700">${stp.title}</span>
                <span class="badge badge-success">${stp.status}</span>
              </div>
              <p class="text-muted text-sm mt-1">${stp.description}</p>
              <div class="text-muted text-sm mt-1">Jamoa: ${stp.members.map(id => Store.getUserById(id)?.full_name).join(', ')}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="modal-backdrop" id="student-modal">
        <div class="modal-box">
          <div class="modal-header">
            <span class="modal-title" id="stu-modal-title">Yangi talaba qo‘shish</span>
            <button class="icon-btn" onclick="UI.closeModal('student-modal')"><i data-lucide="x" style="width:16px;height:16px;"></i></button>
          </div>
          <form onsubmit="TutorApp.saveStudent(event)">
            <div class="modal-body">
              <input type="hidden" id="edit-stu-id">
              <div class="form-group">
                <label class="form-label">Talaba F.I.Sh</label>
                <input type="text" id="stu-name" class="form-control" required placeholder="Masalan: Rahimov Azizbek">
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Login (username)</label>
                  <input type="text" id="stu-username" class="form-control" required autocomplete="off" placeholder="azizbek_rahimov">
                </div>
                <div class="form-group">
                  <label class="form-label">Parol</label>
                  <input type="password" id="stu-password" class="form-control" autocomplete="new-password" placeholder="Kamida 8 ta belgi">
                  <small class="text-muted" id="stu-password-help">Yangi talaba uchun majburiy</small>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Guruh</label>
                  <select id="stu-group" class="form-control">
                    ${myGroups.map(g => `<option value="${g.id}">${g.name}</option>`).join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Talaba ID raqami</label>
                  <input type="text" id="stu-idnum" class="form-control" required placeholder="ID-2026-10910">
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Telefon</label>
                  <input type="text" id="stu-phone" class="form-control" placeholder="+998 90 123 45 67">
                </div>
                <div class="form-group">
                  <label class="form-label">GPA ko‘rsatkichi</label>
                  <input type="number" step="0.1" max="5" min="0" id="stu-gpa" class="form-control" value="4.5">
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" onclick="UI.closeModal('student-modal')">Bekor qilish</button>
              <button type="submit" class="btn btn-primary">Saqlash</button>
            </div>
          </form>
        </div>
      </div>

      <div class="modal-backdrop" id="transfer-modal">
        <div class="modal-box" style="max-width:420px;">
          <div class="modal-header">
            <span class="modal-title">Talabani boshqa guruhga ko‘chirish</span>
            <button class="icon-btn" onclick="UI.closeModal('transfer-modal')"><i data-lucide="x" style="width:16px;height:16px;"></i></button>
          </div>
          <div class="modal-body">
            <input type="hidden" id="transfer-stu-id">
            <div class="form-group">
              <label class="form-label">Yangi guruhni tanlang (sizga biriktirilgan guruhlar)</label>
              <select id="transfer-target-group" class="form-control">
                ${myGroups.map(g => `<option value="${g.id}">${g.name} (${g.direction})</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="UI.closeModal('transfer-modal')">Bekor qilish</button>
            <button class="btn btn-primary" onclick="TutorApp.confirmTransfer()">Ko‘chirish</button>
          </div>
        </div>
      </div>

      <div class="modal-backdrop" id="import-modal">
        <div class="modal-box">
          <div class="modal-header">
            <span class="modal-title">Excel / CSV orqali talabalarni import qilish</span>
            <button class="icon-btn" onclick="UI.closeModal('import-modal')"><i data-lucide="x" style="width:16px;height:16px;"></i></button>
          </div>
          <div class="modal-body">
            <p class="text-muted text-sm mb-3">CSV yoki XLSX fayl yuklang.</p>
            <div class="form-group">
              <label class="form-label">Qaysi guruhga yuklanadi?</label>
              <select id="import-group" class="form-control">
                ${myGroups.map(g => `<option value="${g.id}">${g.name}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Fayl tanlang (.csv, .xlsx)</label>
              <input type="file" accept=".csv,.xlsx" class="form-control">
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="UI.closeModal('import-modal')">Yopish</button>
          </div>
        </div>
      </div>
    `;
    UI.renderShell('students', html);
  },

  openStudentModal(id = '') {
    document.getElementById('edit-stu-id').value = id;
    const username = document.getElementById('stu-username');
    const password = document.getElementById('stu-password');
    const passwordHelp = document.getElementById('stu-password-help');
    password.value = '';

    if (id) {
      const s = this.backendStudents.find(item => String(item.id) === String(id));
      if (!s) return UI.toast('Talaba ma’lumoti topilmadi', 'error');
      document.getElementById('stu-modal-title').textContent = 'Talaba ma’lumotlarini tahrirlash';
      document.getElementById('stu-name').value = s.full_name || '';
      document.getElementById('stu-group').value = s.group_id;
      document.getElementById('stu-idnum').value = s.student_number || s.student_id_num || '';
      document.getElementById('stu-phone').value = s.phone || '';
      document.getElementById('stu-gpa').value = s.gpa ?? '';
      username.value = s.username || '';
      username.readOnly = true;
      password.required = false;
      passwordHelp.textContent = 'Parolni almashtirish kerak bo‘lsa, yangi parol kiriting';
    } else {
      document.getElementById('stu-modal-title').textContent = 'Yangi talaba qo‘shish';
      document.getElementById('stu-name').value = '';
      document.getElementById('stu-idnum').value = 'ID-2026-' + Math.floor(10000 + Math.random() * 89999);
      document.getElementById('stu-phone').value = '+998 90 ';
      document.getElementById('stu-gpa').value = '4.5';
      username.value = '';
      username.readOnly = false;
      password.required = true;
      passwordHelp.textContent = 'Yangi talaba uchun majburiy';
    }
    UI.openModal('student-modal');
  },

  async saveStudent(e) {
    e.preventDefault();
    const id = document.getElementById('edit-stu-id').value;
    const gid = Number(document.getElementById('stu-group').value);
    const payload = {
      full_name: document.getElementById('stu-name').value.trim(),
      username: document.getElementById('stu-username').value.trim(),
      password: document.getElementById('stu-password').value,
      group: gid,
      student_number: document.getElementById('stu-idnum').value.trim(),
      phone: document.getElementById('stu-phone').value.trim(),
      gpa: document.getElementById('stu-gpa').value === '' ? null : Number(document.getElementById('stu-gpa').value),
      course: (this.getMyGroups().find(g => String(g.id) === String(gid)) || {}).course || 1
    };

    if (id && !payload.password) delete payload.password;

    try {
      if (id) {
        await UniHubAPI.patch(`students/${id}/`, payload);
        UI.toast('Talaba ma’lumotlari yangilandi');
      } else {
        await UniHubAPI.post('students/', payload);
        UI.toast('Talaba akkaunti va profili yaratildi');
      }

      const response = await UniHubAPI.get('students/');
      const students = Array.isArray(response) ? response : (response.results || []);
      this.backendStudents = students.map(student => ({
        ...student,
        id: String(student.id),
        group_id: String(student.group),
        student_id_num: student.student_number,
        phone: student.phone || ''
      }));
      UI.closeModal('student-modal');
      this.renderStudents();
    } catch (error) {
      console.error('Talabani saqlashda xatolik:', error);
      UI.toast(error.message || 'Talabani saqlashda xatolik yuz berdi', 'error');
    }
  },

  openTransferModal(id) {
    document.getElementById('transfer-stu-id').value = id;
    UI.openModal('transfer-modal');
  },

  async confirmTransfer() {
    const id = document.getElementById('transfer-stu-id').value;
    const targetGid = Number(document.getElementById('transfer-target-group').value);
    const student = this.backendStudents.find(item => String(item.id) === String(id));
    const group = this.getMyGroups().find(item => String(item.id) === String(targetGid));
    if (!student || !group) return UI.toast('Talaba yoki guruh topilmadi', 'error');

    try {
      await UniHubAPI.patch(`students/${id}/`, { group: targetGid });
      const response = await UniHubAPI.get('students/');
      const students = Array.isArray(response) ? response : (response.results || []);
      this.backendStudents = students.map(item => ({
        ...item, id: String(item.id), group_id: String(item.group),
        student_id_num: item.student_number, phone: item.phone || ''
      }));
      UI.toast(`${student.full_name} ${group.name}ga ko‘chirildi`);
      UI.closeModal('transfer-modal');
      this.renderStudents();
    } catch (error) {
      UI.toast(error.message || 'Guruhni almashtirishda xatolik', 'error');
    }
  },

  async removeStudent(id) {
    if (!confirm('Talaba akkaunti va profilini o‘chirishni tasdiqlaysizmi?')) return;
    try {
      await UniHubAPI.delete(`students/${id}/`);
      this.backendStudents = this.backendStudents.filter(item => String(item.id) !== String(id));
      UI.toast('Talaba akkaunti va profili o‘chirildi', 'warning');
      this.renderStudents();
    } catch (error) {
      UI.toast(error.message || 'Talabani o‘chirishda xatolik', 'error');
    }
  },

  renderSurveys() {
    const db = Store.get();
    const mySurveys = this.backendSurveys || [];
    const myGroups = this.getMyGroups();

    if (this.builderQuestions.length === 0) {
      this.builderQuestions = [
        { id: 'q-' + Date.now(), type: 'short_text', label: 'Asosiy yo‘nalishingiz yoki loyihangiz nomi', required: true }
      ];
    }

    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">So‘rovnomalar va Dinamik Forma Konstruktori</h1>
          <p class="page-subtitle">Tayyor shablonlardan foydalaning yoki 10 xil savol turi bilan yangi so‘rovnoma yarating</p>
        </div>
        <button class="btn btn-primary" onclick="UI.openModal('builder-modal'); TutorApp.renderBuilderQuestions();"><i data-lucide="plus"></i> Yangi so‘rovnoma yaratish</button>
      </div>

      <div class="card mb-3">
        <div class="card-header"><span class="card-title">Tayyor shablonlar (Bir bosishda foydalanish)</span></div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${db.survey_templates.map(tpl => `
            <button class="btn btn-secondary btn-sm" onclick="TutorApp.useTemplate('${tpl.id}')">
              <i data-lucide="copy-plus" style="width:14px;height:14px;"></i> ${tpl.category}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="grid-2">
        ${mySurveys.map(srv => {
          const appsCount = this.backendSubmissions.filter(a => a.survey_id === srv.id).length;
          return `
            <div class="card">
              <div class="flex-between mb-2">
                <span class="badge badge-primary">${srv.category}</span>
                ${UI.statusBadge(srv.status)}
              </div>
              <h3 style="font-size:16.5px;font-weight:700;">${srv.title}</h3>
              <p class="text-muted text-sm mt-1 mb-3">${srv.description}</p>
              <div class="text-sm text-muted mb-3">
                Guruhlar: <b>${srv.target_groups.map(gid => this.getMyGroups().find(g => String(g.id) === String(gid))?.name).join(', ')}</b> • Muddat: <b>${srv.deadline}</b> • Savollar: <b>${srv.questions.length} ta</b>
              </div>
              <div class="flex-between">
                <span class="fw-700 text-sm">${appsCount} ta ariza</span>
                <div class="flex-center">
                  <button class="btn btn-secondary btn-sm" onclick="TutorApp.previewSurvey('${srv.id}')">Ko‘rish (Preview)</button>
                  <button class="btn ${srv.status === 'published' ? 'btn-warning' : 'btn-success'} btn-sm" onclick="TutorApp.toggleSurveyStatus('${srv.id}')">
                    ${srv.status === 'published' ? 'Yopish' : 'Faollashtirish'}
                  </button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="modal-backdrop" id="builder-modal">
        <div class="modal-box modal-lg">
          <div class="modal-header">
            <span class="modal-title">Dinamik so‘rovnoma konstruktori</span>
            <button class="icon-btn" onclick="UI.closeModal('builder-modal')"><i data-lucide="x" style="width:16px;height:16px;"></i></button>
          </div>
          <form onsubmit="TutorApp.publishSurvey(event)">
            <div class="modal-body">
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">So‘rovnoma sarlavhasi</label>
                  <input type="text" id="srv-title" class="form-control" required placeholder="Masalan: Iqtidorli talabalar tanlovi">
                </div>
                <div class="form-group">
                  <label class="form-label">Kategoriya</label>
                  <select id="srv-category" class="form-control">
                    <option>Iqtidorli talabalar</option>
                    <option>Sport faoliyati</option>
                    <option>Madaniy faoliyat</option>
                    <option>Tashkiliy faoliyat</option>
                    <option>IT va texnologiyalar</option>
                    <option>Ilmiy faoliyat</option>
                    <option>Volontyorlik</option>
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Tavsif</label>
                <textarea id="srv-desc" class="form-control" placeholder="So‘rovnoma maqsadi va talablari..."></textarea>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Topshirish muddati (Deadline)</label>
                  <input type="date" id="srv-deadline" class="form-control" value="2026-12-25" required>
                </div>
                <div class="form-group">
                  <label class="form-label">Maqsadli guruhlar</label>
                  <div style="display:flex;gap:12px;padding-top:8px;">
                    ${myGroups.map(g => `
                      <label class="flex-center text-sm"><input type="checkbox" name="target-grp" value="${g.id}" checked> ${g.name}</label>
                    `).join('')}
                  </div>
                </div>
              </div>

              <div class="flex-between mt-3 mb-2">
                <span class="fw-700">Savollar ro‘yxati (10 xil tur qo‘llab-quvvatlanadi)</span>
                <button type="button" class="btn btn-secondary btn-sm" onclick="TutorApp.addBuilderQuestion()"><i data-lucide="plus"></i> Savol qo‘shish</button>
              </div>
              <div id="builder-questions-list"></div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" onclick="TutorApp.previewBuilder()">Oldindan ko‘rish (Preview)</button>
              <button type="submit" class="btn btn-primary">Nashr qilish (Publish)</button>
            </div>
          </form>
        </div>
      </div>

      <div class="modal-backdrop" id="preview-modal">
        <div class="modal-box">
          <div class="modal-header">
            <span class="modal-title" id="preview-title">So‘rovnoma ko‘rinishi</span>
            <button class="icon-btn" onclick="UI.closeModal('preview-modal')"><i data-lucide="x" style="width:16px;height:16px;"></i></button>
          </div>
          <div class="modal-body" id="preview-body"></div>
          <div class="modal-footer">
            <button class="btn btn-primary" onclick="UI.closeModal('preview-modal')">Tushunarli</button>
          </div>
        </div>
      </div>
    `;
    UI.renderShell('surveys', html);
  },

  useTemplate(tplId) {
    const db = Store.get();
    const tpl = db.survey_templates.find(t => t.id === tplId);
    if (!tpl) return;
    UI.openModal('builder-modal');
    document.getElementById('srv-title').value = tpl.title;
    document.getElementById('srv-category').value = tpl.category;
    document.getElementById('srv-desc').value = tpl.description;
    this.builderQuestions = JSON.parse(JSON.stringify(tpl.questions));
    this.renderBuilderQuestions();
    UI.toast(`“${tpl.category}” shabloni yuklandi`);
  },

  renderBuilderQuestions() {
    const container = document.getElementById('builder-questions-list');
    if (!container) return;
    const types = [
      ['short_text', '1. Qisqa matn'],
      ['long_text', '2. Uzun matn'],
      ['single_choice', '3. Bitta tanlov (Radio)'],
      ['multiple_choice', '4. Ko‘p tanlov (Checkbox)'],
      ['dropdown', '5. Ochiluvchi ro‘yxat (Dropdown)'],
      ['date', '6. Sana'],
      ['file_upload', '7. Fayl yuklash'],
      ['image_upload', '8. Rasm yuklash'],
      ['yes_no', '9. Ha / Yo‘q'],
      ['bio', '10. Ixtiyoriy biografiya']
    ];
    container.innerHTML = this.builderQuestions.map((q, idx) => `
      <div style="padding:12px;border:1px solid var(--border);border-radius:12px;margin-bottom:10px;background:var(--surface-alt);">
        <div class="flex-between mb-2">
          <span class="fw-700 text-sm">Savol #${idx + 1}</span>
          <div class="flex-center">
            <button type="button" class="btn btn-ghost btn-sm" onclick="TutorApp.moveQuestion(${idx}, -1)" ${idx === 0 ? 'disabled' : ''}>↑</button>
            <button type="button" class="btn btn-ghost btn-sm" onclick="TutorApp.moveQuestion(${idx}, 1)" ${idx === this.builderQuestions.length - 1 ? 'disabled' : ''}>↓</button>
            <button type="button" class="btn btn-danger btn-sm" onclick="TutorApp.removeQuestion(${idx})">O‘chirish</button>
          </div>
        </div>
        <div class="form-row">
          <input type="text" class="form-control" value="${q.label}" placeholder="Savol matnini kiriting..." onchange="TutorApp.builderQuestions[${idx}].label = this.value">
          <select class="form-control" onchange="TutorApp.builderQuestions[${idx}].type = this.value; TutorApp.renderBuilderQuestions();">
            ${types.map(([val, lbl]) => `<option value="${val}" ${q.type === val ? 'selected' : ''}>${lbl}</option>`).join('')}
          </select>
        </div>
        ${['single_choice', 'multiple_choice', 'dropdown'].includes(q.type) ? `
          <input type="text" class="form-control mt-2" value="${(q.options || ['Variant 1', 'Variant 2']).join(', ')}"
                 placeholder="Variantlarni vergul bilan ajrating: Variant 1, Variant 2"
                 onchange="TutorApp.builderQuestions[${idx}].options = this.value.split(',').map(x => x.trim())">
        ` : ''}
      </div>
    `).join('');
  },

  addBuilderQuestion() {
    this.builderQuestions.push({
      id: 'q-' + Date.now(),
      type: 'short_text',
      label: 'Yangi savol',
      options: ['Variant 1', 'Variant 2'],
      required: false
    });
    this.renderBuilderQuestions();
  },

  moveQuestion(idx, dir) {
    const target = idx + dir;
    if (target < 0 || target >= this.builderQuestions.length) return;
    const temp = this.builderQuestions[idx];
    this.builderQuestions[idx] = this.builderQuestions[target];
    this.builderQuestions[target] = temp;
    this.renderBuilderQuestions();
  },

  removeQuestion(idx) {
    this.builderQuestions.splice(idx, 1);
    this.renderBuilderQuestions();
  },

  previewBuilder() {
    const title = document.getElementById('srv-title').value || 'Yangi so‘rovnoma';
    this.renderFormPreview(title, document.getElementById('srv-desc').value, this.builderQuestions);
  },

  previewSurvey(srvId) {
    const srv = (this.backendSurveys || []).find(s => String(s.id) === String(srvId));
    if (srv) this.renderFormPreview(srv.title, srv.description, srv.questions);
  },

  renderFormPreview(title, desc, questions) {
    document.getElementById('preview-title').textContent = title;
    document.getElementById('preview-body').innerHTML = `
      <p class="text-muted text-sm mb-3">${desc || ''}</p>
      ${questions.map((q, i) => `
        <div class="form-group">
          <label class="form-label">${i + 1}. ${q.label}</label>
          ${q.type === 'long_text' || q.type === 'bio' ? `<textarea class="form-control" disabled placeholder="Talaba javobi..."></textarea>` :
            q.type === 'dropdown' ? `<select class="form-control" disabled>${(q.options || []).map(o => `<option>${o}</option>`).join('')}</select>` :
            q.type === 'yes_no' ? `<div class="flex-center"><label><input type="radio" disabled> Ha</label><label><input type="radio" disabled> Yo‘q</label></div>` :
            q.type === 'date' ? `<input type="date" class="form-control" disabled>` :
            q.type === 'file_upload' || q.type === 'image_upload' ? `<input type="file" class="form-control" disabled>` :
            `<input type="text" class="form-control" disabled placeholder="Talaba javobi...">`}
        </div>
      `).join('')}
    `;
    UI.openModal('preview-modal');
  },

  async refreshSurveyData() {
    const [surveysResponse, submissionsResponse] = await Promise.all([
      UniHubAPI.get('surveys/'), UniHubAPI.get('submissions/')
    ]);
    const surveys = Array.isArray(surveysResponse) ? surveysResponse : (surveysResponse.results || []);
    const submissions = Array.isArray(submissionsResponse) ? submissionsResponse : (submissionsResponse.results || []);
    this.backendSurveys = surveys.map(survey => ({
      ...survey, id: String(survey.id), tutor_id: String(survey.created_by),
      target_groups: (survey.target_groups || []).map(id => String(id)),
      deadline: survey.ends_at ? survey.ends_at.slice(0, 10) : '',
      questions: (survey.questions || []).map(question => ({ ...question, id: String(question.id), type: question.kind }))
    }));
    this.backendSubmissions = submissions.map(item => ({
      ...item, id: String(item.id), survey_id: String(item.survey), student_id: String(item.student),
      answers: Object.fromEntries((item.answers || []).map(answer => [
        String(answer.question), answer.json_value !== null && answer.json_value !== undefined ? answer.json_value : answer.text_value
      ]))
    }));
  },

  async publishSurvey(e) {
    e.preventDefault();
    const checkedGroups = Array.from(document.querySelectorAll('input[name="target-grp"]:checked')).map(c => Number(c.value));
    const title = document.getElementById('srv-title').value.trim();
    const deadline = document.getElementById('srv-deadline').value;
    const questions = this.builderQuestions.map((question, index) => ({
      label: question.label,
      kind: question.type,
      options: question.options || [],
      required: Boolean(question.required),
      order: index
    }));
    try {
      await UniHubAPI.post('surveys/', {
        title,
        description: document.getElementById('srv-desc').value.trim(),
        category: document.getElementById('srv-category').value,
        target_groups: checkedGroups.length ? checkedGroups : this.getMyGroups().map(group => Number(group.id)),
        status: 'published',
        ends_at: deadline ? deadline + 'T23:59:59' : null,
        questions
      });
      await this.refreshSurveyData();
      Store.logActivity(this.user.full_name, `Yangi so‘rovnoma e’lon qildi: ${title}`);
      UI.closeModal('builder-modal');
      UI.toast('So‘rovnoma umumiy bazaga saqlandi va e’lon qilindi!');
      this.renderSurveys();
    } catch (error) {
      console.error('So‘rovnomani saqlashda xatolik:', error);
      UI.toast('So‘rovnoma saqlanmadi: ' + error.message, 'error');
    }
  },

  async toggleSurveyStatus(id) {
    const survey = this.backendSurveys.find(item => String(item.id) === String(id));
    if (!survey) return;
    try {
      await UniHubAPI.patch('surveys/' + id + '/', {
        status: survey.status === 'published' ? 'closed' : 'published'
      });
      await this.refreshSurveyData();
      UI.toast('So‘rovnoma holati yangilandi');
      this.renderSurveys();
    } catch (error) {
      UI.toast('Holatni yangilab bo‘lmadi: ' + error.message, 'error');
    }
  },

  renderApplications() {
    const mySurveys = this.backendSurveys || [];
    const myApps = this.backendSubmissions || [];

    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Arizalarni ko‘rib chiqish</h1>
          <p class="page-subtitle">Talabalar yuborgan arizalarni tasdiqlash, rad etish yoki qo‘shimcha ma’lumot so‘rash</p>
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Talaba</th><th>Guruh</th><th>So‘rovnoma</th><th>Sana</th><th>Holat</th><th>Amal</th></tr></thead>
            <tbody>
              ${myApps.map(a => {
                const srv = mySurveys.find(s => String(s.id) === String(a.survey_id));
                return `
                  <tr>
                    <td class="fw-600">${a.student_name || '-'}</td>
                    <td><span class="badge badge-primary">${a.group_name || '-'}</span></td>
                    <td>${srv ? srv.title : '-'}</td>
                    <td class="text-muted text-sm">${a.submitted_at}</td>
                    <td>${UI.statusBadge(a.status)}</td>
                    <td><button class="btn btn-primary btn-sm" onclick="TutorApp.openReviewModal('${a.id}')">Ko‘rib chiqish</button></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="modal-backdrop" id="review-modal">
        <div class="modal-box modal-lg">
          <div class="modal-header">
            <span class="modal-title">Arizani ko‘rib chiqish va qaror qabul qilish</span>
            <button class="icon-btn" onclick="UI.closeModal('review-modal')"><i data-lucide="x" style="width:16px;height:16px;"></i></button>
          </div>
          <div class="modal-body" id="review-body"></div>
        </div>
      </div>
    `;
    UI.renderShell('applications', html);
  },

  openReviewModal(appId) {
    const app = this.backendSubmissions.find(item => String(item.id) === String(appId));
    if (!app) return;
    const survey = this.backendSurveys.find(item => String(item.id) === String(app.survey_id));
    const questions = survey ? survey.questions : [];
    document.getElementById('review-body').innerHTML = `
      <div class="flex-between mb-3" style="padding:12px;background:var(--surface-alt);border-radius:12px;">
        <div><div class="fw-700">${app.student_name || 'Talaba'}</div>
          <div class="text-muted text-sm">${app.group_name || ''} • ${app.student_username || ''}</div></div>
        ${UI.statusBadge(app.status)}
      </div>
      ${questions.map((question, index) => {
        const value = app.answers[String(question.id)];
        return `<div style="margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid var(--border-light);">
          <div class="text-muted text-sm fw-600">${index + 1}. ${question.label}</div>
          <div class="fw-600 mt-1">${Array.isArray(value) ? value.join(', ') : (value || 'Javob berilmagan')}</div></div>`;
      }).join('')}
      <div class="form-group mt-3"><label class="form-label">Tyutor izohi</label>
        <textarea id="review-comment" class="form-control">${app.tutor_comment || ''}</textarea></div>
      <div class="flex-center" style="justify-content:flex-end;flex-wrap:wrap;">
        <button class="btn btn-danger" onclick="TutorApp.updateAppStatus('${app.id}', 'rejected')">Rad etish</button>
        <button class="btn btn-warning" onclick="TutorApp.updateAppStatus('${app.id}', 'info_requested')">Qo‘shimcha ma’lumot so‘rash</button>
        <button class="btn btn-success" onclick="TutorApp.updateAppStatus('${app.id}', 'approved')">Tasdiqlash</button>
      </div>`;
    UI.openModal('review-modal');
  },

  async updateAppStatus(appId, status) {
    try {
      await UniHubAPI.patch('submissions/' + appId + '/', {
        status, tutor_comment: document.getElementById('review-comment').value.trim()
      });
      await this.refreshSurveyData();
      UI.toast('Ariza holati saqlandi');
    } catch (error) {
      UI.toast('Ariza holatini saqlab bo‘lmadi: ' + error.message, 'error');
    }
    UI.closeModal('review-modal');
    this.renderApplications();
  },

  renderReports() {
    const db = Store.get();
    const myGroups = this.getMyGroups();
    const mySurveys = db.surveys.filter(s => s.tutor_id === this.user.id);

    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Excel va CSV Hisobotlar Generatori</h1>
          <p class="page-subtitle">Guruh, so‘rovnoma, ariza holati va kerakli ustunlarni tanlab tayyor jadval eksport qiling</p>
        </div>
      </div>

      <div class="card mb-3">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Guruhni tanlang</label>
            <select id="rep-group" class="form-control" onchange="TutorApp.refreshReportPreview()">
              <option value="all">Barcha biriktirilgan guruhlar</option>
              ${myGroups.map(g => `<option value="${g.id}">${g.name}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">So‘rovnomani tanlang</label>
            <select id="rep-survey" class="form-control" onchange="TutorApp.refreshReportPreview()">
              <option value="all">Barcha so‘rovnomalar</option>
              ${mySurveys.map(s => `<option value="${s.id}">${s.title}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Ariza holati</label>
            <select id="rep-status" class="form-control" onchange="TutorApp.refreshReportPreview()">
              <option value="all">Barcha holatlar</option>
              <option value="approved">Tasdiqlangan</option>
              <option value="pending">Ko‘rib chiqilmoqda</option>
              <option value="info_requested">Qo‘shimcha ma’lumot so‘ralgan</option>
              <option value="rejected">Rad etilgan</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Hisobot ustunlari</label>
            <div style="display:flex;flex-wrap:wrap;gap:12px;padding-top:8px;">
              <label class="text-sm"><input type="checkbox" class="rep-col" value="student" checked onchange="TutorApp.refreshReportPreview()"> Talaba F.I.Sh</label>
              <label class="text-sm"><input type="checkbox" class="rep-col" value="group" checked onchange="TutorApp.refreshReportPreview()"> Guruh</label>
              <label class="text-sm"><input type="checkbox" class="rep-col" value="survey" checked onchange="TutorApp.refreshReportPreview()"> So‘rovnoma</label>
              <label class="text-sm"><input type="checkbox" class="rep-col" value="status" checked onchange="TutorApp.refreshReportPreview()"> Holat</label>
              <label class="text-sm"><input type="checkbox" class="rep-col" value="comment" checked onchange="TutorApp.refreshReportPreview()"> Tyutor izohi</label>
            </div>
          </div>
        </div>
        <div class="flex-center">
          <button class="btn btn-primary" onclick="TutorApp.exportReport('csv')"><i data-lucide="download"></i> CSV (.csv) yuklab olish</button>
          <button class="btn btn-success" onclick="TutorApp.exportReport('xls')"><i data-lucide="file-spreadsheet"></i> Excel (.xls) yuklab olish</button>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><span class="card-title">Hisobot ko‘rinishi (Live Preview)</span></div>
        <div class="table-wrap" id="report-preview-table"></div>
      </div>
    `;
    UI.renderShell('reports', html);
    this.refreshReportPreview();
  },

  getFilteredReportRows() {
    const db = Store.get();
    const gid = document.getElementById('rep-group')?.value || 'all';
    const sid = document.getElementById('rep-survey')?.value || 'all';
    const status = document.getElementById('rep-status')?.value || 'all';
    const cols = Array.from(document.querySelectorAll('.rep-col:checked')).map(c => c.value);
    const myGroupIds = new Set(this.getMyGroups().map(g => String(g.id)));
    const mySurveys = (db.surveys || []).filter(s => String(s.tutor_id) === String(this.user.id));

    const apps = (db.applications || []).filter(app => {
      if (!mySurveys.some(s => String(s.id) === String(app.survey_id))) return false;
      const student = Store.getUserById(app.student_id);
      if (!student || !myGroupIds.has(String(student.group_id))) return false;
      if (gid !== 'all' && String(student.group_id) !== String(gid)) return false;
      if (sid !== 'all' && String(app.survey_id) !== String(sid)) return false;
      if (status !== 'all' && app.status !== status) return false;
      return true;
    });

    const headers = [];
    if (cols.includes('student')) headers.push('Talaba F.I.Sh');
    if (cols.includes('group')) headers.push('Guruh');
    if (cols.includes('survey')) headers.push('So‘rovnoma');
    if (cols.includes('status')) headers.push('Holat');
    if (cols.includes('comment')) headers.push('Tyutor izohi');

    const rows = apps.map(app => {
      const student = Store.getUserById(app.student_id);
      const group = student ? this.getMyGroups().find(g => String(g.id) === String(student.group_id)) : null;
      const survey = mySurveys.find(s => String(s.id) === String(app.survey_id));
      const row = [];
      if (cols.includes('student')) row.push(student?.full_name || '-');
      if (cols.includes('group')) row.push(group?.name || '-');
      if (cols.includes('survey')) row.push(survey?.title || '-');
      if (cols.includes('status')) row.push(app.status || '-');
      if (cols.includes('comment')) row.push(app.tutor_comment || '');
      return row;
    });
    return { headers, rows };
  },

  refreshReportPreview() {
    const target = document.getElementById('report-preview-table');
    if (!target) return;
    const { headers, rows } = this.getFilteredReportRows();
    if (!headers.length) {
      target.innerHTML = '<p class="text-muted" style="padding:16px;">Kamida bitta ustunni tanlang.</p>';
      return;
    }
    target.innerHTML = `
      <table>
        <thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
        <tbody>
          ${rows.length ? rows.map(row => `<tr>${row.map(value => `<td>${String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${headers.length}" class="text-muted">Ma’lumot topilmadi</td></tr>`}
        </tbody>
      </table>`;
  },

  exportReport(ext) {
    const { headers, rows } = this.getFilteredReportRows();
    const separator = ext === 'xls' ? '\t' : ',';
    const escapeCell = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const content = '\uFEFF' + [headers, ...rows]
      .map(row => row.map(escapeCell).join(separator))
      .join('\r\n');
    const mime = ext === 'xls'
      ? 'application/vnd.ms-excel;charset=utf-8;'
      : 'text/csv;charset=utf-8;';
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `unihub_tyutor_hisobot.${ext}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    UI.toast(`Hisobot (.${ext}) yuklab olindi`);
  },

  renderProfile() {
    const user = this.user || {};
    const groups = this.getMyGroups();
    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Mening profilim</h1>
          <p class="page-subtitle">Shaxsiy ma’lumotlaringiz va biriktirilgan guruhlar</p>
        </div>
      </div>
      <div class="card">
        <div class="flex-center" style="gap:16px;align-items:center;">
          ${UI.renderAvatar(user, 'avatar-lg')}
          <div>
            <h2 style="font-size:20px;font-weight:800;">${user.full_name || user.username || 'Tyutor'}</h2>
            <p class="text-muted">${user.position || 'Tyutor'}</p>
          </div>
        </div>
        <div class="grid-2 mt-3">
          <div><span class="text-muted text-sm">Login</span><div class="fw-600">${user.username || '-'}</div></div>
          <div><span class="text-muted text-sm">Email</span><div class="fw-600">${user.email || '-'}</div></div>
          <div><span class="text-muted text-sm">Telefon</span><div class="fw-600">${user.phone || '-'}</div></div>
          <div><span class="text-muted text-sm">Fakultet</span><div class="fw-600">${user.faculty || '-'}</div></div>
        </div>
      </div>
      ${UI.renderAvatarColorPicker(user)}
      <div class="card mt-3">
        <div class="card-header"><span class="card-title">Biriktirilgan guruhlar (${groups.length})</span></div>
        ${groups.length ? groups.map(group => `<div class="flex-between" style="padding:10px 0;border-bottom:1px solid var(--border-light);"><b>${group.name}</b><span class="text-muted text-sm">${group.direction || ''}</span></div>`).join('') : '<p class="text-muted">Sizga hali guruh biriktirilmagan.</p>'}
      </div>`;
    UI.renderShell('profile', html);
  }
};

// HTML sahifalardagi onclick handlerlar TutorApp obyektiga murojaat qiladi.
window.TutorApp = TutorApp;