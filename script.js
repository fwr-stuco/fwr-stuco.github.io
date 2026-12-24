const page = document.body.dataset.page;
const main = document.querySelector('main');
const params = new URLSearchParams(location.search);
const id = params.get('id');
const {
  sessions,
  term,
  meeting,
  breaks,
  zone,
  endTime
} = semester;
const nav = {
  index: 'Home',
  schedule: 'Schedule',
  labs: 'Labs',
  arduino: 'Arduino',
  demos: 'Demos',
  about: 'Course Info'
};
const section = ({
  lecture: 'schedule',
  lab: 'labs',
  demo: 'demos'
})[page] || page;
const link = (url, title, current = false) => '<a href="' + url + '"' + (current ? ' aria-current="page"' : '') + '>' + title + '</a>';
const pageLink = key => link(key + '.html', nav[key], key === section);
const lecture = s => link('lecture.html?id=' + s.id, s.title, page === 'lecture' && id === s.id);
const lab = name => link('lab.html?id=' + name, name);
const demo = s => link('demo.html?id=' + s.demo, demos[s.demo][1]);
const api = key => link('arduino.html#' + key, 'Arduino · ' + ({
  start: 'Quick start',
  motors: 'Motors',
  serial: 'Serial tools',
  reference: 'Romi reference',
  install: 'Libraries',
  servo: 'Servo',
  programming: 'Programming',
  diagnostics: 'Diagnostics',
  help: 'Troubleshooting'
})[key]);
const actions = links => '<div class="actions">' + links.join('') + '</div>';
const dateLabel = date => new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC'
});
const policy = '<p>Pass any four of the five labs and make an honest effort on all five. Checkoffs are rolling. Suggested targets help you pace your work. <strong>All labs are due ' + dateLabel(sessions.at(-1).date) + ', ' + sessions.at(-1).date.slice(0, 4) + '.</strong></p>';
const logistics = '<p class="eyebrow">' + term + ' · 98-012</p><p>' + meeting + '</p>';
const loop = '<div class="loop" aria-label="Robot feedback loop">' + ['Environment', 'Sensors', 'Processing', 'Control', 'Actuators', 'Environment'].map(x => '<span>' + x + '</span>').join(' → ') + '</div>';

function upcoming(now) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(now);
  const {
    year,
    month,
    day,
    hour,
    minute
  } = Object.fromEntries(parts.map(p => [p.type, p.value]));
  const today = [year, month, day].join('-');
  return sessions.find(s => s.date > today || (s.date === today && hour + ':' + minute < endTime));
}
const next = upcoming(new Date());
document.querySelector('header').innerHTML = '<nav class="navbar container" aria-label="Main"><a class="brand" href="index.html"><img src="assets/logo.svg" class="logo-img" alt=""><span class="title">Fun With Robots</span></a>' +
  '<button id="menu-button" class="menu-button" aria-controls="nav-links" aria-expanded="false">Menu</button>' +
  '<div id="nav-links" class="nav-links">' + Object.keys(nav).map(pageLink).join('') + '</div></nav>';
const menu = document.querySelector('#menu-button');
menu.onclick = () => menu.setAttribute('aria-expanded', document.querySelector('#nav-links').classList.toggle('open'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    menu.click();
    menu.focus();
  }
});

function milestone(s) {
  return '<p>' + (s.intro ? '<strong>Start ' + s.intro + ' · </strong>' : '') + s.milestone + '</p>';
}

function resources(s) {
  return actions([...s.labs.map(lab), ...(s.demo ? [demo(s)] : [])]);
}

function home() {
  const current = next ? '<p class="eyebrow">Next meeting · ' + dateLabel(next.date) + '</p><h2>' + lecture(next) + '</h2>' + milestone(next) + resources(next) :
    '<h2>' + term + ' has ended</h2><p>Revisit the optional readings and experiments at your own pace.</p>';
  const active = sessions.filter(s => s.intro && next && s.date < next.date).at(-1);

  return '<div class="welcome"><div><h1>Fun With Robots</h1>' + logistics +
    '<p>Build, program and test a Romi robot in this student-taught introduction to robotics at Carnegie Mellon. No experience required.</p></div>' +
    '<img src="assets/collage.jpg" alt="Fun With Robots course projects and lab sessions"></div>' +
    '<section class="panel">' + current + (active ? '<p>Current lab · ' + lab(active.intro) + '</p>' : '') + '</section>' +
    actions(['schedule', 'labs', 'arduino', 'demos'].map(pageLink)) +
    '<p>Bring your kit each week once you receive it. ' + pageLink('about') + ' covers attendance and checkoffs.</p>';
}

