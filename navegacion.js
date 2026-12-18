(() => {
  const byId = id => document.getElementById(id);
  const welcome = byId('welcome');
  const app = byId('app');
  const archive = byId('archive');
  const project = byId('project');
  const readingBody = byId('readingBody');
  const dialogs = new Map([['archivo', archive], ['acerca-de-la-obra', project]]);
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
    if (entry && entry.page !== 'archivo') {
      positions.set(entry.key, dialogs.get(entry.page) === project ? readingBody.scrollTop : scrollY);
    }
  }

  function render(state, restore = false) {
    const previous = entry;
    entry = state;
    const page = state.page;
    const modal = dialogs.get(page);
    const base = modal ? state.base : page;
    const workshop = base === 'taller';
    if (!workshop && document.body.classList.contains('immersive')) byId('exitImm').click();
    for (const dialog of document.querySelectorAll('dialog[open]')) {
      if (dialog === modal) continue;
      if (dialog.id === 'cameraDialog') byId('cameraCancel').click();
      else dialog.close();
    }
    // La aplicación permanece montada. Navegar no modifica el ritmo ni la pausa.
    welcome.hidden = workshop;
    app.hidden = !workshop;
    for (const link of welcome.querySelectorAll('nav a:not(.signature)')) {
      if (link.hash === '#' + page) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    document.title = page === 'inicio' ? 'Autómata del gesto' : names[page] + ' · Autómata del gesto';
    if (modal === project) {
      if (!project.open) project.showModal();
      readingBody.scrollTop = positions.get(state.key) ?? 0;
      return;
    }
    if (modal === archive) {
      if (!archive.open) archive.abrir();
      return;
    }
    const target = workshop ? byId('home') :
      page === 'obras' ? byId('serie') : welcome.querySelector('h1');
    const top = restore ? positions.get(state.key) : undefined;
    if (top !== undefined) window.scrollTo(0, top);
    else if (page === 'obras') {
      target.style.setProperty('--nav-height', welcome.querySelector('nav').offsetHeight + 'px');
      target.scrollIntoView();
    }
    else if (previous || page !== 'inicio') window.scrollTo(0, 0);
    if (previous && (!dialogs.has(previous.page) || previous.base !== page)) target.focus({preventScroll:true});
  }

  function go(page, replace = false) {
    remember();
    const state = {page, key:++sequence};
    if (dialogs.has(page)) {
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
  function closeModal() {
    if (!dialogs.has(entry.page)) return;
    if (entry.fromLink) history.back();
    else go('inicio', true);
  }
  byId('closeArchive').onclick = byId('closeProject').onclick = closeModal;
  for (const dialog of dialogs.values()) {
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      closeModal();
    });
  }
  byId('archiveEnter').onclick = () => {
    if (entry.base === 'taller') return closeModal();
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
