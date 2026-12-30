'use strict';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(value, max));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const smallScreen = matchMedia('(max-width: 740px)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const ease = 'cubic-bezier(.22, 1, .36, 1)';
const bar = $('#topbar');
const menu = $('#menu');
const nav = $('#nav');
const navLinks = $$('#nav a');
const sections = navLinks.map((link) => $(link.hash));
const hero = $('#home');
const stage = $('.stage');
const scene = $('.scene');
const nameplate = $('#name');

// Cache the natural advance of the whole line, including kerning and tracking.
// A new font load invalidates the reference. Resizing only changes type size.
let emWidth;
function fitName() {
  const width = scene.getBoundingClientRect().width;
  if (!width) return;
  if (!emWidth) {
    nameplate.style.fontSize = '100px';
    emWidth = nameplate.getBoundingClientRect().width / 100;
  }
  if (emWidth) nameplate.style.fontSize = clamp((width - 1) / emWidth, 12, 282) + 'px';
}
if (location.protocol === 'file:') {
  for (const face of document.fonts) face.load().catch(() => {});
}
fitName();
document.fonts.ready.then(() => {
  emWidth = 0;
  fitName();
});
window.addEventListener('resize', fitName);

const clocks = $$('.clock');
const formatTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});
function clock() {
  const now = new Date();
  const local = formatTime.format(now);
  for (const element of clocks) {
    element.textContent = local;
    element.dateTime = now.toISOString();
  }
}
clock();
setInterval(clock, 1000);

// The mobile drawer is a disclosure. Hidden links stay out of the tab order.
function toggleMenu(open, restoreFocus = false) {
  bar.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.inert = smallScreen.matches && !open;
  if (open) navLinks[0].focus({ preventScroll: true });
  if (restoreFocus) menu.focus({ preventScroll: true });
}
toggleMenu(false);
menu.addEventListener('click', () => toggleMenu(!bar.classList.contains('open')));
smallScreen.addEventListener('change', () => toggleMenu(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && bar.classList.contains('open')) {
    event.preventDefault();
    toggleMenu(false, true);
  }
});
document.addEventListener('click', (event) => {
  if (!bar.classList.contains('open') || menu.contains(event.target)) return;
  const link = event.target.closest('a');
  toggleMenu(false, !link);
  if (link && link.hash && nav.contains(link)) $(link.hash).focus({ preventScroll: true });
});
document.addEventListener('focusin', (event) => {
  if (bar.classList.contains('open') && !bar.contains(event.target)) toggleMenu(false);
});

// year records the year of the archived screenshot, not a product release date.

const projects = [
  {
    "name": "ADPT",
    "title": "AI study planning",
    "category": "Education application",
    "stack": [
      "React",
      "TypeScript",
      "Node.js"
    ],
    "description": "An AI study planner with adaptive schedules and progress tracking. Our team won the paper-presentation category at Aethron 1.0.",
    "site": "adpt/index.html",
    "repo": null,
    "cover": "assets/adpt.png",
    "alt": "ADPT project cover",
    "archiveDemo": true
  },
  {
    "name": "Pluto.ai",
    "title": "Résumé builder and analyzer",
    "category": "Developer portfolio",
    "stack": [
      "React",
      "TanStack Start",
      "TypeScript"
    ],
    "description": "A résumé workspace with templates, a browser-based preview and PDF export. AI analysis and enhancement require a configured service.",
    "site": "pluto/index.html",
    "repo": "pluto-ai-resume-builder",
    "cover": "assets/pluto.png",
    "alt": "Pluto.ai project cover",
    "archiveDemo": false
  },
  {
    "name": "Testophy",
    "title": "Competitive exam practice",
    "category": "Education application",
    "stack": [
      "Next.js",
      "TypeScript",
      "Tailwind CSS"
    ],
    "description": "Mock tests, timed practice and progress tools for Indian competitive exams.",
    "site": "testophy/index.html",
    "repo": null,
    "cover": "assets/testophy.png",
    "alt": "Testophy project cover",
    "archiveDemo": false
  },
  {
    "name": "UniVault",
    "title": "Verified student portfolios",
    "category": "Education application",
    "stack": [
      "React",
      "Firebase",
      "TypeScript"
    ],
    "description": "A Firebase-backed portfolio and achievement tracker with a verification workflow for student records.",
    "site": "univault/index.html",
    "repo": "univault-student-portfolio",
    "cover": "assets/univault.png",
    "alt": "UniVault project cover",
    "archiveDemo": false
  },
  {
    "name": "SANGHX",
    "title": "Food ordering and delivery",
    "category": "Full-stack application",
    "stack": [
      "React",
      "Supabase",
      "TypeScript"
    ],
    "description": "A food-ordering app for restaurant discovery, checkout and order tracking, with separate tools for restaurant and delivery teams.",
    "site": "sanghx/index.html",
    "repo": "sanghx-food-ordering",
    "cover": "assets/sanghx.png",
    "alt": "SANGHX project cover",
    "archiveDemo": false
  },
  {
    "name": "UPAJ",
    "title": "Farm management for Android",
    "category": "Mobile application",
    "stack": [
      "React Native",
      "Expo",
      "TypeScript",
      "PostgreSQL"
    ],
    "description": "An Android-first farm workspace for field records, market prices, weather and crop advisories, with offline data storage.",
    "site": "upaj/index.html",
    "repo": null,
    "cover": "assets/upaj.png",
    "alt": "UPAJ project cover",
    "archiveDemo": false
  }
];

