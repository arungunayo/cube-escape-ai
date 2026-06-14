import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CubeLogo } from './CubeLogo';
import { Search, Zap, BookOpen, Briefcase, ArrowRight, Users, Target, TrendingUp } from 'lucide-react';
import FloatingCubes from './FloatingCubes';


const features = [
  { icon: <Users size={20} />, title: 'Conversational Intake', desc: 'A smart advisor interviews you — no forms, no checkboxes. Tell it your story in plain language.', color: 'var(--card-purple)' },
  { icon: <Target size={20} />, title: 'Honest Assessment', desc: 'Brutally accurate career analysis. Identifies your real gaps, not just what you want to hear.', color: 'var(--card-orange)' },
  { icon: <Search size={20} />, title: 'Live Opportunity Search', desc: 'Scans LinkedIn, Internshala, Naukri, and more in real-time for roles matched to your level.', color: 'var(--card-blue)' },
  { icon: <TrendingUp size={20} />, title: 'Personalized Roadmap', desc: 'A 30/60/90-day action plan with specific links, courses, and companies — no vague advice.', color: 'var(--card-green)' },
];

const steps = [
  { n: '01', label: 'Chat with the Advisor', sub: 'Answer naturally — it adapts to you' },
  { n: '02', label: 'Get Honest Analysis', sub: 'Real gaps, real strengths identified' },
  { n: '03', label: 'See Live Opportunities', sub: 'Jobs, internships & courses found for you' },
  { n: '04', label: 'Follow Your Roadmap', sub: 'A clear path with direct links to apply' },
];

