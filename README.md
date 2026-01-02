# 🤖 Chatbot com Avatar Interativo

Um chatbot inteligente com avatar animado que responde por texto e **voz humana realista**, construído com Python.

## ✨ Funcionalidades

- 💬 **Chat inteligente** usando Groq API (modelo Llama 3.1)
- 🔊 **Voz humana** com ElevenLabs (text-to-speech)
- 🎭 **Avatar 2D animado** que reage em tempo real
- 🌐 **Interface web moderna** e responsiva
- ⚡ **Tempo real** sem necessidade de refresh

## 🛠️ Tecnologias

- **Backend:** Python + Flask
- **IA:** Groq API (Llama 3.1) + ElevenLabs API
- **Frontend:** HTML5, CSS3, JavaScript
- **Avatar:** Sprites PNG + CSS Animations

## 🚀 Como Executar

### 1. Pré-requisitos
```bash
Python 3.8+
Contas gratuitas em:
- Groq (https://console.groq.com)
- ElevenLabs (https://elevenlabs.io)
```

### 2. Instalação
```bash
# Clone o repositório
git clone https://github.com/seu-usuario/chatbot-avatar.git

# Entre na pasta
cd chatbot-avatar

# Instale dependências
pip install -r requirements.txt

# Configure as chaves de API
cp .env.example .env
# Edite .env com suas chaves
```

### 3. Configuração
Crie um arquivo `.env` com:
```env
GROQ_API_KEY=sua_chave_groq
ELEVENLABS_API_KEY=sua_chave_elevenlabs
```

### 4. Executar
```bash
python app.py
```
Acesse: http://localhost:5000

## 📁 Estrutura do Projeto
```
chatbot-avatar/
├── app.py                 # Backend Flask
├── requirements.txt       # Dependências Python
├── static/
│   ├── style.css         # Estilos
│   ├── script.js         # Lógica frontend
│   └── avatar/           # Sprites do avatar
└── templates/
    └── index.html        # Página principal
```

## 🔧 Customização

### Alterar modelo de IA
No `app.py`, linha ~30:
```python
model="llama-3.1-8b-instant"  # Troque para outro modelo Groq
```

### Alterar voz
No `app.py`, linha ~80:
```python
voice_id="21m00Tcm4TlvDq8ikWAM"  # ID da voz ElevenLabs
```

### Criar seu próprio avatar
Execute:
```bash
python create_avatars.py
```
Edite o script para personalizar cores e expressões.

## 🌐 Deploy

### Opção 1: Render (Recomendado)
1. Crie conta em [render.com](https://render.com)
2. Conecte seu repositório GitHub
3. Configure como "Web Service"
4. Adicione variáveis de ambiente (GROQ_API_KEY, ELEVENLABS_API_KEY)

### Opção 2: Railway
```bash
# Instale CLI do Railway
npm i -g @railway/cli

# Faça deploy
railway up
```

---