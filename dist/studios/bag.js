import { studios, venue } from '../config.js?v=2';

export function createBeautyBag() {
  const key = 'muse-beauty-bag-v1';
  let items = [];
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) items = saved.filter((item) =>
      typeof item?.id === 'string' && typeof item?.label === 'string' &&
      venue.active.includes(item.studioId) &&
      studios[item.studioId].services.some((service) => service.id === item.serviceId && service.cents === item.cents && service.minutes === item.minutes) &&
      typeof item.photo === 'string' && /^[a-z-]+$/.test(item.photo)
    );
  } catch {}
  const save = () => { try { localStorage.setItem(key, JSON.stringify(items)); } catch {} };
  return {
    items: () => [...items],
    add(item) { items.push({ ...item, id: crypto.randomUUID() }); save(); },
    remove(id) { items = items.filter((item) => item.id !== id); save(); },
    clear() { items = []; save(); },
    totals() { return items.reduce((sum, item) => ({ cents: sum.cents + item.cents, minutes: sum.minutes + item.minutes }), { cents: 0, minutes: 0 }); }
  };
}
