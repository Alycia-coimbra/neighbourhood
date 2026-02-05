document.getElementById("loginForm").addEventListener("submit", async function(event) {
    event.preventDefault();
    
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    
    // Validação básica
    if (!username || !password) {
        mostrarMensagem("Por favor, preencha todos os campos", "erro");
        return;
    }
    
    // Mostra loading
    const botao = this.querySelector('button[type="submit"]');
    const textoOriginal = botao.textContent;
    botao.textContent = "Entrando...";
    botao.disabled = true;
    
    try {
        console.log("Enviando dados para login...");
        
        // Envia requisição para a API
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: username,
                senha: password
            })
        });
        
        const data = await response.json();
        console.log("Resposta da API:", data);
        
        if (response.ok) {
            // Login bem-sucedido
            mostrarMensagem("Login realizado com sucesso! Redirecionando...", "sucesso");
            
            // Salva o token e informações do usuário
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify({
                nome: data.nome,
                email: data.email,
                id: data.id
            }));
            
            // Aguarda 2 segundos e redireciona
            setTimeout(() => {
                window.location.href = "index.html";
            }, 2000);
            
        } else {
            // Login falhou - verifica se é porque não tem cadastro
            if (data.erro && data.erro.includes('Email')) {
                mostrarMensagemComCadastro("Email não cadastrado. Deseja criar uma conta?", username);
            } else {
                mostrarMensagem("Erro: " + (data.erro || 'Credenciais inválidas'), "erro");
            }
        }
    } catch (error) {
        console.error('Erro ao fazer login:', error);
        mostrarMensagem('Erro ao conectar com o servidor. Verifique se o servidor está rodando.', "erro");
    } finally {
        // Restaura o botão
        botao.textContent = textoOriginal;
        botao.disabled = false;
    }
});

// Função para mostrar mensagem simples
function mostrarMensagem(texto, tipo) {
    // Remove mensagens anteriores
    const mensagemAntiga = document.getElementById('mensagem-login');
    if (mensagemAntiga) mensagemAntiga.remove();
    
    // Cria nova mensagem
    const mensagem = document.createElement('div');
    mensagem.id = 'mensagem-login';
    mensagem.textContent = texto;
    mensagem.style.cssText = `
        padding: 12px;
        margin: 15px 0;
        border-radius: 8px;
        font-size: 14px;
        text-align: center;
        animation: fadeIn 0.3s ease-in;
    `;
    
    if (tipo === 'erro') {
        mensagem.style.backgroundColor = 'rgba(255, 0, 0, 0.1)';
        mensagem.style.color = '#d32f2f';
        mensagem.style.border = '1px solid #ffcdd2';
    } else if (tipo === 'sucesso') {
        mensagem.style.backgroundColor = 'rgba(76, 175, 80, 0.1)';
        mensagem.style.color = '#2e7d32';
        mensagem.style.border = '1px solid #c8e6c9';
    }
    
    // Insere após o formulário
    const formulario = document.getElementById('loginForm');
    formulario.parentNode.insertBefore(mensagem, formulario.nextSibling);
    
    // Remove após 5 segundos (exceto para sucesso)
    if (tipo !== 'sucesso') {
        setTimeout(() => {
            if (mensagem.parentNode) {
                mensagem.remove();
            }
        }, 5000);
    }
}

// Função para mostrar mensagem com opção de cadastro
function mostrarMensagemComCadastro(texto, email) {
    // Remove mensagens anteriores
    const mensagemAntiga = document.getElementById('mensagem-cadastro');
    if (mensagemAntiga) mensagemAntiga.remove();
    
    // Cria mensagem com botão de cadastro
    const mensagem = document.createElement('div');
    mensagem.id = 'mensagem-cadastro';
    mensagem.style.cssText = `
        padding: 15px;
        margin: 20px 0;
        border-radius: 8px;
        background-color: rgba(122, 65, 255, 0.1);
        color: #5d34a7;
        border: 1px solid #d1c4e9;
        text-align: center;
        animation: fadeIn 0.3s ease-in;
    `;
    
    mensagem.innerHTML = `
        <p style="margin-bottom: 10px;">${texto}</p>
        <div style="display: flex; gap: 10px; justify-content: center;">
            <button id="btn-sim-cadastro" style="
                background: var(--accent);
                color: white;
                border: none;
                padding: 8px 20px;
                border-radius: 5px;
                cursor: pointer;
                font-size: 14px;
            ">Sim, criar conta</button>
            <button id="btn-nao-cadastro" style="
                background: #f5f5f5;
                color: #666;
                border: 1px solid #ddd;
                padding: 8px 20px;
                border-radius: 5px;
                cursor: pointer;
                font-size: 14px;
            ">Não, obrigado</button>
        </div>
    `;
    
    // Insere após o formulário
    const formulario = document.getElementById('loginForm');
    formulario.parentNode.insertBefore(mensagem, formulario.nextSibling);
    
    // Adiciona eventos aos botões
    document.getElementById('btn-sim-cadastro').addEventListener('click', function() {
        // Redireciona para cadastro
        localStorage.setItem('emailParaCadastro', email);
        window.location.href = "cadastro.html?email=" + encodeURIComponent(email);
    });
    
    document.getElementById('btn-nao-cadastro').addEventListener('click', function() {
        mensagem.remove();
    });
}

// Link para cadastro
document.getElementById("cadastroLink").addEventListener("click", function(event) {
    event.preventDefault();
    window.location.href = "cadastro.html";
});