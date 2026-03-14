import { useState } from 'react';

export default function AgentCard({ message, isActive }) {
  const [expanded, setExpanded] = useState(false);
  const isThinking = message.content.includes('🔄');

  return (
    <div
      className={`agent-card ${isThinking ? 'agent-thinking' : ''} ${isActive ? 'agent-active' : ''}`}
      style={{ '--agent-color': message.agentColor, '--agent-gradient': message.agentGradient }}
      onClick={() => !isThinking && setExpanded(!expanded)}
    >
      <div className="agent-card-header">
        <div className="agent-avatar" style={{ background: message.agentGradient }}>
          <span className="agent-icon">{message.agentIcon}</span>
        </div>
        <div className="agent-info">
          <span className="agent-name">{message.agentNameVi}</span>
          <span className="agent-role">{message.agentName}</span>
        </div>
        <div className="agent-phase-badge">
          {isThinking ? (
            <span className="badge-thinking">
              <span className="dot-pulse"></span>
              Đang xử lý
            </span>
          ) : (
            <span className="badge-done">✓ Hoàn thành</span>
          )}
        </div>
      </div>

      {!isThinking && (
        <div className={`agent-card-content ${expanded ? 'expanded' : ''}`}>
          <div className="agent-response">
            {message.content.split('\n').map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
          {!expanded && message.content.length > 200 && (
            <div className="agent-card-fade"></div>
          )}
        </div>
      )}

      {!isThinking && message.content.length > 200 && (
        <button className="expand-btn" onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}>
          {expanded ? 'Thu gọn ▲' : 'Xem thêm ▼'}
        </button>
      )}
    </div>
  );
}
