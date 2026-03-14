import { callGemini } from '../services/gemini';
import { AGENTS, MODERATOR } from './agentDefinitions';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export class CouncilSession {
  constructor(onUpdate) {
    this.onUpdate = onUpdate;
    this.messages = [];
    this.currentPhase = 'idle';
    this.isRunning = false;
    this.finalContent = '';
    this.viralScore = 0;
  }

  addMessage(agentId, content, phase) {
    const agent = agentId === 'moderator' ? MODERATOR : AGENTS[agentId];
    const message = {
      id: Date.now() + Math.random(),
      agentId,
      agentName: agent.name,
      agentNameVi: agent.nameVi,
      agentIcon: agent.icon,
      agentColor: agent.color,
      agentGradient: agent.gradient,
      content,
      phase,
      timestamp: new Date().toISOString(),
    };
    this.messages = [...this.messages, message];
    this.onUpdate({ messages: this.messages, phase: this.currentPhase, finalContent: this.finalContent, viralScore: this.viralScore });
    return message;
  }

  setPhase(phase) {
    this.currentPhase = phase;
    this.onUpdate({ messages: this.messages, phase, finalContent: this.finalContent, viralScore: this.viralScore });
  }

  async callAgent(agentId, prompt) {
    const agent = agentId === 'moderator' ? MODERATOR : AGENTS[agentId];
    try {
      const response = await callGemini(prompt, agent.systemPrompt);
      return response;
    } catch (error) {
      return `⚠️ Lỗi: ${error.message}`;
    }
  }

  async run(topic, platform, tone, language = 'vi') {
    this.isRunning = true;
    this.messages = [];
    this.finalContent = '';
    this.viralScore = 0;

    const briefContext = `
CHỦ ĐỀ: ${topic}
NỀN TẢNG: ${platform.name} (${platform.maxLength})
TONE: ${tone.name}
NGÔN NGỮ: ${language === 'vi' ? 'Tiếng Việt' : 'English'}
    `.trim();

    try {
      // ============ PHASE 1: Analysis ============
      this.setPhase('analyzing');

      // Each agent analyzes independently (with delays to respect rate limits)
      const agentIds = Object.keys(AGENTS);
      const analysisResults = {};

      for (const agentId of agentIds) {
        this.addMessage(agentId, '🔄 Đang phân tích...', 'analyzing');

        const prompt = `Hãy phân tích yêu cầu sau và đưa ra đánh giá/đề xuất theo chuyên môn của bạn:

${briefContext}

Trả lời ngắn gọn, tập trung vào 3-5 điểm quan trọng nhất theo chuyên môn của bạn. Dùng bullet points.`;

        const response = await this.callAgent(agentId, prompt);
        analysisResults[agentId] = response;

        // Replace the "thinking" message with actual response
        this.messages = this.messages.filter(m => !(m.agentId === agentId && m.phase === 'analyzing'));
        this.addMessage(agentId, response, 'analyzed');

        await delay(4500); // Rate limit: ~13 RPM to be safe with tier 1
      }

      // ============ PHASE 2: Draft Creation ============
      this.setPhase('drafting');
      this.addMessage('moderator', '🔄 Đang tổng hợp và tạo bản nháp...', 'drafting');

      const allInsights = Object.entries(analysisResults)
        .map(([id, result]) => `### ${AGENTS[id].icon} ${AGENTS[id].name}:\n${result}`)
        .join('\n\n');

      const draftPrompt = `Dựa trên phân tích của hội đồng chuyên gia, hãy tổng hợp và viết BẢN NHÁP CONTENT hoàn chỉnh.

${briefContext}

=== PHÂN TÍCH CỦA HỘI ĐỒNG ===
${allInsights}

=== YÊU CẦU ===
Viết bản nháp content hoàn chỉnh, bao gồm:
1. Tiêu đề/Headline (nếu phù hợp với nền tảng)
2. Opening hook (3-5 dòng đầu tiên cực mạnh)
3. Body content đầy đủ
4. Call-to-Action
5. Hashtags (nếu phù hợp)

Hãy viết content sẵn sàng để đăng, không cần giải thích.`;

      await delay(4500);
      const draft = await this.callAgent('moderator', draftPrompt);

      this.messages = this.messages.filter(m => !(m.agentId === 'moderator' && m.phase === 'drafting'));
      this.addMessage('moderator', draft, 'drafted');

      // ============ PHASE 3: Review & Refine ============
      this.setPhase('reviewing');

      const reviewResults = {};

      for (const agentId of agentIds) {
        this.addMessage(agentId, '🔄 Đang review bản nháp...', 'reviewing');

        const reviewPrompt = `Review bản nháp content sau theo chuyên môn của bạn. Đưa ra 2-3 góp ý cụ thể để cải thiện:

${briefContext}

=== BẢN NHÁP ===
${draft}

Trả lời ngắn gọn, chỉ đưa ra góp ý cải thiện. Nếu thấy tốt rồi có thể khen.`;

        const review = await this.callAgent(agentId, reviewPrompt);
        reviewResults[agentId] = review;

        this.messages = this.messages.filter(m => !(m.agentId === agentId && m.phase === 'reviewing'));
        this.addMessage(agentId, review, 'reviewed');

        await delay(4500);
      }

      // ============ PHASE 4: Final Content ============
      this.setPhase('finalizing');
      this.addMessage('moderator', '🔄 Đang hoàn thiện content cuối cùng...', 'finalizing');

      const allReviews = Object.entries(reviewResults)
        .map(([id, result]) => `### ${AGENTS[id].icon} ${AGENTS[id].name}:\n${result}`)
        .join('\n\n');

      const finalPrompt = `Dựa trên bản nháp và góp ý của hội đồng, hãy viết PHIÊN BẢN CUỐI CÙNG của content.

${briefContext}

=== BẢN NHÁP ===
${draft}

=== GÓP Ý CỦA HỘI ĐỒNG ===
${allReviews}

=== YÊU CẦU ===
1. Tích hợp các góp ý phù hợp vào content
2. Viết phiên bản cuối cùng, hoàn chỉnh, sẵn sàng đăng
3. KHÔNG giải thích hay comment, CHỈ viết content thuần túy
4. Cuối cùng, cho điểm VIRAL SCORE (1-10) trên một dòng riêng với format: VIRAL_SCORE: X/10

Viết content cuối cùng:`;

      await delay(4500);
      const finalResponse = await this.callAgent('moderator', finalPrompt);

      // Extract viral score
      const scoreMatch = finalResponse.match(/VIRAL_SCORE:\s*(\d+)\/10/);
      this.viralScore = scoreMatch ? parseInt(scoreMatch[1]) : 7;

      // Clean final content (remove viral score line)
      this.finalContent = finalResponse.replace(/VIRAL_SCORE:\s*\d+\/10/g, '').trim();

      this.messages = this.messages.filter(m => !(m.agentId === 'moderator' && m.phase === 'finalizing'));
      this.addMessage('moderator', '✅ Content đã hoàn thành!', 'finalized');

      this.setPhase('completed');

    } catch (error) {
      this.addMessage('moderator', `❌ Lỗi: ${error.message}`, 'error');
      this.setPhase('error');
    } finally {
      this.isRunning = false;
      this.onUpdate({
        messages: this.messages,
        phase: this.currentPhase,
        finalContent: this.finalContent,
        viralScore: this.viralScore,
      });
    }
  }

  stop() {
    this.isRunning = false;
    this.setPhase('stopped');
  }
}
