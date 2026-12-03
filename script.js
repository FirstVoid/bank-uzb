(() => {
const STORE_KEY = 'bank-lesson-5kl';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const stage = $('#stage');
const slides = $$('.slide', stage);
// Keep "1 000 000" and "000 сум" on one line.
const nb = s => s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/(\d) (?=сум)/g, '$1\u00a0');
const fmt = n => nb(Math.round(n).toLocaleString('ru-RU').replace(/\s/g, ' '));

const SECTIONS = [
  { id:'start',  name:'Начало',          c:'var(--bank)' },
  { id:'bank',   name:'Что такое банк',  c:'var(--bank)' },
  { id:'kupury', name:'Первые купюры',   c:'var(--inst)' },
  { id:'vklad',  name:'Вклады',          c:'var(--dep)' },
  { id:'kredit', name:'Кредиты',         c:'var(--cred)' },
  { id:'rass',   name:'Рассрочка',       c:'var(--inst)' },
  { id:'zalog',  name:'Залог',           c:'var(--coll)' },
  { id:'pravila',name:'Правила',         c:'var(--bank)' },
  { id:'slovar', name:'Словарик',        c:'var(--bank)' },
  { id:'itog',   name:'Итог',            c:'var(--bank)' },
];

const GLOSS = [
  ['Банк', 'Организация, которая хранит деньги людей, даёт кредиты и делает переводы.', 'var(--bank)'],
  ['Счёт', 'Твоё место в банке, где записано, сколько у тебя денег.', 'var(--bank)'],
  ['Вклад (депозит)', 'Деньги, которые отдали банку на время, чтобы получить процент.', 'var(--dep)'],
  ['Процент', 'Плата за деньги, взятые на время. 1% — одна сотая часть суммы.', 'var(--dep)'],
  ['Кредит', 'Деньги банка в долг. Вернуть, вовремя, с процентом.', 'var(--cred)'],
  ['Заёмщик', 'Человек, который взял кредит.', 'var(--cred)'],
  ['Переплата', 'Сколько вернули сверх суммы, которую взяли в долг.', 'var(--cred)'],
  ['Ипотека', 'Кредит на квартиру или дом. Квартира в залоге у банка.', 'var(--cred)'],
  ['Рассрочка', 'Покупка, за которую платят равными частями, обычно без переплаты.', 'var(--inst)'],
  ['Залог', 'Ценная вещь-гарантия. Не вернёшь долг — банк продаст её.', 'var(--coll)'],
  ['Поручитель', 'Человек, который заплатит долг, если заёмщик не сможет.', 'var(--coll)'],
  ['Кредитная история', 'Запись о том, как человек брал и возвращал кредиты.', 'var(--coll)'],
];

let state;
function freshState(){
  return { slide:0 };
}
function save(){ try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch(e){} }
function load(){ try { return JSON.parse(localStorage.getItem(STORE_KEY)); } catch(e){ return null; } }

/* ---------- adaptive proportional viewport scaling ---------- */
function fitBox(container, target, minScale = 0.42, maxScale = 1.32){
  if (!container || !target) return;
  target.style.fontSize = '';
  const scalable = window.innerWidth >= 641 || window.innerWidth > window.innerHeight || !!document.fullscreenElement;
  if (!scalable) return;
  if (container.clientHeight <= 0 || container.clientWidth <= 0) return;
  const fits = () => container.scrollHeight <= container.clientHeight && container.scrollWidth <= container.clientWidth;
  let lo = minScale, hi = maxScale, best = minScale;
  for (let k = 0; k < 12; k++){
    const mid = (lo + hi) / 2;
    target.style.fontSize = `${(mid * 100).toFixed(2)}%`;
    if (fits()){ best = mid; lo = mid; }
    else hi = mid;
  }
  target.style.fontSize = `${(best * 100).toFixed(2)}%`;
}
function fitActiveSlide(){
  const active = $('.slide.active', stage);
  if (!active) return;
  fitBox(stage, active.querySelector('.inner'));
}
let fitRaf = 0;
function scheduleFit(){
  if (fitRaf) cancelAnimationFrame(fitRaf);
  fitRaf = requestAnimationFrame(() => {
    fitRaf = 0;
    fitActiveSlide();
  });
}

/* ---------- deck ---------- */
function go(i){
  i = Math.max(0, Math.min(slides.length - 1, i));
  slides.forEach((s, k) => s.classList.toggle('active', k === i));
  state.slide = i;
  const sec = slides[i].dataset.sec;
  $$('.sec').forEach(b => b.classList.toggle('on', b.dataset.sec === sec));
  const on = $('.sec.on'); if (on) on.scrollIntoView({ block:'nearest', inline:'nearest' });
  $('#counter').textContent = `${i + 1} / ${slides.length}`;
  $('#bar').style.width = `${(i + 1) / slides.length * 100}%`;
  $('#prev').disabled = i === 0;
  $('#next').disabled = i === slides.length - 1;
  stage.scrollTop = 0;
  fitActiveSlide();
  save();
}
function buildSections(){
  $('#sections').innerHTML = SECTIONS.map(s => `<button class="sec" data-sec="${s.id}">${s.name}</button>`).join('');
  $$('.sec').forEach(b => b.addEventListener('click', () => go(slides.findIndex(s => s.dataset.sec === b.dataset.sec))));
  $('#plan').innerHTML = SECTIONS.filter(s => s.id !== 'start').map(s => `<li style="--c:${s.c}"><span class="dot"></span><span>${s.name}</span></li>`).join('');
}
function buildGloss(){
  $('#gloss').innerHTML = GLOSS.map(([t, m, c]) => `<div class="gloss-card" style="--c:${c}"><span class="term">${t}</span><span class="meaning">${nb(m)}</span></div>`).join('');
}
function buildMonths(){
  $('#months').innerHTML = Array.from({ length:6 }, (_, k) => `<div class="mo">${k + 1}-й месяц<b>${fmt(1000000)}</b></div>`).join('');
}
function buildRosette(){
  const svg = $('#rosette'); if (!svg) return;
  const cx = 200, cy = 200;
  const band = (base, amp, k, copies, cls) => {
    let out = '';
    for (let j = 0; j < copies; j++){
      const ph = j * 2 * Math.PI / (k * copies);
      let d = '';
      for (let s = 0; s <= 720; s++){
        const th = s / 720 * 2 * Math.PI;
        const r = base + amp * Math.sin(k * (th + ph));
        d += (s ? 'L' : 'M') + (cx + r * Math.cos(th)).toFixed(1) + ' ' + (cy + r * Math.sin(th)).toFixed(1);
      }
      out += `<path class="${cls}" d="${d}Z"/>`;
    }
    return out;
  };
  svg.innerHTML =
    `<circle class="ros-ring" cx="200" cy="200" r="190"/>` +
    band(160, 22, 18, 9, 'ros-a') +
    band(112, 16, 12, 7, 'ros-b') +
    `<circle class="ros-ring" cx="200" cy="200" r="84"/>` +
    `<circle class="ros-coin" cx="200" cy="200" r="72"/>` +
    `<text class="ros-pct" x="200" y="228" text-anchor="middle">%</text>`;
}
function nbText(root){
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(n => { const t = nb(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; });
}

/* ---------- deposit calculator ---------- */
const calc = { amt:1000000, rate:10 };
function drawCalc(){
  $$('[data-amt]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.amt === calc.amt));
  $$('[data-rate]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.rate === calc.rate));
  const add = calc.amt * calc.rate / 100;
  $('#cAmt').textContent = fmt(calc.amt);
  $('#cRate').textContent = calc.rate + '% в год';
  $('#cAdd').textContent = '+' + fmt(add);
  $('#cTotal').textContent = fmt(calc.amt + add);
  $('#cMath').textContent = nb(`${fmt(calc.amt)} × ${calc.rate} ÷ 100 = ${fmt(add)}`);
}

/* ---------- wiring ---------- */
function wire(){
  $('#prev').addEventListener('click', () => go(state.slide - 1));
  $('#next').addEventListener('click', () => go(state.slide + 1));
  $('#themeBtn').addEventListener('click', () => {
    const root = document.documentElement;
    const dark = root.dataset.theme === 'dark';
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem(STORE_KEY + '-theme', root.dataset.theme); } catch(e){}
  });
  const fs = () => { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); else document.documentElement.requestFullscreen?.().catch(() => {}); };
  $('#fsBtn').addEventListener('click', fs);

  stage.addEventListener('click', e => {
    const amt = e.target.closest('[data-amt]');
    if (amt){ calc.amt = +amt.dataset.amt; drawCalc(); return; }
    const rate = e.target.closest('[data-rate]');
    if (rate){ calc.rate = +rate.dataset.rate; drawCalc(); return; }
  });

  document.addEventListener('keydown', e => {
    const t = e.target instanceof Element ? e.target : document.body;
    if (t.matches('input, textarea')) return;
    if (['ArrowRight', 'PageDown'].includes(e.key) || (e.key === ' ' && !t.closest('button'))){ e.preventDefault(); go(state.slide + 1); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)){ e.preventDefault(); go(state.slide - 1); }
    else if (e.key === 'f' || e.key === 'F' || e.key === 'а' || e.key === 'А') fs();
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(slides.length - 1);
  });
  window.addEventListener('resize', scheduleFit);
  window.addEventListener('load', scheduleFit);
  document.addEventListener('fullscreenchange', () => {
    const on = $('.sec.on'); if (on) on.scrollIntoView({ block:'nearest', inline:'nearest' });
    scheduleFit();
  });
  document.fonts?.ready?.then(scheduleFit);
}

function boot(data){
  state = (data && data.state) || load() || freshState();
  if (!(state.slide >= 0 && state.slide < slides.length)) state.slide = 0;
  try { const th = localStorage.getItem(STORE_KEY + '-theme'); if (th) document.documentElement.dataset.theme = th; } catch(e){}
  buildSections(); buildGloss(); buildMonths(); buildRosette();
  nbText(stage);
  drawCalc(); wire();
  go(state.slide || 0);
}
window.claude?.hot?.snapshot?.(() => ({ state }));
const hot = window.claude?.hot;
hot?.ready ? hot.ready(boot) : boot(hot?.data ?? {});
})();
