// Shared sample content, ticketing demo and synth riffs for mock-ups 6 and 8 to 10.
const COVER = '../assets/images/chrislewis60_Use_the_supplied_mugshot_photo_as_the_reference__';

const ALBUMS = [
  { title: 'Cold Boot', year: 2017, cover: COVER + '160e7369-a0b6-4d3c-ad59-4a1b78dcd78d_3.png',
    note: 'Cut in one night in a lock-up, on borrowed electricity. The first album to credit a fuse box as producer.',
    riff: [40, 40, 43, 40, 45, 43, 40, 38] },
  { title: 'Thermal Throttle', year: 2019, cover: COVER + '43a9459f-2739-4e55-bfe9-5794a5bba375_1.png',
    note: 'Every track runs one beat per minute faster than the last, until the tape gives up.',
    riff: [45, 57, 45, 55, 45, 52, 50, 48] },
  { title: 'Kernel Panic', year: 2022, cover: COVER + 'c7cdb048-bb78-4081-9a74-5cdc1ab7cd67_2.png',
    note: 'Crashes halfway through, on purpose, then restarts in a different key.',
    riff: [38, 39, 38, 44, 38, 39, 45, 44] },
  { title: 'Eleven Gigahertz', year: 2026, cover: COVER + 'c7cdb048-bb78-4081-9a74-5cdc1ab7cd67_0.png',
    note: 'Four amps, one microphone, no second takes. The one your neighbours already know.',
    riff: [43, 43, 46, 48, 43, 50, 48, 46] },
];

const ZONES = {
  pit: { name: 'The Pit', hint: 'Standing, right at the front' },
  floor: { name: 'The Floor', hint: 'Standing, room to breathe' },
  balcony: { name: 'The Balcony', hint: 'Seated, best view' },
};

const show = (id, city, venue, date, pit, floor, balcony) => ({
  id, city, venue, date,
  zones: { pit: { price: 55, left: pit }, floor: { price: 38, left: floor }, balcony: { price: 45, left: balcony } },
});

const SHOWS = [
  show('gla', 'Glasgow', 'The Boiler Yard', '2027-03-12', 24, 180, 60),
  show('man', 'Manchester', 'Loom Street Hall', '2027-03-14', 0, 0, 0),
  show('lon', 'London', 'Substation Nine', '2027-03-19', 0, 96, 3),
  show('par', 'Paris', 'Salle Tonnerre', '2027-03-23', 40, 210, 75),
  show('ams', 'Amsterdam', 'De Zekering', '2027-03-25', 12, 150, 48),
  show('ber', 'Berlin', 'Halle Starkstrom', '2027-03-27', 31, 240, 80),
];

