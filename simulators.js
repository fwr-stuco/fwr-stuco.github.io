// Each slider specifies label, minimum, maximum, initial value and step.
const demos = {
  drive: ["Motion", "Differential drive", "Compare a straight path, arc and pivot over six seconds.", [
    ["Left wheel (cm/s)", -20, 20, 8, 1],
    ["Right wheel (cm/s)", -20, 20, 12, 1]
  ]],
  gears: ["Motion", "Gear ratio", "Compare output speed and ideal torque at 120 rpm input.", [
    ["Driver teeth", 8, 48, 12, 1],
    ["Output teeth", 8, 48, 36, 1]
  ]],
  divider: ["Electronics", "Voltage divider", "See how the upper light sensor changes a 5 V measurement.", [
    ["Upper sensor (kΩ)", 1, 100, 10, 1],
    ["Lower resistor (kΩ)", 1, 100, 10, 1]
  ]],
  pwm: ["Electronics", "Pulse width modulation", "Compare three switching periods with an illustrative motor load.", [
    ["Duty (%)", 0, 100, 50, 1],
    ["Load (% of full drive)", 0, 90, 10, 1]
  ]],
  calibration: ["Perception", "Sensor calibration", "Separate shade and light samples with one cutoff.", [
    ["Threshold (counts)", 0, 1023, 500, 1],
    ["Noise (± counts)", 0, 300, 100, 5]
  ]],
  segmentation: ["Perception", "Color segmentation", "Compare a sample scene with its red dominance mask.", [
    ["Red threshold (counts)", 0, 255, 90, 1]
  ]],
  pid: ["Control", "PID line following", "Compare steering after a sideways bump at two seconds.", [
    ["P", 0, 8, 3, .1],
    ["I", 0, 2, 0, .05],
    ["D", 0, 5, 1, .1]
  ]],
  filters: ["Control", "Signal filtering", "Compare a noisy step with two smoothing methods.", [
    ["Samples/s", 2, 50, 12, 1],
    ["EMA α", .05, 1, .25, .05],
    ["Window (samples)", 1, 15, 5, 1],
    ["Noise (± counts)", 0, 30, 12, 1]
  ]],
  states: ["Autonomy", "State machine", "Send events to a cart waiting at a crossing.", []],
  odometry: ["Autonomy", "Wheel odometry", "Watch a heading bias accumulate along a route.", [
    ["Heading bias (°/m)", -20, 20, 5, 1],
    ["Distance (m)", 1, 10, 6, .1]
  ]]
};

