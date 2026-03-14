import { useState } from 'react';
import { PLATFORMS, TONES } from '../agents/agentDefinitions';
import { Send, Sparkles, Loader2 } from 'lucide-react';

export default function ContentForm({ onSubmit, isRunning }) {
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState(PLATFORMS[0]);
  const [tone, setTone] = useState(TONES[0]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!topic.trim() || isRunning) return;
    onSubmit({ topic: topic.trim(), platform, tone });
  };

  return (
    <form className="content-form" onSubmit={handleSubmit}>
      <div className="form-section">
        <label className="form-label">
          <Sparkles size={16} />
          Chủ đề content
        </label>
        <textarea
          id="topic-input"
          className="form-textarea"
          placeholder="Ví dụ: Cách kiếm tiền online từ AI năm 2026, 5 sai lầm khi khởi nghiệp, Tại sao Gen Z nên đầu tư sớm..."
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          rows={3}
          disabled={isRunning}
        />
      </div>

      <div className="form-section">
        <label className="form-label">Nền tảng</label>
        <div className="platform-grid">
          {PLATFORMS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`platform-btn ${platform.id === p.id ? 'active' : ''}`}
              onClick={() => setPlatform(p)}
              disabled={isRunning}
            >
              <span className="platform-icon">{p.icon}</span>
              <span className="platform-name">{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="form-section">
        <label className="form-label">Tone of Voice</label>
        <div className="tone-grid">
          {TONES.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`tone-btn ${tone.id === t.id ? 'active' : ''}`}
              onClick={() => setTone(t)}
              disabled={isRunning}
            >
              <span>{t.emoji}</span>
              <span>{t.name}</span>
            </button>
          ))}
        </div>
      </div>

      <button
        id="submit-btn"
        type="submit"
        className={`submit-btn ${isRunning ? 'running' : ''}`}
        disabled={!topic.trim() || isRunning}
      >
        {isRunning ? (
          <>
            <Loader2 size={20} className="spin" />
            Hội đồng đang thảo luận...
          </>
        ) : (
          <>
            <Send size={20} />
            Triệu tập Hội đồng AI
          </>
        )}
      </button>
    </form>
  );
}