function GeoBg() {
  return (
    <svg className="geo-bg" viewBox="0 0 500 500" fill="none" xmlns="http://www.w3.org/2000/svg">
      <FloatingCubes />
      <line x1="400" y1="20" x2="480" y2="120" stroke="var(--geo-line)" strokeWidth="1"/>
      <line x1="480" y1="120" x2="420" y2="200" stroke="var(--geo-line)" strokeWidth="1"/>
      <line x1="420" y1="200" x2="340" y2="140" stroke="var(--geo-line)" strokeWidth="1"/>
      <line x1="340" y1="140" x2="400" y2="20" stroke="var(--geo-line)" strokeWidth="1"/>
      <line x1="400" y1="20" x2="420" y2="200" stroke="var(--geo-line)" strokeWidth="1"/>
      <circle cx="400" cy="20" r="3" fill="var(--geo-line)" fillOpacity="0.6"/>
      <circle cx="480" cy="120" r="3" fill="var(--geo-line)" fillOpacity="0.6"/>
      <circle cx="420" cy="200" r="3" fill="var(--geo-line)" fillOpacity="0.6"/>
      <circle cx="340" cy="140" r="3" fill="var(--geo-line)" fillOpacity="0.6"/>
      <line x1="300" y1="300" x2="380" y2="380" stroke="var(--geo-line)" strokeWidth="1"/>
      <line x1="380" y1="380" x2="340" y2="450" stroke="var(--geo-line)" strokeWidth="1"/>
      <line x1="340" y1="450" x2="260" y2="400" stroke="var(--geo-line)" strokeWidth="1"/>
      <line x1="260" y1="400" x2="300" y2="300" stroke="var(--geo-line)" strokeWidth="1"/>
      <circle cx="300" cy="300" r="2.5" fill="var(--geo-line)" fillOpacity="0.5"/>
      <circle cx="380" cy="380" r="2.5" fill="var(--geo-line)" fillOpacity="0.5"/>
      <circle cx="340" cy="450" r="2.5" fill="var(--geo-line)" fillOpacity="0.5"/>
      <circle cx="260" cy="400" r="2.5" fill="var(--geo-line)" fillOpacity="0.5"/>
    </svg>
  );
}

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', overflowX: 'hidden' }}>
      <GeoBg />

      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '18px 48px',
        background: 'rgba(237,232,223,0.85)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-cream)',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent-pink)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CubeLogo size={20} />
          </div>
          <span style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 16, letterSpacing: '-0.3px', color: 'var(--text)' }}>
            CUBE<span style={{ color: 'var(--accent-pink)' }}>·</span>AI
          </span>
        </div>
        <button onClick={() => navigate('/chat')} style={{
          background: 'var(--accent-pink)', color: '#fff', border: 'none', borderRadius: 8,
          padding: '9px 22px', fontFamily: 'Space Grotesk', fontWeight: 600, fontSize: 14,
          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, transition: 'opacity 0.2s, transform 0.15s',
        }}
          onMouseEnter={e => { e.currentTarget.style.opacity = '0.88'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
          onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = ''; }}
        >
          Get Started <ArrowRight size={14} />
        </button>
      </nav>

      <section style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '100px 24px 80px', position: 'relative', zIndex: 1 }}>
        <div className="fade-up" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--bg-navy)', borderRadius: 100, padding: '8px 18px', marginBottom: 32 }}>
          <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'linear-gradient(135deg, #E8385A, #9B3FF0)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={11} color="#fff" fill="#fff" />
          </div>
          <span style={{ color: 'var(--text-navy-dim)', fontSize: 12, fontWeight: 500 }}>Your intelligent career companion</span>
        </div>

        <h1 className="fade-up-1" style={{ fontSize: 'clamp(38px, 6vw, 72px)', fontWeight: 700, lineHeight: 1.08, letterSpacing: '-2.5px', maxWidth: 760, marginBottom: 24, color: 'var(--text)' }}>
          Your career path,{' '}
          <span style={{ color: 'var(--accent-pink)' }}>mapped honestly.</span>
        </h1>

        <p className="fade-up-2" style={{ color: 'var(--text-dim)', fontSize: 17, maxWidth: 520, marginBottom: 44, lineHeight: 1.7 }}>
          CubeSearch AI interviews you, assesses your profile critically, and finds real opportunities — internships, jobs, and courses — matched to where you actually stand.
        </p>

        <div className="fade-up-3" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button onClick={() => navigate('/chat')} style={{
            background: 'var(--bg-navy)', color: '#fff', border: 'none', borderRadius: 10,
            padding: '14px 32px', fontFamily: 'Space Grotesk', fontWeight: 600, fontSize: 15,
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'transform 0.15s, opacity 0.2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.opacity = '0.9'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.opacity = '1'; }}
          >
            Start Career Analysis <ArrowRight size={15} />
          </button>
          <button onClick={() => document.getElementById('how').scrollIntoView({ behavior: 'smooth' })} style={{
            background: 'transparent', color: 'var(--text-dim)', border: '1.5px solid var(--border-cream)',
            borderRadius: 10, padding: '14px 28px', fontFamily: 'Space Grotesk', fontWeight: 500, fontSize: 15,
            cursor: 'pointer', transition: 'border-color 0.2s, color 0.2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--text-muted)'; e.currentTarget.style.color = 'var(--text)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-cream)'; e.currentTarget.style.color = 'var(--text-dim)'; }}
          >
            How it works
          </button>
        </div>

        <div className="fade-up-4" style={{ marginTop: 56, display: 'flex', gap: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
          {[
            { icon: <Briefcase size={12}/>, label: 'Live job search' },
            { icon: <BookOpen size={12}/>, label: 'Course recommendations' },
            { icon: <Target size={12}/>, label: 'Eligibility-aware matching' },
          ].map(({ icon, label }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(0,0,0,0.06)', borderRadius: 100, padding: '5px 14px', fontSize: 12, color: 'var(--text-dim)', fontWeight: 500 }}>
              <span style={{ color: 'var(--accent-pink)' }}>{icon}</span> {label}
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: '80px 48px', maxWidth: 1100, margin: '0 auto', width: '100%', position: 'relative', zIndex: 1 }}>
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <p style={{ color: 'var(--accent-pink)', fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 }}>What CubeSearch Does</p>
          <h2 style={{ fontSize: 'clamp(26px,4vw,42px)', fontWeight: 700, letterSpacing: '-1px' }}>Not just another job board</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: 12, maxWidth: 460, margin: '12px auto 0', fontSize: 15 }}>
            Most tools list opportunities. CubeSearch tells you which ones you're actually ready for — and how to get there.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          {features.map(({ icon, title, desc, color }) => (
            <div key={title} style={{ background: '#fff', border: '1px solid var(--border-cream)', borderRadius: 16, padding: '28px 24px', transition: 'transform 0.2s, box-shadow 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.08)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)'; }}
            >
              <div style={{ width: 44, height: 44, background: color, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', marginBottom: 18 }}>{icon}</div>
              <h3 style={{ fontWeight: 600, fontSize: 15, marginBottom: 8, color: 'var(--text)' }}>{title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 13.5, lineHeight: 1.65 }}>{desc}</p>
              <div style={{ marginTop: 16 }}>
                <span style={{ color: 'var(--accent-pink)', fontSize: 13, fontWeight: 600 }}>Explore →</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="how" style={{ padding: '80px 48px', background: 'var(--bg-navy)', position: 'relative', zIndex: 1 }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 52 }}>
            <p style={{ color: 'var(--accent-pink)', fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 }}>The Process</p>
            <h2 style={{ fontSize: 'clamp(24px,4vw,38px)', fontWeight: 700, letterSpacing: '-1px', color: 'var(--text-light)' }}>Four steps from conversation to clarity</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 24 }}>
            {steps.map(({ n, label, sub }) => (
              <div key={n} style={{ textAlign: 'center', padding: '24px 16px' }}>
                <div style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 13, color: 'var(--accent-pink)', marginBottom: 16, letterSpacing: 1 }}>{n}</div>
                <div style={{ width: 1, height: 28, background: 'var(--border-navy)', margin: '0 auto 20px' }} />
                <h3 style={{ fontWeight: 600, fontSize: 15, marginBottom: 6, color: 'var(--text-light)' }}>{label}</h3>
                <p style={{ color: 'var(--text-navy-muted)', fontSize: 13 }}>{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: '80px 24px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
        <h2 style={{ fontSize: 'clamp(26px,4vw,44px)', fontWeight: 700, letterSpacing: '-1.5px', marginBottom: 16 }}>Ready to find out where you stand?</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: 420, margin: '0 auto 32px', fontSize: 15 }}>Takes 5–10 minutes. No account needed. Walk away with a real action plan.</p>
        <button onClick={() => navigate('/chat')} style={{
          background: 'var(--accent-pink)', color: '#fff', border: 'none', borderRadius: 10,
          padding: '15px 36px', fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 16,
          cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8, transition: 'opacity 0.2s, transform 0.15s',
        }}
          onMouseEnter={e => { e.currentTarget.style.opacity = '0.88'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
          onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = ''; }}
        >
          Start for Free <ArrowRight size={16} />
        </button>
      </section>

      <footer style={{ padding: '20px 48px', borderTop: '1px solid var(--border-cream)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: 12, position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 20, height: 20, borderRadius: 5, background: 'var(--accent-pink)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CubeLogo size={13} />
          </div>
          <span style={{ fontWeight: 600, color: 'var(--text-dim)' }}>CubeSearch AI</span>
        </div>
        <span>Powered by Llama 3.3 70B · Groq · Serper</span>
      </footer>
    </div>
  );
}