const choices = $$('[data-project]');
const lightbox = $('#lightbox');
const enlarge = $('#enlarge');
const viewerImage = $('#screen');
const largeImage = $('#large-image');
const caption = $('.project-text');
const frameNo = (index) => String(index + 1).padStart(2, '0');
const previewPath = (index) => projects[index].cover;
let selected = 0;

function label(tag, value, className = '') {
  const el = document.createElement(tag);
  el.textContent = value;
  if (className) el.className = className;
  return el;
}

// Use the existing image as the new exposure. Only the temporary print on top
// fades, so there is no empty frame, even when stepping through projects fast.
function expose(image, index, animate) {
  const source = previewPath(index);
  if (image.getAttribute('src') === source) return;
  const holder = image.parentElement;
  holder.querySelector('.old-frame')?.remove();
  if (animate && !reduced.matches && image.naturalWidth && image.animate) {
    const old = image.cloneNode();
    old.removeAttribute('id');
    old.className = 'old-frame';
    old.setAttribute('aria-hidden', 'true');
    old.alt = '';
    holder.insertBefore(old, image.nextSibling);
    const blend = old.animate(
      [
        { opacity: 1, filter: 'brightness(1)' },
        { opacity: 0, filter: 'brightness(.66) sepia(.18)' },
      ],
      { duration: 320, easing: ease }
    );
    blend.onfinish = blend.oncancel = () => old.remove();
  }
  image.src = source;
  image.alt = projects[index].alt;
}
function updateModal(animate = true) {
  const project = projects[selected];
  $('#modal-title').textContent = project.name;
  $('#counter').textContent = frameNo(selected) + ' / ' + frameNo(projects.length - 1);
  $('.modal-link').href = project.site;
  $('.modal-link').setAttribute('aria-label', 'View ' + project.name + ' project details');
  expose(largeImage, selected, animate);
}
function chooseProject(index) {
  const previous = selected;
  selected = (index + projects.length) % projects.length;
  const project = projects[selected];
  $('.project-stage').style.setProperty(
    '--tone',
    ['#39251b', '#242521', '#30272a', '#312821', '#35201d', '#232f24'][selected]
  );
  $('#position').textContent = frameNo(selected) + ' / ' + frameNo(projects.length - 1);
  $('#current-project').textContent = project.name;
  choices.forEach((button, i) => button.setAttribute('aria-pressed', String(selected === i)));
  $('.frame').textContent = frameNo(selected);
  $('#film-title').textContent = project.name;
  $('#project-title').textContent = project.title;
  $('#project-info').textContent = project.description;
  $('#category').textContent = project.category;
  $('#stack').replaceChildren(...project.stack.map((item) => label('li', item)));
  $('#site').href = project.site;
  $('#site').setAttribute('aria-label', 'View ' + project.name + ' project details');
  const source = $('#source');
  source.hidden = !project.repo;
  if (project.repo) {
    source.href = 'https://github.com/amanrahangdale0/' + project.repo;
    source.setAttribute('aria-label', project.name + ' repository on GitHub');
  } else {
    source.removeAttribute('href');
    source.removeAttribute('aria-label');
  }
  enlarge.setAttribute('aria-label', 'Enlarge ' + project.name + ' cover');
  expose(viewerImage, selected, !lightbox.open);
  viewerImage.alt = project.alt;
  if (lightbox.open) updateModal();
  if (previous !== selected && !reduced.matches && caption.animate) {
    caption.getAnimations().forEach((animation) => animation.cancel());
    caption.animate(
      [
        { opacity: 0, transform: 'translateY(6px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 260, easing: ease }
    );
  }
}
choices.forEach((button, i) => {
  button.style.setProperty('--number', i);
  button.querySelector('span').append(label('small', projects[i].category, 'project-kind'));
  button.addEventListener('click', () => setFrame(i));
  button.addEventListener('keydown', (event) => {
    const keys = {
      ArrowRight: i + 1,
      ArrowDown: i + 1,
      ArrowLeft: i - 1,
      ArrowUp: i - 1,
      Home: 0,
      End: projects.length - 1,
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    setFrame(keys[event.key]);
    choices[selected].focus({ preventScroll: true });
  });
});
chooseProject(0);

let beforeInspection;
enlarge.addEventListener('click', () => {
  beforeInspection = selected;
  updateModal(false);
  lightbox.showModal();
});
$('#close').addEventListener('click', () => lightbox.close());
$('#previous').addEventListener('click', () => chooseProject(selected - 1));
$('#next').addEventListener('click', () => chooseProject(selected + 1));
lightbox.addEventListener('close', () => {
  if (selected !== beforeInspection) setFrame(selected);
  enlarge.focus({ preventScroll: true });
});
lightbox.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
  event.preventDefault();
  chooseProject(selected + (event.key === 'ArrowRight' ? 1 : -1));
});
lightbox.addEventListener('click', (event) => {
  if (event.target !== lightbox) return;
  const box = lightbox.getBoundingClientRect();
  if (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
    lightbox.close();
});
let touchStart;
largeImage.addEventListener(
  'touchstart',
  (event) => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  },
  { passive: true }
);
largeImage.addEventListener(
  'touchend',
  (event) => {
    if (!touchStart) return;
    const dx = event.changedTouches[0].clientX - touchStart.clientX;
    const dy = event.changedTouches[0].clientY - touchStart.clientY;
    if (Math.abs(dx) > Math.max(48, Math.abs(dy))) chooseProject(selected + (dx < 0 ? 1 : -1));
    touchStart = null;
  },
  { passive: true }
);

const copyButton = $('#copy-email');
const feedback = $('#feedback');
let feedbackTimer;
async function copyAddress() {
  const email = $('#email');
  try {
    await navigator.clipboard.writeText(email.textContent);
    return true;
  } catch {
    // Browsers may restrict the clipboard API on file URLs.
    const field = document.createElement('textarea');
    field.value = email.textContent;
    field.className = 'clipboard-fallback';
    document.body.append(field);
    field.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {}
    field.remove();
    copyButton.focus({ preventScroll: true });
    if (!ok) {
      const range = document.createRange();
      range.selectNodeContents(email);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
    }
    return ok;
  }
}
copyButton.addEventListener('click', async () => {
  const copied = await copyAddress();
  clearTimeout(feedbackTimer);
  copyButton.classList.toggle('copied', copied);
  feedback.textContent = copied ? 'Copied to clipboard' : 'Address selected. Use Copy.';
  feedback.classList.add('visible');
  feedbackTimer = setTimeout(() => {
    copyButton.classList.remove('copied');
    feedback.classList.remove('visible');
    feedbackTimer = setTimeout(() => {
      feedback.textContent = '';
    }, 280);
  }, 2300);
});

// Every archive entry is plain text, even when loaded from a local draft.
const notebook = window.portfolioContent || {};
function external(link, url) {
  link.href = url;
  link.rel = 'noopener noreferrer';
  link.target = '_blank';
  return link;
}
for (const link of $$('[data-profile]')) {
  const url = notebook.profiles?.[link.dataset.profile]?.trim();
  if (!url) continue;
  try {
    if (new URL(url).protocol !== 'https:') continue;
    external(link, url);
    for (const attr of ['aria-disabled', 'aria-label', 'tabindex', 'role']) link.removeAttribute(attr);
  } catch {
    /* The profile stays in its pending state. */
  }
}
const reader = $('#reader');
const pages = $('#pages');
let bookmark;
function readEntry(item, opener) {
  bookmark = opener;
  const heading = label('h2', item.title);
  heading.id = 'reader-title';
  pages.replaceChildren(
    label('div', item.status, 'mono'),
    heading,
    ...item.paragraphs.map((text) => label('p', text))
  );
  reader.showModal();
  reader.scrollTop = 0;
}
for (const button of $$('.reader-top button')) button.onclick = () => reader.close();
reader.addEventListener('close', () => bookmark?.focus({ preventScroll: true }));
reader.addEventListener('click', (e) => {
  const r = reader.getBoundingClientRect();
  if (
    e.target === reader &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
    reader.close();
});
const tabs = $$('[data-read]');
const collection = $('#collection');
const github = 'https://github.com/amanrahangdale0';
function showTab(tab) {
  const key = tab.dataset.read;
  for (const el of tabs) {
    el.setAttribute('aria-selected', String(tab === el));
    el.tabIndex = tab === el ? 0 : -1;
  }
  collection.setAttribute('aria-labelledby', tab.id);
  const repo = key === 'repositories';
  const items = repo ? projects.filter((item) => item.repo || item.archiveDemo) : notebook[key] || [];
  const entries = items.map((item) => {
    const row = label(
      repo ? 'a' : 'button',
      '',
      'page-row' + (repo ? (item.repo ? ' repo-row' : ' repo-row demo-only') : '')
    );
    const caption = label('span', '');
    caption.append(
      label('small', repo ? item.stack.join(' · ') : item.status, 'mono'),
      label('strong', repo ? item.name : item.title)
    );
    row.append(caption, label('span', repo ? (item.repo ? 'GitHub ↗' : 'Project details ↗') : 'Read →'));
    if (repo) external(row, item.repo ? github + '/' + item.repo : item.site);
    else row.onclick = () => readEntry(item, row);
    return row;
  });
  if (repo)
    entries.push(external(label('a', 'All repositories ↗', 'archive-all'), github + '?tab=repositories'));
  if (!entries.length) entries.push(label('p', 'No entries yet.', 'page-row'));
  collection.replaceChildren(...entries);
  collection.scrollTop = 0;
}
function arrowIndex(e, i, n) {
  const step = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 };
  if (!Object.hasOwn(step, e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault();
  return (step[e.key] + n) % n;
}
tabs.forEach((tab, i) => {
  tab.onclick = () => showTab(tab);
  tab.onkeydown = (e) => {
    const next = arrowIndex(e, i, tabs.length);
    if (next === undefined) return;
    tabs[next].focus({ preventScroll: true });
    showTab(tabs[next]);
  };
});
showTab(tabs[0]);

// A single cached wash for the ridges. Only the wind, fog and foreground
// leaves are repainted while the print is on screen.
function inkLandscape(canvas) {
  const paint = canvas.getContext('2d');
  if (!paint) return () => {};
  const paper = document.createElement('canvas');
  const mist = document.createElement('canvas');
  mist.width = 512;
  mist.height = 64;
  const fog = mist.getContext('2d');
  fog.scale(8, 1);
  const vapor = fog.createRadialGradient(32, 32, 0, 32, 32, 32);
  vapor.addColorStop(0, '#fffaf2ac');
  vapor.addColorStop(1, '#fffaf200');
  fog.fillStyle = vapor;
  fog.fillRect(0, 0, 64, 64);
  const maple = new Path2D(
    'M0 7 Q-5 4 -12 4 L-9 2 -15 -5 -7 -3 -8 -9 -3 -5 0 -16 3 -5 8 -9 7 -3 15 -5 9 2 12 4 Q6 4 0 7 L-2 14 -3 14Z'
  );
  let w, h, ratio;
  function prepare() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    ratio = Math.min(1.5, devicePixelRatio, 2100 / w);
    canvas.width = paper.width = w * ratio;
    canvas.height = paper.height = h * ratio;
    paint.scale(ratio, ratio);
    const ink = paper.getContext('2d');
    ink.scale(ratio, ratio);
    let seed = 136;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    ink.fillStyle = '#ba402748';
    ink.beginPath();
    ink.arc(0.112 * w, 0.34 * h, Math.min(w * 0.093, h * 0.14), 0, 2 * Math.PI);
    ink.fill();
    for (let k = 0; k < 5; k++) {
      const h0 = h * (0.77 + k * 0.054);
      const layer = ink.createLinearGradient(0, h0 - h * 0.12, 0, h0 + h * 0.09);
      layer.addColorStop(0, 'rgba(60,54,43,' + (0.11 + 0.035 * k) + ')');
      layer.addColorStop(1, 'rgba(125,114,95,.025)');
      ink.fillStyle = layer;
      ink.beginPath();
      ink.moveTo(0, h);
      let noise = 0;
      for (let x = 0; x <= w + 2; x += 2) {
        const u = x / w;
        const peaks =
          Math.sin(u * 9 + k * 3) + 0.45 * Math.sin(u * 22 + k * 7) + 0.13 * Math.cos(u * 49 + k * 4);
        noise = noise * 0.93 + (random() - 0.5) * 4;
        const edge = Math.pow(Math.abs(u * 2 - 1), 3);
        const y = h0 + h * (peaks * 0.046 + 0.05 - 0.11 * edge) + noise;
        ink.lineTo(x, y);
        if (k > 1 && random() < 0.16 + edge * 0.27) {
          const tip = (0.006 + random() * 0.027) * h * (0.35 + edge);
          for (let j = 0; j < 5; j++) {
            ink.lineTo(x - tip * 0.18 * (1 - j / 5), y - tip * 0.17 * j);
            ink.lineTo(x, y - tip * (0.34 + 0.17 * j));
            ink.lineTo(x + tip * 0.15 * (1 - j / 5), y - tip * 0.17 * j);
          }
          ink.lineTo(x + 2, y);
        }
      }
      ink.lineTo(w, h);
      ink.fill();
    }
  }
  return (t, x, y, scroll) => {
    if (w !== canvas.clientWidth || h !== canvas.clientHeight) prepare();
    if (!w || !h) return;
    paint.clearRect(0, 0, w, h);
    paint.drawImage(paper, 0, 0, w, h);
    for (let i = 0; i < 7; i++) {
      const left = w * (0.41 * Math.sin(t * 0.023 + i * 4) - 0.09);
      paint.drawImage(mist, left, h * (0.74 + i * 0.033), w * 1.1, h * 0.072);
    }
    for (let i = 0; i < 22; i++) {
      const d = 0.37 + (i % 5) * 0.14;
      const py = (((t * (0.017 + 0.006 * d) + i * 0.319) % 1.18) - 0.09) * h;
      const px = (((i * 0.483 + t * 0.012 * d) % 1.2) - 0.1) * w + 34 * Math.sin(i + t * 0.48);
      paint.save();
      paint.translate(px + x * 29 * d, py + (y * 21 + scroll * 54) * d);
      paint.rotate(i + t * 0.52 + Math.sin(i + t * 0.35));
      paint.scale(d * (0.68 + Math.sin(t * 0.87 + i) * 0.32), d * 0.78);
      paint.globalAlpha = (px > w * 0.49 && px < w * 0.93 ? 0.22 : 0.63) * d;
      paint.fillStyle = i % 3 ? '#b6401f' : '#806344';
      paint.fill(maple);
      paint.restore();
    }
    paint.globalAlpha = 1;
  };
}

// All moving sections share one timebase. The native scroll position is
// authoritative for wheel, keyboard, touch, scrollbar and internal links.
const work = $('#work'),
  panel = $('.project-stage'),
  dial = $('.dial');
const journey = $('#journey'),
  route = $('.route'),
  terrain = $('.terrain');
const sheet = $('#skills'),
  reel = $('.reel'),
  strip = $('.frames');
const art = $('.art'),
  portrait = $('.print'),
  about = $('#about');
const progressLine = $('.reading-line'),
  outgoing = $$('.introduction, .footline');
const short = matchMedia('(max-height: 569px)');
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const detent = (t) => t - Math.sin(2 * Math.PI * t) / (2 * Math.PI);
const wrap = (x, n) => ((x % n) + n) % n;
const position = (el) => scrollY + el.getBoundingClientRect().top;
const style = (el, key, value) => el.style.setProperty('--' + key, value);
let glide,
  layout,
  dirty = true,
  previousTime = 0,
  active = -1;
let x = 0,
  y = 0,
  mx = 0,
  my = 0,
  film = 0,
  mapProgress = 0,
  turn = 0,
  exposure = 0;
let angle = 0,
  speed = 0,
  manualProject = null,
  manualStop = null;
let drag = null,
  hoverUntil = 0,
  filmOffset = 0;
const drawWash = inkLandscape($('#wash'));

function configure() {
  glide?.destroy();
  glide = null;
  if (!reduced.matches && window.Lenis) {
    try {
      glide = new window.Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
    } catch {
      /* Native scrolling uses the same rendering loop. */
    }
  }
  dirty = true;
}
function go(top, immediate = true) {
  top = clamp(top, 0, document.documentElement.scrollHeight - innerHeight);
  if (glide) glide.scrollTo(top, { immediate, force: true });
  else window.scrollTo({ top, behavior: immediate || reduced.matches ? 'instant' : 'smooth' });
}
for (const dialog of [reader, lightbox]) {
  new MutationObserver(() => (dialog.open ? glide?.stop() : glide?.start())).observe(dialog, {
    attributeFilter: ['open'],
  });
}
for (const a of $$('a[href^="#"]')) {
  const destination = sections.find((node) => '#' + node.id === a.hash);
  if (!destination) continue;
  a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const h = destination === journey || destination === hero ? 0 : bar.offsetHeight;
    destination.focus({ preventScroll: true });
    try {
      history.replaceState(null, '', a.hash);
    } catch {
      /* Local file preview */
    }
    go(position(destination) - h, false);
  });
}

