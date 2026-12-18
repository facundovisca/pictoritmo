(() => {
  const byId = id => document.getElementById(id);
  const welcome = byId('welcome');
  const app = byId('app');
  const archive = byId('archive');
  const names = {
    inicio:'Inicio', obras:'Obras', taller:'Taller', archivo:'Archivo personal',
    'acerca-de-la-obra':'Acerca de la obra'
  };
  const positions = new Map();
  let entry;
  let sequence = 0;

  function route() {
    const hash = location.hash.slice(1);
    if (hash === 'serie') return 'obras';
    if (hash === 'acerca') return 'acerca-de-la-obra';
    return Object.hasOwn(names, hash) ? hash : 'inicio';
  }

  function remember() {
    if (entry && entry.page !== 'archivo') positions.set(entry.key, scrollY);
  }

  function render(state, restore = false) {
    const previous = entry;
    entry = state;
    const page = state.page;
    const base = page === 'archivo' ? state.base : page;
    const workshop = base === 'taller';
    const reading = base === 'acerca-de-la-obra';
    if (!workshop && document.body.classList.contains('immersive')) byId('exitImm').click();
    for (const dialog of document.querySelectorAll('dialog[open]')) {
      if (dialog === archive && page === 'archivo') continue;
      if (dialog.id === 'cameraDialog') byId('cameraCancel').click();
      else dialog.close();
    }
    // La aplicación permanece montada. Navegar no modifica el ritmo ni la pausa.
    welcome.hidden = workshop;
    app.hidden = !workshop;
    byId('exhibition').hidden = reading;
    byId('project').hidden = !reading;
    for (const link of welcome.querySelectorAll('nav a:not(.signature)')) {
      if (link.hash === '#' + page) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    document.title = page === 'inicio' ? 'Autómata del gesto' : names[page] + ' · Autómata del gesto';
    if (page === 'archivo') {
      if (!archive.open) archive.abrir();
      return;
    }
    const target = workshop ? byId('home') : reading ? byId('projectTitle') :
      page === 'obras' ? byId('serie') : welcome.querySelector('h1');
    const top = restore ? positions.get(state.key) : undefined;
    if (top !== undefined) window.scrollTo(0, top);
    else if (page === 'obras') {
      target.style.setProperty('--nav-height', welcome.querySelector('nav').offsetHeight + 'px');
      target.scrollIntoView();
    }
    else if (previous || page !== 'inicio') window.scrollTo(0, 0);
    if (previous && previous.page !== 'archivo') target.focus({preventScroll:true});
  }

  function go(page, replace = false) {
    remember();
    const state = {page, key:++sequence};
    if (page === 'archivo') {
      state.base = entry?.page || 'inicio';
      state.fromLink = Boolean(entry);
    }
    const method = replace || entry?.page === page ? 'replaceState' : 'pushState';
    history[method](state, '', '#' + page);
    render(state);
  }

  welcome.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
        event.metaKey || event.shiftKey || event.altKey) return;
    const page = link.hash.slice(1);
    if (!Object.hasOwn(names, page)) return;
    event.preventDefault();
    go(page);
  });
  byId('enter').onclick = byId('again').onclick = () => go('taller');
  byId('home').onclick = () => go('inicio');
  byId('collection').onclick = () => go('archivo');
  function closeArchive() {
    if (entry.page !== 'archivo') return;
    if (entry.fromLink) history.back();
    else go('inicio', true);
  }
  byId('closeArchive').onclick = closeArchive;
  archive.addEventListener('cancel', event => {
    event.preventDefault();
    closeArchive();
  });
  byId('archiveEnter').onclick = () => {
    if (entry.base === 'taller') return closeArchive();
    go('taller', true);
    byId('choose').focus();
  };

  window.addEventListener('popstate', event => {
    remember();
    if (event.state?.page === route()) render(event.state, true);
    else go(route(), true);
  });
  // Solo una salida del documento puede perder el lienzo en curso.
  window.addEventListener('beforeunload', event => {
    if (!Ce || Ce.finished || Ce.stopped || !byId('preview').hidden) return;
    event.preventDefault();
    event.returnValue = true;
  });
  const initial = {page:route(), key:0, base:'inicio'};
  history.replaceState(initial, '', location.href);
  render(initial);
})();
