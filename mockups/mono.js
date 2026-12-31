// Fills the shared lists on the Monochrome family pages (9A to 9D). Loads after band.js.
const nextShow = SHOWS.find(left);
document.querySelector('#next').innerHTML = `Next show: <strong>${nextShow.city}, ${fmtDate(nextShow.date)}</strong>, ${nextShow.venue}`;
render('#gigs', SHOWS, s => `<li><span>${fmtDate(s.date)}</span><strong class="display">${s.city}</strong><span>${s.venue}</span>${bookBtn(s)}</li>`);
render('#records', ALBUMS.map((a, i) => ({ ...a, i })).reverse(), a => `<li data-album><img src="${a.cover}" alt="${a.title} album cover">
  <h3>${a.title}</h3><p>${a.year}. ${a.note}</p>${riffBtn(a.i, 'Play a clip')}</li>`);