// Rotary selector. The scale wraps beyond the two farthest labels. The
// spring is integrated in substeps on slower screens to keep it stable.
function setFrame(i) {
  const n = projects.length;
  i = wrap(i, n);
  manualProject = i;
  chooseProject(i);
  angle = i + wrap(angle - i + n / 2, n) - n / 2;
  if (layout?.track) go(layout.work + (layout.track * (i + 0.5)) / n);
}
function renderDial() {
  style(dial, 'slot', angle.toFixed(4));
  choices.forEach((button, i) => {
    const half = projects.length / 2;
    const offset = wrap(i - angle + half, projects.length) - half;
    const distance = Math.abs(offset);
    style(button, 'offset', offset.toFixed(4));
    style(button, 'fall', distance.toFixed(4));
    style(button, 'visibility', ((1 - 0.11 * distance) * clamp((2.5 - distance) * 2)).toFixed(3));
    style(button, 'scale', (1 - 0.06 * distance).toFixed(3));
  });
}
$('#back-frame').onclick = () => setFrame(selected - 1);
$('#forward-frame').onclick = () => setFrame(selected + 1);
document.addEventListener('keydown', (e) => {
  if (
    e.defaultPrevented ||
    lightbox.open ||
    reader.open ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') ||
    bar.classList.contains('open')
  )
    return;
  const middle = innerHeight * 0.5;
  const delta = e.key === 'ArrowRight' ? 1 : -1;
  if (panel.getBoundingClientRect().top <= middle && panel.getBoundingClientRect().bottom >= middle) {
    e.preventDefault();
    setFrame(selected + delta);
  } else if (
    !short.matches &&
    route.getBoundingClientRect().top <= middle &&
    route.getBoundingClientRect().bottom >= middle
  ) {
    e.preventDefault();
    jumpStop(wrap(stopIndex + delta, stops.length));
  }
});

