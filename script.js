const SLOTS = ['10:00', '11:00', '12:00', '13:00', '16:00', '17:00', '18:00', '19:00'];
const form = document.getElementById('form');
const slotList = document.getElementById('slot-list');
const status = document.getElementById('status');
const dateInput = document.getElementById('date');
const STORE = 'nile-dental-bookings-v1';
let selectedSlot = null;

// Days the clinic is closed (Friday = 5)
function isClosed(dateStr) {
  const day = new Date(dateStr + 'T00:00:00').getDay();
  return day === 5;
}

function bookedFor(dateStr) {
  return JSON.parse(localStorage.getItem(STORE) || '[]')
    .filter((b) => b.date === dateStr)
    .map((b) => b.time);
}

function renderSlots() {
  slotList.innerHTML = '';
  selectedSlot = null;
  const date = dateInput.value;
  if (!date) {
    slotList.innerHTML = '<p class="muted small">Pick a day first.</p>';
    return;
  }
  if (isClosed(date)) {
    slotList.innerHTML = '<p class="muted small">We are closed on Fridays. Please pick another day.</p>';
    return;
  }
  const taken = bookedFor(date);
  SLOTS.forEach((time) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'slot' + (taken.includes(time) ? ' taken' : '');
    btn.textContent = time;
    btn.disabled = taken.includes(time);
    btn.addEventListener('click', () => {
      document.querySelectorAll('.slot').forEach((s) => s.classList.remove('selected'));
      btn.classList.add('selected');
      selectedSlot = time;
      updateSummary();
    });
    slotList.appendChild(btn);
  });
}

function updateSummary() {
  document.getElementById('s-name').textContent = form.name.value.trim() || '—';
  document.getElementById('s-phone').textContent = form.phone.value.trim() || '—';
  document.getElementById('s-date').textContent = dateInput.value || '—';
  document.getElementById('s-time').textContent = selectedSlot || '—';
  document.getElementById('s-service').textContent = form.service.value;
}

function renderSaved() {
  const list = document.getElementById('saved');
  const items = JSON.parse(localStorage.getItem(STORE) || '[]');
  list.innerHTML = '';
  if (!items.length) {
    list.innerHTML = '<li>No bookings yet.</li>';
    return;
  }
  items.slice(-4).reverse().forEach((b) => {
    const li = document.createElement('li');
    li.textContent = `${b.date} · ${b.time} · ${b.name} · ${b.service}`;
    list.appendChild(li);
  });
}

const today = new Date().toISOString().slice(0, 10);
dateInput.min = today;
dateInput.value = today;
renderSlots();
renderSaved();

dateInput.addEventListener('change', renderSlots);
['name', 'phone', 'service'].forEach((id) => form[id].addEventListener('input', updateSummary));

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = form.name.value.trim();
  const phone = form.phone.value.trim().replace(/\s/g, '');
  if (name.length < 3) { status.textContent = 'Please write your full name.'; status.className = 'form-status error'; return; }
  if (!/^0?1[0-9]{9}$/.test(phone)) { status.textContent = 'Please write a phone number like 01012345678.'; status.className = 'form-status error'; return; }
  if (!selectedSlot) { status.textContent = 'Please choose a time slot.'; status.className = 'form-status error'; return; }
  const booking = { name, phone, date: dateInput.value, time: selectedSlot, service: form.service.value };
  const all = JSON.parse(localStorage.getItem(STORE) || '[]');
  all.push(booking);
  localStorage.setItem(STORE, JSON.stringify(all));
  status.textContent = `Booked: ${booking.date} at ${booking.time}. We will call ${phone} to confirm.`;
  status.className = 'form-status ok';
  form.reset();
  dateInput.value = today;
  renderSlots();
  renderSaved();
  updateSummary();
});
