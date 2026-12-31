const LAMPANG_MIDNIGHT = Date.parse('2027-01-01T00:00:00+07:00');
const EMIRATES_MIDNIGHT = Date.parse('2027-01-01T00:00:00+04:00');
const WALK_START = Date.parse('2026-12-31T16:00:00+07:00');

// ?demo and ?demo=uae replay each midnight from ten seconds before it
const demo = new URLSearchParams(location.search).get('demo');
const demoMidnight = demo === 'uae' ? EMIRATES_MIDNIGHT : LAMPANG_MIDNIGHT;
const clockShift = demo === null ? 0 : demoMidnight - 10000 - Date.now();
const now = () => Date.now() + clockShift;

const byId = id => document.getElementById(id);
const between = (low, high) => low + Math.random() * (high - low);
const pick = list => list[Math.floor(Math.random() * list.length)];
const app = byId('app'), scene = byId('scene'), string = byId('string');

function draw(parent, tag, attributes) {
  const shape = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) shape.setAttribute(name, value);
  parent.append(shape);
  return shape;
}

// Scenery: stars, river glints and the white arches of Lampang's old bridge
const SPAN = 520, SPANS = [0, 1, 2, 3, 4];
function paintScenery() {
  for (let i = 0; i < 60; i++) {
    const star = document.createElement('i'), width = between(1, 2.8);
    star.className = 'star';
    star.style.cssText = `width:${width}px;height:${width}px;left:${between(0, 100)}%;top:${between(0, 55)}%;opacity:${between(.4, 1)};animation-delay:-${between(0, 3)}s`;
    app.prepend(star);
  }
  for (let i = 0; i < 26; i++) {
    const glint = document.createElement('i');
    glint.style.cssText = `left:${between(0, 100)}%;top:${between(12, 96)}%;width:${between(14, 60)}px;animation-delay:-${between(0, 4)}s`;
    byId('river').append(glint);
  }
  for (const i of SPANS) paintArch(i * SPAN);
  const rail = byId('rail');
  for (const i of SPANS) paintPier(rail, i * SPAN);
  draw(rail, 'rect', {y: 14, width: 2600, height: 14, fill: '#fff6e2'});
  draw(rail, 'rect', {y: 66, width: 2600, height: 30, fill: '#f4ecd9'});
  draw(rail, 'rect', {y: 90, width: 2600, height: 7, fill: '#c9bfae'});
  for (const i of SPANS) {
    draw(rail, 'rect', {x: i * SPAN - 20, y: 4, width: 40, height: 70, rx: 4, fill: '#fff6e2'});
    draw(rail, 'circle', {cx: i * SPAN, cy: -4, r: 13, fill: '#ffe3a0'});
  }
}
function paintArch(x) {
  const arches = byId('arches'), curve = `M${x + 20} 262Q${x + 260} -160 ${x + 500} 262`;
  for (let k = 1; k <= 9; k++) {
    const u = k / 10, top = 262 - 844 * u * (1 - u);
    draw(arches, 'path', {d: `M${x + 20 + 480 * u} ${top}V262`, stroke: '#d9d3c4', 'stroke-width': 7});
  }
  draw(arches, 'path', {d: curve, fill: 'none', stroke: '#f4ecd9', 'stroke-width': 19});
  draw(arches, 'path', {d: curve, fill: 'none', stroke: '#c9bfae', 'stroke-width': 3});
}
function paintPier(rail, x) {
  draw(rail, 'path', {d: `M${x + 30} 92H${x + 490}Q${x + 470} 108 ${x + 260} 110T${x + 30} 92Z`, fill: '#8f8b86'});
  for (let k = 0; k < 17; k++) draw(rail, 'rect', {x: x + 34 + k * 27.5, y: 26, width: 13, height: 42, rx: 6, fill: '#e4dac5'});
  draw(rail, 'path', {d: `M${x - 26} 96H${x + 26}L${x + 34} 200H${x - 34}Z`, fill: '#b9b1a3'});
  draw(rail, 'path', {d: `M${x - 26} 96H${x - 4}L${x - 8} 200H${x - 34}Z`, fill: '#ddd3bf'});
}

// Photos on the string of lights; the second value is the vertical crop focus
const PHOTOS = [['nov_01', '60%'], ['jul_11', '60%'], ['feb_09', '35%'], ['jul_16', '45%'], ['feb_07', '45%'],
  ['nov_02', '60%'], ['jul_09', '85%'], ['jul_13', '40%'], ['nov_05', '40%'], ['jul_17', '70%']];
