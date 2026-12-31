const LAMPANG_MIDNIGHT = Date.parse('2027-01-01T00:00:00+07:00');
const EMIRATES_MIDNIGHT = Date.parse('2027-01-01T00:00:00+04:00');
// The walk spans the last evening of the year
const WALK_START = Date.parse('2026-12-31T16:00:00+07:00');
const REPLAY_MS = 10000;

// ?demo and ?demo=uae replay each midnight from ten seconds before it
const demo = new URLSearchParams(location.search).get('demo');
const demoMidnight = demo === 'uae' ? EMIRATES_MIDNIGHT : LAMPANG_MIDNIGHT;
let clockShift = demo === null ? 0 : demoMidnight - REPLAY_MS - Date.now();
let walkStart = demo === null ? WALK_START : LAMPANG_MIDNIGHT - REPLAY_MS;
const now = () => Date.now() + clockShift;

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  // black iron railing over a white concrete deck, as on the real bridge
  for (let x = 0; x <= 2600; x += 26) draw(rail, 'rect', {x: x - 1.5, y: 20, width: 3, height: 50, fill: '#0b1f25'});
  for (const y of [18, 42]) draw(rail, 'rect', {y, width: 2600, height: 5, fill: '#0b1f25'});
  draw(rail, 'rect', {y: 66, width: 2600, height: 31, fill: '#fff6e2'});
  draw(rail, 'rect', {y: 90, width: 2600, height: 7, fill: '#c9bfae'});
  const middle = SPANS[2] * SPAN + SPAN / 2;
  draw(rail, 'text', {id: 'progress', x: middle, y: 89, 'text-anchor': 'middle', 'font-size': 27, 'font-weight': 700, fill: '#1c4a4c'});
  paintTown();
}
// Kad Kong Ta: a row of old teak shophouses with lit windows, and bougainvillea on the bank
function paintTown() {
  for (let x = 20; x < 2400; x += 92) {
    if (x > 960 && x < 1400) continue;
    const height = 46 + (x * 7) % 26, top = 212 - height, shops = byId('shops');
    draw(shops, 'rect', {x, y: top, width: 80, height: height + 10, fill: pick(['#5a3a30', '#6b4636', '#4b3a3e'])});
    draw(shops, 'path', {d: `M${x - 7} ${top + 3}L${x + 14} ${top - 20}H${x + 66}L${x + 87} ${top + 3}Z`, fill: pick(['#8a3a26', '#a34a2d'])});
    for (const offset of [9, 32, 55]) draw(shops, 'rect', {x: x + offset, y: top + 12, width: 15, height: 18, rx: 7, fill: '#ffcf7a', opacity: between(.55, 1)});
  }
  for (let i = 0; i < 260; i++) draw(byId('bougainvillea'), 'circle',
    {cx: between(0, 2400), cy: between(205, 232), r: between(3, 7), fill: pick(['#e0527a', '#c33a78', '#f38aa6', '#2f7a50', '#235f43'])});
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
  draw(rail, 'path', {d: `M${x - 26} 96H${x + 26}L${x + 46} 360H${x - 46}Z`, fill: '#b9b1a3'});
  draw(rail, 'path', {d: `M${x - 26} 96H${x - 4}L${x - 14} 360H${x - 46}Z`, fill: '#ddd3bf'});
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
  blowKiss(who);
}
for (const who of ['him', 'her']) byId(who).querySelector('button').onclick = () => speak(who);

