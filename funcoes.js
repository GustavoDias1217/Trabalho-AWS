/**
 * Limpa os campos de entrada de dados para adicionar um novo produto.
 */
function novo() {
    const codigo = document.getElementById('codigo');
    const nome = document.getElementById('nome');
    const unidade = document.getElementById('unidade');
    const quantidade = document.getElementById('quantidade');
    const codBarra = document.getElementById('codBarra');
    if (codigo) codigo.value = '';
    if (nome) nome.value = '';
    if (unidade) unidade.value = '';
    if (quantidade) quantidade.value = '';
    if (codBarra) codBarra.value = '';
}
/**
 * Verifica se os campos obrigatórios estão preenchidos.
 * @returns {boolean} true se os campos obrigatórios estiverem preenchidos, caso contrário, retorna false.
 */
function verificarCamposObrigatorios() {
    const nome = document.getElementById('nome').value;
    const unidade = document.getElementById('unidade').value;
    const quantidade = document.getElementById('quantidade').value;

    if (!nome || !unidade || !quantidade) {
        alert('Por favor, preencha todos os campos obrigatórios.');
        return false;
    }

    return true;
}
/**
 * Salva ou atualiza um produto na lista de produtos.
 */
function salvar() {
    if (!verificarCamposObrigatorios()) {
        return;
    }

    const codigo = document.getElementById('codigo') ? document.getElementById('codigo').value : '';
    const nome = document.getElementById('nome') ? document.getElementById('nome').value : '';
    const unidade = document.getElementById('unidade') ? document.getElementById('unidade').value : '';
    // Garante que quantidade seja enviada como número (DynamoDB atributo N)
    const quantidadeVal = document.getElementById('quantidade') ? document.getElementById('quantidade').value : '';
    const quantidade = quantidadeVal === '' ? '' : Number(quantidadeVal);
    const codBarra = document.getElementById('codBarra') ? document.getElementById('codBarra').value : '';

    let produto = {
        nome,
        unidade,
        quantidade, // agora numérico
        codBarra: codBarra || `${Date.now()}${Math.floor(Math.random() * 1000)}`
    };

    if (codigo !== '') {
        produto.codigo = parseInt(codigo);
    }

    const method = codigo !== '' ? 'PUT' : 'POST';
    fetch(LINK_PRODUTOS, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(produto)
    })
    .then(response => {
        if (!response.ok) throw new Error('Erro ao salvar produto');
        return response.json();
    })
    .then((data) => {
        // Se o backend retornar o produto salvo, preenche o campo código
        if (data && data.produtoSalvo && data.produtoSalvo.codigo) {
            const codigoInput = document.getElementById('codigo');
            if (codigoInput) codigoInput.value = data.produtoSalvo.codigo;
            alert('Produto criado com sucesso!');
        } else if (data && data.codigo) {
            // PUT simples retorna o objeto
            alert('Produto atualizado com sucesso!');
        }
        carregarLista();
        novo();
    })
    .catch(error => {
        alert('Erro ao salvar produto: ' + error.message);
    });
}
/**
 * Preenche os campos de entrada de dados com as informações de um produto para permitir a edição.
 * @param {number} codigo - O código do produto a ser editado.
 */
function editar(codigo) {
    // Redireciona para a página de cadastro passando o código do produto como parâmetro na URL
    window.location.href = `Cadastro.html?codigo=${codigo}`;
}
/**
 * Exclui um produto da lista com base em seu código.
 * @param {number} codigo - O código do produto a ser excluído.
 */
function excluirProd(codigo) {
    fetch(LINK_PRODUTOS, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo: parseInt(codigo) })
    })
    .then(response => {
        if (!response.ok) throw new Error('Erro ao excluir produto');
        return response.json();
    })
    .then(() => {
        alert('Produto excluído com sucesso!');
        carregarLista();
    })
    .catch(error => {
        alert('Erro ao excluir produto: ' + error.message);
    });
}
/**
 * Verifica a quantidade de um produto e atualiza seu estado de coleta.
 * @param {number} codigo - O código do produto a ser verificado.
 */
