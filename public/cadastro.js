document.addEventListener('DOMContentLoaded', function() {
    // Verifica se há email salvo do login
    const emailSalvo = localStorage.getItem('emailParaCadastro');
    if (emailSalvo) {
        document.getElementById('email').value = emailSalvo;
        localStorage.removeItem('emailParaCadastro');
    }
    
    // Verifica se há email na URL
    const urlParams = new URLSearchParams(window.location.search);
    const emailParam = urlParams.get('email');
    if (emailParam) {
        document.getElementById('email').value = decodeURIComponent(emailParam);
    }
});

document.getElementById("cadastroForm").addEventListener("submit", async function(event) {
    event.preventDefault();
    
    const nome = document.getElementById("nome").value;
    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;
    
    // Validação básica
    if (!nome || !email || !senha) {
        mostrarMensagem("Por favor, preencha todos os campos", "erro");
        return;
    }
    
    // Validação de email
    if (!validarEmail(email)) {
        mostrarMensagem("Por favor, insira um email válido", "erro");
        return;
    }
    
    // Validação de senha
    if (senha.length < 6) {
        mostrarMensagem("A senha deve ter pelo menos 6 caracteres", "erro");
        return;
    }
    
    // Mostra loading
    const botao = this.querySelector('button[type="submit"]');
    const textoOriginal = botao.textContent;
    botao.textContent = "Cadastrando...";
    botao.disabled = true;
    
    try {
        console.log("Enviando dados para cadastro...");
        
        // Envia requisição para a API
        const response = await fetch('/api/cadastro', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nome: nome,
                email: email,
                senha: senha
            })
        });
        
        const data = await response.json();
        console.log("Resposta da API:", data);
        
        if (response.ok) {
            // Cadastro bem-sucedido
            mostrarMensagem("🎉 Cadastro realizado com sucesso! Redirecionando para login...", "sucesso");
            
            // Aguarda 2 segundos e redireciona para login
            setTimeout(() => {
                window.location.href = "login.html";
            }, 2000);
            
        } else {
            // Cadastro falhou
            if (data.erro && data.erro.includes('já está cadastrado')) {
                mostrarMensagemComLogin("Este email já está cadastrado. Deseja fazer login?", email);
            } else {
                mostrarMensagem("Erro: " + (data.erro || 'Falha no cadastro'), "erro");
            }
        }
    } catch (error) {
        console.error('Erro ao cadastrar:', error);
        mostrarMensagem('Erro ao conectar com o servidor. Verifique se o servidor está rodando.', "erro");
    } finally {
        // Restaura o botão
        botao.textContent = textoOriginal;
        botao.disabled = false;
    }
});

// Função para validar email
function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Função para mostrar mensagem com opção de login
function mostrarMensagemComLogin(texto, email) {
    const mensagem = document.createElement('div');
    mensagem.id = 'mensagem-login-link';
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
        <button onclick="window.location.href='login.html?email=${encodeURIComponent(email)}'" style="
            background: var(--accent);
            color: white;
            border: none;
            padding: 8px 20px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
        ">Ir para Login</button>
    `;
    
    // Insere após o formulário
    const formulario = document.getElementById('cadastroForm');
    formulario.parentNode.insertBefore(mensagem, formulario.nextSibling);
}

// Função para mostrar mensagem simples
function mostrarMensagem(texto, tipo) {
    // Remove mensagens anteriores
    const mensagemAntiga = document.getElementById('mensagem-cadastro-simples');
    if (mensagemAntiga) mensagemAntiga.remove();
    
    // Cria nova mensagem
    const mensagem = document.createElement('div');
    mensagem.id = 'mensagem-cadastro-simples';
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
    const formulario = document.getElementById('cadastroForm');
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