function placeWalkers(time) {
  const remaining = Math.min(1, Math.max(0, (LAMPANG_MIDNIGHT - time) / (LAMPANG_MIDNIGHT - walkStart)));
  showProgress(1 - remaining);
  const reach = Math.max(0, Math.min(scene.clientWidth / 2 - byId('him').offsetHeight * .42, 620));
  byId('him').style.transform = `translateX(${-remaining * reach}px)`;
  byId('her').style.transform = `translateX(${remaining * reach}px)`;
  lightPath(remaining * reach);
}
// Each hundredth of a percent is one small step
let percentShown = '';
function showProgress(walked) {
  const percent = (Math.floor(walked * 10000) / 100).toFixed(2);
  if (percent === percentShown) return;
  percentShown = percent;
  byId('progress').textContent = walked < 1 ? `เดินมาแล้ว ${percent}%` : 'ถึงกันแล้ว 100%';
  if (still || walked >= 1 || app.classList.contains('hurry')) return;
  for (const stride of document.querySelectorAll('.stride')) stride.animate(
    [{transform: 'none'}, {transform: 'translateY(-4%) rotate(-2.4deg)'}, {transform: 'none'}, {transform: 'translateY(-4%) rotate(2.4deg)'}, {transform: 'none'}],
    {duration: 1100, easing: 'ease-in-out'});
}
// Lamps on the railing: lit where the walkers have been, blinking just ahead of them
const LAMPS = 24;
const lamps = Array.from({length: LAMPS}, (_, i) => {
  const lamp = document.createElement('i');
  lamp.style.left = `${(i + .5) / LAMPS * 100}%`;
  byId('lights').append(lamp);
  return lamp;
});
function lightPath(offset) {
  const spacing = scene.clientWidth / LAMPS;
  lamps.forEach((lamp, i) => {
    const distance = Math.abs(i + .5 - LAMPS / 2) * spacing;
    lamp.className = distance >= offset ? 'on' : distance >= offset - spacing ? 'next' : '';
  });
}
for (const ware of document.querySelectorAll('.ware')) ware.onclick = () => {
  if (!still) ware.querySelector('svg').animate([{rotate: '0deg'}, {rotate: '-7deg', translate: '0 -8px'}, {rotate: '6deg'}, {rotate: '-3deg'}, {rotate: '0deg'}], {duration: 700});
  ware.querySelector('.crow').animate([{opacity: 0}, {opacity: 1, offset: .12}, {opacity: 1, offset: .8}, {opacity: 0}], {duration: 1800});
};

// Kisses fly in an arc from one walker to the other, who hops on the catch
function mouthOf(who) {
  const frame = scene.getBoundingClientRect(), walker = byId(who).getBoundingClientRect();
  return {x: walker.left - frame.left + walker.width * (who === 'him' ? .27 : .66), y: walker.top - frame.top + walker.height * .17};
}
function blowKiss(from) {
  if (still || document.hidden) return;
  const to = from === 'him' ? 'her' : 'him', start = mouthOf(from), end = mouthOf(to);
  if (Math.min(start.x, end.x) < 0) return;
  const gap = Math.abs(end.x - start.x), lift = Math.min(70, gap * .35) + 14;
  const kiss = document.createElement('div');
  kiss.className = 'kiss';
  draw(draw(kiss, 'svg', {viewBox: '0 0 32 32'}), 'use', {href: '#love'});
  scene.append(kiss);
  const arc = Array.from({length: 21}, (_, i) => {
    const u = i / 20, x = start.x + (end.x - start.x) * u, y = start.y + (end.y - start.y) * u - 4 * lift * u * (1 - u);
    return {transform: `translate(${x}px,${y}px) rotate(${Math.sin(u * 9) * 16}deg) scale(${.5 + 2.4 * u * (1 - u) + .3 * u})`, opacity: u > .95 ? 0 : 1};
  });
  kiss.animate(arc, {duration: 900 + gap * 1.6, easing: 'ease-in-out'}).onfinish = () => {
    kiss.remove();
    byId(to).querySelector('.stride').animate(
      [{translate: '0 0'}, {translate: '0 -7%', easing: 'ease-in'}, {translate: '0 0'}, {translate: '0 -2.5%'}, {translate: '0 0'}], {duration: 620, easing: 'ease-out'});
  };
}

