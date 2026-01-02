// Configurações
let audioEnabled = true;
let conversationHistory = [];

// Estado do avatar
const AVATAR_STATES = {
    IDLE: 'idle',
    THINKING: 'thinking',
    SPEAKING: 'speaking'
};

// Atualizar estado do avatar
function updateAvatar(state, message = '') {
    const avatarContainer = document.getElementById('avatarContainer');
    const avatarImg = document.getElementById('avatarImg');
    const avatarStatus = document.getElementById('avatarStatus');
    
    // Reset classes
    avatarContainer.className = 'avatar-container';
    
    switch(state) {
        case AVATAR_STATES.IDLE:
            avatarContainer.classList.add('avatar-idle');
            avatarStatus.innerHTML = '<i class="fas fa-check-circle"></i> Online';
            avatarStatus.style.background = 'rgba(76, 201, 240, 0.2)';
            break;
            
        case AVATAR_STATES.THINKING:
            avatarContainer.classList.add('avatar-thinking');
            avatarStatus.innerHTML = '<i class="fas fa-cog fa-spin"></i> Pensando...';
            avatarStatus.style.background = 'rgba(255, 186, 8, 0.2)';
            break;
            
        case AVATAR_STATES.SPEAKING:
            avatarContainer.classList.add('avatar-speaking');
            avatarStatus.innerHTML = `<i class="fas fa-volume-up"></i> Falando: ${message.substring(0, 25)}...`;
            avatarStatus.style.background = 'rgba(247, 37, 133, 0.2)';
            break;
    }
}

// Adicionar mensagem ao chat
function addMessage(content, isUser = false) {
    const chatMessages = document.getElementById('chatMessages');
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user' : 'bot'}`;
    
    messageDiv.innerHTML = `
        <div class="message-header">
            <i class="fas ${isUser ? 'fa-user' : 'fa-robot'}"></i>
            ${isUser ? 'Você' : 'Assistente'}
            <span class="message-time">${time}</span>
        </div>
        <div class="message-content">${content}</div>
    `;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    // Salvar no histórico
    conversationHistory.push({
        role: isUser ? 'user' : 'assistant',
        content: content,
        timestamp: new Date().toISOString()
    });
}

// Enviar mensagem
async function sendMessage() {
    const input = document.getElementById('userInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Limpar input
    input.value = '';
    
    // Adicionar mensagem do usuário
    addMessage(message, true);
    
    // Avatar pensando
    updateAvatar(AVATAR_STATES.THINKING);
    
    try {
        // 1. Enviar para API Groq
        const chatResponse = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message: message })
        });
        
        const chatData = await chatResponse.json();
        
        if (chatData.error) {
            throw new Error(chatData.error);
        }
        
        const reply = chatData.reply;
        
        // 2. Adicionar resposta no chat
        addMessage(reply);
        
        // 3. Gerar e tocar áudio se habilitado
        if (audioEnabled && reply) {
            await playAudio(reply);
        } else {
            updateAvatar(AVATAR_STATES.IDLE);
        }
        
        // Atualizar status das APIs
        updateAPIStatus('groq', true);
        
    } catch (error) {
        console.error('Erro:', error);
        addMessage(`Desculpe, ocorreu um erro: ${error.message}. Tente novamente.`);
        updateAvatar(AVATAR_STATES.IDLE);
        updateAPIStatus('groq', false);
    }
}

// Reproduzir áudio
async function playAudio(text) {
    try {
        updateAvatar(AVATAR_STATES.SPEAKING, text);
        
        // Usar rota alternativa mais estável
        const audioResponse = await fetch('/api/synthesize-alt', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text: text.substring(0, 500) }) // Limitar texto
        });
        
        // 🔴 VERIFICAÇÃO CRÍTICA: A requisição HTTP foi bem-sucedida?
        if (!audioResponse.ok) {
            const errorText = await audioResponse.text();
            console.error('❌ Erro na API de áudio:', audioResponse.status, errorText);
            updateAvatar(AVATAR_STATES.IDLE);
            return; // Sai da função sem tentar processar o JSON
        }
        
        const audioData = await audioResponse.json();
        
        if (audioData.audio) {
            // Converter base64 para blob
            const audioBlob = base64ToBlob(audioData.audio, audioData.format || 'audio/mpeg');
            const audioUrl = URL.createObjectURL(audioBlob);
            
            const audioPlayer = document.getElementById('audioPlayer');
            audioPlayer.src = audioUrl;
            
            // Play e esperar término
            await audioPlayer.play();
            
            audioPlayer.onended = () => {
                updateAvatar(AVATAR_STATES.IDLE);
                updateAPIStatus('tts', true);
            };
            
            audioPlayer.onerror = () => {
                console.log('Erro ao reproduzir áudio');
                updateAvatar(AVATAR_STATES.IDLE);
                updateAPIStatus('tts', false);
            };
            
        } else {
            console.log('Resposta sem áudio, apenas texto:', audioData);
            updateAvatar(AVATAR_STATES.IDLE);
        }
        
    } catch (error) {
        console.error('Erro no áudio:', error);
        updateAvatar(AVATAR_STATES.IDLE);
        updateAPIStatus('tts', false);
    }
}
// Converter base64 para Blob
function base64ToBlob(base64, contentType = '') {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: contentType });
}

// Atualizar status das APIs na interface
function updateAPIStatus(api, isActive) {
    const element = document.getElementById(`${api}Status`);
    if (element) {
        element.classList.toggle('active', isActive);
    }
}

// Mute/Unmute
function toggleMute() {
    audioEnabled = !audioEnabled;
    const muteBtn = document.getElementById('muteBtn');
    
    if (audioEnabled) {
        muteBtn.innerHTML = '<i class="fas fa-volume-up"></i> Som';
        muteBtn.style.background = 'rgba(76, 201, 240, 0.3)';
    } else {
        muteBtn.innerHTML = '<i class="fas fa-volume-mute"></i> Mudo';
        muteBtn.style.background = 'rgba(239, 68, 68, 0.3)';
    }
}

// Reiniciar chat
function resetChat() {
    if (confirm('Tem certeza que deseja reiniciar a conversa?')) {
        const chatMessages = document.getElementById('chatMessages');
        chatMessages.innerHTML = `
            <div class="message bot">
                <div class="message-header">
                    <i class="fas fa-robot"></i> Assistente
                    <span class="message-time">Agora</span>
                </div>
                <div class="message-content">
                    Olá! Eu sou seu assistente virtual com IA. 
                    Como posso ajudar você hoje?
                </div>
            </div>
        `;
        
        conversationHistory = [];
        updateAvatar(AVATAR_STATES.IDLE);
    }
}

// Tecla Enter
function handleKeyPress(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

// Testar conexão com APIs
async function testAPIConnection() {
    try {
        const healthResponse = await fetch('/health');
        if (healthResponse.ok) {
            updateAPIStatus('groq', true);
        }
    } catch (error) {
        console.log('API offline');
    }
}

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    // Configurar input para foco automático
    document.getElementById('userInput').focus();
    
    // Testar APIs
    testAPIConnection();
    
    // Avatar inicial
    updateAvatar(AVATAR_STATES.IDLE);
    
    // Verificar se sprites existem
    const avatarImg = document.getElementById('avatarImg');
    avatarImg.onerror = function() {
        // Se não encontrar sprite, usar placeholder
        this.src = 'https://via.placeholder.com/200/4cc9f0/ffffff?text=AVATAR';
    };
});