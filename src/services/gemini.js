import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI = null;

export function initGemini(apiKey) {
  genAI = new GoogleGenerativeAI(apiKey);
}

export function isGeminiInitialized() {
  return genAI !== null;
}

export async function callGemini(prompt, systemInstruction, options = {}) {
  if (!genAI) {
    throw new Error('Gemini API chưa được khởi tạo. Vui lòng nhập API key.');
  }

  const model = genAI.getGenerativeModel({
    model: 'gemini-3.1-pro-preview',
    systemInstruction: systemInstruction,
    generationConfig: {
      temperature: options.temperature || 0.9,
      topP: options.topP || 0.95,
      maxOutputTokens: options.maxTokens || 4096,
    },
  });

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    if (error.message?.includes('429') || error.message?.includes('quota')) {
      throw new Error('Đã vượt quá giới hạn API. Vui lòng chờ một chút rồi thử lại.');
    }
    if (error.message?.includes('API_KEY')) {
      throw new Error('API key không hợp lệ. Vui lòng kiểm tra lại.');
    }
    throw new Error(`Lỗi Gemini API: ${error.message}`);
  }
}

export async function validateApiKey(apiKey) {
  try {
    const testAI = new GoogleGenerativeAI(apiKey);
    const model = testAI.getGenerativeModel({ model: 'gemini-3.1-pro-preview' });
    await model.generateContent('Say "ok"');
    return { valid: true };
  } catch (error) {
    return { valid: false, error: error.message };
  }
}
