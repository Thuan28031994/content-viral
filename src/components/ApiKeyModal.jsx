import { useState } from 'react';
import { Key, Eye, EyeOff, CheckCircle, AlertCircle, Loader2, X } from 'lucide-react';
import { validateApiKey } from '../services/gemini';

export default function ApiKeyModal({ isOpen, onClose, onSave, currentKey }) {
  const [apiKey, setApiKey] = useState(currentKey || '');
  const [showKey, setShowKey] = useState(false);
  const [validating, setValidating] = useState(false);
  const [status, setStatus] = useState(null); // null | 'valid' | 'invalid'
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleValidateAndSave = async () => {
    if (!apiKey.trim()) return;

    setValidating(true);
    setStatus(null);
    setError('');

    const result = await validateApiKey(apiKey.trim());

    if (result.valid) {
      setStatus('valid');
      setTimeout(() => {
        onSave(apiKey.trim());
        onClose();
      }, 1000);
    } else {
      setStatus('invalid');
      setError(result.error || 'API key không hợp lệ');
    }

    setValidating(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="modal-header">
          <div className="modal-icon">
            <Key size={32} />
          </div>
          <h2>Cấu hình API Key</h2>
          <p>Nhập Google Gemini API key để bắt đầu sử dụng</p>
        </div>

        <div className="modal-body">
          <div className="api-key-input-group">
            <input
              id="api-key-input"
              type={showKey ? 'text' : 'password'}
              className={`api-key-input ${status === 'valid' ? 'valid' : ''} ${status === 'invalid' ? 'invalid' : ''}`}
              placeholder="AIzaSy..."
              value={apiKey}
              onChange={(e) => { setApiKey(e.target.value); setStatus(null); }}
            />
            <button
              className="toggle-visibility"
              onClick={() => setShowKey(!showKey)}
              type="button"
            >
              {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {status === 'valid' && (
            <div className="key-status valid">
              <CheckCircle size={16} />
              <span>API key hợp lệ! Đang lưu...</span>
            </div>
          )}

          {status === 'invalid' && (
            <div className="key-status invalid">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="api-help">
            <p>📌 Lấy API key miễn phí tại <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio</a></p>
            <p>🔒 Key được lưu trên trình duyệt của bạn, không gửi đến server nào khác</p>
          </div>
        </div>

        <div className="modal-footer">
          <button className="modal-btn cancel" onClick={onClose}>Hủy</button>
          <button
            id="save-key-btn"
            className="modal-btn save"
            onClick={handleValidateAndSave}
            disabled={!apiKey.trim() || validating}
          >
            {validating ? (
              <>
                <Loader2 size={18} className="spin" />
                Đang kiểm tra...
              </>
            ) : (
              <>
                <CheckCircle size={18} />
                Xác nhận & Lưu
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