function hangPhotos() {
  const width = string.clientWidth, height = string.clientHeight;
  const count = Math.min(PHOTOS.length, Math.max(4, Math.floor(width / 118)));
  const sag = height * .17, drop = u => 2 + 4 * sag * u * (1 - u);
  string.style.setProperty('--snap', `${Math.min(height * .62, width / count * .8)}px`);
  string.replaceChildren();
  const wire = draw(string, 'svg', {'aria-hidden': 'true'});
  draw(wire, 'path', {d: `M0 2Q${width / 2} ${2 + 2 * sag} ${width} 2`, fill: 'none', stroke: '#0a2a30', 'stroke-width': 2});
  for (let i = 0; i <= count * 4; i++) {
    const u = i / (count * 4);
    draw(wire, 'circle', {cx: u * width, cy: drop(u) + 4, r: 3.4, fill: ['#f3c667', '#f38aa6', '#8fe0b8'][i % 3]});
  }
  PHOTOS.slice(0, count).forEach(([name, focus], i) => {
    const u = (i + .5) / count, snap = document.createElement('button'), photo = new Image();
    snap.className = 'snap';
    snap.setAttribute('aria-label', `ดูรูปที่ ${i + 1}`);
    snap.style.cssText = `left:${u * 100}%;top:${drop(u) + 5}px;--tilt:${i % 2 ? 2.6 : -2.6}deg;animation-delay:-${i * .9}s`;
    photo.src = `media/${name}_s.webp`;
    photo.alt = '';
    photo.style.objectPosition = `50% ${focus}`;
    snap.append(photo);
    snap.onclick = () => openPhoto(i);
    string.append(snap);
  });
}

const viewer = byId('viewer'), print = viewer.querySelector('.print img');
let shown = 0, touchX = 0;
function openPhoto(index) {
  shown = (index + PHOTOS.length) % PHOTOS.length;
  print.src = `media/${PHOTOS[shown][0]}.jpg`;
  if (!viewer.open) viewer.showModal();
}
viewer.querySelector('.shut').onclick = () => viewer.close();
viewer.querySelector('.prev').onclick = () => openPhoto(shown - 1);
viewer.querySelector('.next').onclick = () => openPhoto(shown + 1);
viewer.onclick = event => { if (event.target === viewer) viewer.close(); };
viewer.onkeydown = event => {
  if (event.key === 'ArrowLeft') openPhoto(shown - 1);
  if (event.key === 'ArrowRight') openPhoto(shown + 1);
};
viewer.ontouchstart = event => { touchX = event.touches[0].clientX; };
viewer.ontouchend = event => {
  const swipe = event.changedTouches[0].clientX - touchX;
  if (Math.abs(swipe) > 45) openPhoto(shown + (swipe < 0 ? 1 : -1));
};

// Walkers: at zero distance the two cutouts line up as in the original photo
const LINES = {
  him: ['กำลังไปหานะ', 'คิดถึงจัง', 'รอหน่อยนะ ใกล้แล้ว'],
  her: ['เดินเร็ว ๆ นะ', 'คิดถึงเหมือนกัน', 'รออยู่นะ'],
  met: ['ถึงแล้ว!', 'รักนะ', 'ไม่ปล่อยมือแล้ว'],
};
const linesSaid = {him: 0, her: 0};
let hush;
function speak(who) {
  const lines = app.classList.contains('met') ? LINES.met : LINES[who];
  for (const bubble of document.querySelectorAll('.say')) bubble.classList.remove('on');
  const bubble = byId(who).querySelector('.say');
  bubble.textContent = lines[linesSaid[who]++ % lines.length];
  bubble.classList.add('on');
  clearTimeout(hush);
  hush = setTimeout(() => bubble.classList.remove('on'), 2200);
}
for (const who of ['him', 'her']) byId(who).querySelector('button').onclick = () => speak(who);

function placeWalkers(time) {
  const remaining = Math.min(1, Math.max(0, (LAMPANG_MIDNIGHT - time) / (LAMPANG_MIDNIGHT - WALK_START)));
  const reach = Math.max(0, Math.min(scene.clientWidth / 2 - byId('him').offsetHeight * .42, 620));
  byId('him').style.transform = `translateX(${-remaining * reach}px)`;
  byId('her').style.transform = `translateX(${remaining * reach}px)`;
}

// Countdowns
const BOWLS = [['emirates', EMIRATES_MIDNIGHT, 'Asia/Dubai'], ['lampang', LAMPANG_MIDNIGHT, 'Asia/Bangkok']]
  .map(([id, midnight, timeZone]) => ({
    root: byId(id), midnight,
    clock: new Intl.DateTimeFormat('en-GB', {timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}),
  }));
const secondsTo = (midnight, time) => Math.max(0, Math.ceil((midnight - time) / 1000));
let stage = 'walking', partyUntil = 0;

