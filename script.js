const page = document.body.dataset.page;
const main = document.querySelector('main');
const params = new URLSearchParams(location.search);
const id = params.get('id');
const {
  sessions,
  term,
  meeting,
  room,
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
const api = key => link('arduino.html#' + key, 'Arduino guide for ' + ({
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
const deadline = dateLabel(sessions.at(-1).date) + ', ' + sessions.at(-1).date.slice(0, 4);
const policy = '<p>You’ll need to pass at least four labs and make an honest effort on all five. You can get each lab checked off as soon as you’re ready, so use the suggested dates to plan your work. <strong>All labs are due ' + deadline + '.</strong></p>';
const logistics = `<dl class="details-list">
  <dt>Course</dt><dd>98-012</dd>
  <dt>Semester</dt><dd>${term}</dd>
  <dt>Class time</dt><dd>${meeting}</dd>
  <dt>Location</dt><dd>${room}</dd>
</dl>`;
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
  return '<p>' + (s.intro ? '<strong class="section-label">Starting the ' + s.intro + ' lab</strong>' : '') + s.milestone + '</p>';
}

function resources(s) {
  return actions([...s.labs.map(lab), ...(s.demo ? [demo(s)] : [])]);
}

function home() {
  const current = next ? '<p class="section-label">Next meeting on ' + dateLabel(next.date) + '</p><h2>' + lecture(next) + '</h2>' + milestone(next) + resources(next) :
    '<h2>' + term + ' has ended</h2><p>Revisit the optional readings and experiments at your own pace.</p>';
  const active = sessions.filter(s => s.intro && next && s.date < next.date).at(-1);

  return '<div class="welcome"><h1>Fun With Robots</h1>' +
    '<p class="meeting-summary"><strong>' + term + '</strong><br>' + meeting + ' in ' + room + '</p>' +
    '<p class="course-intro">Fun With Robots is a hands-on introduction to robotics taught by Carnegie Mellon students. You’ll learn how robots sense their surroundings, make decisions and move by building and programming a Romi robot. Over five labs, you’ll teach it to follow light, draw with a pen and navigate an obstacle course. No prior programming or robotics experience is required.</p>' +
    '<div class="collage" role="group" aria-label="Course photos"></div></div>' +
    '<section class="panel">' + current + (active ? '<p>You’re working on the ' + lab(active.intro) + ' lab.</p>' : '') + '</section>' +
    `<section class="cards home-resources" aria-label="Student resources">
      <article class="card">
        <h2>Getting started</h2>
        <p>Set up Arduino on your computer or try steering Romi in your browser before you have a kit.</p>
        <div class="actions">
          <a href="arduino.html#start">Arduino setup</a>
          <a href="demo.html?id=drive">Drive simulator</a>
        </div>
      </article>
      <article class="card">
        <h2>Lab help</h2>
        <p>If your sketch won’t upload or Romi won’t move, try the troubleshooting guide or ask a question on Discord.</p>
        <div class="actions">
          <a href="arduino.html#help">Troubleshooting</a>
          <a href="https://discord.gg/e2RsFzUMMG">Course Discord</a>
        </div>
      </article>
      <article class="card">
        <h2>Roboclub</h2>
        <p>Curious about building your own robot? Explore CMU’s student-run makerspace and see what members have built.</p>
        <div class="actions">
          <a href="https://roboclub.org/">Visit Roboclub</a>
          <a href="https://roboclub.org/projects/">Projects</a>
        </div>
      </article>
    </section>
    <p>Once you get your robot kit, bring it to every class. Check the <a href="schedule.html">schedule</a> for upcoming labs and <a href="about.html">Course Info</a> for attendance and checkoffs.</p>`;
}

function schedule() {
  const events = [...sessions, ...Object.entries(breaks).map(([date, holiday]) => ({
    date,
    holiday
  }))].sort((a, b) => a.date.localeCompare(b.date));
  return '<h1>' + term + ' schedule</h1><p>Choose a lecture for readings and demos. Checkoff targets are suggestions, with all labs due on <strong>' + deadline + '.</strong></p>' +
    events.map(s => '<section class="meeting ' + (s === next ? 'upcoming' : '') + '"><time datetime="' + s.date + '">' + dateLabel(s.date) + '</time><div>' +
      (s.holiday ? 'No class for ' + s.holiday : (s === next ? '<strong class="section-label">Next meeting</strong>' : '') +
        '<h2>' + lecture(s) + '</h2>' + milestone(s) + resources(s)) + '</div></section>').join('');
}

function experiment(s) {
  return '<section class="experiment"><h2>' + demos[s.demo][1] + '</h2><div id="simulation"></div></section>';
}

function readingLink(session, direction) {
  if (!session) return '';
  const previous = direction === 'prev';
  return `<a rel="${direction}" href="lecture.html?id=${session.id}"
    aria-label="${previous ? 'Previous' : 'Next'} reading: ${session.title}">
    <span aria-hidden="true">${previous ? '←' : '→'}</span>
    <span>${session.title}</span>
  </a>`;
}

function lecturePage(s) {
  const r = readings[s.id],
    index = sessions.indexOf(s);
  return pageLink('schedule') + ' / ' + dateLabel(s.date) + ', ' + s.date.slice(0, 4) +
    '<div class="reading"><details id="topics"><summary>All lectures</summary>' + sessions.map(lecture).join('') +
    '</details><article><h1>' + s.title + '</h1><p class="section-label">Optional reading</p><p class="lead">' + r.intro + '</p>' +
    '<h2>What you’ll learn</h2><p>' + r.goal + '</p>' +
    '<h2>' + r.heading + '</h2><p>' + r.text + '</p><p>' + r.example + '</p>' +
    (s.id === 'intro' ? '<aside class="panel"><strong>How the feedback loop works</strong>' + loop +
      '<p>Read the arrows from left to right. The environment is the scene around Romi, including the flashlight. Processing turns sensor readings into useful information, control chooses a response and actuators such as motors carry it out. The last arrow leads back to the scene, where Romi can check what changed and adjust its next move.</p></aside>' : '') +
    '<p>' + r.detail + '</p>' +
    '<aside class="panel"><strong>Predict, observe, explain</strong><p>' + r.prompt + '</p></aside>' +
    (s.demo ? experiment(s) + actions([link('demo.html?id=' + s.demo, 'Open the guided experiment')]) : '') +
    '<h2>In the lab</h2>' + milestone(s) + '<p>' + r.lab + '</p>' + actions([...s.labs.map(lab), api(r.api)]) +
    '<h2>Go further</h2><p>' + r.more + '</p><nav class="pager" aria-label="Adjacent lectures">' +
    readingLink(sessions[index - 1], 'prev') + readingLink(sessions[index + 1], 'next') + '</nav></article></div>';
}

function labPage(name) {
  const item = labs[name],
    related = sessions.filter(s => s.labs.includes(name));
  return pageLink('labs') + ' / ' + name + '<h1>' + name + '</h1><p>' + item.goal + '</p>' +
    '<h2>Before you begin</h2><p>' + item.kit + '</p>' + actions([link('arduino.html#new-lab', 'Starting a lab'), api(item.api)]) +
    '<h2>Checkpoints</h2><ol>' + item.steps.map(x => '<li>' + x + '</li>').join('') + '</ol>' +
    '<h2>What to demonstrate</h2><p>' + item.check + '</p><p><strong>Stuck?</strong> ' + item.fix + '</p>' +
    '<h2>Optional challenge</h2><p>' + item.stretch + '</p><h2>Readings and experiments</h2>' +
    related.map(s => actions([lecture(s), ...(s.demo ? [demo(s)] : [])])).join('');
}

function demoIndex() {
  const groups = [...new Set(Object.values(demos).map(d => d[0]))];
  return '<h1>Interactive demos</h1>' +
    '<p>Explore how a robot moves, senses its surroundings and decides what to do next. These experiments run in your browser, so you can try them without a robot or an Arduino setup.</p>' +
    '<p>Open a demo and make a prediction before changing a setting. Each experiment includes a guided activity, an explanation of the results and a presentation view for class.</p>' +
    groups.map(group => {
      const cards = sessions.filter(s => s.demo && demos[s.demo][0] === group)
        .map(s => `<article class="card">
          <h3>${demo(s)}</h3>
          <p>${demoGuides[s.demo]?.summary || demos[s.demo][2]}</p>
          <div class="demo-topics">
            <span class="lecture-label">${s.title}</span>
            ${s.labs.map(name => `<span class="lab-label">${name} Lab</span>`).join('')}
          </div>
        </article>`);
      return `<h2 id="${group}">${group}</h2><div class="cards">${cards.join('')}</div>`;
    }).join('');
}

function render() {
  if (page === 'index') return home();
  if (page === 'schedule') return schedule();
  if (page === 'labs') return '<h1>Labs</h1><p>Choose a lab for its checkpoints, demonstration guidelines and related readings. See ' +
    link('about.html#checkoffs', 'lab checkoff requirements') + ' for grading and the final deadline.</p><div class="cards">' + Object.entries(labs).map(([name, l], i) =>
    '<article class="card"><span class="section-label">Lab ' + (i + 1) + '</span><h2>' + lab(name) + '</h2><p>' + l.goal + '</p></article>').join('') + '</div>';
  if (page === 'demos') return demoIndex();
  const s = sessions.find(s => page === 'demo' ? s.demo && s.demo === id : s.id === id);
  if (page === 'lecture' && s) return lecturePage(s);
  if (page === 'lab' && Object.hasOwn(labs, id)) return labPage(id);
  if (page === 'demo' && s) {
    const guide = demoGuides[id];
    return pageLink('demos') + '<h1>' + demos[id][1] + '</h1><p class="lead">' + guide.intro + '</p>' +
      '<div class="experiment"><div id="simulation"></div></div>' +
      '<h2>Try it yourself</h2><p>' + guide.tryIt + '</p>' +
      '<h2>Reading the results</h2><p>' + guide.explain + '</p>' +
      '<h2>Related course material</h2>' + actions([lecture(s), ...s.labs.map(lab)]);
  }
  return '<h1>Page unavailable</h1>' + pageLink(section);
}
if (page === 'about') {
  document.querySelector('#policy').innerHTML = logistics + '<h2 id="checkoffs">Lab checkoffs</h2>' + policy + '<h2>Attendance</h2><p>If you need to miss class, let the instructors know ahead of time. You can have up to two unexcused absences.</p>';
} else if (page !== 'arduino') {
  main.innerHTML = render();
  const topics = document.querySelector('#topics');
  if (topics) topics.open = matchMedia('(min-width: 880px)').matches;
  if (id) document.title = main.querySelector('h1').textContent + ' | Fun With Robots';
  const simulation = document.querySelector('#simulation');
  if (simulation) mountDemo(simulation, page === 'demo' ? id : sessions.find(s => s.id === id).demo);
}
