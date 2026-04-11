// =========================================
// messaging.js: buyer-supplier chat with file attachments
// =========================================

function renderMessages() {
  if (!isLoggedIn()) {
    document.getElementById('view-messages').innerHTML = `
      <div class="portal-gate">
        <div class="portal-gate-icon">💬</div>
        <h2>Messages</h2>
        <p>Sign in to access your messages.</p>
        <button class="btn btn-primary" onclick="openAuthModal('signin')">Sign In</button>
      </div>`;
    return;
  }

  const convs = state.conversations;
  const activeConvId = state.currentConvId || (convs[0]?.id ?? null);
  if (!state.currentConvId && convs[0]) state.currentConvId = convs[0].id;
  const activeConv = convs.find(c => c.id === activeConvId);

  document.getElementById('view-messages').innerHTML = `
    <div class="messages-layout">
      <!-- Conversation list -->
      <aside class="conv-list">
        <div class="conv-list-header">
          <h3>Messages</h3>
          <button class="btn btn-ghost btn-sm" onclick="openNewConvModal()" title="New conversation">✏</button>
        </div>
        <div class="conv-items" id="conv-items">
          ${convs.map(c => renderConvListItem(c, c.id === activeConvId)).join('')}
          ${convs.length === 0 ? '<div style="padding:2rem;text-align:center;color:var(--muted-foreground);font-size:0.85rem">No conversations yet</div>' : ''}
        </div>
      </aside>

      <!-- Chat window -->
      <div class="chat-window" id="chat-window">
        ${activeConv ? renderChatWindow(activeConv) : `
          <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;color:var(--muted-foreground)">
            <div style="font-size:3rem;margin-bottom:1rem">💬</div>
            <p>Select a conversation to start messaging</p>
          </div>
        `}
      </div>
    </div>

    ${renderNewConvModal()}
  `;

  // Scroll chat to bottom
  setTimeout(scrollChatToBottom, 50);
}

function renderConvListItem(conv, isActive) {
  const isSelf = isSupplier();
  const name  = isSelf ? conv.buyerName    : conv.supplierName;
  const avatar= isSelf ? conv.buyerAvatar  : conv.supplierAvatar;
  const time  = formatMsgTime(conv.lastAt);

  return `
    <div class="conv-item ${isActive ? 'active' : ''}" onclick="openConversation('${conv.id}')">
      <img src="${avatar}" alt="${name}" class="conv-avatar" />
      <div class="conv-item-body">
        <div class="conv-item-top">
          <span class="conv-item-name">${name}</span>
          <span class="conv-item-time">${time}</span>
        </div>
        <div class="conv-item-preview">${conv.lastMessage || ''}</div>
      </div>
      ${conv.unread > 0 ? `<span class="conv-unread-badge">${conv.unread}</span>` : ''}
    </div>
  `;
}

function renderChatWindow(conv) {
  const isSelf = isSupplier();
  const partnerName  = isSelf ? conv.buyerName    : conv.supplierName;
  const partnerAvatar= isSelf ? conv.buyerAvatar  : conv.supplierAvatar;
  const myId = currentUser()?.id;

  return `
    <div class="chat-header">
      <img src="${partnerAvatar}" alt="${partnerName}" class="conv-avatar" />
      <div>
        <div class="chat-partner-name">${partnerName}</div>
        <div class="chat-partner-status">● Online</div>
      </div>
    </div>

    <div class="chat-messages" id="chat-messages">
      ${conv.messages.map(m => renderMessage(m, myId)).join('')}
    </div>

    <div class="chat-input-area" id="chat-input-area">
      <div class="chat-attachments-preview" id="attachments-preview" style="display:none"></div>
      <div class="chat-input-row">
        <button class="chat-attach-btn" onclick="document.getElementById('chat-file-input').click()" title="Attach file">
          📎
        </button>
        <input type="file" id="chat-file-input" style="display:none" multiple onchange="handleFileAttach(event,'${conv.id}')" />
        <textarea class="chat-textarea" id="chat-text-input" placeholder="Type a message…" rows="1"
          onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendMessage('${conv.id}')}"
          oninput="autoResizeTextarea(this)"></textarea>
        <button class="chat-send-btn" onclick="sendMessage('${conv.id}')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="18" height="18"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
        </button>
      </div>
    </div>
  `;
}

