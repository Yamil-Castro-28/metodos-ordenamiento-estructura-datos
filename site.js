const pages = {
  inicio: { href: 'index.html', label: 'Inicio' },
  internos: { href: 'burbuja.html', label: 'Internos' },
  externos: { href: 'externos.html', label: 'Externos' },
  comparacion: { href: 'comparacion.html', label: 'Comparar' },
  fuentes: { href: 'fuentes.html', label: 'Fuentes' }
};

function renderChrome() {
  const current = document.body.dataset.page || 'inicio';
  const nav = Object.entries(pages).map(([key, item]) =>
    `<a href="${item.href}"${key === current ? ' aria-current="page"' : ''}>${item.label}</a>`
  ).join('');

  document.body.insertAdjacentHTML('afterbegin', `
    <a class="skip-link" href="#contenido">Saltar al contenido</a>
    <header class="site-header">
      <div class="nav-shell">
        <a class="brand" href="index.html" aria-label="Métodos de ordenamiento, inicio">
          <span class="brand-mark" aria-hidden="true">{ }</span>
          <span>Métodos de ordenamiento</span>
        </a>
        <button class="menu-button" type="button" aria-expanded="false" aria-controls="main-nav">Menú</button>
        <nav class="main-nav" id="main-nav" aria-label="Navegación principal">${nav}</nav>
      </div>
    </header>
  `);

  document.body.insertAdjacentHTML('beforeend', `
    <footer class="site-footer">
      <div class="container footer-grid">
        <div>
          <div class="footer-title">Métodos de ordenamiento</div>
          <div class="footer-copy">Material de apoyo para la materia Estructura de Datos.</div>
        </div>
        <div class="footer-meta">
          Jesús Yamil Castro Cano · 25410158<br>
          Gabriel Angel Avalos Silva · 26410012<br>
          <a href="fuentes.html">Fuentes consultadas</a>
        </div>
      </div>
    </footer>
  `);

  const menuButton = document.querySelector('.menu-button');
  const mainNav = document.querySelector('.main-nav');
  menuButton?.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
  });
  mainNav?.addEventListener('click', () => {
    mainNav.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  });
}

function barHeight(value, values) {
  const max = Math.max(...values, 1);
  return `${48 + (value / max) * 88}px`;
}

function renderArray(stage, values, states = {}) {
  if (!stage) return;
  stage.innerHTML = values.map((value, index) => {
    const classes = ['array-item'];
    if (states.active?.includes(index)) classes.push('active');
    if (states.pivot === index) classes.push('pivot');
    if (states.sorted?.includes(index)) classes.push('sorted');
    if (states.muted?.includes(index)) classes.push('muted');
    return `<div class="${classes.join(' ')}" style="--height:${barHeight(value, values)}" aria-label="Valor ${value}">${value}</div>`;
  }).join('');
}

function setText(root, selector, text) {
  const element = root.querySelector(selector);
  if (element) element.textContent = text;
}

function initBubble(root) {
  const initial = [8, 3, 6, 2, 7];
  let values, pass, index, swaps, done;
  const stage = root.querySelector('.array-stage');

  function reset() {
    values = [...initial]; pass = 0; index = 0; swaps = 0; done = false;
    renderArray(stage, values);
    setText(root, '.demo-counter', 'Pasada 1');
    setText(root, '.demo-message', 'Comenzamos desde la izquierda y comparamos dos vecinos.');
    root.querySelector('[data-action="next"]').disabled = false;
  }

  function next() {
    if (done) return;
    const limit = values.length - 1 - pass;
    const a = values[index], b = values[index + 1];
    let message;
    if (a > b) {
      [values[index], values[index + 1]] = [b, a];
      swaps++;
      message = `${a} es mayor que ${b}: intercambiamos sus posiciones.`;
    } else {
      message = `${a} no es mayor que ${b}: permanecen en su lugar.`;
    }
    renderArray(stage, values, { active: [index, index + 1], sorted: Array.from({length: pass}, (_, i) => values.length - 1 - i) });
    index++;
    if (index >= limit) {
      pass++;
      index = 0;
      if (pass >= values.length - 1) {
        done = true;
        renderArray(stage, values, { sorted: values.map((_, i) => i) });
        message = `Arreglo ordenado. Se realizaron ${swaps} intercambios.`;
        root.querySelector('[data-action="next"]').disabled = true;
      }
    }
    setText(root, '.demo-counter', done ? 'Terminado' : `Pasada ${pass + 1}`);
    setText(root, '.demo-message', message);
  }

  root.querySelector('[data-action="next"]').addEventListener('click', next);
  root.querySelector('[data-action="reset"]').addEventListener('click', reset);
  reset();
}

