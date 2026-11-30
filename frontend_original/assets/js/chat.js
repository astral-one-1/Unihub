const ChatApp = {
  selectedPeerId: null,

  init() {
    this.user = UI.requireAuth();
    if (!this.user) return;
    const db = Store.get();
    const peers = db.users.filter(u => u.id !== this.user.id && (u.role === 'student' || u.role === 'tutor'));
    if (!this.selectedPeerId && peers.length > 0) {
      this.selectedPeerId = peers[0].id;
    }
    this.render(peers);
  },

  render(peers) {
    const db = Store.get();
    const peer = Store.getUserById(this.selectedPeerId);
    const thread = db.messages.filter(m =>
      (m.from === this.user.id && m.to === this.selectedPeerId) ||
      (m.from === this.selectedPeerId && m.to === this.user.id)
    );

    const html = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Ichki xabarlar tizimi (Chat)</h1>
          <p class="page-subtitle">Tyutor va talabalar o‘rtasida tezkor muloqot • <span class="badge badge-warning">Frontend demonstratsiya (localStorage)</span></p>
        </div>
      </div>

      <div class="chat-layout">
        <div class="chat-sidebar">
          <div style="padding:12px;border-bottom:1px solid var(--border-light);">
            <input type="text" class="form-control" placeholder="Suhbatdosh qidirish..." oninput="ChatApp.filterPeers(this.value)">
          </div>
          <div class="chat-list" id="chat-peer-list">
            ${peers.map(p => {
              const unread = db.messages.filter(m => m.from === p.id && m.to === this.user.id && !m.read).length;
              return `
                <div class="chat-contact ${p.id === this.selectedPeerId ? 'active' : ''}" data-name="${p.full_name.toLowerCase()}" onclick="ChatApp.selectPeer('${p.id}')">
                  ${UI.renderAvatar(p, 'avatar-sm')}
                  <div style="flex:1;min-width:0;">
                    <div class="fw-600 text-sm" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.full_name}</div>
                    <div class="text-muted" style="font-size:11.5px;">${UI.roleLabel(p.role)}</div>
                  </div>
                  ${unread > 0 ? `<span class="nav-badge">${unread}</span>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="chat-main">
          <div style="padding:14px 18px;border-bottom:1px solid var(--border-light);display:flex;align-items:center;justify-content:space-between;">
            <div class="flex-center">
              ${UI.renderAvatar(peer, 'avatar-sm')}
              <div>
                <div class="fw-700 text-sm">${peer ? peer.full_name : ''}</div>
                <div class="text-muted" style="font-size:11.5px;">${peer ? UI.roleLabel(peer.role) : ''}</div>
              </div>
            </div>
            <span class="badge badge-neutral">Simulyatsiya rejimi</span>
          </div>

          <div class="chat-messages" id="chat-messages-box">
            ${thread.length ? thread.map(m => `
              <div class="msg-bubble ${m.from === this.user.id ? 'outgoing' : 'incoming'}">
                <div>${m.text}</div>
                <div class="msg-time">${m.time}</div>
              </div>
            `).join('') : `<div class="empty-state"><p>Suhbatni boshlash uchun xabar yozing</p></div>`}
          </div>

          <form class="chat-input-bar" onsubmit="ChatApp.sendMessage(event)">
            <label class="icon-btn" title="Fayl biriktirish" style="cursor:pointer;">
              <i data-lucide="paperclip" style="width:17px;height:17px;"></i>
              <input type="file" style="display:none;" onchange="UI.toast('Fayl biriktirildi: ' + this.files[0]?.name)">
            </label>
            <input type="text" id="chat-input" class="form-control" placeholder="Xabar matnini kiriting..." required>
            <button type="submit" class="btn btn-primary"><i data-lucide="send"></i> Yuborish</button>
          </form>
        </div>
      </div>
    `;
    UI.renderShell('chat', html);
    const box = document.getElementById('chat-messages-box');
    if (box) box.scrollTop = box.scrollHeight;
  },

  selectPeer(peerId) {
    this.selectedPeerId = peerId;
    const db = Store.get();
    db.messages.forEach(m => {
      if (m.from === peerId && m.to === this.user.id) m.read = true;
    });
    Store.save(db);
    this.init();
  },

  filterPeers(q) {
    const query = q.toLowerCase();
    document.querySelectorAll('.chat-contact').forEach(el => {
      el.style.display = el.dataset.name.includes(query) ? 'flex' : 'none';
    });
  },

  sendMessage(e) {
    e.preventDefault();
    const inp = document.getElementById('chat-input');
    const text = inp.value.trim();
    if (!text) return;
    const db = Store.get();
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    db.messages.push({
      id: 'm-' + Date.now(),
      from: this.user.id,
      to: this.selectedPeerId,
      text,
      time,
      read: true
    });
    Store.save(db);
    this.init();
  }
};
