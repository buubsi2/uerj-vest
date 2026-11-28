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
      const label = document.createElement('span');
      label.className = 'small';
      label.textContent = 'Cor do site';
      const dots = document.createElement('div');
      dots.className = 'palette-dots';
      dots.setAttribute('role','group');
      dots.setAttribute('aria-label','Cor do site');
      const swatches = ['#654ad6','#2868ab','#227455','#a64470','#b05b27','#087073'];
      for (const [index,[value,text]] of colors.entries()) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'palette-dot';
        dot.style.setProperty('--swatch',swatches[index]);
        dot.dataset.color = value;
        dot.setAttribute('aria-label',text);
        dot.title = text;
        dot.setAttribute('aria-pressed',String(value === selected));
        dot.onclick = () => {
          selected = value;
          apply();
          try { localStorage.setItem(key,selected); } catch {}
          for (const item of document.querySelectorAll('.palette-dot')) item.setAttribute('aria-pressed',String(item.dataset.color === selected));
        };
        dots.append(dot);
      }
      panel.append(label,dots);
      host.append(panel);
    }
  }
  window.renderStudyPalette = renderPalette;
  apply();
  renderPalette();
})();
