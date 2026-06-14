import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CubeLogo } from './CubeLogo';
import { Briefcase, BookOpen, Building2, Target, ArrowUpRight, ExternalLink, ChevronRight, ArrowLeft, MessageSquare, TrendingUp, AlertCircle, CheckCircle, Clock, Star, Sparkles } from 'lucide-react';
import FloatingCubes from './FloatingCubes';

const API_BASE = 'http://localhost:8000';

const MOCK_DATA = {
  summary: { internships: 8, jobs: 5, courses: 6, companies: 7 },
  internships: [
    { title: 'Frontend Developer Intern', snippet: 'Work on React-based projects with a passionate team. Stipend: ₹15,000/month', link: 'https://internshala.com', direct_listing: true },
    { title: 'Python Developer Intern – Summer 2025', snippet: 'Build data pipelines and automation tools. Remote-friendly, 3 months.', link: 'https://internshala.com', direct_listing: true },
    { title: 'ML Intern – AI Startup', snippet: 'Contribute to NLP models in production. Must know Python + Scikit-learn.', link: 'https://unstop.com', direct_listing: false },
    { title: 'Open Source Contributor – GSSoC 2025', snippet: 'Contribute to open source projects over summer. Great for 1st/2nd year students.', link: 'https://gssoc.girlscript.tech', direct_listing: false },
  ],
  jobs: [
    { title: 'Associate Software Engineer – Freshers', snippet: 'TCS hiring 2025 graduates for full-stack roles. Competitive package.', link: 'https://linkedin.com', direct_listing: true },
    { title: 'Junior Backend Developer', snippet: 'Node.js + PostgreSQL. 0–1 year experience. Remote first.', link: 'https://naukri.com', direct_listing: true },
    { title: 'Graduate Engineer Trainee – Infosys', snippet: 'Batch of 2025. 6-month training followed by placement into project teams.', link: 'https://linkedin.com', direct_listing: false },
  ],
  courses: [
    { skill: 'DSA', platform: 'Coursera', title: 'Algorithms Specialization – Stanford', link: 'https://coursera.org' },
    { skill: 'System Design', platform: 'YouTube', title: 'System Design Full Course – Gaurav Sen', link: 'https://youtube.com' },
    { skill: 'React', platform: 'freeCodeCamp', title: 'React – The Complete Guide', link: 'https://freecodecamp.org' },
    { skill: 'SQL', platform: 'NPTEL', title: 'Database Management Systems', link: 'https://nptel.ac.in' },
  ],
  companies: [
    { title: 'Razorpay Careers', snippet: 'Fintech leader. Hiring backend engineers & interns.', link: 'https://razorpay.com/jobs' },
    { title: 'Zepto Engineering', snippet: 'Fastest-growing quick commerce. Aggressive 2025 hiring.', link: 'https://zepto.com/careers' },
    { title: 'Groww Technology', snippet: 'Fintech unicorn hiring across backend, data, and mobile.', link: 'https://groww.in/careers' },
  ],
  analysis: {
    readiness_tier: 'fresher',
    critical_gaps: ['System Design fundamentals', 'DSA problem-solving speed', 'No production project yet'],
    agent_strengths: ['Strong Python knowledge', 'Good project initiative'],
  },
  eligibility: {
    eligible_for: ['Paid internships', 'Open source programs', 'Beginner certifications'],
    not_eligible_for: ['Full-time jobs (degree not complete)', 'Senior roles'],
    education_year: 3,
  },
};

const TABS = [
  { key: 'internships', label: 'Internships', icon: <Target size={14} />, color: 'var(--card-purple)' },
  { key: 'jobs', label: 'Jobs', icon: <Briefcase size={14} />, color: 'var(--card-green)' },
  { key: 'courses', label: 'Courses', icon: <BookOpen size={14} />, color: 'var(--card-blue)' },
  { key: 'companies', label: 'Companies', icon: <Building2 size={14} />, color: 'var(--card-orange)' },
];

