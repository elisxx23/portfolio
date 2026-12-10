(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Мобильное меню ---------- */
  function setMenu(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }
  toggle.addEventListener('click', function () {
    setMenu(!nav.classList.contains('open'));
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  /* ---------- Плавная прокрутка к разделам ---------- */
  function scrollToId(id) {
    var target = document.getElementById(id);
    if (!target) return;
    var offset = header.offsetHeight;
    var top = target.getBoundingClientRect().top + window.pageYOffset - offset + 1;
    window.scrollTo({ top: id === 'home' ? 0 : top, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      if (!id || !document.getElementById(id)) return;
      e.preventDefault();
      scrollToId(id);
      if (history.pushState) history.pushState(null, '', '#' + id);
      setMenu(false);
    });
  });

  /* ---------- Подсветка активного пункта меню ---------- */
  var sections = links.map(function (a) {
    return document.getElementById(a.getAttribute('href').slice(1));
  }).filter(Boolean);

  function updateActive() {
    var y = window.pageYOffset + header.offsetHeight + window.innerHeight * 0.25;
    var current = sections[0];
    sections.forEach(function (s) { if (s.offsetTop <= y) current = s; });
    if (window.innerHeight + window.pageYOffset >= document.body.scrollHeight - 4) {
      current = sections[sections.length - 1];
    }
    links.forEach(function (a) {
      var on = current && a.getAttribute('href') === '#' + current.id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', updateActive, { passive: true });
  window.addEventListener('resize', updateActive);
  updateActive();

  /* ---------- Форма обратной связи ---------- */
  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  var TO = 'lizazaharova823@gmail.com';

  function setError(input, msg) {
    var field = input.closest('.field');
    field.classList.toggle('invalid', !!msg);
    document.getElementById(input.id + '-error').textContent = msg || '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function validateEmail(value) {
    value = value.trim();
    if (!value) return 'Введите email.';
    if (value.indexOf('@') === -1) return 'В адресе должен быть символ @.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'Проверьте адрес: он должен выглядеть как name@example.com.';
    return '';
  }

  function validate() {
    var name = form.elements.name;
    var email = form.elements.email;
    var message = form.elements.message;
    var ok = true;

    var nameMsg = name.value.trim() ? '' : 'Введите имя.';
    var emailMsg = validateEmail(email.value);
    var msgMsg = message.value.trim().length >= 5 ? '' : 'Напишите сообщение (минимум 5 символов).';

    setError(name, nameMsg);
    setError(email, emailMsg);
    setError(message, msgMsg);

    if (nameMsg || emailMsg || msgMsg) ok = false;
    return ok;
  }

  ['name', 'email', 'message'].forEach(function (n) {
    form.elements[n].addEventListener('input', function () {
      if (this.closest('.field').classList.contains('invalid')) validate();
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.textContent = '';
    if (!validate()) {
      var firstBad = form.querySelector('.field.invalid input, .field.invalid textarea');
      if (firstBad) firstBad.focus();
      return;
    }
    // Статический сайт без сервера: открываем почтовое приложение с готовым письмом.
    var subject = 'Сообщение с сайта-портфолио от ' + form.elements.name.value.trim();
    var body = form.elements.message.value.trim() +
      '\n\n— ' + form.elements.name.value.trim() +
      '\nEmail для ответа: ' + form.elements.email.value.trim();
    window.location.href = 'mailto:' + TO +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
    status.textContent = 'Спасибо! Открылось письмо — осталось нажать «Отправить» в почтовом приложении.';
    form.reset();
  });
})();
