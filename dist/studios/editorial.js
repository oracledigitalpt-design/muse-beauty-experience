const hair = {
  'Ondulado': 'hair-waves', 'Balayage': 'hair-balayage', 'Caracóis': 'hair-curls', 'Bob acobreado': 'hair-bob'
};
const lash = {
  'Natural': 'lash-natural', 'Cat Eye': 'lash-cat', 'Volume': 'lash-volume', 'Lift': 'lash-lift'
};

const brow = { Natural: 'brow', Laminado: 'brow-lamination', Colorido: 'brow-tint', Henna: 'brow-henna' };

export default function editorial(id) {
  const variants = { hair, lash, brow }[id];
  return {
    setup(service) {
      if (!variants) return {};
      return { variant: Object.keys(variants).find((key) => variants[key] === service.photo) };
    },
    photo(state, service) { return variants?.[state.variant] || service.photo; },
    controls() {
      return variants ? [{ key: 'variant', label: id === 'hair' ? 'Referência visual' : 'Comparar efeitos', values: Object.keys(variants) }] : [];
    }
  };
}
