import { featherToBag, featherEase } from './liveon/feather-motion.js?v=1';
import { venue, studios, money, photoPath } from './config.js?v=2';
import { mountRack } from './liveon/rack.js?v=2';
import { transitionSound, sound, unlockSound } from './liveon/soundmotion.js?v=2';
import { createBeautyBag } from './studios/bag.js?v=2';
import { paintLook } from './studios/photo.js?v=1';

const byId = (id) => document.getElementById(id);
const scene = byId('scene');
const hero = byId('hero');
const look = byId('look');
const controls = byId('controls');
const bagDialog = byId('bag');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const studiosOn = venue.active.filter((id) => studios[id]);
const bag = createBeautyBag();
const moduleLoaders = {
  makeup: () => import('./studios/makeup.js?v=2').then((module) => module.default),
  nail: () => import('./studios/nail.js?v=1').then((module) => module.default)
};
const modules = new Map();
const selections = new Map();
let studioId = studiosOn[0];
let definition;
let adapter;
let index;
let state;
let rail;
let sceneToken = 0;
let drawFrame;
let photoAnimation;
let completed = false;

for (const event of ['pointerdown', 'touchend', 'keydown']) {
  window.addEventListener(event, unlockSound, { passive: true, capture: true });
}

function button(label, listener, ariaLabel) {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = label;
  if (ariaLabel) element.setAttribute('aria-label', ariaLabel);
  element.addEventListener('click', listener);
  return element;
}

function announce(value) { byId('announce').textContent = value; }
function pulse(element) {
  if (!reduced.matches && element?.animate) element.animate([{ opacity: .72 }, { opacity: 1 }], {duration:260,easing:featherEase});
  
}
function service() { return definition.services[index]; }
function photoName() { return adapter.photo?.(state, service()) || service().photo; }

Object.entries(venue.palette).forEach(([key, value]) => {
  const properties = { obsidian: '--ink', espresso: '--espresso', terracotta: '--terra', rose: '--rose', pearl: '--pearl' };
  if (properties[key]) document.documentElement.style.setProperty(properties[key], value);
});
document.documentElement.style.setProperty('--display', venue.fonts.editorial + ', Georgia, serif');
document.documentElement.style.setProperty('--body', venue.fonts.body + ', Arial, sans-serif');
byId('brand').textContent = venue.brand;
byId('kicker').textContent = venue.concept;
byId('signature').textContent = venue.signature;

const tabButtons = studiosOn.map((id) => {
  const tab = button(studios[id].label, () => { if (id !== studioId) switchStudio(id, true); });
  byId('categories').append(tab);
  return tab;
});
async function switchStudio(id, userAction = false) {
  const token = ++sceneToken;
  if (!modules.has(id)) modules.set(id, moduleLoaders[id]?.() || import('./studios/editorial.js?v=2').then((module) => module.default(id)));
  const next = await modules.get(id);
  if (token !== sceneToken) return;
  if (definition) selections.set(studioId, index);
  const direction = Math.sign(studiosOn.indexOf(id) - studiosOn.indexOf(studioId));
  studioId = id;
  toggleDetail(false);
  definition = studios[id];
  adapter = next;
  index = selections.get(id) ?? definition.initial ?? 0;
  state = adapter.setup(service());
  byId('headline').replaceChildren(document.createTextNode(definition.title[0]), document.createElement('br'));
  const accent = document.createElement('em');
  accent.textContent = definition.title[1];
  byId('headline').append(accent);
  byId('description').textContent = definition.description;
  byId('scene-index').textContent = definition.number;
  byId('studio-name').textContent = definition.studio;
  byId('study-category').textContent = definition.studio;
  tabButtons.forEach((tab, position) => tab.setAttribute('aria-current', String(studiosOn[position] === id)));
  if (userAction) {
    tabButtons[studiosOn.indexOf(id)].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    window.scrollTo({ top: 0, behavior: 'instant' });
    transitionSound(direction || 1);
  }
  mountShowroom();
  renderBag();
}

function mountShowroom() {
  rail?.dispose();
  const deck = byId('pieces');
  deck.replaceChildren();
  const layers = definition.services.map((item) => {
    const tile = button('', () => {}, item.name);
    tile.className = 'piece';
    const image = new Image();
    image.src = photoPath(item.photo);
    image.alt = '';
    image.draggable = false;
    image.decoding = 'async';
    image.dataset.photo = item.photo;
    const caption = document.createElement('span');
    caption.className = 'caption';
    const title = document.createElement('b');
    title.textContent = item.name;
    const meta = document.createElement('small');
    meta.textContent = money(item.cents) + ' · ' + item.minutes + ' min';
    caption.append(title, meta);
    tile.append(image, caption);
    deck.append(tile);
    return tile;
  });
  rail = mountRack(byId('rack'), layers, {
    initial: index,
    reduced,
    onSelect(next, direction) {
      if (next !== index) state = adapter.setup(definition.services[next]);
      index = next;
      layers.forEach((tile, position) => tile.setAttribute('aria-current', String(position === index)));
      byId('prev').disabled = index === 0;
      byId('next').disabled = index >= layers.length - 1;
      if (direction) {
        transitionSound(direction);
        announce(service().name);
        pulse(byId('service-name'));
      }
      showService();
    },
    onOpen() {
      toggleDetail(true);
      byId('studio').scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'instant' : 'smooth' });
    }
  });
}

