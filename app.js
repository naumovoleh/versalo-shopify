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
    const parent = link.closest('header, footer, #demo, .hero');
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
