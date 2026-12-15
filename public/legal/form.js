// Formulário das páginas Excluir conta e Contato: envia o pedido para a equipe (painel → Denúncias).
(function () {
  var form = document.getElementById('req');
  if (!form) return;
  var msg = document.getElementById('req-msg');
  var button = form.querySelector('button[type=submit]');
  function show(text, ok) {
    msg.textContent = text;
    msg.className = 'msg ' + (ok ? 'ok' : 'err');
    msg.hidden = false;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = {
      kind: form.kind.value,
      name: form.name.value,
      email: form.email.value.trim(),
      message: form.message.value,
      website: form.website.value,
    };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)) {
      show('Informe um e-mail válido.', false);
      form.email.focus();
      return;
    }
    button.disabled = true;
    msg.hidden = true;
    fetch('/api/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(data),
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) {
          if (!res.ok) throw new Error(body.error || 'Não foi possível enviar agora. Tente de novo.');
        });
      })
      .then(function () {
        form.reset();
        show('Pedido enviado! Vamos responder no e-mail informado em até 15 dias.', true);
      })
      .catch(function (err) {
        show(err.message || 'Sem conexão. Verifique a internet e tente de novo.', false);
      })
      .then(function () {
        button.disabled = false;
      });
  });
})();