function updatePhoto() {
  const name = photoName();
  const path = photoPath(name);
  if (hero.getAttribute('src') === path) {
    schedulePaint();
    return;
  }
  const loader = new Image();
  loader.fetchPriority = 'high';
  loader.src = path;
  loader.decode().then(() => {
    if (photoName() !== name) return;
    look.hidden = true;
    hero.src = path;
    scene.dataset.photo = name;
    scene.dataset.nails = String(['almond', 'square', 'oval'].includes(name));
    scene.dataset.portrait = String(loader.naturalHeight > loader.naturalWidth);
    photographTransition();
    schedulePaint();
  }).catch(() => announce('A fotografia ainda está a carregar.'));
}

function photographTransition() {
  if (reduced.matches) return;
  photoAnimation?.cancel();
  photoAnimation = byId('visual').animate([{ opacity: .48, transform: 'scale(1.025)' }, { opacity: 1, transform: 'none' }], {
    duration: 560, easing: featherEase
  });
}

function schedulePaint() {
  cancelAnimationFrame(drawFrame);
  drawFrame = requestAnimationFrame(() => {
    const name = photoName();
    if (!hero.complete || hero.getAttribute('src') !== photoPath(name)) return;
    const effects = adapter.effects?.(state, service()) || [];
    look.hidden = !paintLook(look, hero, name, effects);
    if (!byId('preview').hidden) {
      const preview = byId('preview-photo');
      const scale = 360 / Math.max(hero.naturalWidth, hero.naturalHeight);
      preview.width = Math.round(hero.naturalWidth * scale);
      preview.height = Math.round(hero.naturalHeight * scale);
      preview.getContext('2d').drawImage(look.hidden ? hero : look, 0, 0, preview.width, preview.height);
    }
  });
}
hero.addEventListener('load', () => { if (adapter) schedulePaint(); });

function showService() {
  byId('service-name').textContent = service().name;
  byId('service-meta').textContent = money(service().cents) + ' · ' + service().minutes + ' min';
  byId('add').textContent = 'Adicionar ao Beauty Bag';
  hero.alt = 'Referência editorial de ' + service().name;
  renderControls();
  updatePhoto();
}

function renderControls() {
  controls.replaceChildren();
  const list = adapter.controls?.(state, service()) || [];
  byId('preview').hidden = true;
  list.forEach((field) => {
    const area = document.createElement('div');
    area.className = 'control';
    const label = document.createElement('span');
    label.className = 'control-label';
    label.textContent = field.label;
    area.append(label);
    if (field.type === 'range') {
      const slider = document.createElement('input');
      slider.type = 'range';
      slider.min = '0';
      slider.max = '100';
      slider.value = state[field.key];
      slider.setAttribute('aria-label', field.label);
      slider.addEventListener('input', () => {
        state[field.key] = Number(slider.value);
        schedulePaint();
      });
      slider.addEventListener('change', () => {
        sound('touch');
        byId('add').textContent = 'Adicionar ao Beauty Bag';
      });
      area.append(slider);
    } else {
      const buttons = document.createElement('div');
      buttons.className = 'options';
      buttons.setAttribute('role', 'group');
      buttons.setAttribute('aria-label', field.label);
      for (const option of field.values) {
        const [name, value] = Array.isArray(option) ? option : [option, option];
        const control = button(field.type === 'swatch' ? '' : name, () => {
          if (state[field.key] === value) return;
          state[field.key] = value;
          for (const candidate of buttons.children) candidate.setAttribute('aria-pressed', String(candidate === control));
          transitionSound(1);
          pulse(control);
          byId('add').textContent = 'Adicionar ao Beauty Bag';
          updatePhoto();
        }, name);
        control.setAttribute('aria-pressed', String(state[field.key] === value));
        if (field.type === 'swatch') {
          const chip = document.createElement('i');
          if (value) chip.style.setProperty('--chip', value);
          control.className = 'swatch';
          control.title = name;
          control.append(chip);
        }
        buttons.append(control);
      }
      area.append(buttons);
    }
    controls.append(area);
  });
}

function toggleDetail(value) {
  scene.dataset.detail = String(value);
  byId('detail').setAttribute('aria-pressed', String(value));
  byId('detail').textContent = value ? 'Repor enquadramento' : 'Ver em detalhe';
}
byId('detail').addEventListener('click', () => toggleDetail(scene.dataset.detail !== 'true'));
byId('prev').addEventListener('click', () => rail.select(index - 1));
byId('next').addEventListener('click', () => rail.select(index + 1));

