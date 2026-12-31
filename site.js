const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const en = document.documentElement.lang === 'en';
const langLink = $('.lang');
const menu = $('.menu');

function languageURL() {
  const target = new URL(location.href);
  target.searchParams.set('lang', en ? 'zh' : 'en');
  langLink.href = target.href;
}
languageURL();
addEventListener('hashchange', languageURL);
if (en) {
  $('#fuel-link').href = 'fuel/?lang=en';
  document.title = 'Yinqi Wang · 王胤淇 | AI products & transport simulation';
  langLink.querySelector('span').textContent = '中文';
  langLink.hreflang = 'zh';
  langLink.setAttribute('aria-label', '切换至中文');
  $('.cv').download = 'Yinqi-Wang-Resume-ZH.pdf';
  $$('[data-en]').forEach(el => el.setAttribute('aria-label',el.dataset.en));
  $$('img[data-alt]').forEach(el => el.alt = el.dataset.alt);
}
if (choice === 'zh') $('#fuel-link').href = 'fuel/?lang=zh';
const closeMenu = () => menu.setAttribute('aria-expanded','false');
menu.onclick = () => menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e => {if(!menu.contains(e.target)) closeMenu()});
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}
});
document.addEventListener('focusin',e => {if(!e.target.closest('header'))closeMenu()});
const navLinks = $$('nav a');
function showSection(){
  const active = navLinks.filter(link=>$(link.hash).getBoundingClientRect().top<innerHeight*.38).pop();
  navLinks.forEach(link=> link===active ? link.setAttribute('aria-current','location') : link.removeAttribute('aria-current'));
}
if('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(showSection,{rootMargin:'-15% 0px -38% 0px',threshold:[0,.1,.3,.6,1]});
  navLinks.forEach(a=>observer.observe($(a.hash)));
  showSection();
}
$$('.copy').forEach(btn => btn.onclick = async () => {
  const address = btn.previousElementSibling.textContent.trim();
  const feedback = btn.querySelector('span');
  try {
    await navigator.clipboard.writeText(address);
    feedback.textContent = en ? 'Copied' : '已复制';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(btn.previousElementSibling);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = en ? 'Copy selected email' : '请复制选中的邮箱';
  }
  clearTimeout(btn.timer);
  btn.timer = setTimeout(()=>feedback.textContent='',2100);
});
const slides = $$('.frames figure');
let photo = 0;
function move(step) {
  photo = (photo + step + slides.length) % slides.length;
  slides.forEach((el,i) => el.hidden = i!==photo);
}
$$('[data-move]').forEach(btn=>btn.onclick=()=>move(Number(btn.dataset.move)));
$('.album').addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
});
let start;
$('.frames').addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
$('.frames').addEventListener('touchend',e=>{
  if(!start) return;
  const end=e.changedTouches[0], dx=end.clientX-start.clientX;
  if(Math.abs(dx)>50 && Math.abs(dx)>1.6*Math.abs(end.clientY-start.clientY)) move(dx>0?-1:1);
  start=null;
},{passive:true});

const motion = $('.motion img');
function play(on){
  motion.src = on ? 'media/motion.webp' : 'media/motion-still.webp';
  $('.play').setAttribute('aria-pressed',on);
  $('.play .zh').textContent = on ? '停止播放' : '播放动作仿真';
  $('.play .en').textContent = on ? 'Stop simulation' : 'Play motion simulation';
}
$('.play').onclick=()=>play($('.play').getAttribute('aria-pressed')!=='true');
$$('.open[data-dialog]').forEach(btn=>btn.onclick=()=>{
  const d=document.getElementById(btn.dataset.dialog);
  d.querySelectorAll('img').forEach(img=>img.loading='eager');
  d.showModal();
  d.scrollTop=0;
});
$$('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.addEventListener('click',e=>{
    if(e.target!==d) return;
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  });
});
$('#robotics').onclose=()=>play(false);
$$('.ask').forEach((b,i)=>b.onclick=()=>{
  $$('.ask').forEach(t=>t.setAttribute('aria-pressed',t===b));
  $$('.answer').forEach((a,j)=>a.hidden=i!==j);
});
const awards=$$('#list li'), more=$('.more');
let expanded=false,category='all';
function filter(){
  let count=0;
  for(const row of awards){
    const matches=category==='all'||row.dataset.category===category;
    if(matches)count++;
    row.hidden=!matches||(!expanded&&count>6);
  }
  more.hidden=count<=6;
  more.setAttribute('aria-expanded',expanded);
  more.querySelector('span').textContent=expanded ? (en?'Show fewer':'收起列表') :
    (en?'Show all '+count+' honors':'查看全部 '+count+' 条');
}
$$('[data-filter]').forEach(b=>b.onclick=()=>{
  $$('[data-filter]').forEach(t=>t.setAttribute('aria-pressed',t===b));
  category=b.dataset.filter;expanded=false;filter();
});
more.onclick=()=>{
  expanded=!expanded;filter();
  if(!expanded)$('#honors').scrollIntoView();
};
filter();