const left = s => Object.values(s.zones).reduce((n, z) => n + z.left, 0);
const fmtDate = (iso, opts = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  new Intl.DateTimeFormat('en-GB', opts).format(new Date(iso + 'T12:00'));
const bookBtn = (s, label = 'Buy tickets') => left(s)
  ? `<button type="button" class="btn solid" data-book="${s.id}">${label}<span class="vh"> for ${s.city}</span></button>`
  : '<span class="soldout">Sold out</span>';
const riffBtn = (i, label = 'Play riff') =>
  `<button type="button" class="btn" data-riff="${i}">${label}<span class="vh"> from ${ALBUMS[i].title}</span></button>`;
const render = (sel, items, tpl) => { document.querySelector(sel).innerHTML = items.map(tpl).join(''); };

/* Riffs: distorted power chords made in the browser, so there are no audio files. */
let audio, master;
let riffLevel = 0.5;
function setRiffLevel(v) {
  riffLevel = v;
  if (master) master.gain.value = v * 0.25;
}
function playRiff(i, el) {
  if (!audio) {
    audio = new AudioContext();
    master = audio.createGain();
    const drive = audio.createWaveShaper();
    drive.curve = Float32Array.from({ length: 1024 }, (_, n) => Math.tanh((n / 512 - 1) * 12));
    const cab = audio.createBiquadFilter();
    cab.type = 'lowpass';
    cab.frequency.value = 2600;
    master.input = audio.createGain();
    master.input.connect(drive).connect(cab).connect(master).connect(audio.destination);
    setRiffLevel(riffLevel);
  }
  audio.resume();
  master.voices?.forEach(o => o.stop());
  master.voices = [];
  const step = 0.19;
  ALBUMS[i].riff.forEach((note, n) => {
    const t = audio.currentTime + 0.05 + n * step;
    const env = audio.createGain();
    env.gain.setValueAtTime(0.35, t);
    env.gain.exponentialRampToValueAtTime(0.01, t + step * 0.95);
    env.connect(master.input);
    for (const interval of [0, 7, 12]) {
      const osc = audio.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = 440 * 2 ** ((note + interval - 69) / 12);
      osc.connect(env);
      osc.start(t);
      osc.stop(t + step);
      master.voices.push(osc);
    }
  });
  document.querySelectorAll('.playing').forEach(e => e.classList.remove('playing'));
  const card = el.closest('[data-album]');
  card.classList.add('playing');
  clearTimeout(playRiff.timer);
  playRiff.timer = setTimeout(() => card.classList.remove('playing'), ALBUMS[i].riff.length * step * 1000);
}

/* Ticketing: choose -> details -> ticket. Nothing is sent or stored. */
const tix = document.createElement('dialog');
tix.className = 'tix';
tix.setAttribute('aria-labelledby', 'tix-h');
document.body.append(tix);
let order;

const total = () => order.qty * order.show.zones[order.zone].price;
function step(n, title, html) {
  tix.innerHTML = `
    <div class="tix-top"><span>${n < 3 ? `Step ${n} of 2` : 'Confirmed'}</span>
      <button type="button" class="tix-x" data-close aria-label="Close ticketing">&times;</button></div>
    <h2 id="tix-h" tabindex="-1">${title}</h2>${html}`;
  tix.querySelector('#tix-h').focus();
}

function selectShow(s) {
  order.show = s;
  if (!order.zone || !s.zones[order.zone].left) order.zone = Object.keys(ZONES).find(z => s.zones[z].left);
}

function stepChoose() {
  step(1, 'Choose your spot', `
    <form>
      <label for="tix-show">Show</label>
      <select id="tix-show">${SHOWS.map(s => `<option value="${s.id}" ${left(s) ? '' : 'disabled'} ${s === order.show ? 'selected' : ''}>
        ${s.city}, ${fmtDate(s.date)}${left(s) ? '' : ' (sold out)'}</option>`).join('')}</select>
      <fieldset><legend>Where do you want to be?</legend>
        <div class="stage" aria-hidden="true">Stage</div><div id="tix-zones"></div></fieldset>
      <label for="tix-qty">Tickets (up to 6)</label>
      <select id="tix-qty"></select>
      <div class="tix-foot"><p role="status" id="tix-total"></p><button class="btn solid">Continue</button></div>
    </form>`);

  const zones = tix.querySelector('#tix-zones');
  const qty = tix.querySelector('#tix-qty');
  const drawQty = () => {
    const max = Math.min(6, order.show.zones[order.zone].left);
    order.qty = Math.min(order.qty, max);
    qty.innerHTML = Array.from({ length: max }, (_, i) => `<option ${i + 1 === order.qty ? 'selected' : ''}>${i + 1}</option>`).join('');
    tix.querySelector('#tix-total').innerHTML = `Total <strong>£${total()}</strong>`;
  };
  const drawZones = () => {
    zones.innerHTML = Object.entries(ZONES).map(([key, z]) => {
      const { price, left: n } = order.show.zones[key];
      const stock = !n ? 'Sold out' : n < 25 ? `Only ${n} left` : 'Available';
      return `<label class="zone ${key}"><input type="radio" name="zone" value="${key}" ${n ? '' : 'disabled'} ${key === order.zone ? 'checked' : ''}>
        <span><strong>${z.name}</strong><small>${z.hint}</small></span><span><strong>£${price}</strong><small>${stock}</small></span></label>`;
    }).join('');
    drawQty();
  };
  drawZones();
  tix.querySelector('#tix-show').onchange = e => { selectShow(SHOWS.find(s => s.id === e.target.value)); drawZones(); };
  zones.onchange = e => { order.zone = e.target.value; drawQty(); };
  qty.onchange = () => { order.qty = Number(qty.value); drawQty(); };
  tix.querySelector('form').onsubmit = e => { e.preventDefault(); stepDetails(); };
}

function stepDetails() {
  step(2, 'Who is coming?', `
    <p>${order.qty} &times; ${ZONES[order.zone].name}, ${order.show.city}, ${fmtDate(order.show.date)}. Total <strong>£${total()}</strong></p>
    <form>
      <label for="tix-name">Name on the ticket</label>
      <input id="tix-name" autocomplete="name" maxlength="50" required>
      <label for="tix-email">Email</label>
      <input id="tix-email" type="email" autocomplete="email" required>
      <p><small>Demo only: no payment is taken and your details stay on this page.</small></p>
      <div class="tix-foot"><button type="button" class="btn" data-back>Back</button><button class="btn solid">Get tickets</button></div>
    </form>`);
  const name = tix.querySelector('#tix-name');
  const email = tix.querySelector('#tix-email');
  name.value = order.name;
  email.value = order.email;
  const save = () => { order.name = name.value.trim(); order.email = email.value.trim(); };
  name.oninput = () => name.setCustomValidity(name.value.trim() ? '' : 'Enter the name for the ticket');
  tix.querySelector('[data-back]').onclick = () => { save(); stepChoose(); };
  tix.querySelector('form').onsubmit = e => { e.preventDefault(); save(); stepDone(); };
}

function stepDone() {
  const { show: s, zone, qty } = order;
  s.zones[zone].left -= qty;
  const ref = 'OC-' + Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, '0');
  step(3, 'You are on the list', `
    <div class="stub">
      <div><small>Overclocked live</small><strong class="display">${s.city}</strong>
        <span>${s.venue}</span><span>${fmtDate(s.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
        <span>Doors 19:00</span></div>
      <div><small>Admit</small><strong class="display">${qty}</strong><span>${ZONES[zone].name}</span>
        <span id="tix-who"></span><span>${ref}</span><i class="bars" aria-hidden="true"></i></div>
    </div>
    <p><small>Sample ticket. It will not get you past a real bouncer.</small></p>
    <div class="tix-foot"><button type="button" class="btn solid" data-close>Done</button></div>`);
  tix.querySelector('#tix-who').textContent = order.name;
}

// Some embedded browsers do not close dialogs on Escape by themselves.
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.querySelector('dialog[open]')?.close();
});

document.addEventListener('click', e => {
  const book = e.target.closest('[data-book]');
  const riff = e.target.closest('[data-riff]');
  if (book) {
    order = { qty: 2, name: '', email: '' };
    selectShow(SHOWS.find(s => s.id === book.dataset.book && left(s)) ?? SHOWS.find(left));
    tix.showModal();
    stepChoose();
  }
  if (riff) playRiff(Number(riff.dataset.riff), riff);
  if (e.target.closest('[data-close]')) tix.close();
});

document.querySelectorAll('.signup').forEach(form => {
  form.addEventListener('submit', e => {
    e.preventDefault();
    form.reset();
    form.querySelector('[role=status]').textContent = 'You are on the list. This is a demo, so nothing was sent or saved.';
  });
});
