'use strict';

const STORAGE_KEY = 'vehicle-inspection-checklist-v1';
const groups = [
  { title: 'Exterior & body', items: ['Front bumper and grille', 'Rear bumper', 'Bonnet and boot', 'Doors and door handles', 'Left side panels', 'Right side panels', 'Roof and glass', 'Windscreen and windows', 'Mirrors', 'Wipers and washer jets', 'Number plates', 'Paintwork, scratches and dents'] },
  { title: 'Interior & accessories', items: ['Seats and upholstery', 'Dashboard and trim', 'Floor mats and carpets', 'Seat belts and buckles', 'Horn', 'Infotainment / audio', 'Air conditioning and ventilation', 'Power windows and central locking'] },
  { title: 'Lights & electrical', items: ['Headlights (high / low beam)', 'Front and rear indicators', 'Brake lights', 'Tail lights', 'Reverse lights', 'Hazard lights', 'Interior lights', 'Dashboard warning lights'] },
  { title: 'Tyres, wheels & safety', items: ['Front left tyre', 'Front right tyre', 'Rear left tyre', 'Rear right tyre', 'Spare wheel / repair kit', 'Wheel rims and visible damage', 'Jack and wheel tools'] },
  { title: 'Under bonnet & visible mechanical', items: ['Engine oil level (visual check)', 'Coolant level (visual check)', 'Brake fluid level (visual check)', 'Visible leaks or stains', 'Battery condition / terminals', 'Visible belts and hoses'] },
  { title: 'Other items', items: ['Fuel cap', 'Keys / remote received', 'Documents received (if applicable)', 'Personal items noted with customer', 'Other accessories'] }
];

const byId = (id) => document.getElementById(id);
const allItems = groups.flatMap((group, groupIndex) => group.items.map((name, itemIndex) => ({
  id: `g${groupIndex}-i${itemIndex}`, group: group.title, name
})));

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function renderChecklist() {
  byId('checklistGroups').innerHTML = groups.map((group, groupIndex) => {
    const rows = group.items.map((item, itemIndex) => {
      const id = `g${groupIndex}-i${itemIndex}`;
      return `<div class="check-row" data-item-id="${id}">
        <span class="check-name">${escapeHtml(item)}</span>
        <select class="status-select" aria-label="Condition for ${escapeHtml(item)}" data-status-id="${id}">
          <option value="">Not checked</option><option value="good">Good</option><option value="attention">Attention</option><option value="na">N/A</option>
        </select>
        <input class="item-note" data-note-id="${id}" aria-label="Note for ${escapeHtml(item)}" placeholder="Add a note (optional)">
      </div>`;
    }).join('');
    return `<section class="check-group"><div class="group-heading"><h3>${escapeHtml(group.title)}</h3><span>${group.items.length} ITEMS</span></div>${rows}</section>`;
  }).join('');

  document.querySelectorAll('.status-select').forEach((select) => {
    select.addEventListener('change', () => {
      select.classList.remove('good', 'attention');
      if (select.value === 'good' || select.value === 'attention') select.classList.add(select.value);
      updateProgress();
      saveToLocalStorage();
    });
  });
  document.querySelectorAll('.item-note').forEach((input) => input.addEventListener('input', debounce(saveToLocalStorage, 250)));
}

function debounce(fn, delay) {
  let timeout;
  return (...args) => {
    window.clearTimeout(timeout);
    timeout = window.setTimeout(() => fn(...args), delay);
  };
}

function updateProgress() {
  const checked = [...document.querySelectorAll('.status-select')].filter((select) => select.value !== '').length;
  const total = allItems.length;
  const percent = Math.round((checked / total) * 100);
  byId('progressText').textContent = `${checked} of ${total} items checked`;
  byId('progressBar').style.width = `${percent}%`;
  byId('progressPercent').textContent = `${percent}%`;
}

