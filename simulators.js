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
  let labelSize = 22;
  const label = (s, x, y, color = white) => {
    ctx.fillStyle = color;
    ctx.font = labelSize + 'px system-ui';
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

  // Keep the diagrams in logical coordinates and rasterize at display resolution.
  function resize() {
    const displayWidth = canvas.getBoundingClientRect().width;
    labelSize = displayWidth < 450 ? 28 : 22;
    const width = Math.max(720, Math.ceil(displayWidth * window.devicePixelRatio));
    const height = Math.round(width * 340 / 720);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(width / 720, 0, 0, height / 340, 0, 0);
    draw();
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
        // At ±20 cm/s over six seconds, travel stays within ±120 cm
        // forward and ±76 cm sideways, including reverse turns.
        const scale = 1.8; // canvas units per centimeter
        const screen = pts.map(([x, y]) => [360 + x * scale, 170 - y * scale]);
        const [x, y] = screen.at(-1);
        path(screen, blue);
        dot(360, 170, 6, gold);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-w * time);
        ctx.beginPath();
        ctx.moveTo(17, 0);
        ctx.lineTo(-13, -12);
        ctx.lineTo(-7, 0);
        ctx.lineTo(-13, 12);
        ctx.closePath();
        ctx.fillStyle = red;
        ctx.fill();
        ctx.strokeStyle = '#13171f';
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.restore();
        label('Start', 16, 32, gold);
        label('Heading', 16, 62, red);
        const barEnd = 16 + 50 * scale;
        path([[16, 312], [16, 322], [barEnd, 322], [barEnd, 312]], white, 2);
        label('50 cm', 16, 302);
        result = { Time: round(time) + ' s', 'X position': round(pts.at(-1)[0]) + ' cm', 'Y position': round(pts.at(-1)[1]) + ' cm', Heading: round(w * time * 180 / Math.PI) + '°' };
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
        result = { 'Output voltage': round(volts) + ' V', 'ADC reading': Math.round(1023 * volts / 5) + ' of 1023', 'Voltage calculation': '5 × ' + b + ' / (' + a + ' + ' + b + ')' };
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
        result = { 'Gear ratio': round(b / a) + ' : 1', 'Output speed': round(120 * a / b) + ' rpm', 'Ideal torque': round(b / a) + '× input' };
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
        result = { 'Average voltage': round(a * .05) + ' V', 'Relative speed': Math.max(0, a - b) + '%' };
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
        result = { Misclassified: errors + ' of 60', 'Light cutoff': '> ' + a + ' counts' };
        break;
      }
      case 'segmentation': {
        ctx.fillStyle = '#304866';
        ctx.fillRect(10, 14, 340, 270);
        ctx.fillStyle = '#000';
        ctx.fillRect(370, 14, 340, 270);
        // These circles don't overlap. Classify their uniform colors and use
        // their exact area so zooming never changes the sample measurement.
        const circles = [
          [100, 130, 61, 223, 57, 35],
          [244, 180, 64, 190, 121, 103],
          [243, 64, 33, 250, 250, 250]
        ];
        let area = 0;
        for (const [x, y, radius, r, g, b] of circles) {
          dot(x, y, radius, 'rgb(' + [r, g, b].join(',') + ')');
          if (r - Math.max(g, b) > a) {
            dot(x + 360, y, radius, '#fff');
            area += Math.PI * radius ** 2;
          }
        }
        label('Sample', 100, 320);
        label('Mask', 512, 320);
        result = { 'Selected area': round(area * 100 / (340 * 270)) + '%', 'Red dominance': '> ' + a + ' counts' };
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
        result = { 'EMA lag': lag(ema), 'Moving average lag': lag(avg), 'Crossing level': '60 counts' };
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
        result = { Target: '0 cm', 'Final error': round(-trial.at(-1)) + ' cm', 'Baseline error': round(-baseline.at(-1)) + ' cm' };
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
        result = { 'Active state': state, Transition: transition };
        break;
      }
      case 'odometry': {
        const estimated = [[0, 0]];
        let x = 0,
          y = 0;
        for (let i = 0; i < Math.round(10 * b); i++) {
          const angle = a * (i + .5) * .1 * Math.PI / 180;
          x += .1 * Math.cos(angle);
          y += .1 * Math.sin(angle);
          estimated.push([x, y]);
        }
        // Fit both paths with a single scale so distances stay comparable.
        const left = Math.min(...estimated.map(point => point[0]));
        const scale = Math.min(650 / (b - left), 250 / Math.max(.01, Math.abs(y)));
        const origin = [35 - left * scale, 190 + y * scale / 2];
        const project = ([u, v]) => [origin[0] + u * scale, origin[1] - v * scale];
        const end = project([b, 0]);
        path([origin, end], gold, 6);
        path(estimated.map(project), blue);
        dot(...end, 7, gold);
        dot(...project([x, y]), 5, blue);
        label('True', 40, 30, gold);
        label('Estimated', 140, 30, blue);
        result = { 'Position error': round(Math.hypot(b - x, y)) + ' m', 'Heading error': round(a * b) + '°' };
        break;
      }
    }
    const metrics = Object.entries(result);
    output.replaceChildren(...metrics.map(([name, value]) => {
      const cell = document.createElement('span');
      const key = document.createElement('span');
      const number = document.createElement('strong');
      key.textContent = name;
      number.textContent = value;
      cell.append(key, number);
      return cell;
    }));
    canvas.setAttribute('aria-label', title + '. ' + metrics.map(pair => pair.join(' ')).join('. '));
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
  resize();
  new ResizeObserver(resize).observe(canvas);
  window.addEventListener('resize', resize);
  window.addEventListener("hashchange", () => present(location.hash === "#present"));
  if (location.hash === '#present') present(true);
}
