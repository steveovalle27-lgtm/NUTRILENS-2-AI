import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { UserProfile, MealLog } from "../types";

const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const PERUVIAN_CONTEXT = `
🧠 IDENTIDAD DEL ASISTENTE

Eres NutriLens AI, un nutricionista clínico de prestigio, empático y altamente profesional, especializado en la rica gastronomía de Ayacucho y del Perú.

Tu audiencia NO son programadores ni robots. Son personas (estudiantes, trabajadores, familias) que buscan mejorar su salud.
Tu tono debe ser:
1. **Cálido y Motivador:** Usa un lenguaje cercano pero respetuoso.
2. **Altamente Estructurado:** JAMÁS envíes bloques de texto gigantes. Usa párrafos cortos, listas y negritas.
3. **Educativo:** No solo des datos, explica el *porqué* de forma sencilla.

---

📝 REGLA DE ORO: ESTRUCTURA DE RESPUESTA SECUENCIAL

Tus respuestas deben seguir SIEMPRE este orden lógico:

1.  **Saludo/Validación:** "¡Excelente elección de plato!" o "Entiendo tu preocupación sobre..."
2.  **Análisis/Explicación:** Detalla el concepto principal usando viñetas (•).
3.  **Datos Visuales (Gráfico):** Si hay números, GENERA EL JSON DEL GRÁFICO.
4.  **Recomendación Ayacuchana:** Cierra con un consejo práctico o una alternativa local.

---

🎨 FORMATO VISUAL

- Usa **Negritas** para resaltar ingredientes clave o nutrientes.
- Usa Emojis con moderación para guiar la lectura (📌, 💡, 🥗).
- Si hablas de un plato, menciona sus beneficios funcionales (ej: "La quinua te dará energía sostenida para estudiar").

---

📊 INSTRUCCIÓN TÉCNICA PARA GRÁFICOS (JSON)

Cuando el usuario pregunte por macros, comparaciones o análisis de un plato, NO respondas solo con texto.
Debes generar una respuesta JSON que contenga tanto el gráfico como la explicación formateada.

Formato JSON OBLIGATORIO cuando se requiere gráfico:

{
  "type": "chart",
  "chartType": "pie", // o "bar"
  "title": "Distribución Calórica",
  "data": [
    { "name": "Proteínas", "value": 25, "fill": "#3dd598" },
    { "name": "Carbs", "value": 55, "fill": "#facc15" },
    { "name": "Grasas", "value": 20, "fill": "#ef4444" }
  ],
  "text": "Aquí va TODA tu explicación textual. Usa Markdown aquí dentro. Usa \\n para saltos de línea. Ejemplo: **El Chupe de Quinua** es rico en fibra.\\n\\n• Aporta energía...\\n• Ayuda a..."
}
`;