function quickPartitionTrace(source) {
  const values = [...source];
  const pivotValue = values[values.length - 1];
  const trace = [{ values: [...values], active: [], pivot: values.length - 1, message: `Elegimos ${pivotValue} como pivote.` }];
  let i = -1;
  for (let j = 0; j < values.length - 1; j++) {
    if (values[j] <= pivotValue) {
      i++;
      [values[i], values[j]] = [values[j], values[i]];
      trace.push({ values: [...values], active: [i, j], pivot: values.length - 1, message: `${values[i]} es menor o igual que el pivote: queda en la zona izquierda.` });
    } else {
      trace.push({ values: [...values], active: [j], pivot: values.length - 1, message: `${values[j]} es mayor que el pivote: permanece en la zona derecha.` });
    }
  }
  [values[i + 1], values[values.length - 1]] = [values[values.length - 1], values[i + 1]];
  trace.push({ values: [...values], active: [i + 1], pivot: i + 1, sorted: [i + 1], message: `Colocamos el pivote en su posición definitiva: índice ${i + 1}.` });
  return trace;
}

function initQuick(root) {
  const trace = quickPartitionTrace([8, 3, 1, 7, 0, 10, 2]);
  let step = 0;
  const stage = root.querySelector('.array-stage');
  const next = root.querySelector('[data-action="next"]');
  function draw() {
    const state = trace[step];
    renderArray(stage, state.values, state);
    setText(root, '.demo-counter', `Paso ${step + 1} / ${trace.length}`);
    setText(root, '.demo-message', state.message);
    next.disabled = step === trace.length - 1;
  }
  next.addEventListener('click', () => { if (step < trace.length - 1) { step++; draw(); } });
  root.querySelector('[data-action="reset"]').addEventListener('click', () => { step = 0; draw(); });
  draw();
}

function shellPass(values, gap) {
  const result = [...values];
  for (let i = gap; i < result.length; i++) {
    const temp = result[i];
    let j = i;
    while (j >= gap && result[j - gap] > temp) {
      result[j] = result[j - gap];
      j -= gap;
    }
    result[j] = temp;
  }
  return result;
}

function initShell(root) {
  const gaps = [4, 2, 1];
  let values, step;
  const stage = root.querySelector('.array-stage');
  const next = root.querySelector('[data-action="next"]');
  function reset() {
    values = [9, 8, 3, 7, 5, 6, 4, 1]; step = 0;
    renderArray(stage, values);
    setText(root, '.demo-counter', 'Separación 4');
    setText(root, '.demo-message', 'Primero comparamos y ordenamos elementos separados por 4 posiciones.');
    next.disabled = false;
  }
  next.addEventListener('click', () => {
    const gap = gaps[step];
    values = shellPass(values, gap);
    step++;
    renderArray(stage, values, { sorted: gap === 1 ? values.map((_, i) => i) : [] });
    setText(root, '.demo-message', gap === 1 ? 'Con separación 1 hacemos una inserción final y el arreglo queda ordenado.' : `Terminó la pasada con separación ${gap}. Ahora los elementos están más cerca de su posición final.`);
    setText(root, '.demo-counter', step >= gaps.length ? 'Terminado' : `Separación ${gaps[step]}`);
    next.disabled = step >= gaps.length;
  });
  root.querySelector('[data-action="reset"]').addEventListener('click', reset);
  reset();
}

function radixPass(values, divisor) {
  const buckets = Array.from({length: 10}, () => []);
  values.forEach(value => buckets[Math.floor(value / divisor) % 10].push(value));
  return { buckets, values: buckets.flat() };
}

function renderBuckets(root, buckets) {
  const grid = root.querySelector('.bucket-grid');
  if (!grid) return;
  grid.innerHTML = buckets.map((bucket, index) => `
    <div class="bucket"><span class="bucket-label">${index}</span><div class="bucket-values">${bucket.map(v => `<span>${v}</span>`).join('')}</div></div>
  `).join('');
}

function initRadix(root) {
  const initial = [170, 45, 75, 90, 802, 24, 2, 66];
  const divisors = [1, 10, 100];
  const labels = ['unidades', 'decenas', 'centenas'];
  let values, step;
  const stage = root.querySelector('.array-stage');
  const next = root.querySelector('[data-action="next"]');
  function reset() {
    values = [...initial]; step = 0;
    renderArray(stage, values);
    renderBuckets(root, Array.from({length: 10}, () => []));
    setText(root, '.demo-counter', 'Unidades');
    setText(root, '.demo-message', 'Distribuiremos cada número según su dígito de las unidades.');
    next.disabled = false;
  }
  next.addEventListener('click', () => {
    const result = radixPass(values, divisors[step]);
    values = result.values;
    renderBuckets(root, result.buckets);
    step++;
    renderArray(stage, values, { sorted: step === divisors.length ? values.map((_, i) => i) : [] });
    setText(root, '.demo-message', step === divisors.length ? 'Después de la pasada de centenas, los valores quedan ordenados.' : `Reunimos los cubos en orden. La siguiente pasada usa las ${labels[step]}.`);
    setText(root, '.demo-counter', step === divisors.length ? 'Terminado' : labels[step][0].toUpperCase() + labels[step].slice(1));
    next.disabled = step === divisors.length;
  });
  root.querySelector('[data-action="reset"]').addEventListener('click', reset);
  reset();
}

