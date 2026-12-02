(() => {
  'use strict';

  const forms = [
    {
      name: 'Rosa de medianoche',
      short: 'Medianoche',
      desc: 'A veces suave, a veces inquietante; siempre inconfundiblemente tú.',
      alt: 'Valthiel de cabello blanco, ojos rojo y dorado, cuernos, halo y alas negras, con una rosa.',
      full: 'forma-1.webp',
      small: 'forma-1-180.webp',
      medium: 'forma-1-640.webp',
      srcset: 'forma-1-400.webp 400w, forma-1-640.webp 640w, forma-1-800.webp 800w, forma-1.webp 1254w',
      size: 1254,
      roman: 'I · V'
    },
    {
      name: 'Rosa carmesí',
      short: 'Carmesí',
      desc: 'La forma más ardiente: luminosa, dramática y cubierta de pétalos.',
      alt: 'Valthiel de cabello rojo, cuernos, halo y alas oscuras, arrodillada con una rosa roja entre pétalos.',
      full: 'forma-2.webp', small:'forma-2-180.webp', medium:'forma-2-640.webp', srcset:'forma-2-400.webp 400w, forma-2-640.webp 640w, forma-2-800.webp 800w, forma-2.webp 1024w', size:1024, roman:'II · V'
    },
    {
      name: 'La guardiana',
      short: 'Guardiana',
      desc: 'Silenciosa y severa, con la fuerza de quien protege incluso herida.',
      alt: 'Valthiel de cabello blanco y ojos dorados, con uniforme oscuro y una pistola en la mano.',
      full: 'forma-3.webp', small:'forma-3-180.webp', medium:'forma-3-640.webp', srcset:'forma-3-400.webp 400w, forma-3-640.webp 640w, forma-3-800.webp 800w, forma-3.webp 1024w', size:1024, roman:'III · V'
    },
    {
      name: 'La traviesa',
      short: 'Traviesa',
      desc: 'La más descarada: humo, cuernos y una mirada que sabe demasiado.',
      alt: 'Valthiel de cabello blanco, cuernos, halo y cola puntiaguda, con gabardina y vestido negro.',
      full: 'forma-4.webp', small:'forma-4-180.webp', medium:'forma-4-640.webp', srcset:'forma-4-400.webp 400w, forma-4-640.webp 640w, forma-4-800.webp 800w, forma-4.webp 1254w', size:1254, roman:'IV · V'
    },
    {
      name: 'Alas del alba',
      short: 'Alba',
      desc: 'Más cálida y etérea, como una mañana rosada hecha criatura.',
      alt: 'Valthiel de cabello rojo con alas claras y flores, sosteniendo una rosa entre un jardín luminoso.',
      full: 'forma-5.webp', small:'forma-5-180.webp', medium:'forma-5-640.webp', srcset:'forma-5-400.webp 400w, forma-5-640.webp 640w, forma-5-800.webp 800w, forma-5.webp 1024w', size:1024, roman:'V · V'
    }
  ];

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const asset = (name) => `assets/${name}`;
  const responsiveSet = (form) => form.srcset.split(',').map(item => `assets/${item.trim()}`).join(', ');
  const clampIndex = (n) => (n + forms.length) % forms.length;
  const storageKey = 'valthiel-altar-v5';
  let storageAvailable = true;

  const state = {
    form: 0,
    candle: false,
    rose: false,
    heart: false,
    notes: [],
    volume: 35
  };

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (saved && typeof saved === 'object') {
      state.form = Number.isInteger(saved.form) && saved.form >= 0 && saved.form < forms.length ? saved.form : 0;
      state.candle = saved.candle === true;
      state.rose = saved.rose === true;
      state.heart = saved.heart === true;
      state.volume = Number.isFinite(saved.volume) ? Math.max(0, Math.min(100, saved.volume)) : 35;
      state.notes = Array.isArray(saved.notes)
        ? saved.notes.filter((note) => note && typeof note.text === 'string' && typeof note.id === 'string' && Number.isFinite(note.date) && Math.abs(note.date) <= 8640000000000000)
            .slice(0, 50)
            .map((note) => ({ id: note.id, text: note.text.slice(0, 600), date: note.date }))
        : [];
    }
  } catch {
    storageAvailable = false;
  }

  function saveState() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      storageAvailable = true;
    } catch {
      storageAvailable = false;
    }
    return storageAvailable;
  }

  const portrait = $('#portrait');
  const portraitLink = $('#portrait-link');
  const formNumber = $('#form-number');
  const formName = $('#nombre-forma');
  const formDesc = $('#form-desc');
  const tabs = $$('.form-tab');
  let renderToken = 0;
  let requestedForm = state.form;

  function paintForm(index, options = {}) {
    const { animate = true, persist = true } = options;
    index = clampIndex(index);
    requestedForm = index;
    const currentToken = ++renderToken;
    const form = forms[index];
    const probe = new Image();
    probe.sizes = portrait.sizes;
    probe.srcset = responsiveSet(form);
    probe.src = asset(form.medium);
    portraitLink.classList.add('loading');

    let committed = false;
    const commit = () => {
      if (currentToken !== renderToken || committed) return;
      committed = true;
      state.form = index;
      portrait.srcset = responsiveSet(form);
      portrait.sizes = '(min-width: 1040px) 470px, (min-width: 700px) 53vw, calc(100vw - 76px)';
      portrait.src = asset(form.medium);
      portrait.width = form.size;
      portrait.height = form.size;
      portrait.alt = form.alt;
      portraitLink.href = asset(form.full);
      portraitLink.setAttribute('aria-label', `Ampliar ${form.name}`);
      formNumber.textContent = form.roman;
      formName.textContent = form.name;
      formDesc.textContent = form.desc;
      tabs.forEach((tab, tabIndex) => tab.setAttribute('aria-pressed', String(tabIndex === index)));
      portraitLink.classList.remove('loading', 'changed');
      if (animate) {
        void portraitLink.offsetWidth;
        portraitLink.classList.add('changed');
      }
      if (persist) saveState();
    };

    probe.onload = commit;
    probe.onerror = () => {
      if (currentToken !== renderToken) return;
      requestedForm = state.form;
      portraitLink.classList.remove('loading');
      formDesc.textContent = 'No se pudo cargar esta forma ahora mismo.';
    };

    if (probe.complete && probe.naturalWidth) commit();
  }

  paintForm(state.form, { animate: false, persist: false });

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => paintForm(index));
  });
  $('#prev-form').addEventListener('click', () => paintForm(requestedForm - 1));
  $('#next-form').addEventListener('click', () => paintForm(requestedForm + 1));
  $('.form-picker').addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const currentIndex = tabs.indexOf(document.activeElement);
    if (currentIndex < 0) return;
    event.preventDefault();
    const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? forms.length - 1 : clampIndex(currentIndex + (event.key === 'ArrowRight' ? 1 : -1));
    tabs[nextIndex].focus();
    paintForm(nextIndex);
  });

  const offeringStatus = $('#offering-status');
  const offeringButtons = {
    candle: $('#candle-toggle'),
    rose: $('#rose-toggle'),
    heart: $('#heart-toggle')
  };
  const offeringText = {
    candle: ['Encender vela', 'Apagar vela'],
    rose: ['Dejar una rosa', 'Retirar rosa'],
    heart: ['Dar un corazón', 'Retirar corazón']
  };
  const offeringMessages = {
    candle: ['La vela está apagada.', 'Encendiste una vela para Valthiel.'],
    rose: ['La rosa volvió a tus manos.', 'Una rosa descansa frente a ella.'],
    heart: ['El corazón ya no está en el altar.', 'Dejaste un corazón para Valthiel.']
  };

  function renderOfferings() {
    document.body.classList.toggle('lit', state.candle);
    document.body.classList.toggle('rose-given', state.rose);
    document.body.classList.toggle('heart-given', state.heart);
    Object.entries(offeringButtons).forEach(([key, button]) => {
      button.setAttribute('aria-pressed', String(state[key]));
      $('strong', button).textContent = offeringText[key][Number(state[key])];
    });
  }

  renderOfferings();
  if (state.candle || state.rose || state.heart) {
    offeringStatus.textContent = 'Tus ofrendas siguen esperándola aquí.';
  }

  Object.entries(offeringButtons).forEach(([key, button]) => {
    button.addEventListener('click', () => {
      state[key] = !state[key];
      renderOfferings();
      const persisted = saveState();
      offeringStatus.textContent = `${offeringMessages[key][Number(state[key])]}${persisted ? '' : ' (Solo durante esta visita.)'}`;
    });
  });

  const noteField = $('#note');
  const noteCount = $('#note-count');
  const noteList = $('#notes-list');
  const noteStatus = $('#note-status');

  function renderNotes() {
    noteList.replaceChildren();
    state.notes.forEach((noteEntry) => {
      const article = document.createElement('article');
      article.className = 'note-card';
      const text = document.createElement('p');
      text.textContent = noteEntry.text;
      const footer = document.createElement('footer');
      const time = document.createElement('time');
      const date = new Date(noteEntry.date);
      time.dateTime = date.toISOString();
      time.textContent = date.toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Borrar';
      remove.setAttribute('aria-label', `Borrar dedicatoria del ${time.textContent}`);
      remove.addEventListener('click', () => {
        if (!confirm('¿Borrar esta dedicatoria?')) return;
        state.notes = state.notes.filter((item) => item.id !== noteEntry.id);
        const persisted = saveState();
        renderNotes();
        noteStatus.textContent = persisted ? 'Dedicatoria borrada.' : 'Se borró solo durante esta visita.';
        noteField.focus();
      });
      footer.append(time, remove);
      article.append(text, footer);
      noteList.append(article);
    });
  }

  noteField.addEventListener('input', () => {
    noteCount.textContent = `${noteField.value.length} / 600`;
  });

  $('#note-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const text = noteField.value.trim();
    if (!text) {
      noteStatus.textContent = 'Escribe algo antes de guardarlo.';
      return;
    }
    if (state.notes.length >= 50) {
      noteStatus.textContent = 'El libro ya tiene 50 dedicatorias. Borra una antes de guardar otra.';
      return;
    }
    state.notes.unshift({
      id: globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`,
      text,
      date: Date.now()
    });
    const persisted = saveState();
    renderNotes();
    noteField.value = '';
    noteCount.textContent = '0 / 600';
    noteStatus.textContent = persisted ? 'Tu dedicatoria quedó guardada en el libro.' : 'Se guardó solo durante esta visita.';
  });

  renderNotes();

  const dialog = $('#viewer');
  const viewerImg = $('#viewer-img');
  const viewerTitle = $('#viewer-title');
  const viewerCount = $('#viewer-count');
  const viewerMessage = $('#viewer-message');
  let viewerIndex = state.form;
  let touchStart = null;

  function updateViewer(index) {
    viewerIndex = clampIndex(index);
    const form = forms[viewerIndex];
    viewerImg.hidden = false;
    viewerMessage.hidden = true;
    viewerImg.src = asset(form.full);
    viewerImg.alt = form.alt;
    viewerImg.width = form.size;
    viewerImg.height = form.size;
    viewerTitle.textContent = form.name;
    viewerCount.textContent = `${viewerIndex + 1} / ${forms.length}`;
  }

  if (typeof dialog.showModal === 'function') {
    portraitLink.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      updateViewer(state.form);
      dialog.showModal();
      document.documentElement.classList.add('modal-open');
      $('#close-viewer').focus();
    });

    $('#close-viewer').addEventListener('click', (event) => { event.preventDefault(); dialog.close(); });
    $('#viewer-prev').addEventListener('click', () => updateViewer(viewerIndex - 1));
    $('#viewer-next').addEventListener('click', () => updateViewer(viewerIndex + 1));
    viewerImg.addEventListener('error', () => {
      viewerImg.hidden = true;
      viewerMessage.hidden = false;
    });
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        updateViewer(viewerIndex + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      dialog.close();
    });
    dialog.addEventListener('close', () => {
      document.documentElement.classList.remove('modal-open');
      portraitLink.focus({ preventScroll: true });
      touchStart = null;
    });
    viewerImg.addEventListener('touchstart', (event) => {
      touchStart = event.touches.length === 1 ? [event.touches[0].clientX, event.touches[0].clientY] : null;
    }, { passive: true });
    viewerImg.addEventListener('touchmove', (event) => { if (event.touches.length !== 1) touchStart = null; }, { passive: true });
    viewerImg.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });
    viewerImg.addEventListener('touchend', (event) => {
      if (!touchStart || event.changedTouches.length !== 1) {
        touchStart = null;
        return;
      }
      const [startX, startY] = touchStart;
      const dx = event.changedTouches[0].clientX - startX;
      const dy = event.changedTouches[0].clientY - startY;
      touchStart = null;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        updateViewer(viewerIndex + (dx < 0 ? 1 : -1));
      }
    }, { passive: true });
  }

  const audio = $('#music');
  const musicButton = $('#music-toggle');
  const quickMusic = $('#music-quick');
  const volume = $('#volume');
  const musicStatus = $('#music-status');
  let musicPending = false;

  volume.value = String(state.volume);
  try { audio.volume = state.volume / 100; } catch {}

  function syncMusicUI() {
    const isPlaying = !audio.paused;
    document.body.dataset.music = isPlaying ? 'on' : 'off';
    musicButton.textContent = isPlaying ? 'Pausar' : 'Reproducir';
    musicButton.setAttribute('aria-pressed', String(isPlaying));
    quickMusic.setAttribute('aria-pressed', String(isPlaying));
    quickMusic.setAttribute('aria-label', isPlaying ? 'Pausar música' : 'Reproducir música');
    musicStatus.textContent = isPlaying ? 'La caja de música está sonando.' : 'Música apagada.';
  }

  async function toggleMusic() {
    if (!audio.paused) {
      audio.pause();
      return;
    }
    if (musicPending) return;
    musicPending = true;
    try {
      await audio.play();
    } catch (error) {
      if (error && error.name !== 'AbortError') {
        musicStatus.textContent = 'No se pudo reproducir la música. Inténtalo de nuevo.';
      }
    } finally {
      musicPending = false;
    }
  }

  musicButton.addEventListener('click', toggleMusic);
  quickMusic.addEventListener('click', toggleMusic);
  audio.addEventListener('play', syncMusicUI);
  audio.addEventListener('pause', syncMusicUI);
  audio.addEventListener('error', () => {
    musicStatus.textContent = 'No se pudo cargar la melodía.';
  });
  volume.addEventListener('input', () => {
    state.volume = Number(volume.value);
    try { audio.volume = state.volume / 100; } catch {}
    saveState();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !audio.paused) audio.pause();
  });
  syncMusicUI();
})();
