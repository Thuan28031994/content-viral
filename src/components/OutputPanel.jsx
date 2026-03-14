import { useState } from 'react';
import { Copy, Download, RefreshCw, CheckCircle, Flame } from 'lucide-react';

export default function OutputPanel({ content, viralScore, onRegenerate, isRunning }) {
  const [copied, setCopied] = useState(false);

  if (!content) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = content;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `viral-content-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getScoreColor = (score) => {
    if (score >= 8) return '#10b981';
    if (score >= 6) return '#f59e0b';
    return '#ef4444';
  };

  const getScoreLabel = (score) => {
    if (score >= 9) return 'Cực kỳ viral! 🔥🔥🔥';
    if (score >= 8) return 'Rất tiềm năng! 🔥🔥';
    if (score >= 7) return 'Khá tốt! 🔥';
    if (score >= 6) return 'Ổn, có thể cải thiện';
    return 'Cần điều chỉnh thêm';
  };

  return (
    <div className="output-panel">
      <div className="output-header">
        <h2 className="output-title">
          <span>📝</span> Content hoàn chỉnh
        </h2>

        <div className="viral-score" style={{ '--score-color': getScoreColor(viralScore) }}>
          <Flame size={20} style={{ color: getScoreColor(viralScore) }} />
          <div className="score-details">
            <div className="score-number">
              <span className="score-value">{viralScore}</span>
              <span className="score-total">/10</span>
            </div>
            <span className="score-label">{getScoreLabel(viralScore)}</span>
          </div>
          <div className="score-bar">
            <div
              className="score-bar-fill"
              style={{
                width: `${viralScore * 10}%`,
                background: `linear-gradient(90deg, ${getScoreColor(viralScore)}, ${getScoreColor(viralScore)}dd)`,
              }}
            ></div>
          </div>
        </div>
      </div>

      <div className="output-content">
        {content.split('\n').map((line, i) => {
          if (line.startsWith('#')) {
            return <h3 key={i} className="content-heading">{line.replace(/^#+\s*/, '')}</h3>;
          }
          if (line.startsWith('**') && line.endsWith('**')) {
            return <p key={i} className="content-bold">{line.replace(/\*\*/g, '')}</p>;
          }
          if (line.trim() === '') return <br key={i} />;
          return <p key={i}>{line}</p>;
        })}
      </div>

      <div className="output-actions">
        <button
          id="copy-btn"
          className={`action-btn primary ${copied ? 'copied' : ''}`}
          onClick={handleCopy}
        >
          {copied ? <CheckCircle size={18} /> : <Copy size={18} />}
          {copied ? 'Đã copy!' : 'Copy content'}
        </button>

        <button
          id="download-btn"
          className="action-btn secondary"
          onClick={handleDownload}
        >
          <Download size={18} />
          Tải xuống
        </button>

        <button
          id="regenerate-btn"
          className="action-btn accent"
          onClick={onRegenerate}
          disabled={isRunning}
        >
          <RefreshCw size={18} className={isRunning ? 'spin' : ''} />
          Tạo lại
        </button>
      </div>
    </div>
  );
}
