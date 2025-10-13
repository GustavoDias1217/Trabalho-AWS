// carrinho.js
// Gerencia o carrinho de compras e integração com backend

let carrinho = [];

function carregarCarrinho() {
    const bodyCarrinho = document.getElementById('bodyCarrinho');
    const carrinhoLocal = localStorage.getItem('carrinhoAmazon');
    carrinho = carrinhoLocal ? JSON.parse(carrinhoLocal) : [];
    let linhas = '';
    try {
        carrinho.forEach((produto, idx) => {
            linhas += `<tr>
                <td>${produto.codigo ?? ''}</td>
                <td>${produto.nome ?? ''}</td>
                <td>${produto.unidade ?? ''}</td>
                <td><input type='number' min='1' value='${produto.quantidade ?? ''}' onchange='atualizarQuantidade(${idx}, this.value)' style='width:60px;'></td>
                <td>${produto.codBarra ?? ''}</td>
                <td><button class='btn' onclick='removerDoCarrinho(${idx})'><i class='bi bi-trash'></i></button></td>
            </tr>`;
        });
        bodyCarrinho.innerHTML = linhas;
    } catch (e) {
        alert('Erro ao carregar carrinho: ' + (e.message || e));
    }
    bodyCarrinho.innerHTML = linhas;
}

function adicionarAoCarrinho(produto) {
    carrinho.push(produto);
    localStorage.setItem('carrinhoAmazon', JSON.stringify(carrinho));
    alert('Produto adicionado ao carrinho!');
}

function removerDoCarrinho(idx) {
    try {
        carrinho.splice(idx, 1);
        localStorage.setItem('carrinhoAmazon', JSON.stringify(carrinho));
        carregarCarrinho();
        alert('Produto removido do carrinho!');
    } catch (e) {
        alert('Erro ao remover do carrinho: ' + (e.message || e));
    }
}

function atualizarQuantidade(idx, valor) {
    carrinho[idx].quantidade = parseInt(valor);
    localStorage.setItem('carrinhoAmazon', JSON.stringify(carrinho));
}

function finalizarCompra() {
    try {
        if (carrinho.length === 0) {
            alert('Carrinho vazio!');
            return;
        }
        const compra = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            produtos: carrinho
        };
        fetch(LINK_CHECKOUT, {
            method: 'POST',
            body: JSON.stringify(compra),
            headers: {
                'Content-Type': 'application/json',
            },
        })
        .then((response) => {
            if (!response.ok) throw new Error('Falha ao enviar a compra');
            return response.json();
        })
        .then((data) => {
            alert('Compra enviada com sucesso!');
            localStorage.removeItem('carrinhoAmazon');
            carregarCarrinho();
        })
        .catch((error) => {
            alert('Erro ao finalizar compra: ' + error.message);
        });
    } catch (e) {
        alert('Erro ao finalizar compra: ' + (e.message || e));
    }
}
