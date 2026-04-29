const API = 'http://127.0.0.1:8000/api';

// ── TAB NAVIGATION ───────────────────────────────────────────
function showTab(name) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
  document.getElementById(`tab-${name}`).classList.add('active');
  const tabNames = ['books', 'members', 'borrow', 'return', 'history'];
  document.querySelectorAll('.tab-btn')[tabNames.indexOf(name)].classList.add('active');
  if (name === 'books')   loadBooks();
  if (name === 'members') loadMembers();
  if (name === 'history') loadTransactions();
}

// ── HELPER: Show message ────────────────────────────────────
function showMessage(id, text, type = 'success') {
  const el = document.getElementById(id);
  el.textContent = text;
  el.className   = `message ${type}`;
  setTimeout(() => { el.textContent = ''; el.className = 'message'; }, 6000);
}

// ── LOAD BOOKS ──────────────────────────────────────────────
async function loadBooks() {
  const tbody = document.getElementById('books-body');
  tbody.innerHTML = '<tr><td colspan="6" class="empty-row">Loading...</td></tr>';
  try {
    const res   = await fetch(`${API}/books/`);
    const books = await res.json();
    if (!books.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-row">Walang libro pa. Mag-add na!</td></tr>';
      return;
    }
    tbody.innerHTML = books.map(book => `
      <tr>
        <td><strong>${book.id}</strong></td>
        <td>${book.title}</td>
        <td>${book.author}</td>
        <td>${book.category}</td>
        <td><span class="badge ${book.is_available ? 'badge-available' : 'badge-unavailable'}">
          ${book.is_available ? '✅ Available' : '❌ Borrowed'}
        </span></td>
        <td><button class="btn-delete" onclick="deleteBook(${book.id}, '${book.title.replace(/'/g, "\\'")}')">🗑 Delete</button></td>
      </tr>
    `).join('');
  } catch {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-row">⚠️ Hindi makaconnect. Tumatakbo ba ang Django?</td></tr>';
  }
}

// ── ADD BOOK ────────────────────────────────────────────────
document.getElementById('add-book-form').addEventListener('submit', async function(e) {
  e.preventDefault();
  const data = {
    title:    document.getElementById('title').value.trim(),
    author:   document.getElementById('author').value.trim(),
    category: document.getElementById('category').value.trim(),
  };
  try {
    const res  = await fetch(`${API}/books/`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) });
    const book = await res.json();
    if (res.ok) { showMessage('add-book-msg', `✅ "${book.title}" added! (ID: ${book.id})`); this.reset(); loadBooks(); }
    else        { showMessage('add-book-msg', '❌ Error: ' + JSON.stringify(book), 'error'); }
  } catch { showMessage('add-book-msg', '❌ Cannot connect to server.', 'error'); }
});

// ── DELETE BOOK ─────────────────────────────────────────────
async function deleteBook(id, title) {
  if (!confirm(`Delete "${title}"?`)) return;
  try {
    const res = await fetch(`${API}/books/${id}/`, { method: 'DELETE' });
    if (res.status === 204) loadBooks();
    else alert('Cannot delete. May active transactions pa ang librong ito.');
  } catch { alert('Connection error.'); }
}

// ── LOAD MEMBERS ────────────────────────────────────────────
async function loadMembers() {
  const tbody = document.getElementById('members-body');
  tbody.innerHTML = '<tr><td colspan="5" class="empty-row">Loading...</td></tr>';
  try {
    const res     = await fetch(`${API}/members/`);
    const members = await res.json();
    if (!members.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty-row">Walang miyembro pa. Mag-register na!</td></tr>';
      return;
    }
    tbody.innerHTML = members.map(m => `
      <tr>
        <td><strong>${m.id}</strong></td>
        <td>${m.name}</td>
        <td>${m.email}</td>
        <td>${m.contact}</td>
        <td><button class="btn-delete" onclick="deleteMember(${m.id}, '${m.name.replace(/'/g, "\\'")}')">🗑 Delete</button></td>
      </tr>
    `).join('');
  } catch { tbody.innerHTML = '<tr><td colspan="5" class="empty-row">⚠️ Cannot connect to server.</td></tr>'; }
}