function collectData() {
  const fields = ['inspectionType','bookingRef','customerName','phone','registration','make','model','year','odometer','fuel','receivedAt','inspectedBy','damageNotes','customerNotes','staffSignoff','customerSignoff'];
  const data = { project: 'Vehicle Inspection Checklist', schemaVersion: 1, savedAt: new Date().toISOString(), details: {}, checklist: [] };
  fields.forEach((id) => { data.details[id] = byId(id).value; });
  data.details.acknowledged = byId('acknowledged').checked;
  allItems.forEach((item) => {
    data.checklist.push({
      id: item.id,
      group: item.group,
      item: item.name,
      status: document.querySelector(`[data-status-id="${item.id}"]`).value,
      note: document.querySelector(`[data-note-id="${item.id}"]`).value
    });
  });
  return data;
}

function saveToLocalStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(collectData()));
    byId('statusMessage').textContent = 'Saved locally in this browser.';
  } catch (error) {
    byId('statusMessage').textContent = 'Could not save locally. You can still export the inspection as JSON.';
  }
}

function restoreFromLocalStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    const data = JSON.parse(saved);
    Object.entries(data.details || {}).forEach(([id, value]) => {
      const field = byId(id);
      if (!field) return;
      if (field.type === 'checkbox') field.checked = Boolean(value);
      else field.value = value ?? '';
    });
    (data.checklist || []).forEach((item) => {
      const status = document.querySelector(`[data-status-id="${item.id}"]`);
      const note = document.querySelector(`[data-note-id="${item.id}"]`);
      if (status) {
        status.value = item.status || '';
        if (status.value === 'good' || status.value === 'attention') status.classList.add(status.value);
      }
      if (note) note.value = item.note || '';
    });
    byId('statusMessage').textContent = 'Your previous draft was restored from this browser.';
    updateProgress();
  } catch (error) {
    byId('statusMessage').textContent = 'A previous saved draft could not be read.';
  }
}

function downloadJson() {
  const data = collectData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `vehicle-inspection-${(data.details.registration || 'new').replace(/[^a-z0-9-]/gi, '-')}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function showPhotoPreviews(files) {
  const container = byId('photoPreview');
  container.replaceChildren();
  [...files].slice(0, 8).forEach((file) => {
    if (!file.type.startsWith('image/')) return;
    const image = document.createElement('img');
    const url = URL.createObjectURL(file);
    image.src = url;
    image.alt = `Selected reference photo: ${file.name}`;
    image.onload = () => URL.revokeObjectURL(url);
    container.appendChild(image);
  });
}

function clearForm() {
  if (!window.confirm('Clear all inspection details saved in this browser? This cannot be undone.')) return;
  byId('inspectionForm').reset();
  document.querySelectorAll('.status-select').forEach((select) => select.classList.remove('good', 'attention'));
  byId('photoPreview').replaceChildren();
  localStorage.removeItem(STORAGE_KEY);
  updateProgress();
  byId('statusMessage').textContent = 'Form cleared.';
}

function initialize() {
  renderChecklist();
  const now = new Date();
  const localDateTime = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  byId('receivedAt').value = localDateTime;
  byId('todayLabel').textContent = now.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' });
  byId('reportNumber').textContent = `VS-${now.toISOString().slice(2, 10).replace(/-/g, '')}`;
  restoreFromLocalStorage();

  byId('inspectionForm').addEventListener('input', debounce(saveToLocalStorage, 250));
  byId('inspectionForm').addEventListener('change', saveToLocalStorage);
  byId('inspectionForm').addEventListener('submit', (event) => {
    event.preventDefault();
    if (!byId('inspectionForm').reportValidity()) return;
    saveToLocalStorage();
    byId('statusMessage').textContent = 'Inspection saved on this device. Use Print report or Export JSON to keep a copy.';
  });
  byId('printButton').addEventListener('click', () => window.print());
  byId('exportButton').addEventListener('click', downloadJson);
  byId('clearButton').addEventListener('click', clearForm);
  byId('photos').addEventListener('change', (event) => showPhotoPreviews(event.target.files));
  updateProgress();
}

initialize();