// The reel is reversible. A drag biases its position until the viewer
// scrolls out of the scene. The ends never pull past the last exposure.
function baseFilm() {
  const slide = clamp((innerHeight + scrollY - layout.sheet) / (innerHeight + layout.sheetHeight));
  return layout.travel * clamp((slide - 0.275) / (smallScreen.matches ? 0.415 : 0.35));
}
reel.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  drag = { x: e.clientX, from: layout.travel ? film : sheet.scrollLeft };
  reel.setPointerCapture(e.pointerId);
};
reel.onpointermove = (e) => {
  if (drag) {
    const value = drag.from + drag.x - e.clientX;
    if (layout.travel) filmOffset = clamp(value, 0, layout.travel) - baseFilm();
    else sheet.scrollLeft = value;
  } else if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) hoverUntil = performance.now() + 650;
};
reel.onpointerleave = () => (hoverUntil = 0);
reel.onlostpointercapture = () => {
  drag = null;
  hoverUntil = 0;
};
sheet.onkeydown = (e) => {
  const dest = { ArrowRight: film + 180, ArrowLeft: film - 180, Home: 0, End: layout.travel };
  if (!layout.travel || !Object.hasOwn(dest, e.key)) return;
  e.preventDefault();
  hoverUntil = 0;
  filmOffset = clamp(dest[e.key], 0, layout.travel) - baseFilm();
};