function tick() {
  const time = now();
  for (const {root, midnight, clock} of BOWLS) {
    const seconds = secondsTo(midnight, time), cells = root.querySelectorAll('.time b');
    [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
      .forEach((amount, i) => { cells[i].textContent = String(amount).padStart(2, '0'); });
    root.querySelector('.clock').textContent = `ตอนนี้ ${clock.format(time)} น.`;
    root.querySelector('.time').hidden = seconds === 0;
    root.querySelector('.arrived').hidden = seconds > 0;
  }
  byId('steps').textContent = secondsTo(LAMPANG_MIDNIGHT, time).toLocaleString('en-US');
  placeWalkers(time);
  const reached = time >= EMIRATES_MIDNIGHT ? 'both' : time >= LAMPANG_MIDNIGHT ? 'met' : 'walking';
  if (reached !== stage) celebrate(reached);
}
function celebrate(reached) {
  stage = reached;
  app.classList.add('met');
  byId('title').textContent = 'สวัสดีปีใหม่ 2570';
  byId('lead').textContent = reached === 'both'
    ? 'ปีใหม่มาถึงเราทั้งสองที่แล้ว ปีนี้และทุกปี เดินไปด้วยกันนะ Keetapat'
    : 'ถึงกันแล้วนะ Keetapat ปีนี้และทุกปี เดินไปด้วยกันนะ';
  byId('walking').hidden = true;
  byId('noSteps').hidden = false;
  partyUntil = performance.now() + 45000;
}

// Fireworks: a rare distant one while walking, a full show after midnight
const canvas = byId('sparks'), pen = canvas.getContext('2d');
const COLOURS = ['#f3c667', '#f38aa6', '#fff6e2', '#8fe0b8', '#e0527a'];
const rockets = [], sparks = [];
let skyWidth = 0, skyHeight = 0, nextLaunch = 1500, previousFrame = 0;

function launch(size) {
  rockets.push({x: skyWidth * between(.08, .92), y: skyHeight * .75, vy: -skyHeight * .62, top: skyHeight * between(.07, .43),
    size, heart: size === 1 && Math.random() < .3, colour: pick(COLOURS)});
}
function burst(rocket) {
  const scale = Math.max(1, Math.min(skyWidth, skyHeight) / 620) * rocket.size, amount = rocket.size < 1 ? 46 : 120;
  for (let i = 0; i < amount; i++) {
    const a = i / amount * Math.PI * 2, speed = between(90, 240) * scale;
    const [vx, vy] = rocket.heart
      ? [144 * Math.sin(a) ** 3 * scale, -9 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * scale]
      : [Math.cos(a) * speed, Math.sin(a) * speed];
    sparks.push({x: rocket.x, y: rocket.y, vx, vy, life: 1, colour: rocket.heart ? '#ff6f95' : rocket.colour});
  }
}
function scheduleLaunch(frameTime) {
  if (frameTime < nextLaunch) return;
  const party = frameTime < partyUntil, celebrating = stage !== 'walking';
  launch(celebrating ? 1 : .45);
  if (party && Math.random() < .5) launch(1);
  nextLaunch = frameTime + (party ? between(330, 680) : celebrating ? between(1500, 3000) : between(4500, 8500));
}
function animateSky(frameTime) {
  const dt = Math.min(.05, (frameTime - previousFrame) / 1000), drag = .35 ** dt;
  previousFrame = frameTime;
  scheduleLaunch(frameTime);
  pen.globalAlpha = 1;
  pen.globalCompositeOperation = 'destination-out';
  pen.fillStyle = `rgba(0,0,0,${1 - .02 ** (dt * 2.2)})`;
  pen.fillRect(0, 0, skyWidth, skyHeight);
  pen.globalCompositeOperation = 'source-over';
  for (let i = rockets.length - 1; i >= 0; i--) {
    const rocket = rockets[i];
    rocket.y += rocket.vy * dt;
    pen.fillStyle = rocket.colour;
    pen.fillRect(rocket.x - 1.2, rocket.y, 2.4, 7);
    if (rocket.y <= rocket.top) { burst(rocket); rockets.splice(i, 1); }
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const spark = sparks[i];
    spark.vx *= drag; spark.vy = spark.vy * drag + 70 * dt;
    spark.x += spark.vx * dt; spark.y += spark.vy * dt;
    spark.life -= dt * .55;
    if (spark.life <= 0) { sparks.splice(i, 1); continue; }
    pen.globalAlpha = spark.life;
    pen.fillStyle = spark.colour;
    pen.beginPath(); pen.arc(spark.x, spark.y, .7 + 1.7 * spark.life, 0, 7); pen.fill();
  }
  requestAnimationFrame(animateSky);
}

function fitScreen() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  skyWidth = canvas.clientWidth; skyHeight = canvas.clientHeight;
  canvas.width = skyWidth * ratio; canvas.height = skyHeight * ratio;
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  hangPhotos();
  placeWalkers(now());
}

paintScenery();
fitScreen();
tick();
setInterval(tick, 250);
addEventListener('resize', fitScreen);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(animateSky);
