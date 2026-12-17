const byId = id => document.getElementById(id);
const translations = [
  ['English','New arrival','Milo Table Lamp','Add to cart'],
  ['French','Nouveauté','Lampe de table Milo','Ajouter au panier'],
  ['Spanish','Novedad','Lámpara de mesa Milo','Añadir al carrito'],
  ['German','Neu','Tischleuchte Milo','In den Warenkorb'],
  ['Italian','Novità','Lampada da tavolo Milo','Aggiungi al carrello']
];
const descriptions = [
  'Sunset orange · Warm, soft light',
  'Orange soleil · Lumière douce et chaude',
  'Naranja ocaso · Luz cálida y suave',
  'Abendrot · Warmes, weiches Licht',
  'Arancione · Luce calda e soffusa'
];
const buttons = document.querySelectorAll('.switch button');
buttons.forEach((button,index) => {
  const [language,tag,item,buy] = translations[index];
  button.setAttribute('aria-label',language);
  button.setAttribute('aria-pressed',String(index === 0));
  button.onclick = () => {
    buttons.forEach(b => b.setAttribute('aria-pressed',String(b === button)));
    byId('locale').textContent = button.textContent;
    const cta = document.querySelector('.context');
    cta.textContent = 'Reach ' + language + '-speaking shoppers →';
    cta.hidden = false;
    document.querySelector('.hint').hidden = true;
    track('demo_interaction', {language:button.textContent.toLowerCase()});
    for (const [id,text] of Object.entries({tag,item,buy,desc:descriptions[index]})) {
      byId(id).lang = button.textContent.toLowerCase();
      byId(id).textContent = text;
    }
  };
});

if (!Array.isArray(window.dataLayer)) window.dataLayer = [];
function track(event, properties) {
  window.dataLayer.push({event, ...properties});
}
const form = document.querySelector('form');
const fields = [byId('name'), byId('email')];
function validate(field) {
  const value = field.value.trim();
  const error = field.name === 'name'
    ? (value ? '' : 'Enter your name.')
    : (field.validity.valid && /^[^\s@.]+(?:\.[^\s@.]+)*@[^\s@]+\.[^\s@]+$/.test(value)
        ? '' : 'Enter a valid email, like alex@store.com.');
  byId(field.id + '-error').textContent = error;
  field.setAttribute('aria-invalid', String(Boolean(error)));
  return !error;
}
fields.forEach(field => field.oninput = () => {
  if (field.getAttribute('aria-invalid') === 'true') validate(field);
});
form.onsubmit = event => {
  event.preventDefault();
  if (form.hidden) return;
  const invalid = fields.filter(field => !validate(field));
  invalid.forEach(field => track('form_error', {field_name:field.name}));
  if (invalid.length) return invalid[0].focus();
  form.hidden = true;
  byId('success').hidden = false;
  byId('success').focus();
  window.dataLayer.push({event: "generate_lead", plan: "starter"});
};
form.addEventListener('input', () => track('form_start', {plan:'starter'}), {once:true});
document.querySelectorAll('a[href="#signup"]').forEach(link => {
  link.addEventListener('click', () => {
    const parent = link.closest('header, footer, #demo, .hero, #calculator');
    track('cta_click', {placement:parent?.classList.contains('hero') ? 'hero' : parent?.id || parent?.tagName.toLowerCase() || 'sticky'});
  });
});

const sticky = document.querySelector('.sticky');
const primary = document.querySelector('.hero .primary');
const pricing = byId('pricing');
function syncSticky() {
  sticky.hidden = form.hidden || primary.getBoundingClientRect().bottom > 0 ||
    pricing.getBoundingClientRect().top <= innerHeight;
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    syncSticky();
    for (const entry of entries) {
      if (entry.target === pricing && entry.isIntersecting && !pricing.dataset.viewed) {
        pricing.dataset.viewed = 'true';
        track('pricing_view', {plan:'starter'});
      }
    }
  });
  observer.observe(primary);
  observer.observe(pricing);
}
form.addEventListener('submit', syncSticky);

// Revenue model. Only the affected segment receives the relative lift.
const calc = byId('calculator');
const metrics = [...calc.querySelectorAll('.metric')];
const usd = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const changed = new Set();
function updateEstimate() {
  const invalid = metrics.map(row => row.querySelector('input')).find(input => !input.validity.valid);
  if (invalid) {
    byId('monthly').textContent = '—';
    byId('annual').textContent = invalid.labels[0].textContent;
    byId('orders').textContent = invalid.validationMessage;
    return;
  }
  const [visits,share,rate,aov] = metrics.map(row => row.querySelector('input').valueAsNumber);
  const orders = visits * (share / 100) * (rate / 100) * 0.13;
  const revenue = orders * aov;
  byId('monthly').textContent = '+' + usd.format(revenue);
  byId('annual').textContent = usd.format(revenue * 12) + ' per year';
  byId('orders').textContent = 'About ' + Math.round(orders).toLocaleString('en-US') + ' extra orders per month';
}
for (const row of metrics) {
  const [number,slider] = row.querySelectorAll('input');
  row.addEventListener('input', e => {
    if (!changed.size) track('calculator_start',{});
    if (!changed.has(number.id) && changed.size === 1) track('calculator_engaged',{});
    changed.add(number.id);
    if (e.target === slider) number.value = slider.value;
    if (number.validity.valid) slider.value = number.value;
    number.setAttribute('aria-invalid',String(!number.validity.valid));
    updateEstimate();
  });
  row.addEventListener('change', () => track('calculator_change',{field:number.id}));
}
byId('reset').onclick = () => {
  calc.querySelectorAll('input').forEach(input => {
    input.value = input.defaultValue;
    input.removeAttribute('aria-invalid');
  });
  updateEstimate();
};
calc.querySelector('.btn').onclick = () => track('calculator_cta_click',{});
document.querySelectorAll('a[target="_blank"]').forEach(link => {
  link.onclick = () => track('research_source_click',{source:link.hostname});
});
if ('IntersectionObserver' in window) {
  const visibility = new IntersectionObserver(([entry]) => {
    calc.classList.toggle('in-view',entry.isIntersecting);
    if(entry.isIntersecting && !calc.dataset.viewed) {
      calc.dataset.viewed = 'true';
      track('calculator_view',{});
    }
  });
  visibility.observe(calc);
}
updateEstimate();