function variantLabel() {
  return (adapter.controls?.(state, service()) || []).flatMap((field) => {
    const value = state[field.key];
    if (value === 'Original' || value === '' || value === undefined) return [];
    if (field.key === 'intensity' && value === 46 && !state.lip && !state.eye && !state.cheek) return [];
    const pair = field.values?.find((option) => Array.isArray(option) && option[1] === value);
    return [field.label + ' ' + (pair?.[0] || value) + (field.type === 'range' ? '%' : '')];
  }).join(' · ');
}

byId('add').addEventListener('click', () => {
  const item = service();
  bag.add({ studioId, serviceId: item.id, label: item.name, variants: variantLabel(), photo: photoName(), cents: item.cents, minutes: item.minutes });
  renderBag();
  featherToBag(look.hidden ? hero : look, byId('bag-button'), reduced.matches);
  byId('add').textContent = 'Adicionado';
  sound('add');
  pulse(byId('bag-button'));
  announce(item.name + ' adicionado ao Beauty Bag.');
});

function renderBag() {
  const items = bag.items();
  const summary = bag.totals();
  byId('bag-count').textContent = items.length;
  byId('bag-button').setAttribute('aria-label', 'Beauty Bag, ' + items.length + (items.length === 1 ? ' serviço' : ' serviços'));
  const list = byId('bag-items');
  list.replaceChildren();
  if (!items.length) {
    const empty = document.createElement('p');
    empty.textContent = 'O teu Beauty Bag está vazio.';
    list.append(empty);
  }
  for (const item of items) {
    const row = document.createElement('article');
    row.className = 'bag-row';
    const thumbnail = new Image();
    thumbnail.src = photoPath(item.photo);
    thumbnail.alt = '';
    const copy = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = item.label;
    const meta = document.createElement('p');
    meta.textContent = studios[item.studioId].label + ' · ' + item.minutes + ' min · ' + money(item.cents);
    const variants = document.createElement('p');
    variants.textContent = item.variants;
    const remove = button('×', () => {
      bag.remove(item.id);
      renderBag();
      const next = list.querySelector('button') || byId('close');
      next.focus();
    }, 'Remover ' + item.label);
    copy.append(title, meta, variants);
    row.append(thumbnail, copy, remove);
    list.append(row);
  }
  byId('bag-summary').hidden = !items.length;
  byId('minutes').textContent = summary.minutes + ' min';
  byId('total').textContent = money(summary.cents);
  const complement = venue.complements[items.at(-1)?.studioId || studioId];
  byId('complement').hidden = !studiosOn.includes(complement) || items.some((item) => item.studioId === complement);
  if (!byId('complement').hidden) {
    byId('complement').textContent = 'Complementa com ' + studios[complement].label;
    byId('complement').onclick = () => {
      bagDialog.close();
      switchStudio(complement, true);
    };
  }
}
const receipt = window.LiveonReceipt.mount({
  brand: venue.brand,
  subtitle: 'The Art of Becoming · Demonstração',
  demo: venue.booking.mode === 'demo',
  onComplete() {
    completed = true;
    bag.clear();
    renderBag();
    sound('add');
  },
  onBack() {
    if (completed) byId('bag-button').focus();
    else bagDialog.showModal();
  }
});
byId('bag-button').addEventListener('click', () => {
  renderBag();
  bagDialog.showModal();
});
byId('close').addEventListener('click', () => bagDialog.close());
byId('checkout').addEventListener('click', () => {
  if (!bag.items().length) return;
  if (!bag.items().length) return;
  const items = bag.items().map((item) => ({
    quantity: 1, unitCents: item.cents,
    name: [item.label, item.minutes + ' min', item.variants].filter(Boolean).join(' · ')
  }));
  completed = false;
  bagDialog.close();
  receipt.open({ items, minutes: bag.totals().minutes });
});
switchStudio(studioId);

// Feather Motion — independent of commercial state.
function featherToBag(source,target){if(reduced.matches||!source.animate)return;const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();if(!a.width||!b.width)return;const n=source.cloneNode(true);n.removeAttribute('id');n.setAttribute('aria-hidden','true');if(source.tagName==='CANVAS')n.getContext('2d').drawImage(source,0,0);Object.assign(n.style,{position:'fixed',left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px',objectFit:'cover',pointerEvents:'none',zIndex:'100',margin:'0'});document.body.append(n);const x=b.left+b.width/2-a.left-a.width/2,y=b.top+b.height/2-a.top-a.height/2;const anim=n.animate([{transform:'translate(0,0) scale(1)',opacity:.65},{transform:'translate('+x*.42+'px,'+(y*.42-35)+'px) scale(.43)',opacity:.4,offset:.55},{transform:'translate('+x+'px,'+y+'px) scale(.025)',opacity:0}],{duration:760,easing:'cubic-bezier(.16,1,.3,1)'});anim.finished.then(()=>n.remove(),()=>n.remove());}
