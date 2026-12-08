/*
  contact.js — the "me" pop-up. Clicking any "me" link opens it.
  Messages are sent by Web3Forms to the email you signed up with there.
  Your access key goes in js/config.js (contactKey). Your email address
  never appears in the website's files.
*/
(function () {
  var cfg = window.SALINA_CONFIG || {};
  var FADE_MS = 160;
  var dialog, form, done, note, sendBtn, lastFocus;

  function build() {
    dialog = document.createElement('dialog');
    dialog.className = 'contact';
    dialog.setAttribute('aria-labelledby', 'contact-h');
    dialog.innerHTML =
      '<form novalidate>' +
        '<div class="contact-top">' +
          '<h2 id="contact-h">say hi</h2>' +
          '<button type="button" class="x" aria-label="close">×</button>' +
        '</div>' +
        '<label for="c-name">your name</label>' +
        '<input id="c-name" name="name" type="text" maxlength="80" autocomplete="name" required>' +
        '<label for="c-email">your email</label>' +
        '<input id="c-email" name="email" type="email" maxlength="120" autocomplete="email" required>' +
        '<label for="c-subject">subject</label>' +
        '<input id="c-subject" name="subject" type="text" maxlength="120" required>' +
        '<label for="c-message">message</label>' +
        '<textarea id="c-message" name="message" maxlength="4000" required></textarea>' +
        '<input class="trap" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<button type="submit" class="send">send</button>' +
        '<p class="note" role="status" aria-live="polite"></p>' +
      '</form>' +
      '<div class="done" hidden>' +
        '<div class="contact-top"><span></span>' +
          '<button type="button" class="x" aria-label="close">×</button>' +
        '</div>' +
        '<p class="received" tabindex="-1">received.</p>' +
      '</div>';
    document.body.appendChild(dialog);
    form = dialog.querySelector('form');
    done = dialog.querySelector('.done');
    note = dialog.querySelector('.note');
    sendBtn = dialog.querySelector('.send');
    dialog.querySelectorAll('.x').forEach(function (b) { b.addEventListener('click', close); });
    dialog.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) close(); });
    form.addEventListener('submit', send);
    form.addEventListener('input', function () { setNote(''); });
  }

  function setNote(text, isError) {
    note.textContent = text;
    note.className = 'note' + (isError ? ' error' : '');
  }

  function open() {
    if (!dialog) build();
    if (dialog.open) return;
    lastFocus = document.activeElement;
    setNote('');
    form.hidden = false;
    done.hidden = true;
    dialog.showModal();
    form.elements.name.focus();
    requestAnimationFrame(function () { dialog.classList.add('open'); });
  }

  function close() {
    if (!dialog || !dialog.open) return;
    dialog.classList.remove('open');
    setTimeout(function () {
      dialog.close();
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }, FADE_MS);
  }

  function send(e) {
    e.preventDefault();
    var data = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      subject: form.elements.subject.value.trim(),
      message: form.elements.message.value.trim()
    };
    if (!data.name || !data.email || !data.subject || !data.message) { setNote('fill in every box so i can write back', true); return; }
    if (!form.elements.email.checkValidity()) { setNote("that email doesn't look right", true); return; }
    if (form.elements.botcheck.checked) return;
    if (!cfg.contactKey) { setNote("the contact form isn't connected yet. try again soon", true); return; }

    sendBtn.disabled = true;
    sendBtn.textContent = 'sending…';
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: cfg.contactKey,
        from_name: 'salina website',
        subject: 'website: ' + data.subject,
        name: data.name,
        email: data.email,
        message: data.message
      })
    }).then(function (res) {
      return res.json().then(function (body) { if (!res.ok || !body.success) throw new Error(body.message || res.status); });
    }).then(function () {
      form.reset();
      form.hidden = true;
      done.hidden = false;
      done.querySelector('.received').focus();
    }).catch(function (err) {
      console.warn('contact form failed', err);
      setNote("that didn't send. try again in a moment", true);
    }).then(function () {
      sendBtn.disabled = false;
      sendBtn.textContent = 'send';
    });
  }

  // any link to me.html opens the pop-up instead
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="me.html"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    open();
  });

  window.openContact = open;
  if (document.body.hasAttribute('data-open-contact')) open();
})();
