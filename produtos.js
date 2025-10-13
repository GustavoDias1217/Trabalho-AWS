// produtos.js
// Exibe produtos e permite adicionar ao carrinho

function carregarProdutos() {
    const bodyProdutos = document.getElementById('bodyProdutos');
    if (!bodyProdutos) {
        console.warn('Elemento bodyProdutos não encontrado.');
        return;
    }
    fetch(LINK_PRODUTOS, { method: 'GET' })
        .then(response => {
            if (!response.ok) throw new Error('Erro ao carregar produtos');
            return response.json();
        })
        .then(raw => {
            console.log('Resposta bruta /produtos:', raw);
            let lista = [];
            // Se vier no formato { statusCode, body: 'json' }
            if (raw && typeof raw === 'object' && typeof raw.body === 'string') {
                try {
                    lista = JSON.parse(raw.body);
                } catch (e) {
                    console.error('Falha ao parsear body string:', e);
                    lista = [];
                }
            } else if (Array.isArray(raw)) {
                lista = raw;
            } else if (raw && typeof raw === 'object' && Array.isArray(raw.body)) {
                lista = raw.body;
            } else if (raw && typeof raw === 'object' && Array.isArray(raw.items)) {
                lista = raw.items;
            } else if (typeof raw === 'string') {
                try {
                    lista = JSON.parse(raw);
                } catch (e) {
                    console.error('Falha ao parsear string de resposta:', e);
                    lista = [];
                }
            }
            // Se ainda não for array, mas for objeto único, embrulha em array
            if (!Array.isArray(lista) && lista && typeof lista === 'object') {
                lista = [lista];
            }
            if (!Array.isArray(lista)) {
                throw new Error('Resposta inesperada da API (esperado array)');
            }
            let linhas = '';
            lista.forEach((produto, idx) => {
                // garante tipo de quantidade
                if (produto && produto.quantidade !== undefined) {
                    produto.quantidade = Number(produto.quantidade);
                }
                linhas += `<tr>
                    <td>${produto.codigo ?? ''}</td>
                    <td>${produto.nome ?? ''}</td>
                    <td>${produto.unidade ?? ''}</td>
                    <td>${produto.quantidade ?? ''}</td>
                    <td>${produto.codBarra ?? ''}</td>
                    <td><button class='btn' style='background:#FF9900;color:#232f3e;font-weight:bold;border-radius:20px;' onclick='adicionarAoCarrinhoProduto(${idx})'><i class='bi bi-cart-plus'></i> Adicionar</button></td>
                </tr>`;
            });
            bodyProdutos.innerHTML = linhas || `<tr><td colspan='6'>Nenhum produto cadastrado.</td></tr>`;
            window.listaProdutosAmazon = Array.isArray(lista) ? lista : [];
        })
        .catch(error => {
            alert('Erro ao carregar produtos: ' + error.message);
            document.getElementById('bodyProdutos').innerHTML = `<tr><td colspan='4'>Erro ao carregar produtos: ${error.message}</td></tr>`;
        });
}

function adicionarAoCarrinhoProduto(idx) {
    try {
        const produto = window.listaProdutosAmazon[idx];
        let carrinho = localStorage.getItem('carrinhoAmazon');
        carrinho = carrinho ? JSON.parse(carrinho) : [];
        carrinho.push({
            nome: produto.nome,
            unidade: produto.unidade,
            quantidade: produto.quantidade
        });
        localStorage.setItem('carrinhoAmazon', JSON.stringify(carrinho));
        alert('Produto adicionado ao carrinho!');
    } catch (e) {
        alert('Erro ao adicionar ao carrinho: ' + (e.message || e));
    }
}