function verificarQuantidade(codigo) {
    const produto = controladorProduto.getProduto(codigo);
    const tdQuantidade = document.getElementById(`tdQuantidade_${codigo}`);
    const tdCheckbox = document.getElementById(`tdCheckbox_${codigo}`);

    if (produto && tdQuantidade && tdCheckbox) {
        const quantidadeComprada = parseInt(tdQuantidade.value);
        const quantidadeNecessaria = parseInt(produto.quantidade);

        tdCheckbox.checked = quantidadeComprada >= quantidadeNecessaria;

        produto.coletado = quantidadeComprada >= quantidadeNecessaria;
        salvarListaCompras();

        if (quantidadeComprada >= quantidadeNecessaria) {
            tdQuantidade.parentNode.parentNode.classList.add('coletado');
        } else {
            tdQuantidade.parentNode.parentNode.classList.remove('coletado');
        }

        verificarTodosColetados(); // Verifica se todos os produtos estão coletados para habilitar o botão "Enviar"
    }
}
/**
 * Carrega a lista de produtos e exibe na tabela.
 */
function carregarLista() {
    const bodyLista = document.getElementById('bodyLista');
    if (!bodyLista) {
        console.warn('Elemento bodyLista não encontrado na página.');
        return;
    }
    fetch(LINK_PRODUTOS, { method: 'GET' })
        .then(response => {
            if (!response.ok) throw new Error('Erro ao carregar produtos');
            return response.json();
        })
        .then(raw => {
            console.log('Resposta bruta /produtos (Lista):', raw);
            let lista = raw;
            if (raw && typeof raw === 'object') {
                if (typeof raw.body === 'string') {
                    try { lista = JSON.parse(raw.body); } catch (e) { console.error('Falha ao parsear body string:', e); }
                } else if (Array.isArray(raw.body)) {
                    lista = raw.body;
                } else if (Array.isArray(raw.items)) {
                    lista = raw.items;
                }
            } else if (typeof raw === 'string') {
                try { lista = JSON.parse(raw); } catch (e) { console.error('Falha ao parsear string de resposta:', e); }
            }
            if (!Array.isArray(lista) && lista && typeof lista === 'object') {
                lista = [lista];
            }
            if (!Array.isArray(lista)) throw new Error('Resposta inesperada da API (esperado array)');
            let linhas = '';
            lista.forEach((produto) => {
                const { codigo, nome, unidade, quantidade, coletado } = produto;
                const tdQuantidadeId = `tdQuantidade_${codigo}`;
                const tdCheckboxId = `tdCheckbox_${codigo}`;
                const coletadoChecked = coletado ? 'checked' : '';
                linhas += `<tr>
                    <td>${codigo ?? ''}</td>
                    <td>${nome ?? ''}</td>
                    <td>${unidade ?? ''}</td>
                    <td>${quantidade ?? ''}</td>
                    <td><input class="col-3" type="number" id="${tdQuantidadeId}" onchange="verificarQuantidade(${codigo})"></td>
                    <td><input type="checkbox" style="cursor:default;" id="${tdCheckboxId}" onchange="marcarColetado(${codigo})" disabled ${coletadoChecked}></td>
                    <td>
                        <button class="btn" style="width:1px;" onclick="editar(${codigo})"><i class="bi bi-pencil"></i></button>
                        <button class="btn" style="width:1px;" onclick="excluirProd(${codigo})"><i class="bi bi-trash"></i></button>
                    </td>
                </tr>`;
            });
            bodyLista.innerHTML = linhas;
            verificarTodosColetados();
        })
        .catch(error => {
            alert('Erro ao carregar produtos: ' + error.message);
            bodyLista.innerHTML = `<tr><td colspan='7'>Erro ao carregar produtos: ${error.message}</td></tr>`;
        });
}
/**
 * Salva a lista de produtos no armazenamento local.
 */
function salvarListaCompras() {
    // Removido: agora o carrinho é gerenciado por carrinho.js
}
/**
 * Marca um produto como coletado ou não.
 * @param {number} codigo - O código do produto a ser marcado como coletado ou não coletado.
 */
function marcarColetado(codigo) {
    // Removido: agora o carrinho é gerenciado por carrinho.js
}
/**
 * Verifica se todos os produtos estão coletados e habilita/desabilita o botão "Enviar".
 */
function verificarTodosColetados() {
    // Removido: agora o carrinho é gerenciado por carrinho.js
}