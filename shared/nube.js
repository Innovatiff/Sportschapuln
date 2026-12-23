/* Nube: se entra con correo y contraseña, y los datos viven en Firestore. El teléfono y la computadora ven lo mismo.
   Sin señal se sigue trabajando: Firestore guarda los cambios en el aparato y los sube solo cuando vuelve el internet. */
const NUBE = (() => {
  'use strict';
  const { i, logo } = ICON, { esc } = SC, { DEL, Inc, isMap } = SC.cloud;
  const gate = document.getElementById('puerta'), $ = s => gate.querySelector(s), MARK = 'chapulin-cuenta', docs = {};
  let fb, auth, db, user = null, ready, say = () => { }, opened = false, leaving = false, since = 0, gone, stat = { pending: false, cache: true };

  /* ---------- Pantalla de entrada ---------- */
  const brand = `<div class="pm"><div>${logo()}</div><b>Sports El Chapulín</b></div>`;
  const show = (k, html) => { clearTimeout(gone); gate.className = k; gate.innerHTML = brand + (html ? `<div class="pb">${html}</div>` : ''); gate.hidden = false; document.body.classList.add('cerrado'); };
  const hide = () => { document.body.classList.remove('cerrado'); gate.classList.add('ido'); gone = setTimeout(() => { gate.hidden = true; gate.innerHTML = ''; }, 380); };
  const notice = (t, s, exit) => { show('aviso', `<h1>${t}</h1><p>${s}</p><button type="button" class="btn" id="p-otra">Intentar otra vez</button>${exit ? '<button type="button" class="lk" id="p-salir">Salir de la cuenta</button>' : ''}`); $('#p-otra').onclick = () => location.reload(); if (exit) $('#p-salir').onclick = () => logout(true); };
  const wait = t => { if (gate.className !== 'espera') show('espera', '<p role="status"></p>'); $('.pb p').textContent = t; };

  const MSG = {
    'auth/network-request-failed': 'No hay internet. Revisa tu señal e intenta otra vez.', 'auth/too-many-requests': 'Fueron demasiados intentos. Espera unos minutos o cambia tu contraseña.',
    'auth/user-disabled': 'Esta cuenta está desactivada.', 'auth/operation-not-allowed': 'Falta activar «Correo electrónico/contraseña» en Firebase, en Authentication.',
  };
  const why = e => MSG[e.code] || (/invalid-(credential|email|login-credentials)|wrong-password|user-not-found|missing-password/.test(e.code) ? 'El correo o la contraseña no coinciden.' : `No se pudo entrar (${esc(e.code || e.message)}).`);
  const login = () => {
    show('entrar', `<form novalidate><h1>Entra a tu tienda</h1><label class="fld">Correo<input id="p-correo" type="email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false"></label>
      <div class="fld"><label for="p-clave">Contraseña</label><span class="pw"><input id="p-clave" type="password" autocomplete="current-password"><button type="button" id="p-ver" aria-label="Ver la contraseña" aria-pressed="false">Ver</button></span></div>
      <p class="pe" role="alert"></p><button class="btn" type="submit">Entrar</button><button type="button" class="lk" id="p-olvido">¿Olvidaste tu contraseña?</button></form>`);
    const mail = $('#p-correo'), pass = $('#p-clave'), go = $('.btn'), note = (t, ok) => { const e = $('.pe'); if (e) { e.textContent = t; e.classList.toggle('ok', !!ok); } };
    if (matchMedia('(pointer:fine)').matches) mail.focus();
    $('#p-ver').onclick = e => { const on = pass.type === 'password'; pass.type = on ? 'text' : 'password'; e.target.textContent = on ? 'Ocultar' : 'Ver'; e.target.setAttribute('aria-pressed', on); };
    $('form').onsubmit = async e => {
      e.preventDefault(); note(''); if (!mail.value.trim()) { note('Escribe tu correo.'); return mail.focus(); } if (!pass.value) { note('Escribe tu contraseña.'); return pass.focus(); }
      go.disabled = true; go.textContent = 'Entrando…';
      try { await fb.signInWithEmailAndPassword(auth, mail.value.trim(), pass.value); } catch (x) { note(why(x)); go.disabled = false; go.textContent = 'Entrar'; }
    };
    $('#p-olvido').onclick = async () => { if (!mail.value.trim()) { note('Escribe tu correo y vuelve a tocar aquí.'); return mail.focus(); } try { await fb.sendPasswordResetEmail(auth, mail.value.trim()); } catch (x) { if (x.code !== 'auth/user-not-found') return note(x.code === 'auth/invalid-email' ? 'Revisa cómo escribiste el correo.' : why(x)); } note('Si ese correo tiene cuenta, te llegará un mensaje para cambiar tu contraseña. Revisa también el correo no deseado.', 1); };
  };

  /* ---------- Estado de lo guardado ---------- */
  const status = () => { const on = navigator.onLine, trying = on && stat.cache && Date.now() - since < 8000, [k, ic, t] = trying ? ['up', 'cloud', 'Conectando…'] : !on || stat.cache ? ['off', 'cloudoff', stat.pending ? 'Sin señal. Se guarda aquí y se sube solo' : 'Sin señal. Puedes seguir trabajando'] : stat.pending ? ['up', 'cloud', 'Guardando…'] : ['ok', 'cloud', 'Guardado en la nube']; return `<span class="nube ${k}" role="status">${i(ic)}<span>${t}</span></span>`; };
  let st; const mark = () => { clearTimeout(st); st = setTimeout(() => document.querySelectorAll('.nube').forEach(e => { const h = status(); if (e.outerHTML !== h) e.outerHTML = h; }), 250); };
  addEventListener('online', () => { since = Date.now(); setTimeout(mark, 8100); mark(); }); addEventListener('offline', mark);

  /* ---------- Datos ---------- */
  const conv = (v, abs) => v === DEL ? fb.deleteField() : v instanceof Inc ? abs ? v.to : fb.increment(v.n) : isMap(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, conv(x, abs)])) : v;
  const incs = v => v instanceof Inc ? 1 : isMap(v) ? SC.sum(Object.values(v), incs) : 0;
  const send = patch => {
    const b = fb.writeBatch(db); for (const d in patch) b.set(fb.doc(db, 'tiendas', user.uid, 'datos', d), conv(patch[d], incs(patch[d]) > 400), { merge: true });   // Firestore acepta hasta 500 sumas por documento
    b.commit().catch(e => { SC.cloud.forget(); console.error(e); say(e.code === 'permission-denied' ? 'Firebase no dejó guardar ese cambio. Revisa las reglas de Firestore.' : 'No se pudo guardar ese cambio. Inténtalo otra vez.'); });
  };
  /* Marca en este aparato: qué cuenta ya trajo sus datos completos, y si había algo. Sin ella no se abre una tienda «vacía» por falta de señal */
  const seen = () => { try { return JSON.parse(localStorage.getItem(MARK)) || {}; } catch { return {}; } };
  const open = () => {
    show('cargando'); since = Date.now(); setTimeout(mark, 8100); const m = seen(), known = m.uid === user.uid; let slow = setTimeout(() => !opened && wait(known ? 'Abriendo tu tienda…' : 'Trayendo tus datos. La primera vez se necesita internet.'), 3500);
    db = fb.initializeFirestore(auth.app, { localCache: fb.persistentLocalCache({ tabManager: fb.persistentMultipleTabManager(), cacheSizeBytes: fb.CACHE_SIZE_UNLIMITED }) });
    SC.cloud.connect(send);
    fb.onSnapshot(fb.collection(db, 'tiendas', user.uid, 'datos'), { includeMetadataChanges: true }, snap => {
      const ch = snap.docChanges(), { fromCache, hasPendingWrites } = snap.metadata;
      ch.forEach(c => { if (c.type === 'removed') delete docs[c.doc.id]; else docs[c.doc.id] = c.doc.data(); });
      if (!fromCache) try { localStorage.setItem(MARK, JSON.stringify({ uid: user.uid, full: snap.size > 0 })); } catch { /* sin almacenamiento */ }
      stat = { pending: hasPendingWrites, cache: fromCache }; mark();
      if (!opened && fromCache && !(known && (snap.size || !m.full))) return;
      if (ch.length || !opened) SC.cloud.receive(docs);
      if (!opened) { opened = true; clearTimeout(slow); ready(); hide(); }
    }, e => { if (leaving) return; console.error(e); clearTimeout(slow); e.code === 'permission-denied' ? notice('Firebase no dejó abrir tus datos', 'Falta publicar las reglas de Firestore, o esta cuenta no tiene permiso.', 1) : notice('No se pudo abrir la tienda', `Intenta otra vez en un momento (${esc(e.code)}).`, 1); });
  };

  const logout = async force => {
    if (stat.pending && !force) return 'Hay cambios que todavía no se suben. Espera a que diga «Guardado en la nube» y vuelve a intentar.';
    leaving = true; const pend = stat.pending; show('cargando'); try { localStorage.removeItem(MARK); } catch { /* sin almacenamiento */ }
    await fb.signOut(auth); if (!pend) try { await fb.terminate(db); await fb.clearIndexedDbPersistence(db); } catch { /* abierta en otra pestaña: se queda la copia de este aparato */ }
    location.reload();
  };
  const reset = async () => { try { await fb.sendPasswordResetEmail(auth, user.email); return `Te mandamos un correo a ${user.email} para cambiarla.`; } catch (e) { return why(e); } };

  /* app: { ready: arranca las pantallas, say: muestra un aviso corto } */
  const start = async app => {
    ({ ready, say } = app); show('cargando');
    if (!/^https?:$/.test(location.protocol)) return notice('Abre la app desde internet', 'Este archivo no puede entrar a la nube. Usa la dirección de tu tienda en internet.');
    try { fb = await import('./firebase.js'); } catch { return notice('No hay internet', 'La primera vez se necesita internet para abrir la app. Revisa tu señal.'); }
    /* Con mala señal Firebase puede tardar un minuto en confirmar la sesión. En un aparato que ya la tiene, a los 4 segundos se abre con lo guardado */
    const real = window.fetch; if (seen().uid) window.fetch = (u, o) => real(u, { ...o, signal: AbortSignal.timeout?.(4000) });
    auth = fb.initializeAuth(fb.initializeApp(FIREBASE), { persistence: [fb.indexedDBLocalPersistence, fb.browserLocalPersistence] }); auth.languageCode = 'es';
    fb.onAuthStateChanged(auth, u => { window.fetch = real; if (leaving) return; if (user) return location.reload(); user = u; u ? open() : login(); });
  };

  /* Guarda la app en el aparato para que abra sin señal */
  if ('serviceWorker' in navigator && isSecureContext && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('../sw.js').catch(() => { });

  return { start, status, logout, reset, get email() { return user?.email || ''; }, get pending() { return stat.pending; } };
})();
