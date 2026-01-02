from flask import Flask, render_template, request, jsonify, send_file
from flask_cors import CORS
from groq import Groq

import os
from dotenv import load_dotenv
import io
import base64
import requests
# Carregar variáveis de ambiente
load_dotenv()

app = Flask(__name__)
CORS(app)  # Permitir requisições do frontend

# Configurar APIs
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))
ELEVENLABS_API_KEY = os.getenv("ELEVENLABS_API_KEY")

# Rota principal - serve o frontend
@app.route('/')
def home():
    return render_template('index.html')

# Rota para chat com Groq
@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.json
        user_message = data.get('message', '')
        
        if not user_message:
            return jsonify({"error": "Mensagem vazia"}), 400
        
        # Chamar Groq API
        completion = groq_client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {
                    "role": "system",
                    "content": """Você é um assistente virtual amigável e prestativo. 
                    Responda de forma natural e concisa, como em uma conversa normal.
                    Seja útil e educativo. Mantenha respostas curtas (máximo 2 parágrafos)."""
                },
                {
                    "role": "user",
                    "content": user_message
                }
            ],
            temperature=0.7,
            max_tokens=300,
            top_p=1,
            stream=False
        )
        
        reply = completion.choices[0].message.content
        return jsonify({"reply": reply})
        
    except Exception as e:
        print(f"Erro no chat: {e}")
        return jsonify({"error": "Erro interno no servidor"}), 500

# Rota para gerar áudio com ElevenLabs
@app.route('/api/synthesize', methods=['POST'])
def synthesize():
    try:
        import requests
        import base64
        
        data = request.json
        text = data.get('text', '')[:1000]
        
        url = "https://api.elevenlabs.io/v1/text-to-speech/pFZP5JQG7iQjIQuC4Bku"
        
        headers = {
            "Accept": "audio/mpeg",
            "Content-Type": "application/json",
            "xi-api-key": os.getenv("ELEVENLABS_API_KEY")
        }
        
        data_json = {
            "text": text,
            "model_id": "eleven_monolingual_v1",
            "voice_settings": {
                "stability": 0.5,
                "similarity_boost": 0.75
            }
        }
        
        response = requests.post(url, json=data_json, headers=headers)
        
        if response.status_code == 200:
            audio_base64 = base64.b64encode(response.content).decode('utf-8')
            return jsonify({
                "audio": audio_base64,
                "format": "audio/mpeg"
            })
        else:
            return jsonify({"error": "Falha na geração de áudio"}), 500
            
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Rota alternativa usando requests (se elevenlabs library der problema)
@app.route('/api/synthesize-alt', methods=['POST'])
def synthesize_alt():
    try:
        import requests
        
        data = request.json
        text = data.get('text', '')[:1000]  # Limitar caracteres
        
        # URL da API ElevenLabs
        url = "https://api.elevenlabs.io/v1/text-to-speech/21m00Tcm4TlvDq8ikWAM"
        
        headers = {
            "Accept": "audio/mpeg",
            "Content-Type": "application/json",
            "xi-api-key": ELEVENLABS_API_KEY
        }
        
        data_json = {
            "text": text,
            "model_id": "eleven_turbo_v2",
            "voice_settings": {
                "stability": 0.5,
                "similarity_boost": 0.75
            }
        }
        
        response = requests.post(url, json=data_json, headers=headers)
        
        if response.status_code == 200:
            audio_base64 = base64.b64encode(response.content).decode('utf-8')
            return jsonify({
                "audio": audio_base64,
                "format": "audio/mpeg"
            })
        else:
            print(f"Erro ElevenLabs: {response.status_code}")
            return jsonify({
                "error": "Falha na geração de áudio",
                "text": text
            }), 500
            
    except Exception as e:
        print(f"Erro na síntese alternativa: {e}")
        return jsonify({"error": str(e)}), 500

# Rota de saúde do servidor
@app.route('/health')
def health():
    return jsonify({"status": "online", "service": "Chatbot Avatar API"})

if __name__ == '__main__':
    app.run(debug=True, port=5000)