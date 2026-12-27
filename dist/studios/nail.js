const shapes = { Amendoado: 'almond', Quadrado: 'square', Oval: 'oval' };
export default {
  setup(service) {
    const match = Object.keys(shapes).find((shape) => shapes[shape] === service.photo);
    return { shape: match || 'Amendoado', color: '', finish: 'Brilhante', decoration: 'Lisa' };
  },
  photo(state, service) { return service.id === 'pedicure' ? service.photo : shapes[state.shape]; },
  controls(state, service) {
    if (service.id === 'pedicure') return [];
    return [
      { key: 'shape', label: 'Formato', values: Object.keys(shapes) },
      { key: 'color', label: 'Verniz', type: 'swatch', values: [['Original',''], ['Rose Nude','#bf8290'], ['Burgundy','#661b35'], ['Espresso','#513038'], ['Terracotta','#ac594f'], ['Pearl','#e0caba']] },
      { key: 'finish', label: 'Acabamento', values: ['Brilhante', 'Mate', 'Cromado'] },
      { key: 'decoration', label: 'Decoração', values: ['Lisa', 'Ponta dourada'] }
    ];
  },
  effects(state, service) {
    if (service.id === 'pedicure') return [];
    return [{ region: 'nail', color: state.color, strength: .93, finish: state.finish, decoration: state.decoration }];
  }
};
