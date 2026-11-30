const T = {
  en: { dir:'ltr', code:'EN 🇬🇧', login:'Log in', signup:'Sign up', name:'Full name', email:'Email', pass:'Password', back:'Back to home',
    errors:{ invalid:'Fill every field. Password needs 6+ characters.', exists:'This email is already registered.', wrong:'Wrong email or password.', server:'Something went wrong. Try again.', net:'Cannot reach the server. Is it running?' },
    created:'Account created! You can log in now.' },
  ar: { dir:'rtl', code:'AR 🇸🇦', login:'تسجيل الدخول', signup:'إنشاء حساب', name:'الاسم الكامل', email:'البريد الإلكتروني', pass:'كلمة المرور', back:'العودة إلى الرئيسية',
    errors:{ invalid:'املأ كل الحقول. كلمة المرور 6 أحرف على الأقل.', exists:'هذا البريد مسجّل مسبقاً.', wrong:'البريد الإلكتروني أو كلمة المرور غير صحيحة.', server:'حدث خطأ. حاول مرة أخرى.', net:'تعذّر الوصول إلى الخادم. هل هو يعمل؟' },
    created:'تم إنشاء الحساب! يمكنك تسجيل الدخول الآن.' }
};
const $ = s => document.querySelector(s);
let lang = 'en', mode = 'login';
try { lang = localStorage.getItem('lang') || 'en'; } catch (e) {}

function render() {
  const t = T[lang], h = document.documentElement;
  h.lang = lang; h.dir = t.dir;
  document.title = 'Dubaiza | ' + t[mode];
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t[e.dataset.t]);
  document.querySelectorAll('#mode button').forEach(b => {
    b.textContent = t[b.dataset.m];
    b.classList.toggle('on', b.dataset.m == mode);
  });
  $('#go').textContent = t[mode];
  $('#nameBox').classList.toggle('hide', mode == 'login');
  $('#name').required = (mode == 'signup');
  $('#lang').textContent = t.code;
  $('#msg').textContent = '';
  try { localStorage.setItem('lang', lang); } catch (e) {}
}

$('#lang').onclick = () => { lang = lang == 'en' ? 'ar' : 'en'; render(); };
$('#mode').onclick = e => { if (e.target.dataset.m) { mode = e.target.dataset.m; render(); } };

$('#form').onsubmit = async e => {
  e.preventDefault();
  const t = T[lang], msg = $('#msg');
  const body = { email: $('#email').value, password: $('#pass').value };
  if (mode == 'signup') body.name = $('#name').value;
  try {
    const res = await fetch('/api/' + mode, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) { msg.className = 'err'; msg.textContent = t.errors[data.error] || t.errors.server; return; }
    if (mode == 'signup') { mode = 'login'; render(); msg.className = 'ok'; msg.textContent = t.created; return; }
    localStorage.setItem('token', data.token);
    localStorage.setItem('name', data.name);
    location.href = 'index.html';
  } catch (err) { msg.className = 'err'; msg.textContent = t.errors.net; }
};

render();