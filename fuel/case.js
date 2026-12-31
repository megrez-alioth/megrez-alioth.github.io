const english = document.documentElement.lang === 'en';
const lang = document.querySelector('.lang');
if (english) {
  document.title = 'Fuel burn and diversion planning | Yinqi Wang';
  lang.hreflang = 'zh';
  document.querySelectorAll('[data-en]').forEach(el => el.setAttribute('aria-label', el.dataset.en));
}
function switchLink() {
  lang.href = '?lang=' + (english ? 'zh' : 'en') + location.hash;
}
switchLink();
window.addEventListener('hashchange', switchLink);
for (const anchor of document.querySelectorAll('.brand,.cv,.return')) {
  const url = new URL(anchor.href);
  url.searchParams.set('lang', english ? 'en' : 'zh');
  anchor.href = url.href;
}

// Per-flight estimates from the cost-to-carry analysis (Table 24), in kg.
const intervals = {
  90: {carried:'2,093.5', burn:'164.7', co2:'520.5'},
  95: {carried:'2,077.3', burn:'163.5', co2:'516.5'},
  99: {carried:'2,059.6', burn:'162.1', co2:'512.2'}
};
// Fixed 50 km radius. Main exclusion rule: Table 4. Threshold comparisons: Table 6.
const scenarios = {
  base: {reselect:'0.0', extra:'0.0', cover:'100',
    rule:english?'Only unavailable airports are excluded. All original alternates remain selectable in this event.':'仅排除不可用机场。在本次天气过程中，原定的备降机场始终可选。'},
  risk: {reselect:'11.1', extra:'2.9', cover:'99.7',
    rule:english?'Exclude at-risk airports as well as unavailable ones. The radar core threshold is 12.':'同时排除有风险但仍可用的机场，雷达强回波判定阈值为 12。'},
  strict: {reselect:'47.6', extra:'401.0', cover:'73.8',
    rule:english?'Exclude at-risk airports and lower the radar core threshold to 8, screening out more alternates.':'同样排除有风险的机场，将雷达强回波判定阈值降到 8，更多备降机场被排除。'}
};
function attach(group, cases) {
  const buttons = document.querySelectorAll('[data-' + group + ']');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
      const values = cases[button.dataset[group]];
      for (const [name,value] of Object.entries(values)) document.getElementById(name).textContent = value;
    });
  }
}
attach('pi', intervals);
attach('storm', scenarios);