function mountDemo(root, id) {
  const [group, title, purpose, controls] = demos[id];
  const button = (label, action) => '<button type="button" data-action="' + action + '">' + label + '</button>';
  root.innerHTML = '<p>' + purpose + '</p><div class="sliders">' + controls.map(([name, min, max, value, step]) =>
      '<label>' + name + ' <b></b><input type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + value + '"></label>'
    ).join('') + '</div><canvas width="720" height="340" role="img"></canvas><output aria-live="polite"></output><div class="actions">' +
    (id === 'drive' ? button('Play', 'play') + button('Step 0.1 s', 'step') : '') +
    (id === 'states' ? ['Clear', 'Obstacle', 'Restart'].map(e => button(e, e)).join('') : '') +
    button('Reset', 'reset') + button('Present', 'present') + '</div>';
  const canvas = root.querySelector('canvas'),
    ctx = canvas.getContext('2d');
  const inputs = [...root.querySelectorAll('input')];
  const output = root.querySelector('output');
  const red = '#ff9687',
    blue = '#82c7ff',
    gold = '#ffda84',
    white = '#f0f4ff',
    grid = '#54647c';
  const round = n => Number(n.toFixed(2));
  const noise = i => 2 * ((Math.sin(76 * i + 9) * 1245) % 1 + 1) % 2 - 1;
  const path = (points, color = white, width = 3) => {
    ctx.beginPath();
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  };
  const label = (s, x, y, color = white) => {
    ctx.fillStyle = color;
    ctx.font = '22px system-ui';
    ctx.fillText(s, x, y);
  };
  const dot = (x, y, r, color) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  };

  function chart(series, min, max, seconds) {
    for (const val of [min, (min + max) / 2, max]) {
      const y = 288 - 240 * (val - min) / (max - min);
      path([
        [72, y],
        [690, y]
      ], grid, 1);
      label(round(val), 4, y + 6);
    }
    label('0 s', 72, 325);
    label(seconds + ' s', 635, 325);
    let x = 72;
    for (const [name, values, color] of series) {
      label(name, x, 26, color);
      x += ctx.measureText(name).width + 28;
      path(values.map((v, i) => [72 + 618 * i / (values.length - 1), 288 - 240 * (v - min) / (max - min)]), color);
    }
  }
  let time = 6,
    timer = null,
    state = 'Waiting',
    transition = 'Waiting for an event';
  const play = root.querySelector('[data-action="play"]');

  function pause() {
    clearInterval(timer);
    timer = null;
    if (play) play.textContent = 'Play';
  }

  function draw() {
    const [a, b, c, d] = inputs.map(input => {
      input.previousElementSibling.textContent = input.value;
      return Number(input.value);
    });
    ctx.clearRect(0, 0, 720, 340);
    let result;
    switch (id) {
      case 'drive': {
        const v = (a + b) / 2,
          w = (b - a) / 15;
        const point = t => w === 0 ? [v * t, 0] : [v * Math.sin(w * t) / w, v * (1 - Math.cos(w * t)) / w];
        const pts = Array.from({
          length: 121
        }, (_, i) => point(time * i / 120));
        const scale = 135 / Math.max(15, ...pts.flat().map(Math.abs));
        const screen = pts.map(([x, y]) => [360 + x * scale, 170 - y * scale]);
        const [x, y] = screen.at(-1);
        dot(360, 170, 6, gold);
        path(screen, blue);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-w * time);
        path([
          [-12, -12],
          [16, 0],
          [-12, 12],
          [-12, -12]
        ], red, 5);
        ctx.restore();
        label('Start', 16, 32, gold);
        label('Heading', 16, 62, red);
        result = round(time) + ' s · x ' + round(pts.at(-1)[0]) + ' cm · y ' + round(pts.at(-1)[1]) + ' cm · heading ' + round(w * time * 180 / Math.PI) + '° from right. Wheel spacing 15 cm. View auto-scales.';
        break;
      }
      case 'divider': {
        const volts = 5 * b / (a + b);
        const resistor = y => path([
          [200, y],
          [178, y + 10],
          [222, y + 25],
          [178, y + 40],
          [200, y + 50]
        ], gold);
        path([
          [200, 36],
          [200, 64]
        ]);
        resistor(64);
        path([
          [200, 114],
          [200, 220]
        ]);
        resistor(220);
        path([
          [200, 270],
          [200, 300]
        ]);
        path([
          [200, 164],
          [375, 164]
        ], blue);
        dot(200, 164, 6, blue);
        label('5 V', 180, 28);
        label('0 V', 180, 328);
        label(a + ' kΩ', 254, 94);
        label(b + ' kΩ', 254, 256);
        label(round(volts) + ' V → ADC', 390, 171, blue);
        result = '5 × ' + b + ' / (' + a + ' + ' + b + ') = ' + round(volts) + ' V · ' + Math.round(1023 * volts / 5) + ' of 1023 counts.';
        break;
      }
      case 'gears': {
        const scale = Math.min(3, 300 / (a + b));
        for (const [n, x, color] of [
            [a, 360 - a * scale, blue],
            [b, 360 + b * scale, gold]
          ]) {
          dot(x, 160, n * scale, color);
          dot(x, 160, 6, '#18202b');
          for (let i = 0; i < n; i++) {
            const angle = i * 2 * Math.PI / n + (color === gold ? Math.PI / n : 0);
            path([0, 6].map(k => [x + (n * scale + k) * Math.cos(angle), 160 + (n * scale + k) * Math.sin(angle)]), color, 4);
          }
        }
        label('Driver ↻', 110, 332, blue);
        label('Output ↺', 480, 332, gold);
        result = round(b / a) + ' : 1 reduction · ' + round(120 * a / b) + ' rpm opposite the driver · ' + round(b / a) + '× input torque (ideal).';
        break;
      }
      case 'pwm': {
        label('5 V', 10, 65);
        label('0 V', 10, 245);
        for (let i = 0; i < 3; i++) {
          const x = 80 + 200 * i,
            end = x + 2 * a;
          path(a === 0 || a === 100 ? [
            [x, a ? 60 : 240],
            [x + 200, a ? 60 : 240]
          ] : [
            [x, 240],
            [x, 60],
            [end, 60],
            [end, 240],
            [x + 200, 240]
          ], blue);
        }
        label('Time →   3 periods', 230, 310);
        result = round(a * .05) + ' V average · ' + Math.max(0, a - b) + '% relative speed in a simplified linear model.';
        break;
      }
      case 'calibration': {
        let errors = 0;
        for (let i = 0; i < 60; i++) {
          const bright = i >= 30,
            value = Math.round((bright ? 680 : 340) + b * noise(i));
          if ((value > a) !== bright) errors++;
          dot(30 + i * 11, 296 - value * .25, 5, bright ? gold : blue);
        }
        label('Shade', 120, 30, blue);
        label('Light', 490, 30, gold);
        path([
          [20, 296 - a * .25],
          [700, 296 - a * .25]
        ], red);
        label('Sample →', 300, 332);
        result = errors + ' of 60 misclassified · readings above ' + a + ' count as light. Vertical range 0–1023 counts.';
        break;
      }
      case 'segmentation': {
        ctx.fillStyle = '#304866';
        ctx.fillRect(10, 14, 340, 270);
        dot(100, 130, 61, '#df3923');
        dot(244, 180, 64, '#be7967');
        dot(243, 64, 33, '#fafafa');
        const pixels = ctx.getImageData(10, 14, 340, 270);
        let count = 0;
        for (let i = 0; i < pixels.data.length; i += 4) {
          const p = pixels.data,
            hit = p[i] - Math.max(p[i + 1], p[i + 2]) > a;
          if (hit) count++;
          p[i] = p[i + 1] = p[i + 2] = hit ? 255 : 0;
        }
        ctx.putImageData(pixels, 370, 14);
        label('Sample', 100, 320);
        label('Mask', 512, 320);
        result = round(count / 918) + '% selected · red − max(green, blue) > ' + a + ' in the built-in sample.';
        break;
      }
      case 'filters': {
        const raw = [],
          ema = [],
          avg = [];
        for (let i = 0; i <= 5 * a; i++) {
          const value = (i < 2 * a ? 30 : 90) + noise(i) * d;
          raw.push(value);
          ema.push(i ? ema.at(-1) + b * (value - ema.at(-1)) : value);
          const window = raw.slice(-c);
          avg.push(window.reduce((sum, n) => sum + n, 0) / window.length);
        }
        chart([
          ['Raw', raw, blue],
          ['EMA', ema, gold],
          ['Mean', avg, red]
        ], 0, 120, 5);
        const lag = values => {
          const index = values.findIndex((v, i) => i >= 2 * a && v >= 60);
          return index < 0 ? 'beyond graph' : round(index / a - 2) + ' s';
        };
        result = 'Step at 2 s · time to reach 60 counts · EMA ' + lag(ema) + ' · moving average ' + lag(avg) + '.';
        break;
      }
      case 'pid': {
        function run(p, i, k) {
          let y = 0,
            speed = 0,
            integral = 0;
          return Array.from({
            length: 501
          }, (_, j) => {
            if (j === 100) y += 4;
            integral -= y * .02;
            const steer = Math.max(-12, Math.min(12, -p * y + i * integral - k * speed));
            speed += .02 * (steer - .6 * speed + .5);
            y += speed * .02;
            return y;
          });
        }
        const trial = run(a, b, c),
          baseline = run(2, 0, 0);
        const limit = Math.ceil(Math.max(...trial.map(Math.abs), ...baseline.map(Math.abs)));
        chart([
          ['Position', trial, blue],
          ['Error', trial.map(y => -y), gold],
          ['P = 2 baseline', baseline, red]
        ], -limit, limit, 10);
        result = 'Target 0 cm · final error ' + round(-trial.at(-1)) + ' cm · baseline ' + round(-baseline.at(-1)) + ' cm. Model includes drag, constant drift and a 4 cm bump.';
        break;
      }
      case 'states': {
        ['Waiting', 'Moving', 'Stopped'].forEach((name, i) => {
          const x = 12 + 235 * i;
          ctx.fillStyle = name === state ? blue : grid;
          ctx.fillRect(x, 65, 222, 80);
          label(name, x + 60, 114, name === state ? '#101722' : white);
        });
        label('Clear → move from Waiting', 30, 202);
        label('Obstacle → stop', 30, 247);
        label('Restart → wait from Stopped', 30, 292);
        result = transition + ' · active state ' + state;
        break;
      }
      case 'odometry': {
        const estimated = [
          [50, 170]
        ];
        let x = 0,
          y = 0;
        for (let i = 0; i < Math.round(10 * b); i++) {
          const angle = a * (i + .5) * .1 * Math.PI / 180;
          x += .1 * Math.cos(angle);
          y += .1 * Math.sin(angle);
          estimated.push([50 + 60 * x, 170 - 18 * y]);
        }
        path([
          [50, 170],
          [50 + 60 * b, 170]
        ], gold, 7);
        path(estimated, blue);
        label('True', 40, 30, gold);
        label('Estimated', 140, 30, blue);
        result = 'Position error ' + round(Math.hypot(b - x, y)) + ' m · heading error ' + round(a * b) + '° · lateral and forward scales differ.';
        break;
      }
    }
    output.textContent = result;
    canvas.setAttribute('aria-label', title + '. ' + result);
  }

  function present(on) {
    if (on === document.body.classList.contains('presenting')) return;
    document.body.classList.toggle('presenting', on);
    if (!on && location.hash === '#present') history.replaceState(null, '', location.pathname + location.search);
    root.scrollIntoView({block: 'center'});
    root.querySelector('[data-action="present"]').textContent = on ? 'Exit presentation' : 'Present';
  }
  root.addEventListener('input', draw);
  root.addEventListener('click', event => {
    const action = event.target.dataset.action;
    if (!action) return;
    if (action === 'present') return present(!document.body.classList.contains('presenting'));
    if (action === 'reset') {
      pause();
      inputs.forEach(input => input.value = input.defaultValue);
      time = 6;
      state = 'Waiting';
      transition = 'Waiting for an event';
    } else if (action === 'play') {
      if (timer) return pause();
      if (time >= 6) time = 0;
      play.textContent = 'Pause';
      timer = setInterval(() => {
        time = Math.min(6, time + .05);
        draw();
        if (time >= 6) pause();
      }, 50);
    } else if (action === 'step') {
      pause();
      time = time >= 6 ? 0.1 : Math.min(6, time + .1);
    } else {
      const before = state;
      if (action === 'Obstacle') state = 'Stopped';
      if (action === 'Clear' && state === 'Waiting') state = 'Moving';
      if (action === 'Restart' && state === 'Stopped') state = 'Waiting';
      transition = before + ' → ' + action + ' → ' + state;
    }
    draw();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !e.defaultPrevented) present(false);
  });
  draw();
  window.addEventListener("hashchange", () => present(location.hash === "#present"));
  if (location.hash === '#present') present(true);
}