// Krathongs: one drifts by on its own, more are released by tapping the river
const WISHES = ['รักกันนาน ๆ', 'สุขภาพแข็งแรง', 'โชคดีทั้งปี', 'ได้เจอกันบ่อย ๆ', 'ยิ้มเยอะ ๆ นะ', 'อยู่ด้วยกันตลอดไป'];
const river = byId('floats');
let wishesMade = 0;
function floatKrathong(x, y, wish) {
  const krathong = document.createElement('div'), depth = .7 + .5 * y / river.clientHeight;
  krathong.className = 'krathong';
  krathong.style.cssText = `left:${x}px;top:${y}px;scale:${depth}`;
  draw(draw(krathong, 'svg', {viewBox: '0 0 80 72'}), 'use', {href: '#krathong'});
  river.append(krathong);
  const distance = river.clientWidth - x + 60;
  krathong.animate([{transform: 'none'}, {transform: `translateX(${distance}px)`}], {duration: still ? 6000 : distance * 38 / depth})
    .onfinish = () => krathong.remove();
  if (!wish) return;
  const label = document.createElement('span');
  label.className = 'wish';
  label.textContent = wish;
  krathong.append(label);
  label.animate([{opacity: 0, transform: 'translate(-50%,10px)'}, {opacity: 1, transform: 'translate(-50%,0)', offset: .15}, {opacity: 1, transform: 'translate(-50%,-6px)', offset: .75}, {opacity: 0, transform: 'translate(-50%,-18px)'}], {duration: 3600, fill: 'forwards'});
}
function makeWish(x, y) {
  floatKrathong(x, y, WISHES[wishesMade++ % WISHES.length]);
  const ring = document.createElement('div');
  ring.className = 'ring';
  ring.style.cssText = `left:${x}px;top:${y}px`;
  river.append(ring);
  ring.animate([{transform: 'scale(.3)', opacity: 1}, {transform: 'scale(2)', opacity: 0}], {duration: 1100, easing: 'ease-out'}).onfinish = () => ring.remove();
}
const wishEdge = 64;
river.onclick = event => {
  const frame = river.getBoundingClientRect();
  makeWish(Math.min(frame.width - wishEdge, Math.max(wishEdge, event.clientX - frame.left)), Math.max(frame.height * .7, event.clientY - frame.top));
};
byId('release').onclick = () => makeWish(between(wishEdge, river.clientWidth * .6), river.clientHeight * .95);

// Ten places around a heart: sideways from the centre, then depth from the top
const HEART = [[0, .2], [.42, 0], [.86, .08], [1, .4], [.6, .72], [0, 1], [-.6, .72], [-1, .4], [-.86, .08], [-.42, 0]];
// At midnight the photos leave the string and gather into a heart
function gatherPhotos() {
  if (still) return;
  const width = app.clientWidth, top = document.querySelector('.bowls').offsetTop;
  const span = scene.offsetTop + byId('him').offsetTop - top, size = Math.min(width * .2, span * .26);
  const reach = Math.min(width / 2 - size * .6, span * .62), homeY = string.offsetTop + string.clientHeight * .4;
  PHOTOS.forEach(([name, focus], i) => {
    const [side, depth] = HEART[i];
    const x = width / 2 + side * reach - size / 2, y = top + depth * (span - size * 1.15);
    const card = document.createElement('div'), photo = new Image();
    card.className = 'keepsake';
    card.style.width = `${size}px`;
    photo.src = `media/${name}_s.webp`;
    photo.alt = '';
    photo.style.objectPosition = `50% ${focus}`;
    card.append(photo);
    app.append(card);
    const home = `translate(${(i + .5) / PHOTOS.length * width - size / 2}px,${homeY}px)`, tilt = between(-8, 8);
    const placed = scale => `translate(${x}px,${y}px) rotate(${tilt}deg) scale(${scale})`;
    card.animate([
      {transform: `${home} rotate(0deg) scale(.6)`, opacity: 0, easing: 'cubic-bezier(.2,.9,.3,1.1)'},
      {transform: placed(1), opacity: 1, offset: .16}, {transform: placed(1.12), offset: .28}, {transform: placed(1), offset: .36},
      {transform: placed(1.12), offset: .5}, {transform: placed(1), offset: .58}, {transform: placed(1.12), offset: .7},
      {transform: placed(1), opacity: 1, offset: .8, easing: 'ease-in'}, {transform: `${home} rotate(0deg) scale(.6)`, opacity: 0},
    ], {duration: 7500, delay: 900 + i * 90, fill: 'both'}).onfinish = () => card.remove();
  });
}

// Countdowns
const BOWLS = [['emirates', EMIRATES_MIDNIGHT, 'Asia/Dubai'], ['lampang', LAMPANG_MIDNIGHT, 'Asia/Bangkok']]
  .map(([id, midnight, timeZone]) => ({
    root: byId(id), midnight,
    clock: new Intl.DateTimeFormat('en-GB', {timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}),
  }));