// The road and the painted atlas occupy the same 1600 × 1000 artboard.
// Sample the path once so trail progress hits each seal exactly.
const points = [
  [313, 717],
  [309, 301],
  [536, 538],
  [963, 472],
  [1224, 711],
  [1372, 296],
];
const years = ['2022', '2023–27', '2025', '2025', '2025', '2026'];
const road = $('#road'),
  trail = $('.trail'),
  stops = $$('.stop');
const lengthOfRoad = road.getTotalLength();
const distances = points.map(() => Infinity),
  lengths = points.map(() => 0);
for (let i = 0; i < lengthOfRoad; i += 2) {
  const p = road.getPointAtLength(i);
  points.forEach(([x, y], j) => {
    const d = (x - p.x) ** 2 + (y - p.y) ** 2;
    if (d < distances[j]) {
      distances[j] = d;
      lengths[j] = i;
    }
  });
}
lengths[5] = lengthOfRoad;
trail.style.strokeDasharray = lengthOfRoad;
terrain.style.width = '1600px';
terrain.style.height = '1000px';
const pins = [],
  markers = [];
let stopIndex = -1,
  cameras = [];
points.forEach(([x, y], i) => {
  const pin = label('span', frameNo(i)),
    marker = label('button', frameNo(i));
  pin.style.left = x / 16 + '%';
  pin.style.top = y / 10 + '%';
  pins.push(pin);
  $('.pins').append(pin);
  stops[i].classList.toggle('left', i >= 3);
  marker.setAttribute('aria-controls', stops[i].id);
  marker.setAttribute('aria-label', frameNo(i) + ' · ' + stops[i].querySelector('h3').textContent);
  marker.onclick = () => jumpStop(i);
  marker.onkeydown = (e) => {
    const next = arrowIndex(e, i, points.length);
    if (next === undefined) return;
    markers[next].focus({ preventScroll: true });
    jumpStop(next);
  };
  markers.push(marker);
  $('.waypoints').append(marker);
});
function jumpStop(i) {
  manualStop = i;
  if (layout.path) go(layout.journey + ((i + 0.5) * layout.path) / stops.length);
  selectStop(i);
}
function selectStop(i) {
  if (stopIndex === i) return;
  stopIndex = i;
  $('#period').textContent = years[i];
  stops.forEach((stop, k) => {
    stop.classList.toggle('here', i === k);
    pins[k].classList.toggle('here-pin', i === k);
    pins[k].classList.toggle('past', i > k);
    if (i === k) markers[k].setAttribute('aria-current', 'step');
    else markers[k].removeAttribute('aria-current');
  });
}
function frameMap() {
  const w = route.clientWidth,
    h = route.clientHeight,
    mobile = smallScreen.matches;
  cameras = points.map(([px, py], i) => {
    const tx = w * (mobile ? 0.5 : i < 3 ? 0.28 : 0.72);
    const ty = mobile ? Math.max(h * 0.343, 194) : h * 0.527;
    const zoom = Math.max(w / 1600, h / 1000) * (1.32 + 0.095 * Math.sin(i * 2 + 1));
    const z = Math.max(zoom, (h - ty) / (1000 - py), ty / py);
    return [clamp(tx - px * z, w - 1600 * z, 0), clamp(ty - py * z, h - 1000 * z, 0), z];
  });
}
function renderMap(t) {
  const i = Math.min(4, Math.floor(t)),
    f = t - i;
  let [left, top, zoom] = cameras[i].map((v, k) => mix(v, cameras[i + 1][k], f));
  const distance = mix(lengths[i], lengths[i + 1], f);
  const point = road.getPointAtLength(distance);
  // Follow bends in the illustrated path as the camera travels.
  const sway = smallScreen.matches ? 0.92 : 0.45;
  const dx = point.x - mix(points[i][0], points[i + 1][0], f);
  const dy = point.y - mix(points[i][1], points[i + 1][1], f);
  left = clamp(left - dx * zoom * sway, route.clientWidth - 1600 * zoom, 0);
  top = clamp(top - dy * zoom * sway, route.clientHeight - 1000 * zoom, 0);
  terrain.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0) scale(' + zoom + ')';
  style(terrain, 'pin-size', 1 / zoom);
  trail.style.strokeDashoffset = lengthOfRoad - distance;
  style(terrain, 'revealed', 21 + 18.6 * t + '%');
  style(terrain, 'fx', point.x / 16 + '%');
  style(terrain, 'fy', point.y / 10 + '%');
}
selectStop(0);