function initExternalOverview(root) {
  const messages = [
    'Fase 1: leemos solamente los bloques que caben en la memoria principal.',
    'Fase 2: ordenamos cada bloque en RAM y lo guardamos como una corrida ordenada.',
    'Fase 3: intercalamos las corridas hasta obtener un único archivo ordenado.'
  ];
  let step = 0;
  const next = root.querySelector('[data-action="next"]');
  function draw() {
    root.querySelectorAll('[data-phase]').forEach((el, i) => {
      el.classList.toggle('active', i === step);
      el.style.opacity = i <= step ? '1' : '.38';
    });
    setText(root, '.demo-counter', `Fase ${step + 1} / 3`);
    setText(root, '.demo-message', messages[step]);
    next.disabled = step === 2;
  }
  next.addEventListener('click', () => { if (step < 2) { step++; draw(); } });
  root.querySelector('[data-action="reset"]').addEventListener('click', () => { step = 0; draw(); });
  draw();
}

function initMerge(root) {
  const leftInitial = [2, 6, 9];
  const rightInitial = [1, 4, 8];
  let i, j, output;
  const next = root.querySelector('[data-action="next"]');
  function render() {
    const runStage = root.querySelector('.run-stage');
    runStage.innerHTML = `
      <div class="run-row"><span class="run-label">Archivo A</span><span class="run">${leftInitial.map((v, n) => `<span style="opacity:${n < i ? .32 : 1}">${v}</span>`).join('')}</span></div>
      <div class="run-row"><span class="run-label">Archivo B</span><span class="run">${rightInitial.map((v, n) => `<span style="opacity:${n < j ? .32 : 1}">${v}</span>`).join('')}</span></div>
      <div class="run-row"><span class="run-label">Salida</span><span class="run">${output.map(v => `<span>${v}</span>`).join('') || '<span>vacía</span>'}</span></div>`;
    setText(root, '.demo-counter', `${output.length} / ${leftInitial.length + rightInitial.length}`);
    next.disabled = output.length === leftInitial.length + rightInitial.length;
  }
  function reset() {
    i = 0; j = 0; output = [];
    setText(root, '.demo-message', 'Comparamos el primer valor disponible de cada archivo.');
    render();
  }
  next.addEventListener('click', () => {
    let chosen;
    if (i >= leftInitial.length) chosen = rightInitial[j++];
    else if (j >= rightInitial.length) chosen = leftInitial[i++];
    else if (leftInitial[i] <= rightInitial[j]) chosen = leftInitial[i++];
    else chosen = rightInitial[j++];
    output.push(chosen);
    setText(root, '.demo-message', output.length === 6 ? `La salida final es ${output.join(', ')}.` : `Elegimos ${chosen}, el menor de los valores disponibles, y avanzamos en ese archivo.`);
    render();
  });
  root.querySelector('[data-action="reset"]').addEventListener('click', reset);
  reset();
}

function mergeRuns(values, width) {
  const result = [];
  for (let start = 0; start < values.length; start += width * 2) {
    const left = values.slice(start, start + width);
    const right = values.slice(start + width, start + width * 2);
    let i = 0, j = 0;
    while (i < left.length || j < right.length) {
      if (j >= right.length || (i < left.length && left[i] <= right[j])) result.push(left[i++]);
      else result.push(right[j++]);
    }
  }
  return result;
}

function runMarkup(values, width, label = 'Corridas') {
  const runs = [];
  for (let i = 0; i < values.length; i += width) runs.push(values.slice(i, i + width));
  return `<div class="run-row"><span class="run-label">${label}</span>${runs.map(run => `<span class="run">${run.map(v => `<span>${v}</span>`).join('')}</span>`).join('')}</div>`;
}