function ResultCard({ item, type }) {
  const tab = TABS.find(t => t.key === type);
  const accent = tab?.color || 'var(--accent-pink)';
  const isDirect = item.direct_listing;
  return (
    <a href={item.link} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
      <div style={{ background: '#fff', border: '1px solid var(--border-cream)', borderRadius: 14, padding: '20px', transition: 'transform 0.15s, box-shadow 0.2s', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.09)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)'; }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.4, color: 'var(--text)' }}>{item.title}</h3>
          <ExternalLink size={13} style={{ color: 'var(--text-muted)', flexShrink: 0, marginTop: 2 }} />
        </div>
        {item.skill && <div style={{ marginBottom: 8 }}><span style={{ fontSize: 11, color: accent, background: `${accent}1A`, padding: '2px 8px', borderRadius: 4, fontWeight: 600 }}>{item.skill}</span></div>}
        {item.snippet && <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.55, marginBottom: 14 }}>{item.snippet}</p>}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {item.platform && <span style={{ fontSize: 11, color: 'var(--text-muted)', background: 'rgba(0,0,0,0.05)', padding: '2px 8px', borderRadius: 4 }}>{item.platform}</span>}
            {isDirect !== undefined && <span style={{ fontSize: 11, fontWeight: 600, color: isDirect ? 'var(--green)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>{isDirect ? <><CheckCircle size={10} /> Direct</> : <><Clock size={10} /> Listing</>}</span>}
          </div>
          <span style={{ fontSize: 12, color: 'var(--accent-pink)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}>Explore <ArrowUpRight size={11} /></span>
        </div>
      </div>
    </a>
  );
}

function AnalysisPanel({ analysis, eligibility }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ background: '#fff', border: '1px solid var(--border-cream)', borderRadius: 14, padding: '18px 16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 12 }}>
          <TrendingUp size={13} style={{ color: 'var(--accent-pink)' }} />
          <span style={{ fontFamily: 'Space Grotesk', fontWeight: 600, fontSize: 12 }}>Career Tier</span>
        </div>
        <div style={{ display: 'inline-block', padding: '5px 12px', borderRadius: 7, background: 'var(--accent-pink-dim)', color: 'var(--accent-pink)', fontWeight: 700, fontSize: 13, textTransform: 'capitalize', marginBottom: 6 }}>{analysis?.readiness_tier || 'Fresher'}</div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Year {eligibility?.education_year} student</div>
      </div>

      {analysis?.critical_gaps?.length > 0 && (
        <div style={{ background: '#fff', border: '1px solid rgba(232,56,90,0.15)', borderRadius: 14, padding: '18px 16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 12 }}><AlertCircle size={13} style={{ color: 'var(--accent-pink)' }} /><span style={{ fontFamily: 'Space Grotesk', fontWeight: 600, fontSize: 12 }}>Critical Gaps</span></div>
          {analysis.critical_gaps.map(gap => (
            <div key={gap} style={{ display: 'flex', gap: 7, fontSize: 12, color: 'var(--text-muted)', alignItems: 'flex-start', marginBottom: 5 }}>
              <ChevronRight size={12} style={{ color: 'var(--accent-pink)', flexShrink: 0, marginTop: 2 }} />{gap}
            </div>
          ))}
        </div>
      )}

      {analysis?.agent_strengths?.length > 0 && (
        <div style={{ background: '#fff', border: '1px solid rgba(26,158,110,0.2)', borderRadius: 14, padding: '18px 16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 12 }}><Star size={13} style={{ color: 'var(--green)' }} /><span style={{ fontFamily: 'Space Grotesk', fontWeight: 600, fontSize: 12 }}>Strengths</span></div>
          {analysis.agent_strengths.map(s => (
            <div key={s} style={{ display: 'flex', gap: 7, fontSize: 12, color: 'var(--text-muted)', alignItems: 'flex-start', marginBottom: 5 }}>
              <CheckCircle size={12} style={{ color: 'var(--green)', flexShrink: 0, marginTop: 2 }} />{s}
            </div>
          ))}
        </div>
      )}

      {eligibility && (
        <div style={{ background: '#fff', border: '1px solid var(--border-cream)', borderRadius: 14, padding: '18px 16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ fontFamily: 'Space Grotesk', fontWeight: 600, fontSize: 12, marginBottom: 12 }}>Eligibility</div>
          {eligibility.eligible_for?.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 10, color: 'var(--green)', fontWeight: 700, marginBottom: 5, letterSpacing: 0.5 }}>ELIGIBLE FOR</div>
              {eligibility.eligible_for.map(e => <div key={e} style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 3, paddingLeft: 8 }}>· {e}</div>)}
            </div>
          )}
          {eligibility.not_eligible_for?.length > 0 && (
            <div>
              <div style={{ fontSize: 10, color: 'var(--accent-pink)', fontWeight: 700, marginBottom: 5, letterSpacing: 0.5 }}>NOT YET ELIGIBLE</div>
              {eligibility.not_eligible_for.map(e => <div key={e} style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 3, paddingLeft: 8 }}>· {e}</div>)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('internships');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chatMessages, setChatMessages] = useState([]);

  useEffect(() => {
    const storedResults = localStorage.getItem('cs_results');
    const storedAnalysis = localStorage.getItem('cs_analysis');
    const storedMessages = localStorage.getItem('cs_messages');
    const sessionId = localStorage.getItem('cs_session');
    if (storedMessages) { try { setChatMessages(JSON.parse(storedMessages)); } catch {} }
    if (storedResults) {
      try {
        const results = JSON.parse(storedResults);
        const analysis = storedAnalysis ? JSON.parse(storedAnalysis) : {};
        setData({ ...results, analysis: analysis.analysis || MOCK_DATA.analysis, eligibility: results.eligibility || MOCK_DATA.eligibility });
        setLoading(false); return;
      } catch {}
    }
    if (sessionId) {
      fetch(`${API_BASE}/results/${sessionId}`).then(r => r.json()).then(d => { setData(d); setLoading(false); }).catch(() => { setData(MOCK_DATA); setLoading(false); });
    } else { setData(MOCK_DATA); setLoading(false); }
  }, []);

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--accent-pink)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CubeLogo size={28} animated /></div>
      <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading your results...</p>
    </div>
  );

  const tabData = { internships: data?.internships || [], jobs: data?.jobs || [], courses: data?.courses || [], companies: data?.companies || [] };
  const counts = { internships: tabData.internships.length, jobs: tabData.jobs.length, courses: tabData.courses.length, companies: tabData.companies.length };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-cream)' }}>
      <FloatingCubes />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 28px', borderBottom: '1px solid var(--border-cream)', background: 'rgba(237,232,223,0.9)', backdropFilter: 'blur(12px)', flexShrink: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent-pink)' }} />
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.5, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Dashboard</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: 7, background: 'var(--accent-pink)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CubeLogo size={16} /></div>
          <span style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 15 }}>CubeSearch AI</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {[{ label: 'New Chat', icon: <MessageSquare size={12} />, onClick: () => navigate('/chat') }, { label: 'Home', icon: <ArrowLeft size={12} />, onClick: () => navigate('/') }].map(({ label, icon, onClick }) => (
            <button key={label} onClick={onClick} style={{ background: 'none', border: '1px solid var(--border-cream)', color: 'var(--text-dim)', borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontSize: 12, fontFamily: 'Space Grotesk', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 5, transition: 'background 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.background = '#fff'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
            >{icon} {label}</button>
          ))}
        </div>
      </div>

      <div style={{ padding: '28px 28px 0', flexShrink: 0 }}>
        <h1 style={{ fontFamily: 'Space Grotesk', fontSize: 36, fontWeight: 700, letterSpacing: '-1px', marginBottom: 6 }}>Welcome back.</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Your career results are ready to explore.</p>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', padding: '20px 28px 28px', gap: 20 }}>

        <div style={{ width: 260, flexShrink: 0, background: 'var(--bg-navy)', borderRadius: 16, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '14px 16px 12px', borderBottom: '1px solid var(--border-navy)', fontFamily: 'Space Grotesk', fontWeight: 600, fontSize: 11, color: 'var(--text-navy-muted)', letterSpacing: 1, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'linear-gradient(135deg, #E8385A, #9B3FF0)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Sparkles size={11} color="#fff" /></div>
            Conversation
          </div>
          <div className="navy-scroll" style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {chatMessages.length === 0
              ? <div style={{ color: 'var(--text-navy-muted)', fontSize: 12, textAlign: 'center', marginTop: 28, lineHeight: 1.6 }}>No conversation yet.<br /><span style={{ fontSize: 11 }}>Complete the intake chat to see history here.</span></div>
              : chatMessages.map((msg, i) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div key={i} style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
                      <div style={{ maxWidth: '90%', background: isUser ? 'rgba(232,56,90,0.15)' : 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: isUser ? '10px 10px 2px 10px' : '2px 10px 10px 10px', padding: '7px 10px', fontSize: 11.5, lineHeight: 1.5, color: isUser ? '#E8A0B0' : 'var(--text-navy-dim)' }}>
                        {msg.content.length > 100 ? msg.content.slice(0, 100) + '…' : msg.content}
                      </div>
                    </div>
                  );
                })
            }
          </div>
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', gap: 16 }}>
          <div style={{ display: 'flex', gap: 12, flexShrink: 0, overflowX: 'auto', paddingBottom: 2 }}>
            {TABS.map(({ key, label, icon, color }) => {
              const isActive = activeTab === key;
              return (
                <button key={key} onClick={() => setActiveTab(key)} style={{ flex: 1, minWidth: 140, background: isActive ? '#fff' : 'rgba(255,255,255,0.5)', border: isActive ? '1.5px solid var(--border-cream)' : '1px solid var(--border-cream)', borderRadius: 14, padding: '18px 16px 14px', cursor: 'pointer', textAlign: 'left', transition: 'box-shadow 0.2s, background 0.2s', boxShadow: isActive ? '0 4px 16px rgba(0,0,0,0.08)' : '0 1px 2px rgba(0,0,0,0.03)' }}
                  onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.8)'; }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.5)'; }}
                >
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', marginBottom: 10 }}>{icon}</div>
                  <div style={{ fontFamily: 'Space Grotesk', fontWeight: 600, fontSize: 14, color: 'var(--text)', marginBottom: 2 }}>{label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 10 }}>{counts[key]} found</div>
                  <span style={{ color: 'var(--accent-pink)', fontSize: 12, fontWeight: 600 }}>Explore →</span>
                </button>
              );
            })}
          </div>

          <div style={{ flex: 1, display: 'flex', overflow: 'hidden', gap: 16 }}>
            <div style={{ flex: 1, overflowY: 'auto', paddingRight: 4 }}>
              {tabData[activeTab].length === 0
                ? <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60%', color: 'var(--text-muted)', gap: 12 }}>
                    <Briefcase size={32} style={{ opacity: 0.25 }} />
                    <p style={{ fontSize: 14 }}>No {activeTab} found yet.</p>
                    <button onClick={() => navigate('/chat')} style={{ background: 'var(--accent-pink)', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 20px', fontFamily: 'Space Grotesk', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>Start Chat →</button>
                  </div>
                : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
                    {tabData[activeTab].map((item, i) => <ResultCard key={i} item={item} type={activeTab} />)}
                  </div>
              }
            </div>

            <div style={{ width: 240, flexShrink: 0, overflowY: 'auto' }}>
              <div style={{ fontFamily: 'Space Grotesk', fontWeight: 600, fontSize: 11, color: 'var(--text-muted)', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>Your Assessment</div>
              <AnalysisPanel analysis={data?.analysis} eligibility={data?.eligibility} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}