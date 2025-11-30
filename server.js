import dotenv from "dotenv";
dotenv.config();
 // Carga las variables del .env

import express from 'express';
import bodyParser from 'body-parser';
import { GoogleGenAI } from "@google/genai";
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Configuración para usar __dirname en módulos ES
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// --- 1. CONFIGURACIÓN DE GEMINI ---
const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_API_KEY,
});

// Inicializamos la conversación fuera de la función request
// Esto permite que el chatbot recuerde lo que se habló anteriormente
const chat = ai.chats.create({
    model: "gemini-2.5-flash",
    // Configuración para que actúe como un terapeuta o soporte emocional
    config: {
        systemInstruction: "Eres un chatbot de apoyo emocional. Responde de manera empática, calmada y de apoyo. Tu objetivo es escuchar y ofrecer perspectivas constructivas y de bienestar, siempre enfocándote en la salud mental y emocional. Mantén las respuestas concisas."
    }
});
console.log("ChatBot de Apoyo Emocional iniciado con Gemini.");


// --- 2. CONFIGURACIÓN DEL SERVIDOR EXPRESS ---
const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
// Servir el archivo HTML estático (asume que tu archivo HTML está en la misma carpeta)
app.use(express.static(__dirname));

// --- 3. RUTA API PARA EL CHAT ---
app.post('/chat', async (req, res) => {
    const userMessage = req.body.message;
    console.log(`Mensaje del usuario: ${userMessage}`);

    if (!userMessage) {
        return res.status(400).json({ error: 'Falta el mensaje del usuario.' });
    }

    try {
        // Enviar el mensaje al objeto chat para mantener la conversación
        const response = await chat.sendMessage({ message: userMessage });

        // Extracción del texto de la respuesta (usando el método seguro)
        const replyText = response?.text || "Lo siento, no pude procesar tu solicitud.";
        
        console.log(`Respuesta de Gemini: ${replyText.substring(0, 50)}...`);

        // Enviar la respuesta de vuelta al cliente
        res.json({ reply: replyText });

    } catch (error) {
        console.error("Error al comunicarse con Gemini:", error);
        res.status(500).json({ error: 'Error del servidor al contactar la IA.' });
    }
});


// --- 4. INICIAR SERVIDOR ---
app.listen(PORT, () => {
  console.log(`Servidor de ChatBot corriendo en http://localhost:${PORT}`);
  console.log(`Abre tu navegador y ve a http://localhost:${PORT}/index.html `);
});