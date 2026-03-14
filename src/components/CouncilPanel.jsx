import AgentCard from './AgentCard';
import { MessageSquare, Users, FileEdit, CheckCircle } from 'lucide-react';

const PHASE_INFO = {
  idle: { label: 'Chờ lệnh', icon: '⏳', step: 0 },
  analyzing: { label: 'Phân tích chuyên sâu', icon: '🔬', step: 1 },
  analyzed: { label: 'Phân tích hoàn tất', icon: '✅', step: 1 },
  drafting: { label: 'Tạo bản nháp', icon: '📝', step: 2 },
  drafted: { label: 'Bản nháp hoàn tất', icon: '✅', step: 2 },
  reviewing: { label: 'Review & Góp ý', icon: '🔍', step: 3 },
  reviewed: { label: 'Review hoàn tất', icon: '✅', step: 3 },
  finalizing: { label: 'Hoàn thiện content', icon: '🎯', step: 4 },
  completed: { label: 'Hoàn thành!', icon: '🎉', step: 4 },
  error: { label: 'Có lỗi xảy ra', icon: '❌', step: 0 },
  stopped: { label: 'Đã dừng', icon: '⏹️', step: 0 },
};

const STEPS = [
  { label: 'Phân tích', icon: <MessageSquare size={16} /> },
  { label: 'Bản nháp', icon: <FileEdit size={16} /> },
  { label: 'Review', icon: <Users size={16} /> },
  { label: 'Hoàn thiện', icon: <CheckCircle size={16} /> },
];

export default function CouncilPanel({ sessionData }) {
  if (!sessionData || sessionData.messages.length === 0) {
    return (
      <div className="council-panel empty">
        <div className="council-empty-state">
          <div className="empty-icon">🤖</div>
          <h3>Hội đồng AI đang chờ</h3>
          <p>Nhập chủ đề và nhấn "Triệu tập Hội đồng AI" để bắt đầu</p>
          <div className="empty-agents">
            <span>📊</span><span>✍️</span><span>🔍</span><span>📈</span><span>🎣</span>
          </div>
        </div>
      </div>
    );
  }

  const phase = sessionData.phase;
  const phaseInfo = PHASE_INFO[phase] || PHASE_INFO.idle;
  const currentStep = phaseInfo.step;

  // Group messages by phase for display
  const displayMessages = sessionData.messages.filter(
    m => !m.content.includes('🔄')
  );

  return (
    <div className="council-panel">
      <div className="council-header">
        <h2 className="council-title">
          <span className="council-icon">🏛️</span>
          Phiên thảo luận
        </h2>
        <div className="phase-indicator">
          <span className="phase-icon">{phaseInfo.icon}</span>
          <span className="phase-label">{phaseInfo.label}</span>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="progress-steps">
        {STEPS.map((step, index) => (
          <div
            key={index}
            className={`progress-step ${index + 1 <= currentStep ? 'completed' : ''} ${index + 1 === currentStep ? 'active' : ''}`}
          >
            <div className="step-dot">
              {index + 1 <= currentStep ? <CheckCircle size={14} /> : <span>{index + 1}</span>}
            </div>
            <span className="step-label">{step.label}</span>
            {index < STEPS.length - 1 && <div className="step-connector"></div>}
          </div>
        ))}
      </div>

      {/* Agent Messages */}
      <div className="council-messages">
        {displayMessages.map((message) => (
          <AgentCard
            key={message.id}
            message={message}
            isActive={phase === 'analyzing' || phase === 'reviewing'}
          />
        ))}

        {/* Thinking indicators for agents currently processing */}
        {sessionData.messages
          .filter(m => m.content.includes('🔄'))
          .map((message) => (
            <AgentCard
              key={`thinking-${message.id}`}
              message={message}
              isActive={true}
            />
          ))
        }
      </div>
    </div>
  );
}
