(() => {
  const colors = [['purple','Roxo'],['blue','Azul'],['green','Verde'],['rose','Rosa'],['orange','Laranja'],['teal','Turquesa']];
  const key = 'uerj-study-palette';
  let selected = 'purple';
  try {
    const saved = localStorage.getItem(key);
    if (colors.some(([value]) => value === saved)) selected = saved;
  } catch {}
  const apply = () => { document.documentElement.dataset.palette = selected; };
  function renderPalette() {
    for (const target of ['side','palette-mobile']) {
      const host = document.getElementById(target);
      if (!host || host.querySelector('.study-palette')) continue;
      const panel = document.createElement('div');
      panel.className = 'study-palette';
      const label = document.createElement('label');
      label.textContent = 'Cor do site';
      const select = document.createElement('select');
      for (const [value,text] of colors) select.add(new Option(text,value));
      select.value = selected;
      select.onchange = () => {
        selected = select.value;
        apply();
        try { localStorage.setItem(key,selected); } catch {}
        for (const field of document.querySelectorAll('.study-palette select')) field.value = selected;
      };
      label.append(select);
      panel.append(label);
      host.append(panel);
    }
  }
  window.renderStudyPalette = renderPalette;
  apply();
  renderPalette();
})();
