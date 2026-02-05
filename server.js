import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { open } from 'sqlite';
import sqlite3 from 'sqlite3';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = 3000;
const SECRET = 'sua_chave_super_secreta'; // ideal usar process.env.SECRET

// Resolver __dirname no ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Banco de dados
const db = await open({
    filename: './database.db',
    driver: sqlite3.Database
});

// Criar tabela
try {
    await db.exec(`
        CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            senha TEXT NOT NULL,
            data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);
    console.log('✅ Tabela "usuarios" verificada/criada');
} catch (err) {
    console.error('❌ Erro ao criar tabela:', err.message);
}

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Rotas de páginas
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/cadastro', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'cadastro.html'));
});

// Rota de cadastro
app.post('/api/cadastro', async (req, res) => {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
        return res.status(400).json({ erro: 'Preencha todos os campos' });
    }

    try {
        const senhaCriptografada = bcrypt.hashSync(senha, 10);

        const result = await db.run(
            'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
            [nome, email, senhaCriptografada]
        );

        res.json({
            mensagem: 'Cadastrado com sucesso! Faça login agora.',
            id: result.lastID
        });
    } catch (err) {
        if (err.message.includes('UNIQUE')) {
            return res.status(400).json({ erro: 'Esse email já está cadastrado' });
        }
        res.status(500).json({ erro: 'Erro ao cadastrar' });
    }
});

// Rota de login
app.post('/api/login', async (req, res) => {
    const { email, senha } = req.body;

    try {
        const usuario = await db.get(
            'SELECT * FROM usuarios WHERE email = ?',
            [email]
        );

        if (!usuario) {
            return res.status(401).json({ erro: 'Email ou senha incorretos' });
        }

        const senhaCorreta = bcrypt.compareSync(senha, usuario.senha);
        if (!senhaCorreta) {
            return res.status(401).json({ erro: 'Email ou senha incorretos' });
        }

        const token = jwt.sign(
            {
                id: usuario.id,
                email: usuario.email,
                nome: usuario.nome
            },
            SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            token,
            id: usuario.id,
            nome: usuario.nome,
            email: usuario.email
        });
    } catch (err) {
        res.status(500).json({ erro: 'Erro no login' });
    }
});

// Fallback SPA
app.get(/^\/(?!api).*/, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
    console.log(`🔗 http://localhost:${PORT}`);
});
