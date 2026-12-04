const StudentApp = {
  async init(page) {
    this.user = UI.requireAuth('student');
    if (!this.user) return;
    if (page === 'startups') {
      try {
        const response = await UniHubAPI.get('startups/');
        const projects = Array.isArray(response) ? response : (response.results || []);
        this.backendStartups = projects.map(project => ({
          ...project,
          id: String(project.id),
          owner: String(project.owner),
          members: (project.members || []).map(id => String(id)),
          category: (project.skills_needed || [])[0] || 'IT va texnologiyalar',
          status_label: ({idea: 'G‘oya', recruiting: 'Jamoa yig‘moqda', active: 'Faol', completed: 'Yakunlangan'})[project.status] || project.status
        }));
      } catch (error) {
        console.error('Startaplarni backenddan yuklashda xatolik:', error);
        this.backendStartups = [];
        UI.toast('Startaplarni yuklab bo‘lmadi: ' + error.message, 'error');
      }
    }
    if (page === 'social') {
      await this.loadCreativeActivities();
    }
    if (page === 'surveys' || page === 'dashboard') {
      try {
        const [surveysResponse, submissionsResponse] = await Promise.all([
          UniHubAPI.get('surveys/'), UniHubAPI.get('submissions/')
        ]);
        const surveys = Array.isArray(surveysResponse) ? surveysResponse : (surveysResponse.results || []);
        const submissions = Array.isArray(submissionsResponse) ? submissionsResponse : (submissionsResponse.results || []);
        this.backendSurveys = surveys.map(survey => ({
          ...survey, id: String(survey.id),
          target_groups: (survey.target_groups || []).map(id => String(id)),
          deadline: survey.ends_at ? survey.ends_at.slice(0, 10) : '',
          questions: (survey.questions || []).map(question => ({
            ...question, id: String(question.id), type: question.kind
          }))
        }));
        this.backendSubmissions = submissions.map(item => ({
          ...item, id: String(item.id), survey_id: String(item.survey),
          answers: Object.fromEntries((item.answers || []).map(answer => [
            String(answer.question), answer.json_value !== null && answer.json_value !== undefined
              ? answer.json_value : answer.text_value
          ]))
        }));
      } catch (error) {
        console.error('So‘rovnomalarni backenddan yuklashda xatolik:', error);
        this.backendSurveys = [];
        this.backendSubmissions = [];
        UI.toast('So‘rovnomalarni yuklab bo‘lmadi: ' + error.message, 'error');
      }
    }
    const routes = {
      dashboard: () => this.renderDashboard(),
      profile: () => this.renderProfile(),
      group: () => this.renderGroup(),
      surveys: () => this.renderSurveys(),
      social: () => this.renderSocial(),
      startups: () => this.renderStartups(),
      feed: () => this.renderFeed(),
      settings: () => this.renderSettings()
    };
    (routes[page] || routes.dashboard)();
  },

  renderDashboard() {
    const db = Store.get();
    const grp = Store.getGroupById(this.user.group_id) || (this.user.group_id ? { id: this.user.group_id, name: this.user.group_name || '', direction: this.user.direction || '', tutor_id: null } : null);
    const myApps = this.backendSubmissions || [];
    const approvedApps = myApps.filter(a => a.status === 'approved');
    const startupsCount = Store.getStudentStartupsCount(this.user.id);

    const html = `
      <div class="page-header">
        <div class="flex-center">
          ${UI.renderAvatar(this.user, 'avatar-lg')}
          <div>
            <h1 class="page-title">Salom, ${this.user.full_name.split(' ')[1] || this.user.full_name}!</h1>
            <p class="page-subtitle">${grp ? grp.name : ''} • ${this.user.direction} • ${this.user.course}-kurs</p>
          </div>
        </div>
        <div class="header-actions">
          <a href="surveys.html" class="btn btn-primary"><i data-lucide="clipboard-check"></i> So‘rovnomalar</a>
          <a href="startups.html" class="btn btn-secondary"><i data-lucide="rocket"></i> Yangi startap</a>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div><div class="stat-label">Startap loyihalarim</div><div class="stat-value">${startupsCount}</div><div class="stat-meta">Jamoaviy va shaxsiy</div></div>
          <div class="stat-icon"><i data-lucide="rocket"></i></div>
        </div>
        <div class="stat-card">
          <div><div class="stat-label">Yuborilgan arizalar</div><div class="stat-value">${myApps.length}</div><div class="stat-meta">Faol ishtirok</div></div>
          <div class="stat-icon warning"><i data-lucide="file-text"></i></div>
        </div>
        <div class="stat-card">
          <div><div class="stat-label">Tasdiqlangan arizalar</div><div class="stat-value">${approvedApps.length}</div><div class="stat-meta">Tyutor tomonidan tasdiqlangan</div></div>
          <div class="stat-icon success"><i data-lucide="check-circle-2"></i></div>
        </div>
        <div class="stat-card">
          <div><div class="stat-label">Obunalar (Following)</div><div class="stat-value">${(this.user.following || []).length}</div><div class="stat-meta">Talabalar tarmog‘i</div></div>
          <div class="stat-icon navy"><i data-lucide="users"></i></div>
        </div>
      </div>

      <div class="grid-main-side">
        <div class="card">
          <div class="card-header">
            <span class="card-title">Tavsiya etilgan faoliyatlar va so‘rovnomalar</span>
            <a href="surveys.html" class="text-sm fw-600" style="color:var(--primary);">Barchasi →</a>
          </div>
          ${(this.backendSurveys || []).filter(s => s.status === 'published' && s.target_groups.includes(String(this.user.group_id))).map(srv => `
            <div style="padding:14px;border:1px solid var(--border);border-radius:12px;margin-bottom:10px;">
              <div class="flex-between">
                <span class="badge badge-primary">${srv.category}</span>
                <span class="text-muted text-sm">Muddat: ${srv.deadline}</span>
              </div>
              <div class="fw-700 mt-1">${srv.title}</div>
              <p class="text-muted text-sm mt-1">${srv.description}</p>
            </div>
          `).join('')}
        </div>

        <div class="card">
          <div class="card-header"><span class="card-title">So‘nggi bildirishnomalar</span></div>
          ${db.notifications.filter(n => n.role === 'all' || n.role === 'student').map(n => `
            <div style="padding:10px;border-radius:10px;background:var(--surface-alt);margin-bottom:8px;">
              <div class="fw-600 text-sm">${n.title}</div>
              <div class="text-muted text-sm">${n.text}</div>
              <div class="text-muted" style="font-size:11px;margin-top:2px;">${n.time}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    UI.renderShell('dashboard', html);
  },

  renderProfile() {
    const db = Store.get();
    const grp = Store.getGroupById(this.user.group_id) || (this.user.group_id ? { id: this.user.group_id, name: this.user.group_name || '', direction: this.user.direction || '', tutor_id: null } : null);
    const myStartups = db.startups.filter(s => s.creator_id === this.user.id || s.members.includes(this.user.id));
    const myActs = db.social_activities.filter(a => a.student_id === this.user.id);

    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Mening profilim</h1>
          <p class="page-subtitle">Ommaviy talaba profili va shaxsiy akademik ma’lumotlarning ajratilgan ko‘rinishi</p>
        </div>
      </div>

      <div class="grid-main-side">
        <div class="card">
          <div class="card-header">
            <span class="card-title">Ommaviy profil (Boshqa talabalarga ko‘rinadi)</span>
            <span class="badge badge-success">Ommaviy</span>
          </div>
          <div class="flex-center mb-3">
            ${UI.renderAvatar(this.user, 'avatar-xl')}
            <div>
              <h2 style="font-size:20px;font-weight:800;">${this.user.full_name}</h2>
              <p class="text-muted text-sm">${grp ? grp.name : ''} • ${this.user.direction}</p>
              <label class="btn btn-secondary btn-sm mt-2" style="cursor:pointer;">
                <i data-lucide="camera"></i> Rasm yuklash
                <input type="file" accept="image/*" style="display:none;" onchange="StudentApp.uploadAvatar(this)">
              </label>
            </div>
          </div>

          <form onsubmit="StudentApp.saveProfile(event)">
            <div class="form-group">
              <label class="form-label">Biografiya (Ixtiyoriy)</label>
              <textarea id="stu-bio" class="form-control">${this.user.bio || ''}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Ko‘nikmalar (Vergul bilan ajrating)</label>
              <input type="text" id="stu-skills" class="form-control" value="${(this.user.skills || []).join(', ')}">
            </div>
            <button type="submit" class="btn btn-primary">Profilni yangilash</button>
          </form>

          ${UI.renderAvatarColorPicker(this.user)}
          <div class="mt-3">
            <div class="fw-700 mb-2">Yutuqlarim</div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              ${(this.user.achievements || []).map(a => `<span class="badge badge-warning">🏆 ${a}</span>`).join('') || '<span class="text-muted text-sm">Hozircha kiritilmagan</span>'}
            </div>
          </div>
        </div>

        <div>
          <div class="card mb-3" style="border-left:4px solid var(--navy);">
            <div class="card-header">
              <span class="card-title">Shaxsiy akademik ma’lumotlar</span>
              <span class="badge badge-neutral">🔒 Maxfiy (Faqat siz va tyutor)</span>
            </div>
            <div class="text-sm mb-2"><b>Talaba ID:</b> ${this.user.student_id_num}</div>
            <div class="text-sm mb-2"><b>Joriy GPA:</b> ${this.user.gpa}</div>
            <div class="text-sm mb-2"><b>Telefon:</b> ${this.user.phone}</div>
            <div class="text-sm"><b>Email:</b> ${this.user.email}</div>
          </div>

          <div class="card">
            <div class="card-header"><span class="card-title">Loyihalar (${myStartups.length}) va Faollik (${myActs.length})</span></div>
            ${myStartups.map(s => `<div class="text-sm fw-600 mb-1">🚀 ${s.title}</div>`).join('')}
            ${myActs.map(a => `<div class="text-sm text-muted mt-1">🏅 ${a.title}</div>`).join('')}
          </div>
        </div>
      </div>
    `;
    UI.renderShell('profile', html);
  },

  async uploadAvatar(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      UI.toast('Faqat JPG, PNG yoki WEBP formatidagi rasm tanlang.', 'error');
      input.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      UI.toast('Rasm hajmi 5 MB dan oshmasligi kerak.', 'error');
      input.value = '';
      return;
    }
    const label = input.closest('label');
    if (label) label.style.pointerEvents = 'none';
    try {
      const result = await UniHubAPI.uploadAvatar(file);
      this.user.avatar = result.avatar;
      window.UNIHUB_SERVER_USER = { ...window.UNIHUB_SERVER_USER, avatar: result.avatar };
      UI.toast('Profil rasmi serverga saqlandi.');
      this.renderProfile();
    } catch (error) {
      console.error('Avatar yuklashda xatolik:', error);
      UI.toast('Rasm yuklanmadi: ' + error.message, 'error');
    } finally {
      if (label) label.style.pointerEvents = '';
      input.value = '';
    }
  },

  saveProfile(e) {
    e.preventDefault();
    const db = Store.get();
    const u = db.users.find(x => x.id === this.user.id);
    u.bio = document.getElementById('stu-bio').value.trim();
    u.skills = document.getElementById('stu-skills').value.split(',').map(s => s.trim()).filter(Boolean);
    Store.save(db);
    this.user = u;
    UI.toast('Ommaviy profil ma’lumotlari saqlandi');
    this.renderProfile();
  },

  renderGroup() {
    const grp = this.user.group_id ? {
      id: this.user.group_id,
      name: this.user.group_name || '',
      direction: this.user.direction || ''
    } : null;
    const tutor = this.user.group_tutor || null;
    const classmates = Array.isArray(this.user.classmates) ? this.user.classmates : [];

    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Mening guruhim — ${grp ? grp.name : 'Guruh biriktirilmagan'}</h1>
          <p class="page-subtitle">${grp ? grp.direction : ''} • Kursdoshlar: ${classmates.length + 1}</p>
        </div>
      </div>

      <div class="card mb-3">
        <div class="card-header"><span class="card-title">Mening tyutorim</span></div>
        ${tutor ? `
          <div class="flex-center" style="justify-content:flex-start;gap:14px;">
            ${UI.renderAvatar(tutor, 'avatar-lg')}
            <div>
              <div class="fw-700">${tutor.full_name}</div>
              <div class="text-muted text-sm">${tutor.position || 'Guruh tyutori'}</div>
              ${tutor.phone ? `<div class="text-sm mt-1">${tutor.phone}</div>` : ''}
              ${tutor.email ? `<div class="text-sm">${tutor.email}</div>` : ''}
            </div>
          </div>
        ` : '<p class="text-muted text-sm">Guruhingizga hali tyutor biriktirilmagan. Administratorga murojaat qiling.</p>'}
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Mening kursdoshlarim</span>
          <span class="badge badge-primary">${classmates.length + 1} talaba</span>
        </div>
        <div class="grid-3">
          <div class="card">
            <div class="flex-center" style="justify-content:flex-start;gap:10px;">
              ${UI.renderAvatar(this.user, 'avatar-md')}
              <div><div class="fw-700">${this.user.full_name}</div><div class="text-muted text-sm">Siz</div></div>
            </div>
          </div>
          ${classmates.map(c => `
            <div class="card">
              <div class="flex-center" style="justify-content:flex-start;gap:10px;">
                ${UI.renderAvatar(c, 'avatar-md')}
                <div>
                  <div class="fw-700">${c.full_name}</div>
                  <div class="text-muted text-sm">${c.course ? c.course + '-kurs' : 'Kursdosh'}</div>
                </div>
              </div>
              ${c.bio ? `<p class="text-muted text-sm mt-2">${c.bio}</p>` : ''}
            </div>
          `).join('')}
        </div>
        ${classmates.length ? '' : '<p class="text-muted text-sm mt-2">Hozircha guruhingizda boshqa talaba profili mavjud emas.</p>'}
      </div>
    `;
    UI.renderShell('group', html);
  },

  renderSurveys() {
    const available = (this.backendSurveys || []).filter(s =>
      s.status === 'published' && s.target_groups.includes(String(this.user.group_id))
    );
    const myApps = this.backendSubmissions || [];

    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">So‘rovnomalar va Mening arizalarim</h1>
          <p class="page-subtitle">Guruhingiz uchun ochiq so‘rovnomalarni to‘ldiring va arizalar holatini kuzating</p>
        </div>
      </div>

      <div class="grid-2 mb-3">
        ${available.map(srv => {
          const existing = myApps.find(a => String(a.survey_id) === String(srv.id));
          return `
            <div class="card">
              <div class="flex-between mb-2">
                <span class="badge badge-primary">${srv.category}</span>
                <span class="text-muted text-sm">Muddat: ${srv.deadline}</span>
              </div>
              <h3 class="fw-700" style="font-size:16px;">${srv.title}</h3>
              <p class="text-muted text-sm mt-1 mb-3">${srv.description}</p>
              ${existing ? `
                <div class="flex-between">
                  ${UI.statusBadge(existing.status)}
                  <span class="text-muted text-sm">Topshirilgan: ${existing.submitted_at}</span>
                </div>
              ` : `
                <button class="btn btn-primary btn-sm" onclick="StudentApp.openApplyModal('${srv.id}')">Ariza topshirish</button>
              `}
            </div>
          `;
        }).join('')}
      </div>

      <div class="card">
        <div class="card-header"><span class="card-title">Topshirilgan arizalarim holati</span></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>So‘rovnoma</th><th>Topshirilgan sana</th><th>Holat</th><th>Tyutor izohi</th></tr></thead>
            <tbody>
              ${myApps.map(a => {
                const srv = available.find(s => String(s.id) === String(a.survey_id)) || (this.backendSurveys || []).find(s => String(s.id) === String(a.survey_id));
                return `
                  <tr>
                    <td class="fw-600">${srv ? srv.title : '-'}</td>
                    <td class="text-muted text-sm">${a.submitted_at}</td>
                    <td>${UI.statusBadge(a.status)}</td>
                    <td class="text-sm">${a.tutor_comment || '—'}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="modal-backdrop" id="apply-modal">
        <div class="modal-box modal-lg">
          <div class="modal-header">
            <span class="modal-title" id="apply-title">Ariza to‘ldirish</span>
            <button class="icon-btn" onclick="UI.closeModal('apply-modal')"><i data-lucide="x" style="width:16px;height:16px;"></i></button>
          </div>
          <form onsubmit="StudentApp.submitApplication(event)">
            <div class="modal-body" id="apply-body"></div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" onclick="UI.closeModal('apply-modal')">Bekor qilish</button>
              <button type="submit" class="btn btn-primary">Arizani yuborish</button>
            </div>
          </form>
        </div>
      </div>
    `;
    UI.renderShell('surveys', html);
  },

  openApplyModal(srvId) {
    const srv = (this.backendSurveys || []).find(survey => String(survey.id) === String(srvId));
    if (!srv) return;
    this.activeApplySurveyId = String(srvId);
    document.getElementById('apply-title').textContent = srv.title;
    document.getElementById('apply-body').innerHTML = srv.questions.map((q, i) => {
      const required = q.required ? 'required' : '';
      let control = '';
      if (q.type === 'long_text' || q.type === 'bio') {
        control = `<textarea name="${q.id}" class="form-control" ${required}></textarea>`;
      } else if (q.type === 'dropdown' || q.type === 'single_choice') {
        control = `<select name="${q.id}" class="form-control" ${required}><option value="">Tanlang</option>${(q.options || []).map(o => `<option value="${o}">${o}</option>`).join('')}</select>`;
      } else if (q.type === 'multiple_choice') {
        control = (q.options || []).map(o => `<label class="flex-center" style="justify-content:flex-start;gap:8px;margin:6px 0;"><input type="checkbox" name="q-${q.id}" value="${o}"> ${o}</label>`).join('');
      } else if (q.type === 'yes_no') {
        control = `<select name="${q.id}" class="form-control" ${required}><option value="">Tanlang</option><option value="Ha">Ha</option><option value="Yo‘q">Yo‘q</option></select>`;
      } else if (q.type === 'date') {
        control = `<input type="date" name="${q.id}" class="form-control" ${required}>`;
      } else {
        control = `<input type="text" name="${q.id}" class="form-control" placeholder="${q.type === 'file_upload' || q.type === 'image_upload' ? 'Fayl nomi yoki havolasi' : 'Javobingiz'}" ${required}>`;
      }
      return `<div class="form-group"><label class="form-label">${i + 1}. ${q.label}</label>${control}</div>`;
    }).join('');
    UI.openModal('apply-modal');
  },

  async submitApplication(e) {
    e.preventDefault();
    const survey = (this.backendSurveys || []).find(item => String(item.id) === String(this.activeApplySurveyId));
    if (!survey) return;
    const formData = new FormData(e.target);
    const answers = survey.questions.map(question => {
      const value = question.type === 'multiple_choice'
        ? formData.getAll('q-' + question.id)
        : (formData.get(question.id) || '');
      return {
        question: Number(question.id),
        text_value: Array.isArray(value) ? '' : String(value),
        json_value: Array.isArray(value) ? value : null
      };
    });
    try {
      await UniHubAPI.post('submissions/', { survey: Number(survey.id), answers });
      const response = await UniHubAPI.get('submissions/');
      const submissions = Array.isArray(response) ? response : (response.results || []);
      this.backendSubmissions = submissions.map(item => ({
        ...item, id: String(item.id), survey_id: String(item.survey),
        answers: Object.fromEntries((item.answers || []).map(answer => [
          String(answer.question), answer.json_value !== null && answer.json_value !== undefined
            ? answer.json_value : answer.text_value
        ]))
      }));
      Store.logActivity(this.user.full_name, `“${survey.title}” so‘rovnomasiga javob yubordi`);
      UI.closeModal('apply-modal');
      UI.toast('Javobingiz umumiy bazaga saqlandi va tyutorga yuborildi!');
      this.renderSurveys();
    } catch (error) {
      console.error('Javob yuborishda xatolik:', error);
      UI.toast('Javob yuborilmadi: ' + error.message, 'error');
    }
  },

  async loadCreativeActivities() {
    try {
      const response = await UniHubAPI.get('posts/');
      const posts = Array.isArray(response) ? response : (response.results || []);
      this.backendCreativeActivities = posts.map(post => ({
        ...post,
        id: String(post.id),
        author: String(post.author),
        images: [post.image, post.image_2, post.image_3, post.image_4, post.image_5].filter(Boolean)
      }));
      this.creativeGalleryIndex = this.creativeGalleryIndex || {};
    } catch (error) {
      console.error('Ijodiy faoliyatlarni yuklashda xatolik:', error);
      this.backendCreativeActivities = [];
      UI.toast('Ijodiy faoliyatlarni yuklab bo‘lmadi: ' + error.message, 'error');
    }
  },

  renderSocial() {
    const activities = this.backendCreativeActivities || [];
    const categories = [
      'Sport', 'Madaniy faoliyat', 'Tashkiliy faoliyat',
      'IT va texnologiyalar', 'Ilmiy faoliyat', 'Volontyorlik',
      'Boshqa faoliyatlar'
    ];

    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Ijodiy faoliyat</h1>
          <p class="page-subtitle">Yutuqlaringiz, tadbirlar va ijodiy ishlaringizni rasmlar bilan barcha talabalar bilan ulashing</p>
        </div>
        <button class="btn btn-primary" onclick="UI.openModal('social-modal')"><i data-lucide="plus"></i> Yangi faoliyat qo‘shish</button>
      </div>

      <div class="grid-2">
        ${activities.map(act => {
          const images = act.images || [];
          const index = Math.min(this.creativeGalleryIndex[act.id] || 0, Math.max(images.length - 1, 0));
          const author = Store.getUserById(act.author);
          const authorName = act.author_name || author?.full_name || (act.author === String(this.user.id) ? this.user.full_name : 'Talaba');
          const date = act.created_at ? new Date(act.created_at).toLocaleDateString('uz-UZ') : '';
          return `
            <div class="card creative-activity-card">
              <div class="flex-between mb-2">
                <span class="badge badge-primary">${act.category || 'Faoliyat'}</span>
                <span class="text-muted text-sm">${date}</span>
              </div>
              <div class="text-muted text-sm mb-2"><i data-lucide="user-round" style="width:14px;height:14px;vertical-align:middle;"></i> ${authorName}</div>
              <h3 class="fw-700">${act.title || 'Ijodiy faoliyat'}</h3>
              <p class="text-muted text-sm mt-1">${act.content || ''}</p>
              ${images.length ? `
                <div class="creative-gallery" data-gallery-post="${act.id}">
                  <button type="button" class="creative-gallery-image" onclick="StudentApp.openCreativeImage('${act.id}')" aria-label="Rasmni kattalashtirish">
                    <img src="${images[index]}" alt="${act.title || 'Faoliyat rasmi'}" loading="lazy">
                  </button>
                  ${images.length > 1 ? `
                    <button type="button" class="creative-gallery-arrow creative-gallery-prev" onclick="StudentApp.shiftCreativeGallery('${act.id}', -1)" aria-label="Oldingi rasm">‹</button>
                    <button type="button" class="creative-gallery-arrow creative-gallery-next" onclick="StudentApp.shiftCreativeGallery('${act.id}', 1)" aria-label="Keyingi rasm">›</button>
                    <span class="creative-gallery-count">${index + 1} / ${images.length}</span>
                  ` : ''}
                </div>
                <div class="modal-backdrop startup-lightbox" id="creative-image-${act.id}" onclick="if(event.target===this) UI.closeModal('creative-image-${act.id}')">
                  <div class="modal-box startup-lightbox-box">
                    <div class="modal-header">
                      <span class="modal-title">${act.title || 'Faoliyat rasmi'}</span>
                      <button type="button" class="icon-btn" onclick="UI.closeModal('creative-image-${act.id}')" aria-label="Yopish"><i data-lucide="x"></i></button>
                    </div>
                    <div class="modal-body startup-lightbox-body creative-lightbox-gallery" data-gallery-post="${act.id}">
                      <img src="${images[index]}" alt="${act.title || 'Faoliyat rasmi'}">
                      ${images.length > 1 ? `
                        <button type="button" class="creative-gallery-arrow creative-gallery-prev" onclick="StudentApp.shiftCreativeGallery('${act.id}', -1)" aria-label="Oldingi rasm">‹</button>
                        <button type="button" class="creative-gallery-arrow creative-gallery-next" onclick="StudentApp.shiftCreativeGallery('${act.id}', 1)" aria-label="Keyingi rasm">›</button>
                        <span class="creative-gallery-count">${index + 1} / ${images.length}</span>
                      ` : ''}
                    </div>
                  </div>
                </div>
              ` : '<div class="startup-image-empty"><i data-lucide="image"></i><span>Rasm biriktirilmagan</span></div>'}
              ${act.author === String(this.user.id) && images.length < 5 ? `
                <label class="btn btn-secondary btn-sm mt-2" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                  <i data-lucide="image-plus"></i> Rasm qo‘shish (${images.length}/5)
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple style="display:none;" onchange="StudentApp.addCreativeImages('${act.id}', this)">
                </label>
              ` : ''}
            </div>
          `;
        }).join('') || '<div class="card"><p class="text-muted">Hozircha ijodiy faoliyatlar mavjud emas. Birinchi bo‘lib o‘z faoliyatingizni ulashing.</p></div>'}
      </div>

      <div class="modal-backdrop" id="social-modal">
        <div class="modal-box">
          <div class="modal-header">
            <span class="modal-title">Yangi ijodiy faoliyat</span>
            <button class="icon-btn" onclick="UI.closeModal('social-modal')"><i data-lucide="x" style="width:16px;height:16px;"></i></button>
          </div>
          <form onsubmit="StudentApp.publishActivity(event)">
            <div class="modal-body">
              <div class="form-group">
                <label class="form-label">Kategoriya</label>
                <select id="act-cat" class="form-control">
                  ${categories.map(category => `<option value="${category}">${category}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Sarlavha</label>
                <input type="text" id="act-title" class="form-control" required maxlength="200" placeholder="Masalan: Respublika dasturlash olimpiadasi">
              </div>
              <div class="form-group">
                <label class="form-label">Tavsif</label>
                <textarea id="act-desc" class="form-control" placeholder="Faoliyat haqida qisqacha ma’lumot..."></textarea>
              </div>
              <div class="form-group">
                <label class="form-label">Rasmlar (5 tagacha)</label>
                <input type="file" id="act-img" accept="image/jpeg,image/png,image/webp" multiple class="form-control">
                <small class="text-muted">JPG, PNG yoki WEBP. Har biri 5 MB gacha. 1–5 ta rasm tanlashingiz mumkin.</small>
                <div id="act-image-previews" class="creative-upload-previews"></div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" onclick="UI.closeModal('social-modal')">Bekor qilish</button>
              <button type="submit" id="creative-submit-btn" class="btn btn-primary">Nashr qilish</button>
            </div>
          </form>
        </div>
      </div>
    `;
    UI.renderShell('social', html);
    const imageInput = document.getElementById('act-img');
    if (imageInput) imageInput.addEventListener('change', () => {
      const previews = document.getElementById('act-image-previews');
      const files = Array.from(imageInput.files || []);
      const valid = files.length <= 5 && files.every(file =>
        ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) && file.size <= 5 * 1024 * 1024
      );
      if (!valid) {
        imageInput.value = '';
        previews.innerHTML = '';
        UI.toast('5 tagacha JPG, PNG yoki WEBP rasm tanlang. Har biri 5 MB dan oshmasin.', 'error');
        return;
      }
      previews.innerHTML = files.map(file => `<img src="${URL.createObjectURL(file)}" alt="Tanlangan rasm">`).join('');
    });
  },

  shiftCreativeGallery(postId, direction) {
    const post = (this.backendCreativeActivities || []).find(item => String(item.id) === String(postId));
    if (!post || !post.images || post.images.length < 2) return;
    const current = this.creativeGalleryIndex[postId] || 0;
    this.creativeGalleryIndex[postId] = (current + direction + post.images.length) % post.images.length;
    const index = this.creativeGalleryIndex[postId];
    document.querySelectorAll(`[data-gallery-post="${postId}"]`).forEach(gallery => {
      const img = gallery.querySelector('img');
      if (img) img.src = post.images[index];
      const counter = gallery.querySelector('.creative-gallery-count');
      if (counter) counter.textContent = `${index + 1} / ${post.images.length}`;
    });
  },

  openCreativeImage(postId) {
    UI.openModal('creative-image-' + postId);
  },

  async addCreativeImages(postId, input) {
    const files = Array.from(input?.files || []);
    if (!files.length) return;
    const post = (this.backendCreativeActivities || []).find(item => String(item.id) === String(postId));
    if (!post) return;
    const remaining = 5 - (post.images || []).length;
    if (files.length > remaining || !files.every(file =>
      ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) && file.size <= 5 * 1024 * 1024
    )) {
      UI.toast(`Faqat JPG, PNG yoki WEBP tanlang. Yana ${remaining} tagacha rasm qo‘shishingiz mumkin (har biri 5 MB gacha).`, 'error');
      input.value = '';
      return;
    }
    const slots = ['image', 'image_2', 'image_3', 'image_4', 'image_5'];
    const formData = new FormData();
    files.forEach((file, index) => formData.append(slots[(post.images || []).length + index], file));
    try {
      await UniHubAPI.patchForm(`posts/${postId}/`, formData);
      await this.loadCreativeActivities();
      UI.toast('Rasmlar muvaffaqiyatli yuklandi!');
      this.renderSocial();
    } catch (error) {
      console.error('Ijodiy faoliyat rasmlarini yuklashda xatolik:', error);
      UI.toast('Rasmlar yuklanmadi: ' + error.message, 'error');
      input.value = '';
    }
  },

  async publishActivity(e) {
    e.preventDefault();
    const button = document.getElementById('creative-submit-btn');
    const fileInput = document.getElementById('act-img');
    const files = Array.from(fileInput?.files || []);
    if (files.length > 5 || !files.every(file =>
      ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) && file.size <= 5 * 1024 * 1024
    )) {
      UI.toast('5 tagacha JPG, PNG yoki WEBP rasm tanlang. Har biri 5 MB dan oshmasin.', 'error');
      return;
    }
    if (button) { button.disabled = true; button.textContent = 'Saqlanmoqda...'; }
    try {
      const formData = new FormData();
      formData.append('title', document.getElementById('act-title').value.trim());
      formData.append('category', document.getElementById('act-cat').value);
      formData.append('content', document.getElementById('act-desc').value.trim() || document.getElementById('act-title').value.trim());
      formData.append('is_published', 'true');
      const slots = ['image', 'image_2', 'image_3', 'image_4', 'image_5'];
      files.forEach((file, index) => formData.append(slots[index], file));
      await UniHubAPI.postForm('posts/', formData);
      await this.loadCreativeActivities();
      UI.closeModal('social-modal');
      UI.toast('Ijodiy faoliyat serverga saqlandi va talabalar uchun e’lon qilindi!');
      this.renderSocial();
    } catch (error) {
      console.error('Ijodiy faoliyatni saqlashda xatolik:', error);
      UI.toast('Faoliyat saqlanmadi: ' + error.message, 'error');
    } finally {
      if (button) { button.disabled = false; button.textContent = 'Nashr qilish'; }
    }
  },

  renderStartups() {
    const projects = this.backendStartups || [];
    const db = Store.get();

    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Talabalar Startap Loyihalari</h1>
          <p class="page-subtitle">O‘z startapingizni yarating, talabalarni jamoaga taklif qiling va boshqa loyihalarni ko‘ring</p>
        </div>
        <button class="btn btn-primary" onclick="UI.openModal('startup-modal')"><i data-lucide="rocket"></i> Yangi startap yaratish</button>
      </div>

      <div class="grid-2">
        ${projects.map(stp => {
          const isMember = stp.owner === String(this.user.id) || stp.members.includes(String(this.user.id));
          const memberNames = stp.members.map(mid => {
            const member = Store.getUserById(mid);
            return member ? member.full_name : (mid === String(this.user.id) ? this.user.full_name : '');
          }).filter(Boolean);
          return `
            <div class="card">
              <div class="flex-between mb-2">
                <span class="badge badge-primary">${stp.category}</span>
                <span class="badge badge-success">${stp.status_label}</span>
              </div>
              ${stp.owner === String(this.user.id) ? `
                <label class="btn btn-secondary btn-sm mt-2" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                  <i data-lucide="image-plus"></i> ${stp.image ? 'Rasmni almashtirish' : 'Rasm yuklash'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" style="display:none;" onchange="StudentApp.updateStartupImage('${stp.id}', this)">
                </label>
              ` : ''}
              ${stp.image ? `
                <button type="button" class="startup-image-preview" onclick="StudentApp.openStartupImage('${stp.id}')" aria-label="Startap rasmini katta ko‘rish">
                  <img src="${stp.image}" alt="${stp.title} startap rasmi" loading="lazy">
                  <span><i data-lucide="zoom-in"></i> Rasmni ko‘rish</span>
                </button>
              ` : '<div class="startup-image-empty"><i data-lucide="image"></i><span>Hozircha rasm yuklanmagan</span></div>'}
              <h3 style="font-size:17px;font-weight:800;">${stp.title}</h3>
              <p class="text-muted text-sm mt-1 mb-3">${stp.description || stp.summary || ''}</p>
              <div class="mb-3">
                <div class="text-sm fw-600 mb-1">Jamoa a’zolari (${memberNames.length} nafar):</div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  ${memberNames.map(name => `<span class="badge badge-neutral">${name}</span>`).join('')}
                </div>
              </div>
              <div class="flex-between">
                <span class="text-muted text-sm">Loyiha egasi: ${stp.owner === String(this.user.id) ? 'Siz' : (Store.getUserById(stp.owner)?.full_name || 'Talaba')}</span>
                ${!isMember ? `<button class="btn btn-secondary btn-sm" onclick="StudentApp.joinStartup('${stp.id}')">Jamoaga qo‘shilish</button>` :
                  `<span class="badge badge-success">Jamoa a’zosisiz</span>`}
              </div>
              ${stp.image ? `
                <div class="modal-backdrop startup-lightbox" id="startup-image-${stp.id}" onclick="if(event.target===this) UI.closeModal('startup-image-${stp.id}')">
                  <div class="modal-box startup-lightbox-box">
                    <div class="modal-header">
                      <span class="modal-title">${stp.title}</span>
                      <button type="button" class="icon-btn" onclick="UI.closeModal('startup-image-${stp.id}')" aria-label="Yopish"><i data-lucide="x"></i></button>
                    </div>
                    <div class="modal-body startup-lightbox-body"><img src="${stp.image}" alt="${stp.title} startap rasmi"></div>
                  </div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('') || '<div class="card"><p class="text-muted">Hozircha startap loyihalari mavjud emas. Birinchi loyihani siz yarating.</p></div>'}
      </div>

      <div class="modal-backdrop" id="startup-modal">
        <div class="modal-box">
          <div class="modal-header">
            <span class="modal-title">Yangi startap loyiha yaratish</span>
            <button class="icon-btn" onclick="UI.closeModal('startup-modal')"><i data-lucide="x" style="width:16px;height:16px;"></i></button>
          </div>
          <form onsubmit="StudentApp.createStartup(event)" style="display:flex;flex-direction:column;flex:1;min-height:0;overflow:hidden;">
            <div class="modal-body" style="flex:1;min-height:0;overflow-y:auto;">
              <div class="form-group">
                <label class="form-label">Startap nomi</label>
                <input type="text" id="stp-title" class="form-control" required maxlength="200" placeholder="Masalan: EduPath AI">
              </div>
              <div class="form-group">
                <label class="form-label">Kategoriya</label>
                <select id="stp-cat" class="form-control">
                  <option>IT va texnologiyalar</option>
                  <option>Sun’iy intellekt</option>
                  <option>EdTech</option>
                  <option>Ijtimoiy loyiha</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Loyiha tavsifi</label>
                <textarea id="stp-desc" class="form-control" required placeholder="Loyiha qanday muammoni hal qiladi?"></textarea>
              </div>
              <div class="form-group">
                <label class="form-label">Startap rasmi</label>
                <input type="file" id="stp-image" class="form-control" accept="image/jpeg,image/png,image/webp">
                <small class="text-muted">JPG, PNG yoki WEBP. Maksimal hajmi 5 MB.</small>
                <img id="stp-image-preview" alt="Tanlangan startap rasmi" style="display:none;width:100%;max-height:180px;object-fit:cover;border-radius:12px;margin-top:10px;">
              </div>
              <p class="text-muted text-sm">Loyiha serverda saqlanadi. Boshqa talabalar loyiha sahifasidan jamoaga qo‘shilishi mumkin.</p>
            </div>
            <div class="modal-footer" style="position:sticky;bottom:0;flex-shrink:0;background:var(--surface);z-index:2;">
              <button type="button" class="btn btn-secondary" onclick="UI.closeModal('startup-modal')">Bekor qilish</button>
              <button type="submit" id="startup-submit-btn" class="btn btn-primary" style="min-width:170px;min-height:42px;display:inline-flex;align-items:center;justify-content:center;">Startapni yaratish</button>
            </div>
          </form>
        </div>
      </div>
    `;
    UI.renderShell('startups', html);
    const imageInput = document.getElementById('stp-image');
    if (imageInput) imageInput.addEventListener('change', () => {
      const preview = document.getElementById('stp-image-preview');
      const file = imageInput.files && imageInput.files[0];
      if (!preview) return;
      if (!file) { preview.removeAttribute('src'); preview.style.display = 'none'; return; }
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
        imageInput.value = '';
        UI.toast('JPG, PNG yoki WEBP rasm tanlang (maksimal 5 MB).', 'error');
        preview.removeAttribute('src');
        preview.style.display = 'none';
        return;
      }
      preview.src = URL.createObjectURL(file);
      preview.style.display = 'block';
    });
  },

  openStartupImage(id) {
    UI.openModal('startup-image-' + id);
  },

  async updateStartupImage(id, input) {
    const file = input && input.files && input.files[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      UI.toast('JPG, PNG yoki WEBP rasm tanlang (maksimal 5 MB).', 'error');
      input.value = '';
      return;
    }
    const formData = new FormData();
    formData.append('image', file);
    try {
      const updated = await UniHubAPI.patchForm(`startups/${id}/`, formData);
      this.backendStartups = (this.backendStartups || []).map(project =>
        String(project.id) === String(id) ? {
          ...project,
          ...updated,
          id: String(updated.id),
          owner: String(updated.owner),
          members: (updated.members || project.members || []).map(memberId => String(memberId)),
          category: (updated.skills_needed || project.skills_needed || [project.category])[0] || project.category,
          status_label: ({idea: 'G‘oya', recruiting: 'Jamoa yig‘moqda', active: 'Faol', completed: 'Yakunlangan'})[updated.status] || updated.status,
          image: updated.image || ''
        } : project
      );
      UI.toast('Startap rasmi yangilandi!');
      this.renderStartups();
    } catch (error) {
      console.error('Startap rasmini yangilashda xatolik:', error);
      UI.toast('Rasm yangilanmadi: ' + error.message, 'error');
      input.value = '';
    }
  },

  async createStartup(e) {
    e.preventDefault();
    const button = document.getElementById('startup-submit-btn');
    if (button) {
      button.disabled = true;
      button.textContent = 'Saqlanmoqda...';
    }
    try {
      const title = document.getElementById('stp-title').value.trim();
      const description = document.getElementById('stp-desc').value.trim();
      const category = document.getElementById('stp-cat').value;
      const formData = new FormData();
      formData.append('title', title);
      formData.append('summary', description.slice(0, 300) || title);
      formData.append('description', description);
      formData.append('skills_needed', JSON.stringify([category]));
      formData.append('status', 'idea');
      formData.append('is_public', 'true');
      const imageFile = document.getElementById('stp-image').files[0];
      if (imageFile) formData.append('image', imageFile);
      const created = await UniHubAPI.postForm('startups/', formData);
      const project = {
        ...created,
        image: created.image || '',
        id: String(created.id),
        owner: String(created.owner),
        members: (created.members || []).map(id => String(id)),
        category: (created.skills_needed || [])[0] || category,
        status_label: 'G‘oya'
      };
      this.backendStartups = [project, ...(this.backendStartups || []).filter(item => String(item.id) !== String(project.id))];
      UI.closeModal('startup-modal');
      UI.toast('Startap muvaffaqiyatli serverga saqlandi!');
      this.renderStartups();
    } catch (error) {
      console.error('Startap yaratishda xatolik:', error);
      UI.toast('Startap saqlanmadi: ' + error.message, 'error');
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = 'Startapni yaratish';
      }
    }
  },

  async joinStartup(stpId) {
    try {
      await UniHubAPI.post(`startups/${stpId}/join/`, {});
      const response = await UniHubAPI.get('startups/');
      const projects = Array.isArray(response) ? response : (response.results || []);
      this.backendStartups = projects.map(project => ({
        ...project,
        image: project.image || '',
        id: String(project.id),
        owner: String(project.owner),
        members: (project.members || []).map(id => String(id)),
        category: (project.skills_needed || [])[0] || 'IT va texnologiyalar',
        status_label: ({idea: 'G‘oya', recruiting: 'Jamoa yig‘moqda', active: 'Faol', completed: 'Yakunlangan'})[project.status] || project.status
      }));
      UI.toast('Siz startap jamoasiga qo‘shildingiz!');
      this.renderStartups();
    } catch (error) {
      console.error('Startap jamoasiga qo‘shilishda xatolik:', error);
      UI.toast('Jamoaga qo‘shib bo‘lmadi: ' + error.message, 'error');
    }
  },

  renderFeed() {
    const db = Store.get();
    const suggested = db.users.filter(u => u.role === 'student' && u.id !== this.user.id);

    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Talabalar ijtimoiy lentasi</h1>
          <p class="page-subtitle">Kursdoshlar yutuqlari, startap yangiliklari va obunalar tarmog‘i</p>
        </div>
      </div>

      <div class="grid-main-side">
        <div>
          ${db.social_activities.map(act => {
            const author = Store.getUserById(act.student_id);
            const grp = author ? Store.getGroupById(author.group_id) : null;
            const liked = act.likes.includes(this.user.id);
            return `
              <div class="post-card">
                <div class="flex-between mb-2">
                  <div class="flex-center">
                    ${UI.renderAvatar(author)}
                    <div>
                      <div class="fw-700">${author ? author.full_name : 'Talaba'} ${author?.online ? '🟢' : ''}</div>
                      <div class="text-muted text-sm">${grp ? grp.name : ''} • ${act.created_at}</div>
                    </div>
                  </div>
                  <span class="badge badge-primary">${act.category}</span>
                </div>
                <h4 class="fw-700 mt-2">${act.title}</h4>
                <p class="text-muted text-sm mt-1">${act.description}</p>
                ${act.image ? `<img src="${act.image}" class="post-image" alt="Post">` : ''}

                <div class="flex-center mt-3" style="border-top:1px solid var(--border-light);padding-top:10px;">
                  <button class="btn ${liked ? 'btn-primary' : 'btn-secondary'} btn-sm" onclick="StudentApp.toggleLike('${act.id}')">
                    ❤️ ${act.likes.length} Layk
                  </button>
                  <span class="text-muted text-sm">💬 ${act.comments.length} ta izoh</span>
                </div>

                <div class="mt-2">
                  ${act.comments.map(c => {
                    const cu = Store.getUserById(c.user_id);
                    return `<div class="text-sm" style="padding:6px 10px;background:var(--surface-alt);border-radius:8px;margin-top:6px;">
                      <b>${cu ? cu.full_name : ''}:</b> ${c.text}
                    </div>`;
                  }).join('')}
                  <form class="flex-center mt-2" onsubmit="StudentApp.addComment(event, '${act.id}')">
                    <input type="text" class="form-control" style="min-height:34px;" placeholder="Izoh yozing..." required>
                    <button type="submit" class="btn btn-primary btn-sm">Yuborish</button>
                  </form>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="card" id="following" style="height:fit-content;">
          <div class="card-header"><span class="card-title">Tavsiya etilgan talabalar</span></div>
          ${suggested.map(s => {
            const isFollowing = (this.user.following || []).includes(s.id);
            return `
              <div class="flex-between" style="padding:10px 0;border-bottom:1px solid var(--border-light);">
                <div class="flex-center">
                  ${UI.renderAvatar(s, 'avatar-sm')}
                  <div>
                    <div class="fw-600 text-sm">${s.full_name}</div>
                    <div class="text-muted" style="font-size:11.5px;">${Store.getGroupById(s.group_id)?.name} • ${s.online ? 'Faol' : 'Oflayn'}</div>
                  </div>
                </div>
                <button class="btn ${isFollowing ? 'btn-secondary' : 'btn-primary'} btn-sm" onclick="StudentApp.toggleFollow('${s.id}', 'feed')">
                  ${isFollowing ? 'Obuna' : '+ Kuzatish'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    UI.renderShell('feed', html);
  },

  toggleFollow(targetId, returnPage) {
    const db = Store.get();
    const me = db.users.find(u => u.id === this.user.id);
    me.following = me.following || [];
    if (me.following.includes(targetId)) {
      me.following = me.following.filter(id => id !== targetId);
      UI.toast('Obuna bekor qilindi', 'warning');
    } else {
      me.following.push(targetId);
      UI.toast('Talabaga obuna bo‘ldingiz');
    }
    Store.save(db);
    this.user = me;
    if (returnPage === 'group') this.renderGroup();
    else this.renderFeed();
  },

  toggleLike(actId) {
    const db = Store.get();
    const act = db.social_activities.find(a => a.id === actId);
    if (!act) return;
    if (act.likes.includes(this.user.id)) {
      act.likes = act.likes.filter(id => id !== this.user.id);
    } else {
      act.likes.push(this.user.id);
    }
    Store.save(db);
    this.renderFeed();
  },

  addComment(e, actId) {
    e.preventDefault();
    const inp = e.target.querySelector('input');
    const text = inp.value.trim();
    if (!text) return;
    const db = Store.get();
    const act = db.social_activities.find(a => a.id === actId);
    if (act) {
      act.comments.push({
        id: 'c-' + Date.now(),
        user_id: this.user.id,
        text,
        time: 'Hozirgina'
      });
      Store.save(db);
      this.renderFeed();
    }
  },

  renderSettings() {
    const db = Store.get();
    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Bildirishnomalar va Sozlamalar</h1>
          <p class="page-subtitle">Hisob xavfsizligi va bildirishnoma sozlamalari</p>
        </div>
      </div>
      <div class="grid-2">
        <div class="card" id="notifications">
          <div class="card-header"><span class="card-title">Barcha bildirishnomalar</span></div>
          ${db.notifications.filter(n => n.role === 'all' || n.role === 'student').map(n => `
            <div style="padding:10px;border-radius:10px;background:var(--surface-alt);margin-bottom:8px;">
              <div class="fw-600 text-sm">${n.title}</div>
              <div class="text-muted text-sm">${n.text}</div>
            </div>
          `).join('')}
        </div>
        <div class="card">
          <div class="card-header"><span class="card-title">Maxfiylik va interfeys</span></div>
          <label class="flex-between mb-3"><span>Tungi / Yorug‘ rejim</span><button class="btn btn-secondary btn-sm" onclick="UI.toggleTheme()">Almashtirish</button></label>
          <label class="flex-between"><span>Akademik ma’lumotlarni (ID, GPA) yashirish</span><input type="checkbox" checked disabled></label>
        </div>
      </div>
    `;
    UI.renderShell('settings', html);
  }
};