// Measure only on layout changes. All time-dependent motion runs in tick.
function measure() {
  const animated = !short.matches && !reduced.matches;
  work.classList.toggle('rolling', animated);
  journey.classList.toggle('guided', animated);
  journey.classList.toggle('static-map', short.matches);
  const h = bar.offsetHeight;
  if (animated && panel.offsetHeight + h > innerHeight + 3) work.classList.remove('rolling');
  const rolling = work.classList.contains('rolling');
  layout = {
    tops: sections.map(position),
    limit: Math.max(1, document.documentElement.scrollHeight - innerHeight),
    hero: Math.max(0, hero.offsetHeight - stage.offsetHeight),
    work: position(work) - h,
    track: rolling ? work.offsetHeight - panel.offsetHeight : 0,
    sheet: position(sheet),
    sheetHeight: sheet.offsetHeight,
    travel: animated ? Math.max(0, strip.scrollWidth - innerWidth) : 0,
    about: position($('.biography')),
    journey: position(journey),
    path: animated ? journey.offsetHeight - route.offsetHeight : 0,
  };
  frameMap();
  glide?.resize();
  dirty = false;
}
function indicator(top) {
  let current = 0;
  layout.tops.forEach((y, i) => {
    if (y <= top + innerHeight * 0.34) current = i;
  });
  if (top > layout.limit - 2) current = sections.length - 1;
  if (current !== active) {
    active = current;
    navLinks.forEach((a, i) => {
      if (i === active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  progressLine.style.transform = 'scaleX(' + clamp(top / layout.limit) + ')';
  bar.classList.toggle('scrolled', top > 8);
}
let lastScroll = -1,
  lastAngle = -10,
  lastFocus = -1,
  lastFilm = -1;
let timeInView = 0,
  closing = 0;
const closingVista = $('.wanderer');
function tick(now) {
  const frames = clamp((now - previousTime) * 0.06, 0.15, 3);
  previousTime = now;
  glide?.raf(now);
  const resized = dirty;
  if (resized) measure();
  const top = scrollY,
    stopped = reduced.matches;
  const factor = stopped ? 1 : 1 - Math.pow(0.9, frames);
  const damp = (value, target) => (Math.abs(value - target) < 0.0001 ? target : mix(value, target, factor));
  const changed = resized || lastScroll !== top;
  if (changed) indicator(top);
  lastScroll = top;

  const oldX = x,
    oldY = y,
    oldExposure = exposure;
  x = damp(x, stopped ? 0 : mx);
  y = damp(y, stopped ? 0 : my);
  exposure = damp(exposure, layout.hero && !stopped ? clamp(top / layout.hero) : 0);
  if (resized || oldExposure !== exposure || oldX !== x || oldY !== y) {
    style(hero, 'p', exposure.toFixed(5));
    style(hero, 'copy-opacity', 1 - smooth(clamp(exposure / 0.55)));
    style(art, 'mx', x);
    style(art, 'my', y);
    for (const el of outgoing) if (el.inert !== exposure > 0.55) el.inert = exposure > 0.55;
  }
  if (!drag && (top + innerHeight < layout.sheet || top > layout.sheet + layout.sheetHeight)) filmOffset = 0;
  if (drag || now >= hoverUntil) film = damp(film, clamp(baseFilm() + filmOffset, 0, layout.travel));
  if (resized || film !== lastFilm) {
    strip.style.transform = layout.travel ? 'translate3d(' + -film + 'px,0,0)' : '';
    style(reel, 'holes', -film + 'px');
    lastFilm = film;
  }

  if (!lightbox.open) {
    let goal = layout.track ? detent(clamp(((top - layout.work) / layout.track) * projects.length - 0.5, 0, projects.length - 1)) : selected;
    if (manualProject !== null && Math.abs(goal - manualProject) > 0.015) manualProject = null;
    if (manualProject !== null) goal = manualProject;
    if (stopped || Math.abs(angle - goal) + Math.abs(speed) < 0.0004) {
      angle = goal;
      speed = 0;
    } else {
      const n = Math.ceil(frames),
        dt = frames / n;
      for (let i = 0; i < n; i++) {
        speed = (speed + (goal - angle) * 0.077 * dt) * Math.pow(0.64, dt);
        angle += speed * dt;
      }
    }
    if (angle !== lastAngle || resized) {
      if (manualProject === null && Math.round(angle) !== selected) chooseProject(Math.round(angle));
      renderDial();
      lastAngle = angle;
    }
  }

  const oldClosing = closing;
  closing = damp(closing, stopped ? 0 : clamp((layout.tops[4] - top) / innerHeight));
  if (resized || closing !== oldClosing) style(closingVista, 'close', closing.toFixed(5));
  const oldTurn = turn;
  turn = damp(turn, stopped ? 0 : clamp((layout.about - top) / innerHeight, -1, 1));
  if (resized || oldTurn !== turn) style(portrait, 'turn', stopped ? 0 : clamp(turn - 0.23, -0.3, 0.65));
  if (!about.classList.contains('offstage') && (!stopped || resized || changed)) {
    if (!stopped) timeInView += frames / 60;
    drawWash(timeInView, x, y, turn);
  }
  if (!short.matches) {
    const target = layout.path
      ? detent(clamp(((top - layout.journey) / layout.path) * 6 - 0.5, 0, 5))
      : stopIndex;
    if (manualStop !== null && Math.abs(target - manualStop) > 0.015) manualStop = null;
    mapProgress = damp(mapProgress, manualStop ?? target);
    if (resized || mapProgress !== lastFocus) {
      renderMap(mapProgress);
      selectStop(manualStop ?? Math.round(mapProgress));
      lastFocus = mapProgress;
    }
  }
  requestAnimationFrame(tick);
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((events) => {
    for (const entry of events) {
      entry.target.classList.toggle('offstage', !entry.isIntersecting);
      if (entry.target === about && entry.isIntersecting && reduced.matches) drawWash(0, 0, 0, 0);
    }
  });
  for (const section of sections) observer.observe(section);
}
window.addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType !== 'mouse' || reduced.matches) return;
    mx = (e.clientX / innerWidth) * 2 - 1;
    my = (e.clientY / innerHeight) * 2 - 1;
  },
  { passive: true }
);
document.addEventListener('pointerleave', () => {
  mx = my = 0;
});
window.addEventListener('resize', () => {
  dirty = true;
});
window.addEventListener('load', () => {
  dirty = true;
});
if ('ResizeObserver' in window)
  new ResizeObserver(() => {
    dirty = true;
  }).observe(document.body);
reduced.addEventListener('change', configure);
document.documentElement.classList.add('ready');
configure();
measure();
renderDial();
requestAnimationFrame(tick);
