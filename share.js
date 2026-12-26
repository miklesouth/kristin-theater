/* Saves Kristin's current picks to Firebase so Mikle can see them.
   Look in: Realtime Database > kristinTheater */
(() => {
  const URL_ = 'https://draft-dodgers-default-rtdb.firebaseio.com/kristinTheater.json?print=silent';
  const PENDING = 'kristin-theater-unsent', SENT = 'kristin-theater-sent';
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const msg = document.getElementById('msg');
  const lead = document.querySelector('#picks .lead');
  const note = document.createElement('p');
  note.setAttribute('role', 'status');
  note.style.cssText = 'margin:-14px 0 26px;font-weight:600';
  const hello = 'Mikle can see this list, and it updates whenever you change it.';
  note.textContent = hello;
  lead.after(note);

  const flag = v => { try { v ? localStorage.setItem(PENDING, '1') : localStorage.removeItem(PENDING); } catch {} };
  const read = () => {
    const lines = msg.textContent.split('\n');
    const pick = n => (lines.find(l => l.startsWith(n + '. ')) || '').slice(3);
    const under = lines.find(l => l.startsWith('Understudies: ')) || '';
    return { first: pick(1), second: pick(2), third: pick(3), understudies: under.slice(14) };
  };

  let timer, last = get(SENT) || JSON.stringify({ first: '', second: '', third: '', understudies: '' });
  const send = async () => {
    const list = read(), key = JSON.stringify(list);
    const updated = new Date().toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' });
    try {
      const r = await fetch(URL_, { method: 'PUT', keepalive: true, body: JSON.stringify({ ...list, updated }) });
      if (!r.ok) throw new Error(r.status);
      last = key; try { localStorage.setItem(SENT, key); } catch {}
      if (JSON.stringify(read()) === key) { flag(false); note.textContent = 'Saved. Mikle can see your latest list.'; }
    } catch {
      note.textContent = 'Your list is saved here, but it didn’t reach Mikle. Use “Copy my picks” below to send it.';
    }
  };
  const queue = () => { flag(true); note.textContent = hello; clearTimeout(timer); timer = setTimeout(send, 1500); };

  new MutationObserver(() => { if (JSON.stringify(read()) !== last || get(PENDING)) queue(); })
    .observe(msg, { childList: true, characterData: true, subtree: true });
  addEventListener('online', () => { if (get(PENDING)) queue(); });
  if (get(PENDING) || JSON.stringify(read()) !== last) queue(); // includes picks made before sharing was added
})();