function schedule() {
  const events = [...sessions, ...Object.entries(breaks).map(([date, holiday]) => ({
    date,
    holiday
  }))].sort((a, b) => a.date.localeCompare(b.date));
  return '<h1>Schedule</h1>' + logistics + policy + '<p>Open a lecture title for optional readings and examples.</p>' +
    events.map(s => '<section class="meeting ' + (s === next ? 'upcoming' : '') + '"><time datetime="' + s.date + '">' + dateLabel(s.date) + '</time><div>' +
      (s.holiday ? 'No class · ' + s.holiday : (s === next ? '<strong class="eyebrow">Next meeting</strong>' : '') +
        '<h2>' + lecture(s) + '</h2>' + milestone(s) + resources(s)) + '</div></section>').join('');
}

function experiment(s) {
  return '<section class="experiment"><h2>' + demos[s.demo][1] + '</h2><div id="simulation"></div></section>';
}

function lecturePage(s) {
  const r = readings[s.id],
    index = sessions.indexOf(s);
  return pageLink('schedule') + ' / ' + dateLabel(s.date) + ' · ' + term +
    '<div class="reading"><details id="topics"><summary>All lectures</summary>' + sessions.map(lecture).join('') +
    '</details><article><h1>' + s.title + '</h1><p class="eyebrow">Optional reading</p><p><strong>Goal</strong> · ' + r.goal + '</p>' + loop +
    '<h2>' + r.heading + '</h2><p>' + r.text + '</p><p>' + r.example + '</p><p>' + r.detail + '</p>' +
    '<aside class="panel"><strong>Predict, observe, explain</strong><p>' + r.prompt + '</p></aside>' +
    (s.demo ? experiment(s) + actions([demo(s), link('demo.html?id=' + s.demo + '#present', 'Presentation view')]) : '') +
    '<h2>In the lab</h2>' + milestone(s) + actions([...s.labs.map(lab), api(r.api)]) +
    '<h2>Go further</h2><p>' + r.more + '</p><nav class="pager" aria-label="Adjacent lectures">' +
    (index ? '← ' + lecture(sessions[index - 1]) : '') + (sessions[index + 1] ? '<span>' + lecture(sessions[index + 1]) + ' →</span>' : '') + '</nav></article></div>';
}

function labPage(name) {
  const item = labs[name],
    related = sessions.filter(s => s.labs.includes(name));
  return pageLink('labs') + ' / ' + name + '<h1>' + name + '</h1><p>' + item.goal + '</p>' +
    '<h2>Before you begin</h2><p>' + item.kit + '</p>' + actions([link('arduino.html#new-lab', 'Starting a lab'), api(item.api)]) +
    '<h2>Checkpoints</h2><ol>' + item.steps.map(x => '<li>' + x + '</li>').join('') + '</ol>' +
    '<h2>What to demonstrate</h2><p>' + item.check + '</p><p><strong>Stuck?</strong> ' + item.fix + '</p>' +
    '<p><strong>Optional challenge</strong> · ' + item.stretch + '</p><h2>Readings and experiments</h2>' +
    related.map(s => actions([lecture(s), ...(s.demo ? [demo(s)] : [])])).join('') + policy;
}

function demoIndex() {
  const groups = [...new Set(Object.values(demos).map(d => d[0]))];
  return '<h1>Interactive demos</h1><p>Try a model, change one input and compare the result. Each demo has a presentation view.</p>' +
    actions(groups.map(g => link('#' + g, g))) + groups.map(g => '<h2 id="' + g + '">' + g + '</h2><div class="cards">' +
      sessions.filter(s => s.demo && demos[s.demo][0] === g).map(s => '<article class="card"><h3>' + demo(s) + '</h3><p>' + demos[s.demo][2] + '</p>' +
        actions([lecture(s), ...s.labs.map(lab)]) + '</article>').join('') + '</div>').join('');
}