function initStraightMerge(root) {
  const initial = [8, 3, 7, 4, 9, 2, 6, 5];
  let values, width;
  const next = root.querySelector('[data-action="next"]');
  function draw(label) {
    root.querySelector('.run-stage').innerHTML = runMarkup(values, width, label);
    setText(root, '.demo-counter', width >= values.length ? 'Terminado' : `Tamaño ${width}`);
    next.disabled = width >= values.length;
  }
  function reset() {
    values = [...initial]; width = 1;
    setText(root, '.demo-message', 'Al inicio, cada dato se considera una corrida ordenada de tamaño 1.');
    draw('Corridas');
  }
  next.addEventListener('click', () => {
    values = mergeRuns(values, width);
    width *= 2;
    setText(root, '.demo-message', width >= values.length ? 'La última intercalación produce una sola corrida: el archivo ordenado.' : `Las corridas se intercalaron. Ahora cada corrida tiene hasta ${width} elementos.`);
    draw('Resultado');
  });
  root.querySelector('[data-action="reset"]').addEventListener('click', reset);
  reset();
}

function detectRuns(values) {
  if (!values.length) return [];
  const runs = [[values[0]]];
  for (let i = 1; i < values.length; i++) {
    if (values[i] < values[i - 1]) runs.push([]);
    runs[runs.length - 1].push(values[i]);
  }
  return runs;
}

function mergeTwo(a, b) {
  const result = []; let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (j >= b.length || (i < a.length && a[i] <= b[j])) result.push(a[i++]); else result.push(b[j++]);
  }
  return result;
}

function renderRunList(root, runs, label) {
  root.querySelector('.run-stage').innerHTML = `<div class="run-row"><span class="run-label">${label}</span>${runs.map(run => `<span class="run">${run.map(v => `<span>${v}</span>`).join('')}</span>`).join('')}</div>`;
}

function initNaturalMerge(root) {
  const initial = [2, 5, 8, 1, 4, 7, 3, 6];
  let runs;
  const next = root.querySelector('[data-action="next"]');
  function reset() {
    runs = detectRuns(initial);
    renderRunList(root, runs, 'Naturales');
    setText(root, '.demo-counter', `${runs.length} corridas`);
    setText(root, '.demo-message', 'Detectamos una nueva corrida cada vez que el siguiente valor es menor que el anterior.');
    next.disabled = false;
  }
  next.addEventListener('click', () => {
    const merged = [];
    for (let i = 0; i < runs.length; i += 2) merged.push(i + 1 < runs.length ? mergeTwo(runs[i], runs[i + 1]) : runs[i]);
    runs = merged;
    renderRunList(root, runs, runs.length === 1 ? 'Archivo' : 'Resultado');
    setText(root, '.demo-counter', runs.length === 1 ? 'Terminado' : `${runs.length} corridas`);
    setText(root, '.demo-message', runs.length === 1 ? 'Todas las corridas naturales se integraron en un archivo ordenado.' : 'Intercalamos las corridas por pares; la siguiente pasada repetirá el proceso.');
    next.disabled = runs.length === 1;
  });
  root.querySelector('[data-action="reset"]').addEventListener('click', reset);
  reset();
}

function initChoice(root) {
  const output = root.querySelector('.choice-result');
  const results = {
    small: ['Burbuja', 'Es fácil de explicar y sirve para listas pequeñas o para aprender intercambios.'],
    general: ['Quicksort', 'Suele ser una buena opción interna de propósito general cuando la estabilidad no es obligatoria.'],
    memory: ['ShellSort', 'Trabaja in situ y mejora la inserción al mover antes los elementos lejanos.'],
    digits: ['Radix', 'Aprovecha claves con dígitos o posiciones bien definidas; no compara pares de valores.'],
    disk: ['Mezcla externa', 'Forma corridas que caben en RAM y después las intercalan desde almacenamiento secundario.'],
    ordered: ['Mezcla natural', 'Detecta y aprovecha tramos que ya vienen ordenados.']
  };
  root.querySelectorAll('.choice-button').forEach(button => button.addEventListener('click', () => {
    root.querySelectorAll('.choice-button').forEach(b => b.setAttribute('aria-pressed', 'false'));
    button.setAttribute('aria-pressed', 'true');
    const [title, text] = results[button.dataset.choice];
    output.innerHTML = `<div><span class="eyebrow">Sugerencia</span><strong>${title}</strong><p>${text}</p></div>`;
  }));
}

function initDemos() {
  document.querySelectorAll('[data-demo]').forEach(root => {
    const type = root.dataset.demo;
    const demos = {
      bubble: initBubble,
      quick: initQuick,
      shell: initShell,
      radix: initRadix,
      external: initExternalOverview,
      merge: initMerge,
      straight: initStraightMerge,
      natural: initNaturalMerge,
      choice: initChoice
    };
    demos[type]?.(root);
  });
}

function initReveals() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach(item => item.classList.add('visible'));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  items.forEach(item => observer.observe(item));
}

renderChrome();
initDemos();
initReveals();
