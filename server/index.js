const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
const port = 3000;

// Configuración básica
app.use(cors());
app.use(express.json());

// 1. Configurar la IA con tu clave secreta
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// 2. La ruta mágica: Aquí llegan los ingredientes
app.post('/api/recetas', async (req, res) => {
  try {
    const { ingredientes } = req.body; // Recibimos la lista: "tomate, huevo, pan"

    if (!ingredientes) {
      return res.status(400).json({ error: 'Por favor envía algunos ingredientes' });
    }

    // 3. El Prompt (Las instrucciones para la IA)
    // Le pedimos explícitamente JSON para que no nos cuente historias, solo datos.
    const prompt = `
      Eres un chef experto en cocina de aprovechamiento.
      Tengo estos ingredientes: ${ingredientes}.
      
      Crea 2 recetas creativas que usen principalmente estos ingredientes.
      Puedes asumir que tengo básicos como sal, aceite y pimienta.
      
      IMPORTANTE: Tu respuesta debe ser SOLO un objeto JSON válido (sin markdown, sin explicaciones extra) con esta estructura exacta:
      [
        {
          "nombre": "Nombre de la receta",
          "tiempo": "Tiempo estimado (ej: 15 min)",
          "dificultad": "Fácil/Media/Difícil",
          "ingredientes": ["lista", "de", "ingredientes"],
          "pasos": ["paso 1", "paso 2"]
        }
      ]
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    
    // Limpiamos el texto por si la IA añade comillas de código ```json ... ```
    const text = response.text().replace(/```json/g, '').replace(/```/g, '').trim();
    
    // Enviamos el JSON limpio al frontend
    res.json(JSON.parse(text));

  } catch (error) {
    console.error('Error al hablar con la IA:', error);
    res.status(500).json({ error: 'Hubo un error generando las recetas' });
  }
});

app.listen(port, () => {
  console.log(`Servidor cocinando en http://localhost:${port}`);
});