import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { CubeLogo } from './CubeLogo';
import { Send, ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import FloatingCubes from './FloatingCubes';



const API_BASE = 'http://localhost:8000';

function TypingDots() {
  return (
    <div style={{ display: 'flex', gap: 5, padding: '4px 2px', alignItems: 'center' }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--text-navy-dim)', animation: `blink 1.2s ${i * 0.2}s ease-in-out infinite` }} />
      ))}
    </div>
  );
}

function Message({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', marginBottom: 18, alignItems: 'flex-end', gap: 10 }}>
      {!isUser && (
        <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, #E8385A, #9B3FF0)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Sparkles size={13} color="#fff" />
        </div>
      )}
      <div style={{
        maxWidth: '72%',
        background: 'rgba(255,255,255,0.06)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: isUser ? '16px 16px 4px 16px' : '4px 16px 16px 16px',
        padding: '11px 16px', fontSize: 14, lineHeight: 1.65,
        color: 'var(--text-light)', whiteSpace: 'pre-wrap', wordBreak: 'break-word',
      }}>
        {msg.content}
      </div>
      {isUser && (
        <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 11, fontWeight: 700, color: 'var(--text-navy-dim)' }}>
          You
        </div>
      )}
    </div>
  );
}

const PHASE_LABELS = { intake: 'Intake', analysis: 'Analyzing', searching: 'Searching', done: 'Done' };

