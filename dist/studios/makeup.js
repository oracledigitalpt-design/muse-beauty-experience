const lip = [
  ['Nude', '#a76552'], ['Rosa chá', '#ae666e'], ['Terracotta', '#a84a40'], ['Cereja', '#942233'], ['Bordeaux', '#68243a']
];
const eye = [['Bronze', '#976445'], ['Champanhe', '#c19c72'], ['Ameixa', '#674558']];
const cheek = [['Pêssego', '#c5735c'], ['Rosa', '#be697f'], ['Malva', '#92586c']];

export default {
  setup() { return { lip: '', eye: '', cheek: '', intensity: 46, finish: 'Original' }; },
  controls(state) {
    return [
      { key: 'lip', label: 'Batom', type: 'swatch', values: [['Original', ''], ...lip] },
      { key: 'intensity', label: 'Intensidade', type: 'range', value: state.intensity },
      { key: 'eye', label: 'Sombra', type: 'swatch', values: [['Original', ''], ...eye] },
      { key: 'cheek', label: 'Blush', type: 'swatch', values: [['Original', ''], ...cheek] },
      { key: 'finish', label: 'Acabamento', values: ['Original', 'Mate', 'Cetim', 'Brilhante'] }
    ];
  },
  effects(state) {
    const strength = state.intensity / 100;
    return [
      { region: 'lip', color: state.lip, strength, finish: state.finish },
      { region: 'eye', color: state.eye, strength: strength * .64 },
      { region: 'cheek', color: state.cheek, strength: strength * .36 }
    ];
  }
};
