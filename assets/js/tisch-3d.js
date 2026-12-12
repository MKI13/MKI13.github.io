/* Separate Ergänzung. Der Viewer und das Modell laden erst beim Öffnen. */
(() => {
  'use strict';
  const mount = document.querySelector('[data-ef-table]');
  if (!mount || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  const url = new URL('../3d/eiche/index.html', document.currentScript.src);
  const caption = {
    de: ['In 3D ansehen','Esstisch aus Eiche in 3D','3D-Ansicht schließen'],
    en: ['View in 3D','Oak dining table in 3D','Close 3D view'],
    el: ['Προβολή σε 3D','Τραπεζαρία από δρυ σε 3D','Κλείσιμο προβολής 3D'],
    fr: ['Voir en 3D','Table en chêne en 3D','Fermer la vue 3D'],
    it: ['Vedi in 3D','Tavolo in rovere in 3D','Chiudi la vista 3D'],
    es: ['Ver en 3D','Mesa de roble en 3D','Cerrar vista 3D']
  };
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'ef-table-link';
  button.setAttribute('aria-haspopup','dialog');
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2 21 7v10l-9 5-9-5V7Z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5"/></svg><span></span>';
  const dialog = document.createElement('dialog');
  dialog.className = 'ef-table-dialog';
  dialog.innerHTML = '<button type="button" class="ef-table-close" autofocus><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button>';
  const close = dialog.querySelector('button');
  let frame=null, language='de';
  function translate() {
    language = window.EFSINN_I18N?.lang || document.documentElement.lang;
    const labels = caption[language] || caption.de;
    button.querySelector('span').textContent = labels[0];
    dialog.setAttribute('aria-label',labels[1]);
    close.setAttribute('aria-label',labels[2]);
    close.title = labels[2];
  }
  translate();
  document.addEventListener('efSinn:i18nApplied',translate);
  mount.append(button);
  document.body.append(dialog);
  button.addEventListener('click', () => {
    if (dialog.open) return;
    frame = document.createElement('iframe');
    frame.title = dialog.getAttribute('aria-label');
    frame.referrerPolicy = 'no-referrer';
    url.searchParams.set('lang', language);
    frame.src = url.href;
    dialog.append(frame);
    dialog.showModal();
    document.documentElement.classList.add('ef-table-open');
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target!==dialog) return;
    const rect=dialog.getBoundingClientRect();
    if (e.clientX<rect.left || e.clientY<rect.top || e.clientX>rect.right || e.clientY>rect.bottom) dialog.close();
  });
  window.addEventListener('message', e => {
    if (frame && e.source===frame.contentWindow && e.data==='ef-sinn-table:close') dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('ef-table-open');
    frame?.remove();
    frame=null;
    button.focus({preventScroll:true});
  });
})();
