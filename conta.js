(() => {
  const config = window.studyAuthConfig;
  const dialog = document.querySelector('#account-dialog');
  const button = document.querySelector('#account-login');
  const avatar = document.querySelector('#account-avatar');
  const profile = document.querySelector('#account-profile');
  const details = document.querySelector('#profile-details');
  const profileForm = document.querySelector('#profile-form');
  const google = document.querySelector('button[value="google"]');
  const signup = document.querySelector('#account-signup');
  const title = document.querySelector('#account-title');
  const switchMode = document.querySelector('#account-switch');
  const submit = document.querySelector('#account-submit');
  const status = document.querySelector('#account-status');
  const form = document.querySelector('#account-form');
  const signOut = document.querySelector('#account-out');
  const kinds = ['history', 'disc', 'simulations'];
  let client, user, pending = Promise.resolve();
  const configured = Boolean(config?.url && config?.key);
  google.disabled = !config?.providers?.includes('google');
  const remember = document.querySelector('#account-remember');
  const preferenceKey = 'uerj-auth-remember';
  const scopeKey = 'uerj-account-scope';
  const authStorage = () => sessionStorage.getItem(preferenceKey) === 'session' ? sessionStorage : localStorage;
  const storage = {
    getItem: key => authStorage().getItem(key),
    setItem: (key,value) => authStorage().setItem(key,value),
    removeItem: key => authStorage().removeItem(key)
  };
  remember.checked = authStorage() === localStorage;
  const scope = configured ? storage.getItem(scopeKey) : null;
  const bucket = (id, kind) => 'uerj-account-' + id + '-' + kind;
  const read = (id, kind) => JSON.parse(localStorage.getItem(bucket(id, kind)) || '{}');
  const save = (id, kind, data) => localStorage.setItem(bucket(id, kind), JSON.stringify(data));
  const show = text => { status.textContent = text; };
  const ready = async () => {
    if (!configured) return;
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2.49.4');
    client = createClient(config.url, config.key, { auth: { flowType: 'pkce', storage } });
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    user = data.session?.user;
    const id = user?.id;
    if ((id || null) !== scope) {
      if (id) storage.setItem(scopeKey, id);
      else storage.removeItem(scopeKey);
      location.reload();
      return;
    }
    if (!id) return;
    button.hidden = true;
    avatar.hidden = false;
    profile.hidden = false;
    showProfile();
    signup.hidden = true;
    document.querySelector('#account-entry-actions').hidden = true;
    form.hidden = true;
    signOut.hidden = false;
    const remote = {};
    for (let offset = 0; ; offset += 500) {
      const { data: rows, error: queryError } = await client.from('study_progress')
        .select('kind,item_id,value').eq('user_id', id).order('kind').order('item_id').range(offset, offset + 499);
      if (queryError) throw queryError;
      for (const row of rows) (remote[row.kind] ||= {})[row.item_id] = row.value;
      if (rows.length < 500) break;
    }
    for (const kind of kinds) {
      const values = read(id, kind);
      const unsynced = Object.fromEntries(Object.entries(values).filter(([key,value]) => (value.syncAt || 0) > (remote[kind]?.[key]?.syncAt || 0)));
      for (const [key, value] of Object.entries(remote[kind] || {})) {
        if (!values[key] || (values[key].syncAt || 0) < (value.syncAt || 0)) values[key] = value;
      }
      save(id, kind, values);
      await upload(kind, unsynced);
    }
    show('Progresso sincronizado.');
    window.dispatchEvent(new Event('uerj-account-synced'));
  };
  async function upload(kind, values) {
    if (!user || user.id !== scope) return;
    const entries = Object.entries(values);
    for (let i = 0; i < entries.length; i += 100) {
      const rows = entries.slice(i, i + 100).map(([item_id, value]) => ({user_id: scope, kind, item_id, value}));
      const { error } = await client.from('study_progress').upsert(rows);
      if (error) throw error;
    }
  }
  window.studyAccount = {
    scope,
    track(kind, value) {
      if (!scope || !kinds.includes(kind)) return;
      const previous = read(scope, kind);
      const changed = {};
      for (const [id, entry] of Object.entries(value)) {
        const { syncAt, ...old } = previous[id] || {};
        if (JSON.stringify(old) !== JSON.stringify(entry)) changed[id] = {...entry, syncAt:Date.now()};
      }
      save(scope, kind, {...previous, ...changed});
      pending = pending.then(() => upload(kind, changed)).catch(() => show('Progresso salvo neste navegador. A sincronização falhou.'));
    },
    items(kind) {
      return Object.fromEntries(Object.entries(read(scope,kind)).map(([id,{syncAt,...value}])=>[id,value]));
    }
  };
  const initialization = ready().then(() => { if (configured && client && !user && !scope) form.querySelector('fieldset').disabled = false; }).catch(() => show('Não foi possível conectar ao serviço de contas.'));
  function setMode(mode) {
    const registering = mode === 'signup';
    title.classList.toggle('sr-only', Boolean(user));
    title.textContent = user ? 'Perfil' : registering ? 'Criar conta' : 'Entrar no UERJ·VEST';
    submit.value = mode;
    document.querySelector('#google-label').textContent = registering ? 'Criar conta com Google' : 'Entrar com Google';
    submit.textContent = registering ? 'Criar conta' : 'Entrar';
    switchMode.textContent = registering ? 'Já tenho conta' : 'Criar conta';
    form.elements.password.value = '';
    form.elements.password.autocomplete = registering ? 'new-password' : 'current-password';
    form.elements.password.minLength = registering ? 8 : 0;
  }
  button.onclick = () => { setMode('login'); dialog.showModal(); };
  signup.onclick = () => { setMode('signup'); dialog.showModal(); };
  switchMode.onclick = () => setMode(submit.value === 'signup' ? 'login' : 'signup');
  if (!configured) {
    form.querySelector('fieldset').disabled = true;
    show('O serviço de contas ainda precisa ser configurado. Você pode estudar como visitante.');
  }
  form.onsubmit = async event => {
    event.preventDefault();
    if (!configured) return;
    await initialization;
    if (!client) return;
    const action = event.submitter?.value || submit.value;
    if (remember.checked) sessionStorage.removeItem(preferenceKey);
    else sessionStorage.setItem(preferenceKey,'session');
    const fieldset = form.querySelector('fieldset');
    const {email, password} = Object.fromEntries(new FormData(form));
    const redirectTo = new URL('./', location.href).href;
    fieldset.disabled = true;
    try {
      const result = action === 'google'
        ? await client.auth.signInWithOAuth({provider:action, options:{redirectTo}})
        : action === 'signup'
          ? await client.auth.signUp({email, password, options:{emailRedirectTo:redirectTo}})
          : await client.auth.signInWithPassword({email, password});
      if (result.error) throw result.error;
      if (result.data.session) {
        storage.setItem(scopeKey,result.data.session.user.id);
        location.reload();
      } else if (action === 'signup') show('Confira seu e-mail para confirmar o cadastro.');
      form.elements.password.value = '';
    } catch {
      show('Não foi possível concluir. Confira os dados ou tente outro método.');
    } finally { fieldset.disabled = false; }
  };
  function showProfile() {
    const photo = document.querySelector('#profile-photo');
    const isGoogle = user.app_metadata?.provider === 'google' || user.identities?.some(identity=>identity.provider==='google');
    const photoURL = isGoogle && (user.identities?.find(identity=>identity.provider==='google')?.identity_data?.avatar_url || user.user_metadata?.avatar_url || user.user_metadata?.picture);
    const fallback = () => photo.replaceChildren(avatar.querySelector('svg').cloneNode(true));
    photo.hidden = false;
    fallback();
    avatar.querySelector('img')?.remove();
    if (typeof photoURL === 'string' && /^https:\/\//i.test(photoURL)) {
      const image = new Image();
      image.alt = 'Foto do perfil';
      image.referrerPolicy = 'no-referrer';
      image.onload = () => { photo.replaceChildren(image); const thumb=image.cloneNode();thumb.alt='';avatar.prepend(thumb); };
      image.onerror = fallback;
      image.src = photoURL;
    }
    const {display_name, birthday, intended_course, intended_campus, full_name} = user.user_metadata || {};
    const date = birthday?.split('-').reverse().join('/');
    const fields = [['Nome', display_name ?? full_name], ['Aniversário', date],
      ['Curso pretendido', intended_course], ['Unidade pretendida', intended_campus],
      ['Elo', 'Sem classificação'], ['E-mail', user.email]];
    details.replaceChildren();
    for (const [label,value] of fields) {
      const term = document.createElement('dt'), content = document.createElement('dd');
      term.textContent = label;
      content.textContent = value || 'Não informado';
      const cell = document.createElement('div');
      cell.append(term,content);
      details.append(cell);
    }
  }
  function openProfile(edit = false) {
    if (!user) return;
    setMode('login');
    showProfileStats();
    details.hidden = edit;
    profileForm.hidden = !edit;
    if (edit) {
      const meta = user.user_metadata || {};
      profileForm.elements.name.value = meta.display_name ?? meta.full_name ?? '';
      profileForm.elements.birthday.max = new Date().toISOString().slice(0,10);
      profileForm.elements.birthday.value = meta.birthday || '';
      const course = profileForm.elements.course;
      course.querySelector('[data-legacy]')?.remove();
      const savedCourse = meta.intended_course || '';
      if (savedCourse && !Array.from(course.options).some(option => option.value === savedCourse)) {
        const legacy = new Option(savedCourse, savedCourse);
        legacy.dataset.legacy = '';
        course.add(legacy);
      }
      course.value = savedCourse;
      profileForm.elements.campus.value = meta.intended_campus || '';
      profileForm.elements.email.value = user.email || '';
      profileForm.elements.name.focus();
    }
  }
  function showProfileStats() {
    const rows = Object.values(window.studyAccount.items('history'));
    const correct = rows.filter(row => row.ok).length;
    const metrics = [['Respondidas',rows.length], ['Acertos',correct],
      ['Aproveitamento',rows.length ? Math.round(correct * 100 / rows.length) + '%' : '—']];
    const area = document.querySelector('#profile-stats');
    area.hidden = false;
    area.replaceChildren(...metrics.map(([label,value]) => {
      const card = document.createElement('div'), number = document.createElement('strong');
      card.className = 'card';
      number.textContent = value;
      card.append(number,label);
      return card;
    }));
  }
  avatar.onclick = () => { dialog.showModal(); openProfile(); };
  document.querySelector('#profile-edit').onclick = () => openProfile(true);
  document.querySelector('#profile-cancel').onclick = () => openProfile();
  document.addEventListener('click', event => {
    if (event.target.closest('#edit-progress-profile') && user) {
      dialog.showModal();
      openProfile(true);
    }
  });
  profileForm.onsubmit = async event => {
    event.preventDefault();
    if (!user || profileForm.hidden) return;
    const values = Object.fromEntries(new FormData(profileForm));
    const email = values.email.trim();
    const changesEmail = email.toLowerCase() !== (user.email || '').toLowerCase();
    const saveButton = profileForm.querySelector('button');
    saveButton.disabled = true;
    try {
      const update = { data: {display_name: values.name.trim(), birthday: values.birthday || null, intended_course: values.course.trim(), intended_campus: values.campus || null} };
      if (changesEmail) update.email = email;
      const {data,error} = await client.auth.updateUser(update, {emailRedirectTo:new URL('./',location.href).href});
      if (error) throw error;
      user = data.user;
      showProfile();
      openProfile();
      show(changesEmail ? 'Confira as mensagens de confirmação para trocar o e-mail.' : '');
    } catch {
      show('Não foi possível salvar o perfil. Confira os dados e tente novamente.');
    } finally { saveButton.disabled = false; }
  };
  dialog.addEventListener('close', () => {
    if (!user) sessionStorage.setItem('uerj-auth-welcome-dismissed','1');
  });
  document.querySelector('#account-guest').onclick = () => {
    dialog.close();
    window.dispatchEvent(new Event('uerj-enter-home'));
    window.scrollTo(0,0);
  };
  if (configured && !scope && !sessionStorage.getItem('uerj-auth-welcome-dismissed')) {
    setMode('login');
    dialog.showModal();
  }
  signOut.onclick = async () => {
    await pending;
    const { error } = await client.auth.signOut({scope:'local'});
    if (error) { show('Não foi possível sair. Tente novamente.'); return; }
    storage.removeItem(scopeKey);
    location.reload();
  };
})();
