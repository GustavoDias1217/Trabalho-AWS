// API.js — Atualize este arquivo no frontend
// URLs reais do API Gateway
// Base de API fornecida pelo usuário para o recurso /dev/produtos
// Endpoints mapeados
// Produtos (GET/POST/PUT/DELETE) em /produtos
let API_BASE = "https://h2td48d4mk.execute-api.us-east-2.amazonaws.com/dev"; // valor padrão
let LINK_PRODUTOS = `${API_BASE}/produtos`;
// Carrinho/Checkout podem ser diferentes; mantenho os atuais até você confirmar.
let LINK_CARRINHO_GET = `${API_BASE}/carrinho`; // ajuste se necessário
let LINK_CARRINHO_POST = `${API_BASE}/carrinho`; // ajuste se necessário
let LINK_CARRINHO_DELETE = `${API_BASE}/carrinho`; // ajuste se necessário
let LINK_CHECKOUT = `${API_BASE}/checkout`; // ajuste se necessário

// Tenta carregar config.json para permitir trocar a base sem editar código
(async function loadApiConfig() {
  try {
    const resp = await fetch('config.json', { cache: 'no-store' });
    if (resp.ok) {
      const cfg = await resp.json();
      if (cfg && cfg.apiBase) {
        API_BASE = cfg.apiBase.replace(/\/$/, '');
        LINK_PRODUTOS = `${API_BASE}/produtos`;
        LINK_CARRINHO_GET = `${API_BASE}/carrinho`;
        LINK_CARRINHO_POST = `${API_BASE}/carrinho`;
        LINK_CARRINHO_DELETE = `${API_BASE}/carrinho`;
        LINK_CHECKOUT = `${API_BASE}/checkout`;
        console.log('API base atualizada via config.json:', API_BASE);
        // Recarrega listas se as funções já estiverem definidas
        if (typeof window !== 'undefined') {
          if (typeof window.carregarProdutos === 'function') {
            try { window.carregarProdutos(); } catch (e) { console.warn('Falha ao recarregar produtos após config:', e); }
          }
          if (typeof window.carregarLista === 'function') {
            try { window.carregarLista(); } catch (e) { console.warn('Falha ao recarregar lista após config:', e); }
          }
        }
      }
    }
  } catch (e) {
    console.warn('Não foi possível carregar config.json, usando API_BASE padrão.', e);
  }
})();

// enviar() ajustado para enviar tudo em uma única chamada POST /checkout
function enviar() {
  const confirmSend = window.confirm(
    "Você está prestes a enviar a lista para API. deseja continuar?"
  );
  if (!confirmSend) return;

  const listaProdutos = controladorProduto.getListaProduto();
  const compra = {
    id: Date.now().toString(),
    date: new Date().toISOString(),
    produtos: listaProdutos,
  };

  fetch(LINK_CHECKOUT, {
    method: "POST",
    body: JSON.stringify(compra),
    headers: {
      "Content-Type": "application/json",
    },
  })
    .then((response) => {
      if (!response.ok) throw new Error("Falha ao enviar a compra");
      return response.json();
    })
    .then((data) => {
      console.log("Compra enviada com sucesso!", data);
      controladorProduto.excluirLista();
      carregarLista();
      alert("Compra enviada com sucesso!");
    })
    .catch((error) => {
      console.error("Erro:", error);
      alert("Ocorreu um erro ao enviar. Ver console.");
    });
}