function renderMessage(msg, myId) {
  const isMe = msg.from === myId || (isSupplier() && msg.from.startsWith('supplier')) || (!isSupplier() && msg.from === 'buyer_demo');
  const time = formatMsgTime(msg.at);

  if (msg.type === 'file') {
    return `
      <div class="msg-row ${isMe ? 'me' : 'them'}">
        <div class="msg-bubble file-bubble">
          <div class="file-attach-card">
            <span class="file-attach-icon">${msg.file.icon}</span>
            <div class="file-attach-info">
              <div class="file-attach-name">${msg.file.name}</div>
              <div class="file-attach-size">${msg.file.size}</div>
            </div>
            <button class="btn btn-ghost btn-sm file-attach-dl" onclick="toast('File download — available in Path B.','info')">↓</button>
          </div>
          <div class="msg-time">${time}</div>
        </div>
      </div>
    `;
  }

  return `
    <div class="msg-row ${isMe ? 'me' : 'them'}">
      <div class="msg-bubble">${escapeHtml(msg.text)}<div class="msg-time">${time}</div></div>
    </div>
  `;
}

function openConversation(convId) {
  const conv = state.conversations.find(c => c.id === convId);
  if (conv) conv.unread = 0;
  state.currentConvId = convId;
  renderMessages();
}

let _pendingAttachments = [];

function handleFileAttach(event, convId) {
  const files = Array.from(event.target.files);
  _pendingAttachments.push(...files.map(f => ({
    name: f.name,
    size: formatFileSize(f.size),
    icon: getFileIcon(f.name),
  })));
  updateAttachmentPreview();
  event.target.value = '';
}

function updateAttachmentPreview() {
  const preview = document.getElementById('attachments-preview');
  if (!preview) return;
  if (_pendingAttachments.length === 0) { preview.style.display = 'none'; return; }
  preview.style.display = 'flex';
  preview.innerHTML = _pendingAttachments.map((f, i) => `
    <div class="pending-attach">
      <span>${f.icon}</span>
      <span class="pending-attach-name">${f.name}</span>
      <button class="pending-attach-remove" onclick="_pendingAttachments.splice(${i},1);updateAttachmentPreview()">✕</button>
    </div>
  `).join('');
}

function sendMessage(convId) {
  const input = document.getElementById('chat-text-input');
  const text  = input?.value.trim();
  const hasAttachments = _pendingAttachments.length > 0;

  if (!text && !hasAttachments) return;

  const conv = state.conversations.find(c => c.id === convId);
  if (!conv) return;

  const myId = currentUser()?.id;
  const now  = new Date().toISOString();

  // Send text message
  if (text) {
    conv.messages.push({ id: 'm' + Date.now(), from: myId, text, at: now, type: 'text' });
    conv.lastMessage = text;
    conv.lastAt = now;
    if (input) { input.value = ''; input.style.height = ''; }
  }

  // Send file messages
  _pendingAttachments.forEach(f => {
    conv.messages.push({
      id: 'm' + Date.now() + Math.random(),
      from: myId, text: null,
      file: { name: f.name, size: f.size, icon: f.icon },
      at: now, type: 'file',
    });
    conv.lastMessage = `📎 ${f.name}`;
    conv.lastAt = now;
  });
  _pendingAttachments = [];

  // Re-render chat area only (more efficient)
  const chatMessages = document.getElementById('chat-messages');
  if (chatMessages) {
    chatMessages.innerHTML = conv.messages.map(m => renderMessage(m, myId)).join('');
    scrollChatToBottom();
  }
  // Update conv list item
  const convItem = document.querySelector(`.conv-item[onclick="openConversation('${convId}')"]`);
  if (convItem) convItem.outerHTML = renderConvListItem(conv, true);

  updateAttachmentPreview();
}

function scrollChatToBottom() {
  const el = document.getElementById('chat-messages');
  if (el) el.scrollTop = el.scrollHeight;
}

function autoResizeTextarea(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

function renderNewConvModal() {
  return `
    <div class="modal-overlay" id="new-conv-modal" style="display:none" onclick="if(event.target===this)closeNewConvModal()">
      <div class="modal" style="max-width:400px">
        <div class="modal-header">
          <h3>New Conversation</h3>
          <button class="modal-close" onclick="closeNewConvModal()">✕</button>
        </div>
        <div class="modal-body" style="display:flex;flex-direction:column;gap:1rem">
          <p style="font-size:0.85rem;color:var(--muted-foreground)">Start a conversation with a supplier from their profile page or product listing.</p>
          <button class="btn btn-primary" style="width:100%;justify-content:center" onclick="navigate('suppliers');closeNewConvModal()">Browse Suppliers →</button>
        </div>
      </div>
    </div>
  `;
}

function openNewConvModal()  { document.getElementById('new-conv-modal').style.display = 'flex'; }
function closeNewConvModal() { document.getElementById('new-conv-modal').style.display = 'none'; }

// ---- Helpers ----
function formatMsgTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const now = new Date();
  const diffH = (now - d) / 3600000;
  if (diffH < 24) return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

function getFileIcon(name) {
  const ext = name.split('.').pop().toLowerCase();
  const icons = { pdf: '📄', doc: '📝', docx: '📝', xls: '📊', xlsx: '📊', png: '🖼', jpg: '🖼', jpeg: '🖼', zip: '🗜', rar: '🗜' };
  return icons[ext] || '📎';
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
