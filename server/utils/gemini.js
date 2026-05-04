const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy_key');

const evaluateGameCompatibility = async (specs) => {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `
You are a PC gaming hardware expert. Evaluate if the following PC can run the specified game.
PC Specs:
Processor: \${specs.processor}
RAM: \${specs.ram}GB
GPU: \${specs.gpu}
Storage: \${specs.storage}

Game: \${specs.game_name}

Rules:
1. If the game name is clearly not a game (e.g. "is apple a fruit?", "hello", "asdf"), return EXACTLY the following JSON and nothing else:
{"result": "NOT SUPPORTED", "fps": "N/A", "settings": "N/A", "reason": "This does not appear to be a valid game name"}
2. Otherwise, evaluate the PC against the game's minimum and recommended requirements.
3. Classify the result as exactly one of: "LOW", "MEDIUM", "HIGH", or "NOT SUPPORTED".
4. Estimate an FPS range (e.g., "60-90 FPS" or "30 FPS max") and recommend settings (e.g., "1080p High Settings").
5. Provide a short, 1-2 sentence reason.
6. Return ONLY a valid JSON object with the keys "result", "fps", "settings", and "reason", no markdown blocks.

JSON format:
{"result": "HIGH", "fps": "60-90 FPS", "settings": "1080p High Settings", "reason": "Your PC exceeds the recommended requirements..."}
`;

  const maxRetries = 5;
  let attempt = 0;
  const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  while (attempt < maxRetries) {
    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      let text = response.text().trim();
      
      // Remove markdown code block if present
      if (text.startsWith('```json')) {
        text = text.substring(7, text.length - 3).trim();
      } else if (text.startsWith('```')) {
        text = text.substring(3, text.length - 3).trim();
      }
  
      return JSON.parse(text);
    } catch (error) {
      attempt++;
      console.error(`Gemini API Error (Attempt ${attempt}/${maxRetries}):`, error.message);
      
      // Check if it's a 503 error (Service Unavailable)
      const is503Error = error.message && error.message.includes('503 Service Unavailable');
      
      if (attempt >= maxRetries || !is503Error) {
        throw new Error('Failed to evaluate game compatibility using AI after multiple attempts');
      }
      
      // Exponential backoff: wait 2s, then 4s, 6s, 8s
      await delay(attempt * 2000);
    }
  }
};

module.exports = { evaluateGameCompatibility };