const secondsTo = (midnight, time) => Math.max(0, Math.ceil((midnight - time) / 1000));
let stage = 'walking', partyUntil = 0, lastShown = 0;

function showLastSeconds(time) {
  const upcoming = time < LAMPANG_MIDNIGHT ? LAMPANG_MIDNIGHT : EMIRATES_MIDNIGHT;
  const seconds = secondsTo(upcoming, time), visible = seconds <= 10 ? seconds : 0;
  if (visible === lastShown) return;
  lastShown = visible;
  const digit = document.createElement('b');
  digit.textContent = visible || '';
  byId('last').replaceChildren(digit);
}

function tick() {
  const time = now();
  for (const {root, midnight, clock} of BOWLS) {
    const seconds = secondsTo(midnight, time), cells = root.querySelectorAll('.time b');
    [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
      .forEach((amount, i) => { cells[i].textContent = String(amount).padStart(2, '0'); });
    root.querySelector('.clock').textContent = clock.format(time);
    root.querySelector('.time').hidden = seconds === 0;
    root.querySelector('.arrived').hidden = seconds > 0;
  }
  byId('steps').textContent = secondsTo(LAMPANG_MIDNIGHT, time).toLocaleString('en-US');
  placeWalkers(time);
  showLastSeconds(time);
  const reached = time >= EMIRATES_MIDNIGHT ? 'both' : time >= LAMPANG_MIDNIGHT ? 'met' : 'walking';
  if (reached === stage) return;
  showStage(reached);
  if (reached !== 'walking' && !returningToNow) throwParty();
  returningToNow = false;
}
const STAGES = {
  walking: {title: byId('title').textContent, lead: byId('lead').textContent, english: byId('leadEnglish').textContent},
  met: {title: 'สวัสดีปีใหม่ 2570', lead: 'ปีหน้าขอกอดเธอตอนเที่ยงคืน\nจริง ๆ นะ Keetapat', english: 'Happy New Year! Next year I want to hug you at midnight for real'},
  both: {title: 'สวัสดีปีใหม่ 2570', lead: 'ปีหน้าขอฉลองข้าง ๆ เธอ\nจริง ๆ นะ Keetapat', english: 'Happy New Year! Next year let me celebrate right beside you'},
};
function showStage(reached) {
  const walking = reached === 'walking', {title, lead, english} = STAGES[reached];
  stage = reached;
  app.classList.toggle('met', !walking);
  app.classList.toggle('hurry', walking && walkStart !== WALK_START);
  byId('title').textContent = title;
  byId('title').hidden = !title;
  byId('lead').textContent = lead;
  byId('leadEnglish').textContent = english;
  byId('walking').hidden = byId('hint').hidden = !walking;
  byId('noSteps').hidden = byId('replay').hidden = walking;
}
function throwParty() {
  partyUntil = performance.now() + 45000;
  gatherPhotos();
}

// Replay for anyone who missed midnight: rewind to ten seconds before, then return to real time
let returningToNow = false;
byId('replay').onclick = () => {
  clockShift = LAMPANG_MIDNIGHT - REPLAY_MS - Date.now();
  walkStart = LAMPANG_MIDNIGHT - REPLAY_MS;
  partyUntil = 0;
  tick();
  setTimeout(() => {
    clockShift = 0;
    walkStart = WALK_START;
    returningToNow = now() >= EMIRATES_MIDNIGHT;
    tick();
  }, 24000);
};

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
app.classList.toggle('hurry', demo !== null && stage === 'walking');
setInterval(tick, 250);
requestAnimationFrame(() => requestAnimationFrame(() => app.classList.add('placed')));
addEventListener('resize', fitScreen);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
if (!still) {
  requestAnimationFrame(animateSky);
  let sender = 'him';
  setInterval(() => { blowKiss(sender); sender = sender === 'him' ? 'her' : 'him'; }, 4500);
  const driftBy = () => { if (!document.hidden) floatKrathong(-40, river.clientHeight * between(.7, 1)); };
  driftBy();
  setInterval(driftBy, 9000);
}
