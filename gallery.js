// Each row shares a height. Allocate width in proportion to each photo's aspect ratio.
const photoRows = [
  [
    ['romi-closeup', 3/2, 'Romi on a black line, viewed from above'],
    ['group-demo', 3/4, 'Students gathering around a robot during a demonstration'],
    ['track-setup', 4/3, 'Preparing two line-following tracks side by side'],
    ['robot-assembly', 3/4, 'A student working on a robot at a lab bench']
  ],
  [
    ['line-following', 4/3, 'A team testing Romi on a winding track'],
    ['hallway-test', 3/4, 'Testing a robot in the hallway'],
    ['programming-lab', 4/3, 'Students programming robots at lab computers'],
    ['light-sensor-test', 3/4, 'A robot approaching a light on the classroom floor'],
    ['floor-trial', 4/3, 'Two students positioning Romi for a test run']
  ],
  [
    ['lab-partners', 4/3, 'Lab partners assembling their robots'],
    ['flashlight-run', 4/3, 'A student directing a flashlight toward a robot'],
    ['romi-overhead', 16/9, 'Romi crossing the open floor'],
    ['classroom', 4/3, 'Students working together in the robotics classroom']
  ]
];

const gallery = document.querySelector('.collage');
const viewer = document.createElement('dialog');
viewer.className = 'photo-viewer';
viewer.setAttribute('aria-label', 'Course photo viewer');
viewer.innerHTML = `
  <img alt="">
  <div class="actions">
    <button type="button" data-step="-1" aria-label="Previous photo">←</button>
    <span aria-live="polite"></span>
    <button type="button" data-step="1" aria-label="Next photo">→</button>
    <button type="button" autofocus>Close</button>
  </div>`;
document.body.append(viewer);

const photos = photoRows.flat();
let currentPhoto = 0;
function showPhoto(index) {
  currentPhoto = (index + photos.length) % photos.length;
  const [name, , description] = photos[currentPhoto];
  const image = viewer.querySelector('img');
  image.src = 'assets/photos/' + name + '.webp';
  image.alt = description;
  viewer.querySelector('span').textContent = (currentPhoto + 1) + ' of ' + photos.length;
  if (!viewer.open) viewer.showModal();
}

viewer.addEventListener('click', event => {
  const step = event.target.dataset.step;
  if (step) showPhoto(currentPhoto + Number(step));
  else if (event.target === viewer || event.target.matches('button')) viewer.close();
});
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') showPhoto(currentPhoto + 1);
  if (event.key === 'ArrowLeft') showPhoto(currentPhoto - 1);
});

for (const row of photoRows) {
  const strip = document.createElement('div');
  for (const photo of row) {
    const [name, ratio, description] = photo;
    const button = document.createElement('button');
    button.type = 'button';
    button.style.flexGrow = ratio;
    button.setAttribute('aria-haspopup', 'dialog');
    const image = new Image();
    image.src = 'assets/photos/thumbs/' + name + '.webp';
    image.alt = description;
    image.style.aspectRatio = ratio;
    button.append(image);
    button.addEventListener('click', () => showPhoto(photos.indexOf(photo)));
    strip.append(button);
  }
  gallery.append(strip);
}
