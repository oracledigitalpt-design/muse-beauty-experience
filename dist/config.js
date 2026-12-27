export const venue = {
  brand: 'MUSE.',
  concept: 'The Art of Becoming',
  signature: 'Original by PLUGUZ.',
  fonts: { editorial: 'Bodoni', body: 'DM' },
  palette: { obsidian: '#151210', espresso: '#50372b', terracotta: '#a76c56', rose: '#e5b7a5', pearl: '#f4ede5' },
  active: ['makeup', 'nail', 'hair', 'lash', 'brow', 'face', 'body'],
  contact: null,
  locations: [],
  booking: { mode: 'demo' },
  complements: { makeup: 'nail', nail: 'makeup', hair: 'makeup', lash: 'brow', brow: 'lash', face: 'body', body: 'face' }
};

const service = (id, name, cents, minutes, photo) => ({ id, name, cents, minutes, photo });

export const studios = {
  makeup: {
    label: 'Maquilhagem', studio: 'Makeup Studio', number: '01',
    title: ['A tua beleza,', 'à tua medida.'], description: 'Descobre. Personaliza. Transforma.', initial: 1,
    services: [
      service('natural', 'Natural Glow', 1490, 20, 'natural'), service('soft', 'Soft Glam', 2800, 25, 'soft'),
      service('evening', 'Evening Look', 3600, 40, 'evening'), service('bridal', 'Bridal', 5500, 60, 'bridal')
    ]
  },
  nail: {
    label: 'Unhas', studio: 'Nail Studio', number: '02',
    title: ['Beleza até à', 'ponta dos dedos.'], description: 'Escolhe a forma, a cor e o acabamento.',
    services: [
      service('manicure', 'Manicure', 2500, 45, 'almond'), service('gel', 'Unhas de gel', 3900, 70, 'square'),
      service('pedicure', 'Pedicure', 3200, 50, 'pedicure')
    ]
  },
  hair: {
    label: 'Cabelo', studio: 'Hair Studio', number: '03',
    title: ['Cabelo em', 'movimento.'], description: 'Explora texturas, tons e formas.',
    services: [
      service('cut', 'Corte', 3200, 45, 'hair-bob'), service('style', 'Penteado', 4200, 45, 'hair-waves'),
      service('color', 'Coloração', 6400, 90, 'hair-bob'), service('balayage', 'Balayage', 9500, 135, 'hair-balayage'),
      service('highlights', 'Madeixas', 7800, 105, 'hair-balayage'), service('blowout', 'Brushing', 2500, 35, 'hair-waves'),
      service('care', 'Tratamento capilar', 4100, 45, 'hair-curls')
    ]
  },
  lash: {
    label: 'Pestanas', studio: 'Lash Studio', number: '04',
    title: ['A força de', 'um olhar.'], description: 'Compara curvatura, densidade e definição.',
    services: [
      service('natural-lash', 'Efeito natural', 3500, 55, 'lash-natural'), service('classic', 'Clássico', 4200, 65, 'lash-natural'),
      service('volume', 'Volume', 5800, 90, 'lash-volume'), service('hybrid', 'Híbrido', 4900, 75, 'lash-volume'),
      service('cat', 'Cat Eye', 5200, 80, 'lash-cat'), service('doll', 'Doll Eye', 5200, 80, 'lash-lift'),
      service('lift', 'Lash lifting', 3900, 50, 'lash-lift')
    ]
  },
  brow: {
    label: 'Sobrancelhas', studio: 'Brow Studio', number: '05',
    title: ['O desenho', 'do teu olhar.'], description: 'Encontra a definição que procuras.',
    services: [
      service('design', 'Design de sobrancelhas', 1600, 25, 'brow'), service('lamination', 'Brow lamination', 3300, 45, 'brow-lamination'),
      service('brow-colour', 'Coloração', 2000, 30, 'brow-tint'), service('henna', 'Henna', 2500, 35, 'brow-henna')
    ]
  },
  face: {
    label: 'Rosto', studio: 'Face Studio', number: '06',
    title: ['Tempo para', 'a tua pele.'], description: 'Descobre texturas e rituais de cuidado.',
    services: [
      service('cleanse', 'Limpeza de pele', 4200, 50, 'face'), service('hydrate', 'Hidratação', 4600, 55, 'face'),
      service('face-ritual', 'Ritual facial', 5200, 60, 'ritual'), service('gentle', 'Cuidado não invasivo', 4800, 55, 'face')
    ]
  },
  body: {
    label: 'Corpo', studio: 'Body Studio', number: '07',
    title: ['Um momento', 'para ti.'], description: 'Rituais corporais e cuidado pessoal.',
    services: [
      service('massage', 'Massagem de bem-estar', 4900, 50, 'body'), service('body-ritual', 'Ritual corporal', 6200, 70, 'ritual'),
      service('wax', 'Depilação', 2600, 30, 'body'), service('body-care', 'Cuidado corporal', 4500, 45, 'ritual')
    ]
  }
};

export const money = (cents) => new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(cents / 100);
export const photoPath = (name) => './assets/' + name + '.webp';