export default function ChatPage() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(() => Math.random().toString(36).slice(2));
  const [intakeDone, setIntakeDone] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [phase, setPhase] = useState('intake');
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const startedRef = useRef(false);

  const scrollDown = () => bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(() => { scrollDown(); }, [messages, loading]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    setLoading(true);
    fetch(`${API_BASE}/intake/start`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session_id: sessionId }) })
      .then(r => r.json())
      .then(data => { setMessages([{ role: 'assistant', content: data.message }]); setLoading(false); })
      .catch(() => {
        setMessages([{ role: 'assistant', content: "Hi! I'm your CubeSearch AI career advisor. I'll ask you a few questions to understand your background. To start — what's your name and what are you currently studying?" }]);
        setLoading(false);
      });
  }, [sessionId]);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || loading || intakeDone) return;
    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/intake/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session_id: sessionId, message: text }) });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.message }]);
      if (data.intake_complete) {
        setIntakeDone(true);
        setPhase('analysis');
        setTimeout(async () => {
          setAnalyzing(true);
          try {
            const analysisRes = await fetch(`${API_BASE}/analysis/run`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session_id: sessionId }) });
            const analysisData = await analysisRes.json();
            setMessages(prev => [...prev, { role: 'assistant', content: '📊 Profile analysis complete! Moving to market research...' }]);
            setPhase('searching');
            const searchRes = await fetch(`${API_BASE}/search/run`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session_id: sessionId }) });
            const searchData = await searchRes.json();
            setMessages(prev => [...prev, { role: 'assistant', content: `🎯 Found ${searchData.summary?.internships || 0} internships, ${searchData.summary?.jobs || 0} jobs, and ${searchData.summary?.courses || 0} courses. Your full roadmap is ready on the Dashboard →` }]);
            setPhase('done');
            localStorage.setItem('cs_session', sessionId);
            localStorage.setItem('cs_results', JSON.stringify(searchData));
            localStorage.setItem('cs_analysis', JSON.stringify(analysisData));
          } catch {
            setMessages(prev => [...prev, { role: 'assistant', content: 'Analysis encountered an issue. Please check the backend is running.' }]);
            setPhase('intake');
          }
          setAnalyzing(false);
        }, 1200);
      }
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Connection error. Make sure the backend server is running on port 8000.' }]);
    }
    setLoading(false);
  }, [input, loading, intakeDone, sessionId]);

  const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  const phases = ['intake', 'analysis', 'searching', 'done'];
  const currentPhaseIdx = phases.indexOf(phase);
  const isProcessing = loading || analyzing;

  return (
    <div style={{ height: '100vh', background: 'var(--bg-cream)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', position: 'relative' }}>
      <FloatingCubes />
      <svg style={{ position: 'fixed', top: 0, right: 0, width: 400, height: 400, pointerEvents: 'none', zIndex: 0 }} viewBox="0 0 400 400" fill="none">
        <line x1="320" y1="10" x2="390" y2="100" stroke="var(--geo-line)" strokeWidth="1"/>
        <line x1="390" y1="100" x2="340" y2="170" stroke="var(--geo-line)" strokeWidth="1"/>
        <line x1="340" y1="170" x2="260" y2="110" stroke="var(--geo-line)" strokeWidth="1"/>
        <line x1="260" y1="110" x2="320" y2="10" stroke="var(--geo-line)" strokeWidth="1"/>
        <circle cx="320" cy="10" r="3" fill="var(--geo-line)" fillOpacity="0.6"/>
        <circle cx="390" cy="100" r="3" fill="var(--geo-line)" fillOpacity="0.6"/>
        <circle cx="340" cy="170" r="3" fill="var(--geo-line)" fillOpacity="0.6"/>
        <circle cx="260" cy="110" r="3" fill="var(--geo-line)" fillOpacity="0.6"/>
      </svg>

      <div style={{ position: 'fixed', top: 20, left: 24, display: 'flex', alignItems: 'center', gap: 6, zIndex: 10 }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-pink)' }} />
        <span style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 13, letterSpacing: 1, color: 'var(--text)' }}>CubesearchAI</span>
      </div>

      <div style={{ width: '100%', maxWidth: 640, height: 'min(700px, 90vh)', background: 'var(--bg-navy)', borderRadius: 20, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 24px 64px rgba(0,0,0,0.2)', position: 'relative', zIndex: 1 }}>

        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-navy)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--accent-pink)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CubeLogo size={20} />
            </div>
            <div>
              <div style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 15, color: 'var(--text-light)' }}>CubesearchAI</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {phases.map((p, i) => (
              <div key={p} style={{ width: i === currentPhaseIdx ? 20 : 6, height: 6, borderRadius: 3, background: i < currentPhaseIdx ? 'var(--green)' : i === currentPhaseIdx ? 'var(--accent-pink)' : 'var(--border-navy)', transition: 'width 0.3s, background 0.3s' }} />
            ))}
            <span style={{ fontSize: 11, color: 'var(--text-navy-muted)', marginLeft: 4 }}>{PHASE_LABELS[phase]}</span>
          </div>
        </div>

        <div className="navy-scroll" style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          {messages.length === 0 && !loading && (
            <div style={{ textAlign: 'center', padding: '60px 24px' }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, #E8385A, #9B3FF0)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                <Sparkles size={28} color="#fff" />
              </div>
              <h3 style={{ fontFamily: 'Space Grotesk', fontSize: 22, fontWeight: 700, color: 'var(--text-light)', marginBottom: 10 }}>How can I help you today?</h3>
              <p style={{ color: 'var(--text-navy-muted)', fontSize: 13, lineHeight: 1.6 }}>Start a conversation to unlock<br/>the full career analysis experience</p>
            </div>
          )}
          {messages.map((msg, i) => <Message key={i} msg={msg} />)}
          {isProcessing && (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, marginBottom: 18 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, #E8385A, #9B3FF0)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Sparkles size={13} color="#fff" />
              </div>
              <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '4px 16px 16px 16px', padding: '12px 16px' }}>
                {analyzing
                  ? <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-navy-dim)' }}><Loader2 size={13} style={{ animation: 'spin-slow 1s linear infinite', color: 'var(--accent-pink)' }} />{phase === 'analysis' ? 'Analyzing your profile...' : 'Searching for opportunities...'}</div>
                  : <TypingDots />}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {phase === 'done' && (
          <div style={{ padding: '12px 24px', borderTop: '1px solid var(--border-navy)', flexShrink: 0 }}>
            <button onClick={() => navigate('/dashboard')} style={{ width: '100%', background: 'var(--accent-pink)', color: '#fff', border: 'none', borderRadius: 10, padding: '12px', fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.88'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              View Dashboard →
            </button>
          </div>
        )}

        <div style={{ padding: '16px 20px', borderTop: phase === 'done' ? 'none' : '1px solid var(--border-navy)', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, background: 'rgba(255,255,255,0.05)', border: `1px solid ${intakeDone ? 'var(--border-navy)' : 'rgba(232,56,90,0.25)'}`, borderRadius: 12, padding: '10px 14px' }}>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => { setInput(e.target.value); e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'; }}
              onKeyDown={handleKey}
              disabled={isProcessing || intakeDone}
              placeholder={intakeDone ? 'Intake complete — results loading...' : 'Message Cube AI...'}
              rows={1}
              style={{ flex: 1, background: 'none', border: 'none', outline: 'none', resize: 'none', color: 'var(--text-light)', fontFamily: 'Inter', fontSize: 14, lineHeight: 1.5, maxHeight: 120, overflow: 'auto' }}
            />
            <button onClick={sendMessage} disabled={isProcessing || !input.trim() || intakeDone} style={{ width: 34, height: 34, background: (isProcessing || !input.trim() || intakeDone) ? 'rgba(255,255,255,0.06)' : 'var(--accent-pink)', border: 'none', borderRadius: 8, cursor: (isProcessing || !input.trim() || intakeDone) ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: (isProcessing || !input.trim() || intakeDone) ? 'var(--text-navy-muted)' : '#fff', transition: 'background 0.2s', flexShrink: 0 }}>
              <Send size={14} />
            </button>
          </div>
        </div>
      </div>

      <button onClick={() => navigate('/')} style={{ position: 'fixed', bottom: 24, left: 24, background: 'none', border: '1px solid var(--border-cream)', color: 'var(--text-muted)', borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', gap: 5, zIndex: 10 }}
        onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--text-muted)'}
        onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-cream)'}
      >
        <ArrowLeft size={13} /> Back
      </button>
    </div>
  );
}