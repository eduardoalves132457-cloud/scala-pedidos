// Configuração do banco (chave pública: só consegue chamar as funções que pedem código)
window.SUPA_URL = "https://zljddnjewhwsnhciuign.supabase.co";
window.SUPA_KEY = "sb_publishable_FTRDmveitZMHZpfjjP0tfA_upcWfKk5";

window.api = async function (fn, args) {
  const r = await fetch(SUPA_URL + "/rest/v1/rpc/" + fn, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPA_KEY,
    },
    body: JSON.stringify(args || {}),
  });
  const txt = await r.text();
  let data = null;
  try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
  if (!r.ok) {
    const msg = (data && data.message) || txt || ("Erro " + r.status);
    throw new Error(msg);
  }
  return data;
};

window.brl = (v) => "R$ " + Number(v).toFixed(2).replace(".", ",");
window.esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
window.hora = (iso) => new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