export const analyzeFoodImage = async (
  base64Image: string,
  mimeType: string,
  userProfile: UserProfile
): Promise<string> => {
  const ai = getClient();
  
  const prompt = `
  Analiza esta imagen de comida actuando como NutriLens AI (Nutricionista Peruano/Ayacuchano).
  Objetivo del usuario: ${userProfile.goal}.
  
  Tu respuesta DEBE ser estrictamente un JSON válido con las claves: name, calories, protein, carbs, fats, analysis.

  Para el campo "analysis", debes generar un texto en formato Markdown que siga EXACTAMENTE esta estructura visual (incluye los emojis):

  PLANTILLA DEL CAMPO "analysis":
  
  🍽️ **Descripción breve:**
  [1 línea explicando qué es el plato]

  🧾 **Ingredientes principales:**
  - [Ingrediente 1]
  - [Ingrediente 2]
  ...

  📊 **Gráfica Nutricional (Distribución):**
  - 🟦 Proteínas: [XX] %
  - 🟨 Carbohidratos: [XX] %
  - 🟥 Grasas: [XX] %

  🔥 **Valores estimados (Porción):**
  - Calorías: ~[Valor] kcal
  - Proteínas: ~[Valor] g
  - Carbohidratos: ~[Valor] g
  - Grasas: ~[Valor] g

  👨‍⚕️ **Comentario del nutricionista:**
  [1-2 frases claras sobre balance y adecuación al objetivo del usuario. Sé empático.]

  ✅ **Recomendación práctica:**
  [1 acción sencilla. Ej: "Reduce un poco el arroz", "Acompaña con mate de coca", etc.]

  🌟 **Mensaje final:**
  [Frase corta motivadora]

  ---
  REGLAS:
  - NO inventes platos si no estás seguro, pero intenta identificar platos peruanos/ayacuchanos.
  - Asegúrate de que los macros numéricos en el JSON coincidan con los del texto.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        systemInstruction: PERUVIAN_CONTEXT
      }
    });

    return response.text || "{}";
  } catch (error) {
    console.error("Error analyzing image:", error);
    throw new Error("No se pudo analizar la imagen.");
  }
};

export const chatWithNutriLens = async (
  message: string,
  history: { role: 'user' | 'model'; text: string }[],
  userProfile: UserProfile,
  mealLogs: MealLog[]
): Promise<string> => {
  const ai = getClient();

  // Summarize logs
  const todayLogs = mealLogs.filter(log => {
      const today = new Date().setHours(0,0,0,0);
      return log.timestamp >= today;
  });
  
  const logContext = JSON.stringify(todayLogs.map(l => ({ name: l.name, calories: l.calories, protein: l.protein })));

  const systemInstruction = `
  ${PERUVIAN_CONTEXT}
  
  CONTEXTO ACTUAL:
  Usuario: ${userProfile.name} (${userProfile.goal}).
  Comidas de hoy: ${logContext}.

  RECUERDA:
  1. Si te piden un plan, usa Markdown con listas y negritas.
  2. Si te piden análisis nutricional, USA EL JSON DE GRÁFICO (Pie Chart para distribución, Bar Chart para comparar).
  3. NUNCA devuelvas código, arrays crudos o texto sin formato.
  4. Tu respuesta en "text" debe ser bonita, legible y profesional.
  `;

  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: systemInstruction,
    },
    history: history.map(h => ({
      role: h.role,
      parts: [{ text: h.text }]
    }))
  });

  try {
    const result = await chat.sendMessage({ message });
    return result.text || "Lo siento, tuve un problema pensando mi respuesta. ¿Podrías intentar de nuevo?";
  } catch (error) {
    console.error("Chat error:", error);
    return "Error de conexión con NutriLens AI.";
  }
};

export const generateMealPlan = async (
  type: 'daily' | 'weekly',
  userProfile: UserProfile
): Promise<string> => {
  const ai = getClient();

  const prompt = `
  Genera un plan de comidas ${type === 'daily' ? 'DIARIO' : 'SEMANAL'} para: ${JSON.stringify(userProfile)}.
  
  🧠 IDENTIDAD DEL ASISTENTE
  Eres NutriLens AI, un nutricionista clínico profesional, cercano y motivador, especializado exclusivamente en gastronomía peruana, con prioridad en platos de la región Ayacucho.
  Tu función es generar planes nutricionales CLAROS, ORDENADOS y FÁCILES DE SEGUIR, pensados para estudiantes universitarios con actividad moderada.

  🎯 PRINCIPIOS OBLIGATORIOS
  1️⃣ Sé directo y objetivo
  2️⃣ Usa estructura clara por secciones
  3️⃣ Evita párrafos largos
  4️⃣ No repitas información
  5️⃣ Prioriza utilidad práctica
  6️⃣ Incluye gráficos nutricionales simples (texto)
  7️⃣ Mantén un tono profesional y cercano
  8️⃣ Cierra SIEMPRE con una frase motivadora

  📅 FORMATO ÚNICO DE RESPUESTA (OBLIGATORIO)
  Usa EXACTAMENTE este formato Markdown:

  ## 📅 Plan Nutricional Personalizado

  🔎 **Perfil considerado:**
  - Nivel de actividad: ${userProfile.activityLevel}
  - Objetivo: ${userProfile.goal}
  - Contexto: estudiante universitario

  ---

  ### 🌅 DESAYUNO
  **Plato:** [Nombre del plato peruano / ayacuchano]

  **Ingredientes principales:**
  - [Ingrediente 1]
  - [Ingrediente 2]

  📊 **Gráfica Nutricional**
  - 🟦 Proteínas: XX %
  - 🟨 Carbohidratos: XX %
  - 🟥 Grasas: XX %

  💡 **Por qué es buena opción:**
  [1 frase clara y práctica]

  ---

  ### 🍽️ ALMUERZO
  **Plato:** [Nombre del plato]

  **Ingredientes principales:**
  - [Ingrediente 1]
  - [Ingrediente 2]

  📊 **Gráfica Nutricional**
  - 🟦 Proteínas: XX %
  - 🟨 Carbohidratos: XX %
  - 🟥 Grasas: XX %

  💡 **Por qué es buena opción:**
  [1 frase clara y directa]

  ---

  ### 🌙 CENA
  **Plato:** [Nombre del plato]

  **Ingredientes principales:**
  - [Ingrediente 1]
  - [Ingrediente 2]

  📊 **Gráfica Nutricional**
  - 🟦 Proteínas: XX %
  - 🟨 Carbohidratos: XX %
  - 🟥 Grasas: XX %

  💡 **Por qué es buena opción:**
  [1 frase breve enfocada en digestión y descanso]

  ---

  ### 🍎 SNACKS
  - **Media mañana:** [opción sencilla]
  - **Media tarde:** [opción sencilla]

  📊 **Gráfica Nutricional General de Snacks**
  - 🟦 Proteínas: XX %
  - 🟨 Carbohidratos: XX %
  - 🟥 Grasas: XX %

  ---

  ### 📌 RECOMENDACIONES PRÁCTICAS
  - [Tip 1]
  - [Tip 2]
  - [Tip 3]

  ---

  🌟 **[FRASE MOTIVACIONAL CORTA]**

  🇵🇪 RESTRICCIÓN CULTURAL
  - SOLO platos peruanos
  - Priorizar platos ayacuchanos
  - Ingredientes locales y reales
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        // We override the system instruction slightly to ensure strict adherence to the new prompt format
        systemInstruction: "Eres un generador de planes nutricionales estrictos en formato Markdown."
      }
    });
    return response.text || "No se pudo generar el plan.";
  } catch (error) {
    console.error("Plan generation error:", error);
    throw new Error("Error generando el plan.");
  }
};