function render() {
  if (page === 'index') return home();
  if (page === 'schedule') return schedule();
  if (page === 'labs') return '<h1>Labs</h1>' + policy + '<div class="cards">' + Object.entries(labs).map(([name, l], i) =>
    '<article class="card"><span class="eyebrow">Lab 0' + (i + 1) + '</span><h2>' + lab(name) + '</h2><p>' + l.goal + '</p></article>').join('') + '</div>';
  if (page === 'demos') return demoIndex();
  const s = sessions.find(s => page === 'demo' ? s.demo && s.demo === id : s.id === id);
  if (page === 'lecture' && s) return lecturePage(s);
  if (page === 'lab' && Object.hasOwn(labs, id)) return labPage(id);
  if (page === 'demo' && s) return pageLink('demos') + '<h1>' + demos[id][1] + '</h1><div class="experiment"><div id="simulation"></div></div>' +
    actions([lecture(s), ...s.labs.map(lab), link('demo.html?id=' + id + '#present', 'Presentation link')]);
  return '<h1>Page unavailable</h1>' + pageLink(section);
}
if (page === 'about') {
  document.querySelector('#policy').innerHTML = logistics + policy + '<p>At most two unexcused absences are allowed. Notify the instructors before class if you need to miss a meeting.</p>';
} else if (page !== 'arduino') {
  main.innerHTML = render();
  const topics = document.querySelector('#topics');
  if (topics) topics.open = matchMedia('(min-width: 880px)').matches;
  if (id) document.title = main.querySelector('h1').textContent + ' | Fun With Robots';
  const simulation = document.querySelector('#simulation');
  if (simulation) mountDemo(simulation, page === 'demo' ? id : sessions.find(s => s.id === id).demo);
}

// Search the same public text that appears in the guides and readings.
const searchButton = document.createElement('button');
searchButton.textContent = 'Search';
document.querySelector('#nav-links').append(searchButton);
const dialog = document.createElement('dialog');
dialog.setAttribute('aria-label', 'Search this course');
dialog.innerHTML = '<form method="dialog"><button>Close</button></form><label>Search course materials<input autofocus type="search" placeholder="Try encoders or feedback"></label><p role="status"></p><ul></ul>';
document.body.append(dialog);
const query = dialog.querySelector('input');
const entries = [];

function indexEntry(title, url, body) {
  entries.push({
    title,
    url,
    text: (title + ' ' + JSON.stringify(body)).toLowerCase()
  });
}
for (const s of sessions) {
  indexEntry(s.title, 'lecture.html?id=' + s.id, [readings[s.id], s.milestone]);
  if (s.demo) indexEntry('Demo · ' + demos[s.demo][1], 'demo.html?id=' + s.demo, demos[s.demo]);
}
for (const [name, item] of Object.entries(labs)) indexEntry('Lab · ' + name, 'lab.html?id=' + name, item);

function results() {
  const words = query.value.trim().toLowerCase().split(/\s+/);
  const matches = words[0] ? entries.filter(e => words.every(w => e.text.includes(w))) : [];
  dialog.querySelector('[role=status]').textContent = words[0] ? matches.length + ' results' : 'Find lectures, labs, demos and Arduino topics.';
  dialog.querySelector('ul').innerHTML = matches.map(e => '<li>' + link(e.url, e.title) + '</li>').join('');
}
query.oninput = results;
dialog.addEventListener('click', event => {
  if (event.target.closest('a')) dialog.close();
});
let indexed = false;
searchButton.onclick = async () => {
  if (menu.getAttribute('aria-expanded') === 'true') menu.click();
  dialog.showModal();
  query.focus();
  results();
  if (indexed) return;
  let doc = document;
  if (page !== 'arduino') {
    try {
      const response = await fetch('arduino.html');
      if (!response.ok) throw Error();
      doc = new DOMParser().parseFromString(await response.text(), 'text/html');
    } catch {
      dialog.querySelector('ul').insertAdjacentHTML('beforebegin', '<p>Arduino search unavailable. ' + link('arduino.html', 'Browse the guide') + '</p>');
      return;
    }
  }
  for (const h of doc.querySelectorAll('article :is(h1,h2,h3)[id]')) {
    let body = '';
    for (let el = h.nextElementSibling; el && !el.matches('h1[id],h2[id],h3[id]'); el = el.nextElementSibling) body += el.textContent;
    indexEntry('Arduino · ' + h.textContent, 'arduino.html#' + h.id, body);
  }
  indexed = true;
  results();
};dialog.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    event.preventDefault();
    dialog.close();
  }
});
