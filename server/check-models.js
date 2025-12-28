// check_models.js
require('dotenv').config(); // Cargar tu clave del .env

const key = process.env.GEMINI_API_KEY;
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;

console.log("🔍 Consultando a Google qué modelos tienes disponibles...");

fetch(url)
  .then(response => response.json())
  .then(data => {
    if (data.error) {
      console.error("❌ Error de la API:", data.error.message);
    } else if (data.models) {
      console.log("✅ Modelos disponibles para tu cuenta:");
      console.log("--------------------------------------");
      // Filtramos solo los que sirven para generar contenido (generateContent)
      const modelosUtiles = data.models.filter(m => m.supportedGenerationMethods.includes("generateContent"));
      
      modelosUtiles.forEach(m => {
        // La API devuelve nombres como "models/gemini-pro", limpiamos el "models/"
        console.log(`Nombre para usar: "${m.name.replace('models/', '')}"`);
      });
      console.log("--------------------------------------");
      console.log("Copia uno de los nombres de arriba y úsalo en tu index.js");
    } else {
      console.log("⚠️ Respuesta extraña:", data);
    }
  })
  .catch(err => console.error("Error de conexión:", err));