// ── REGISTER MEMBER ─────────────────────────────────────────
document.getElementById('add-member-form').addEventListener('submit', async function(e) {
  e.preventDefault();
  const data = {
    name:    document.getElementById('member-name').value.trim(),
    email:   document.getElementById('member-email').value.trim(),
    contact: document.getElementById('member-contact').value.trim(),
  };
  try {
    const res    = await fetch(`${API}/members/`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) });
    const member = await res.json();
    if (res.ok) { showMessage('add-member-msg', `✅ "${member.name}" registered! (ID: ${member.id})`); this.reset(); loadMembers(); }
    else {
      const msg = member.email ? 'Email already registered.' : JSON.stringify(member);
      showMessage('add-member-msg', '❌ Error: ' + msg, 'error');
    }
  } catch { showMessage('add-member-msg', '❌ Cannot connect to server.', 'error'); }
});

// ── DELETE MEMBER ───────────────────────────────────────────
async function deleteMember(id, name) {
  if (!confirm(`Delete member "${name}"?`)) return;
  try {
    const res = await fetch(`${API}/members/${id}/`, { method: 'DELETE' });
    if (res.status === 204) loadMembers();
    else alert('Cannot delete. May active transactions pa ang miyembrong ito.');
  } catch { alert('Connection error.'); }
}

// ── BORROW ──────────────────────────────────────────────────
document.getElementById('borrow-form').addEventListener('submit', async function(e) {
  e.preventDefault();
  const data = {
    member: document.getElementById('borrow-member-id').value,
    book:   document.getElementById('borrow-book-id').value,
  };
  try {
    const res    = await fetch(`${API}/transactions/borrow/`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) });
    const result = await res.json();
    if (res.ok) {
      showMessage('borrow-msg', `✅ "${result.book_title}" borrowed ni ${result.member_name}. Due: ${result.due_date}. Transaction ID: ${result.id}`);
      this.reset();
    } else { showMessage('borrow-msg', '❌ ' + (result.error || 'Borrow failed.'), 'error'); }
  } catch { showMessage('borrow-msg', '❌ Cannot connect to server.', 'error'); }
});

// ── RETURN ──────────────────────────────────────────────────
document.getElementById('return-form').addEventListener('submit', async function(e) {
  e.preventDefault();
  const txnId = document.getElementById('return-txn-id').value;
  try {
    const res    = await fetch(`${API}/transactions/${txnId}/return_book/`, { method:'POST', headers:{'Content-Type':'application/json'} });
    const result = await res.json();
    if (res.ok) {
      showMessage('return-msg', `✅ "${result.book_title}" returned on ${result.return_date}!`);
      this.reset();
    } else { showMessage('return-msg', '❌ ' + (result.error || 'Return failed.'), 'error'); }
  } catch { showMessage('return-msg', '❌ Cannot connect to server.', 'error'); }
});

// ── TRANSACTION HISTORY ─────────────────────────────────────
async function loadTransactions() {
  const tbody = document.getElementById('txn-body');
  tbody.innerHTML = '<tr><td colspan="7" class="empty-row">Loading...</td></tr>';
  try {
    const res  = await fetch(`${API}/transactions/`);
    const txns = await res.json();
    if (!txns.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-row">Walang transactions pa.</td></tr>';
      return;
    }
    const today = new Date(); today.setHours(0,0,0,0);
    tbody.innerHTML = txns.map(t => {
      const isOverdue = !t.returned && new Date(t.due_date) < today;
      let badge;
      if (t.returned)     badge = '<span class="badge badge-returned">✅ Returned</span>';
      else if (isOverdue) badge = '<span class="badge badge-overdue">🔴 Overdue</span>';
      else                badge = '<span class="badge badge-borrowed">⏳ Borrowed</span>';
      return `
        <tr class="${isOverdue ? 'row-overdue' : ''}">
          <td><strong>${t.id}</strong></td>
          <td>${t.member_name}</td>
          <td>${t.book_title}</td>
          <td>${t.borrow_date}</td>
          <td style="${isOverdue ? 'color:#c53030;font-weight:600' : ''}">${t.due_date}</td>
          <td>${badge}</td>
          <td>${t.return_date ?? '—'}</td>
        </tr>
      `;
    }).join('');
  } catch { document.getElementById('txn-body').innerHTML = '<tr><td colspan="7" class="empty-row">⚠️ Cannot connect to server.</td></tr>'; }
}

// ── AUTO-LOAD on page open ──────────────────────────────────
window.addEventListener('load', () => loadBooks());