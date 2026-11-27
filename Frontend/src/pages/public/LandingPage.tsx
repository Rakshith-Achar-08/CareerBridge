import { useState, useEffect, useRef, Fragment } from 'react';
import { useNavigate } from 'react-router-dom';

// ─── Shared data (from prototype) ────────────────────────────────────────────
const steps = [
  {
    step: '01', actor: 'PLACEMENT OFFICER',
    title: 'An opportunity reaches campus',
    description: 'The Placement Officer introduces a company opening as a recruitment drive, setting out the role, deadline, eligible departments and academic criteria so everyone starts with the same information.',
  },
  {
    step: '02', actor: 'HOD',
    title: 'Departments stay connected',
    description: 'HODs follow the progress of students within their own departments, helping them understand participation, eligibility and placement activity as recruitment moves ahead.',
  },
  {
    step: '03', actor: 'STUDENT',
    title: 'Students find their next step',
    description: 'Students explore the opportunity, check its academic requirements, see how their resume skills relate to the role and submit an application. They can then follow each status update.',
  },
];

const roles = [
  {
    id: 'OFFICER',
    title: 'Placement Officers',
    icon: 'briefcase',
    story: 'Every opportunity needs someone to bring it to campus. Placement Officers create company drives, set eligibility criteria, review applications and update each student\'s progress through recruitment.',
    items: ['Publish company drives and set academic criteria', 'Review applicants and resume-match insights', 'Update application stages and placement outcomes'],
    portal: '/management/login',
    portalLabel: 'Management Portal →',
  },
  {
    id: 'HOD',
    title: 'Heads of Department (HOD)',
    icon: 'shield',
    story: "Each department has its own story. HODs can follow their students' eligibility, applications and placement progress, with visibility limited to their own department.",
    items: ['Monitor students within the assigned department', 'Follow eligibility and application progress', 'Review department-level placement trends'],
    portal: '/academic/login',
    portalLabel: 'Academic Portal →',
  },
  {
    id: 'STUDENT',
    title: 'Students',
    icon: 'document',
    story: 'Every student is looking for a chance to take the next step. Students can build their profile, explore relevant drives, understand their eligibility and keep track of applications.',
    items: ['Maintain profiles and upload resumes', 'Explore drives that meet academic criteria', 'See skill-match insights and follow applications'],
    portal: '/academic/login',
    portalLabel: 'Academic Portal →',
  },
];

const presets = [
  { id: 'java-backend', label: 'Java Backend Developer', code: 'DRV-104', skills: ['Java', 'Spring Boot', 'PostgreSQL', 'REST APIs', 'Docker', 'Git'], min: 7.5, dept: 'CSE / ISE' },
  { id: 'fullstack-react', label: 'Full-Stack React Engineer', code: 'DRV-108', skills: ['React', 'JavaScript', 'TypeScript', 'Spring Boot', 'REST APIs', 'CSS'], min: 7.0, dept: 'CSE / ISE / ECE' },
  { id: 'data-analyst', label: 'Data Analyst', code: 'DRV-112', skills: ['Python', 'SQL', 'PostgreSQL', 'Pandas', 'Statistics', 'Excel'], min: 7.25, dept: 'All Branches' },
];

const allSkills = ['Java', 'Spring Boot', 'PostgreSQL', 'REST APIs', 'Docker', 'Git', 'React', 'JavaScript', 'TypeScript', 'CSS', 'Python', 'SQL', 'Pandas', 'Statistics', 'Excel'];

const shortlistCandidates = [
  { name: 'Rakshith D Achar', usn: '1EW23CS118', cgpa: '8.76', skills: ['Java', 'Spring Boot', 'PostgreSQL', 'REST APIs', 'Git'], score: 92 },
  { name: 'Ananya Kulkarni', usn: '1EW23IS042', cgpa: '8.92', skills: ['Java', 'Spring Boot', 'PostgreSQL', 'Docker'], score: 83 },
  { name: 'Karthik Hegde', usn: '1EW23CS064', cgpa: '8.15', skills: ['Java', 'REST APIs', 'PostgreSQL', 'Git'], score: 75 },
  { name: 'Meghana Rao', usn: '1EW23IS089', cgpa: '7.88', skills: ['Java', 'PostgreSQL', 'Git'], score: 67 },
];

function Icon({ name, size = 16 }: { name: string; size?: number }) {
  const paths: Record<string, string> = {
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
    shield: '<path d="M12 3 4 7v5c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10V7l-8-4Z"/><path d="m9 12 2 2 4-4"/>',
    document: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden dangerouslySetInnerHTML={{ __html: paths[name] ?? '' }} />
  );
}

// ─── Reveal on scroll ─────────────────────────────────────────────────────────
function Reveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); obs.unobserve(el); } }, { threshold: 0.12 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} className={`transition-all duration-500 ease-out ${vis ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'} ${className}`}>
      {children}
    </div>
  );
}

// ─── Main landing page ────────────────────────────────────────────────────────
export default function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Skill matcher state
  const [activePreset, setActivePreset] = useState('java-backend');
  const [selectedSkills, setSelectedSkills] = useState(['Java', 'Spring Boot', 'PostgreSQL', 'REST APIs', 'Git', 'React']);
  const [cgpa, setCgpa] = useState(8.76);
  const [recordReviewed, setRecordReviewed] = useState(true);

  const preset = presets.find(p => p.id === activePreset) ?? presets[0];
  const matched = preset.skills.filter(s => selectedSkills.includes(s));
  const missing = preset.skills.filter(s => !selectedSkills.includes(s));
  const score = preset.skills.length > 0 ? Math.round((matched.length / preset.skills.length) * 100) : 0;
  const academicPass = cgpa >= preset.min && recordReviewed;

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev => prev.includes(skill) ? prev.filter(x => x !== skill) : [...prev, skill]);
  };

  const adjustCgpa = (delta: number) => {
    setCgpa(prev => Math.min(9.5, Math.max(6.8, Math.round((prev + delta) * 100) / 100)));
  };

  const resetMatcher = () => {
    setActivePreset('java-backend');
    setSelectedSkills(['Java', 'Spring Boot', 'PostgreSQL', 'REST APIs', 'Git', 'React']);
    setCgpa(8.76);
    setRecordReviewed(true);
  };

  return (
    <div style={{ fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif', background: '#fff', color: '#111' }}>

      {/* ─── HEADER ──────────────────────────────────────────────────── */}
      <header style={{ height: 64, position: 'sticky', top: 0, zIndex: 30, background: '#fff', borderBottom: '1px solid #E4E4E7' }}>
        <div style={{ width: 'min(calc(100% - 32px), 1280px)', margin: '0 auto', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
          {/* Brand — no PLACEMENT OS tag */}
          <a href="#top" style={{ display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap' }}>
            <svg viewBox="0 0 28 28" fill="none" width={28} height={28}>
              <rect x="1.5" y="1.5" width="25" height="25" rx="3" stroke="#111" strokeWidth="1.75"/>
              <path d="M6.5 20V13.5C6.5 11.2909 8.29086 9.5 10.5 9.5H17.5C19.7091 9.5 21.5 11.2909 21.5 13.5V20M14 9.5V20M5.5 20H22.5" stroke="#111" strokeWidth="1.75"/>
            </svg>
            <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.04em' }}>CareerBridge</span>
          </a>

          {/* Desktop nav removed per design review; clean header with Brand + 2 Portal entry points */}

          {/* Actions: two portal buttons */}
          <div className="hidden md:flex items-center gap-2.5">
            <button
              onClick={() => navigate('/academic/login')}
              style={{ minHeight: 40, padding: '10px 16px', border: '1px solid #D4D4D8', borderRadius: 4, background: '#fff', color: '#111', fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: 'border-color .18s' }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = '#111')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = '#D4D4D8')}
            >
              Academic Portal
            </button>
            <button
              onClick={() => navigate('/management/login')}
              style={{ minHeight: 40, padding: '10px 16px', border: '1px solid #111', borderRadius: 4, background: '#111', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: 'background .18s' }}
              onMouseEnter={e => (e.currentTarget.style.background = '#27272A')}
              onMouseLeave={e => (e.currentTarget.style.background = '#111')}
            >
              Management Portal
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            className="flex md:hidden items-center justify-center"
            onClick={() => setMobileMenuOpen(o => !o)}
            style={{ width: 38, height: 38, border: '1px solid #D4D4D8', background: '#fff', borderRadius: 4, cursor: 'pointer' }}
            aria-label="Toggle menu"
          >
            <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="2">
              <path d="M4 7h16M4 12h16M4 17h16"/>
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden" style={{ background: '#fff', borderTop: '1px solid #E4E4E7', padding: '14px 16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
              <button onClick={() => { navigate('/academic/login'); setMobileMenuOpen(false); }} style={{ padding: '10px 12px', border: '1px solid #D4D4D8', borderRadius: 4, background: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Academic Portal</button>
              <button onClick={() => { navigate('/management/login'); setMobileMenuOpen(false); }} style={{ padding: '10px 12px', border: '1px solid #111', borderRadius: 4, background: '#111', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Management Portal</button>
            </div>
          </div>
        )}
      </header>

      <main id="top">
        {/* ─── COVER HERO ──────────────────────────────────────────────── */}
        <section style={{ position: 'relative', minHeight: 'max(760px, 100svh)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '132px 24px 70px', background: '#fff' }} aria-label="CareerBridge introduction">

          {/* Orbit decorations */}
          <div style={{ position: 'absolute', width: 660, height: 660, right: -330, top: '15%', border: '1px solid #E4E4E7', borderRadius: '50%', pointerEvents: 'none' }} aria-hidden />
          <div style={{ position: 'absolute', width: 900, height: 900, left: -480, top: '3%', border: '1px solid #E4E4E7', borderRadius: '50%', pointerEvents: 'none' }} aria-hidden />

          {/* Floating UI panels */}
          <FloatingStudentProfile />
          <FloatingDrivePanel />
          <FloatingPipeline />
          <FloatingDeptView />

          {/* Centre content */}
          <div style={{ position: 'relative', zIndex: 5, width: 'min(100%, 1120px)', textAlign: 'center', margin: '0 auto' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 13px', border: '1px solid #D4D4D8', borderRadius: 4, background: '#F4F4F5', fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600, letterSpacing: '0.14em', color: '#52525B', marginBottom: 0 }}>
              <span style={{ width: 7, height: 7, background: '#111', borderRadius: '50%', display: 'inline-block' }} />
              THE CAMPUS-TO-CAREER PLATFORM
            </div>
            <h1 style={{ margin: '28px auto 18px', maxWidth: 1120, fontSize: 'clamp(54px, 8vw, 118px)', lineHeight: 0.91, letterSpacing: '-0.075em', fontWeight: 800, color: '#111', textWrap: 'balance' }}>
              Where campus talent<br />
              <em style={{ fontStyle: 'normal', color: '#52525B' }}>meets its next opportunity.</em>
            </h1>
            <p style={{ fontSize: 'clamp(14px, 1.35vw, 18px)', lineHeight: 1.65, color: '#52525B', maxWidth: 650, margin: '0 auto' }}>
              One connected place for students finding their path, departments following their progress, and placement teams opening doors.
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 20, width: 'min(720px, 100%)', margin: '38px auto 0', fontFamily: "'JetBrains Mono', monospace", fontSize: 9, fontWeight: 600, letterSpacing: '0.11em', color: '#52525B' }}>
              <span>FROM THE FIRST DRIVE TO THE FINAL UPDATE</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
                <span style={{ display: 'inline-block', width: 7, height: 7, borderRight: '1px solid #111', borderBottom: '1px solid #111', transform: 'rotate(45deg)' }} />
                SCROLL TO DISCOVER
              </span>
            </div>
          </div>
        </section>

        {/* ─── STORY + SHORTLIST HERO ──────────────────────────────────── */}
        <section style={{ padding: '58px 0 72px', borderBottom: '1px solid #E4E4E7', background: '#fff' }}>
          <div style={{ width: 'min(calc(100% - 32px), 1280px)', margin: '0 auto' }} className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <Reveal>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 9, padding: '7px 11px', background: '#F4F4F5', border: '1px solid #D4D4D8', borderRadius: 4, fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600, letterSpacing: '0.065em', textTransform: 'uppercase', marginBottom: 0 }}>
                <span style={{ width: 7, height: 7, background: '#111', display: 'inline-block' }} />
                FROM CAMPUS TO CAREER
              </div>
              <h1 style={{ fontSize: 'clamp(28px, 3.2vw, 38px)', lineHeight: 1.16, letterSpacing: '-0.045em', margin: '22px 0 18px', fontWeight: 800 }}>
                It starts with an opportunity. It moves forward together.
              </h1>
              <p style={{ fontSize: 16, lineHeight: 1.75, color: '#52525B', maxWidth: 570, margin: 0 }}>
                A company brings an opportunity to campus. Students discover where they fit, departments keep a close eye on their students' progress, and the placement team helps every application find its next step. CareerBridge brings these moments into one connected journey—from the first recruitment drive to the final outcome.
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 26 }}>
                <button onClick={() => navigate('/academic/login')} style={{ minHeight: 40, padding: '10px 16px', border: '1px solid #111', borderRadius: 4, background: '#111', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 9 }}>
                  Academic Portal
                  <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>
                </button>
                <button onClick={() => navigate('/management/login')} style={{ minHeight: 40, padding: '10px 16px', border: '1px solid #D4D4D8', borderRadius: 4, background: '#fff', color: '#111', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                  Management Portal
                </button>
              </div>
              {/* Metrics */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', marginTop: 36, border: '1px solid #E4E4E7', borderRadius: 4 }}>
                {[
                  { label: 'Campus Network', value: '3 Connected Roles' },
                  { label: 'Student Journey', value: 'Drive to Outcome' },
                  { label: 'Career Insight', value: 'Resume Skill Matching' },
                ].map((m, i) => (
                  <div key={m.label} style={{ padding: '15px 14px', borderLeft: i > 0 ? '1px solid #E4E4E7' : 'none' }}>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#52525B' }}>{m.label}</div>
                    <div style={{ fontSize: 13, lineHeight: 1.35, fontWeight: 800, marginTop: 7 }}>{m.value}</div>
                  </div>
                ))}
              </div>
            </Reveal>

            {/* Shortlist preview table */}
            <Reveal>
              <div style={{ border: '1px solid #111', borderRadius: 4, overflow: 'hidden', background: '#fff' }}>
                <div style={{ background: '#111', color: '#fff', padding: '13px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    <span style={{ width: 7, height: 7, background: '#fff', borderRadius: '50%', display: 'inline-block' }} />
                    A LOOK AT A CAMPUS OPPORTUNITY
                  </div>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, fontWeight: 500, color: '#D4D4D8' }}>SAMPLE SHORTLIST</span>
                </div>
                <div style={{ background: '#F4F4F5', padding: '12px 16px', borderBottom: '1px solid #E4E4E7', display: 'flex', justifyContent: 'space-between' }}>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700 }}>#CB-2026-04 — Systems Engineer (Backend)</div>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: '#52525B' }}>Requirement: 7.50 CGPA · 0 Backlogs</div>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr>
                        {['Student / Reg. No.', 'CGPA', 'Skills in Profile', 'Skill Match'].map((h, i) => (
                          <th key={h} style={{ padding: '10px 12px', background: '#fff', borderBottom: '1px solid #E4E4E7', color: '#52525B', fontFamily: "'JetBrains Mono', monospace", fontSize: 9, fontWeight: 600, textTransform: 'uppercase', textAlign: i === 3 ? 'right' : 'left', whiteSpace: 'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {shortlistCandidates.map((c, idx) => (
                        <tr key={c.usn} style={{ borderBottom: idx < shortlistCandidates.length - 1 ? '1px solid #E4E4E7' : 'none' }}>
                          <td style={{ padding: 12, fontSize: 11, verticalAlign: 'top' }}>
                            <div style={{ fontWeight: 700, fontSize: 12 }}>{c.name}</div>
                            <div style={{ marginTop: 5, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', color: '#52525B', fontFamily: "'JetBrains Mono', monospace", fontSize: 9, fontWeight: 500 }}>
                              {c.usn}
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '3px 5px', border: '1px solid #111', background: '#F4F4F5', fontSize: 8, fontWeight: 700 }}>✓ RECORD REVIEWED</span>
                            </div>
                          </td>
                          <td style={{ padding: 12, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 12 }}>{c.cgpa}</td>
                          <td style={{ padding: 12 }}>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                              {c.skills.map(s => (
                                <span key={s} style={{ padding: '3px 5px', background: '#F4F4F5', border: '1px solid #E4E4E7', fontFamily: "'JetBrains Mono', monospace", fontSize: 8, fontWeight: 500 }}>{s}</span>
                              ))}
                            </div>
                          </td>
                          <td style={{ padding: 12, textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 12 }}>
                            {c.score}%
                            <div style={{ width: 60, height: 6, margin: '6px 0 0 auto', background: '#F4F4F5', border: '1px solid #D4D4D8', overflow: 'hidden' }}>
                              <div style={{ width: `${c.score}%`, height: '100%', background: '#111' }} />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div style={{ background: '#F4F4F5', borderTop: '1px solid #E4E4E7', padding: '10px 15px', display: 'flex', justifyContent: 'space-between', fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: '#52525B' }}>
                  <span>Illustrative recruitment drive preview</span>
                  <strong style={{ color: '#111' }}>4 SAMPLE PROFILES</strong>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ─── WORKFLOW STEPS ──────────────────────────────────────────── */}
        <section style={{ background: '#F4F4F5', borderBottom: '1px solid #E4E4E7', padding: '82px 0' }} id="workflow">
          <div style={{ width: 'min(calc(100% - 32px), 1280px)', margin: '0 auto' }}>
            <Reveal>
              <div style={{ maxWidth: 760, marginBottom: 38 }}>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#52525B', marginBottom: 9 }}>THE JOURNEY FROM CAMPUS TO CAREER</div>
                <h2 style={{ fontSize: 'clamp(27px, 3.2vw, 39px)', lineHeight: 1.16, letterSpacing: '-0.045em', fontWeight: 800, margin: 0 }}>One opportunity brings the whole campus together.</h2>
                <p style={{ color: '#52525B', fontSize: 14, lineHeight: 1.75, margin: '14px 0 0', maxWidth: 760 }}>
                  A placement journey is made up of many small steps and many people. The placement team introduces an opportunity, departments stay connected to their students, and students explore the roles that could shape what comes next.
                </p>
              </div>
            </Reveal>

            {/* Steps grid */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_38px_1fr_38px_1fr] gap-2.5 items-stretch mb-[62px]">
              {steps.map((s, i) => (
                <Fragment key={s.step}>
                  {i > 0 && (
                    <div className="flex items-center justify-center py-1 lg:py-0" aria-hidden>
                      <div className="w-[34px] h-[34px] flex items-center justify-center border border-[#D4D4D8] bg-white rounded rotate-90 lg:rotate-0">
                        <Icon name="arrow" size={15} />
                      </div>
                    </div>
                  )}
                  <Reveal>
                    <article style={{ background: '#fff', border: '1px solid #E4E4E7', borderRadius: 4, padding: 23, minHeight: 220, display: 'flex', flexDirection: 'column', height: '100%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 22 }}>
                        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 700, background: '#111', color: '#fff', padding: '6px 9px', borderRadius: 4 }}>{s.step}</span>
                        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, fontWeight: 600, background: '#F4F4F5', border: '1px solid #D4D4D8', padding: '5px 7px', borderRadius: 4 }}>{s.actor}</span>
                      </div>
                      <h3 style={{ fontSize: 17, lineHeight: 1.3, margin: '0 0 10px', fontWeight: 800, letterSpacing: '-0.02em' }}>{s.title}</h3>
                      <p style={{ fontSize: 12, lineHeight: 1.75, color: '#52525B', margin: 0 }}>{s.description}</p>
                    </article>
                  </Reveal>
                </Fragment>
              ))}
            </div>

            {/* Role cards */}
            <Reveal>
              <div style={{ marginBottom: 22 }} id="role-consoles">
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#52525B', marginBottom: 9 }}>THREE PEOPLE, ONE SHARED JOURNEY</div>
                <h3 style={{ fontSize: 25, lineHeight: 1.16, letterSpacing: '-0.045em', fontWeight: 800, margin: 0 }}>A place for everyone who shapes the journey.</h3>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-[22px]">
              {roles.map(r => (
                <Reveal key={r.id}>
                  <article style={{ background: '#fff', border: '1px solid #E4E4E7', borderRadius: 4, padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 290, transition: 'border-color .2s', cursor: 'default' }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = '#111')}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = '#E4E4E7')}
                  >
                    <div>
                      {/* Role icon — no ROLE_OFFICER/ROLE_HOD/ROLE_STUDENT badge */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 23 }}>
                        <div style={{ width: 42, height: 42, border: '1px solid #E4E4E7', background: '#F4F4F5', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 4 }}>
                          <Icon name={r.icon} size={21} />
                        </div>
                      </div>
                      <h3 style={{ fontSize: 19, lineHeight: 1.25, margin: '0 0 11px', fontWeight: 800, letterSpacing: '-0.03em' }}>{r.title}</h3>
                      <p style={{ fontSize: 12, lineHeight: 1.7, color: '#52525B', margin: '0 0 17px' }}>{r.story}</p>
                      <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 22px', display: 'grid', gap: 10 }}>
                        {r.items.map(item => (
                          <li key={item} style={{ display: 'flex', gap: 9, color: '#52525B', fontSize: 11, lineHeight: 1.5 }}>
                            <span style={{ marginTop: 1, flexShrink: 0 }}><Icon name="check" size={14} /></span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      onClick={() => navigate(r.portal)}
                      style={{ width: '100%', fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', background: '#F4F4F5', padding: 11, border: '1px solid #D4D4D8', borderRadius: 4, color: '#111', cursor: 'pointer', transition: 'all .2s', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#111'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#111'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#F4F4F5'; e.currentTarget.style.color = '#111'; e.currentTarget.style.borderColor = '#D4D4D8'; }}
                    >
                      {r.portalLabel}
                      <Icon name="arrow" size={13} />
                    </button>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ─── SKILL MATCHER ───────────────────────────────────────────── */}
        <section style={{ background: '#fff', borderBottom: '1px solid #E4E4E7', padding: '82px 0' }} id="skill-matcher">
          <div style={{ width: 'min(calc(100% - 32px), 1280px)', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20, marginBottom: 34 }}>
              <Reveal>
                <div style={{ maxWidth: 730 }}>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#52525B', marginBottom: 9 }}>A BETTER WAY TO EXPLORE THE FIT</div>
                  <h2 style={{ fontSize: 'clamp(27px, 3vw, 38px)', lineHeight: 1.16, letterSpacing: '-0.045em', fontWeight: 800, margin: 0 }}>See how your skills connect to the opportunity ahead.</h2>
                  <p style={{ color: '#52525B', fontSize: 14, lineHeight: 1.75, margin: '14px 0 0' }}>
                    Every role asks for something different. Choose a sample opening, explore the skills it calls for and adjust a sample resume to see where it aligns. The match is there to inform—not to replace the academic eligibility requirements set for the drive.
                  </p>
                </div>
              </Reveal>
              <button onClick={resetMatcher} style={{ minHeight: 40, padding: '10px 16px', border: '1px solid #D4D4D8', borderRadius: 4, background: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>Reset Demo</button>
            </div>

            {/* Preset tabs */}
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#52525B', marginBottom: 10 }}>Choose a sample job opportunity</div>
            <div style={{ padding: 6, background: '#F4F4F5', border: '1px solid #D4D4D8', borderRadius: 4, marginBottom: 24 }} className="grid grid-cols-1 md:grid-cols-3 gap-[7px]">
              {presets.map(p => (
                <button
                  key={p.id}
                  onClick={() => setActivePreset(p.id)}
                  style={{ border: 0, background: p.id === activePreset ? '#111' : 'transparent', color: p.id === activePreset ? '#fff' : '#111', textAlign: 'left', padding: '12px 13px', borderRadius: 3, cursor: 'pointer', transition: 'background .2s' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center', fontSize: 12, fontWeight: 800 }}>
                    <span>{p.label}</span>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, whiteSpace: 'nowrap', color: p.id === activePreset ? '#D4D4D8' : '#52525B' }}>{p.code}</span>
                  </div>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: p.id === activePreset ? '#D4D4D8' : '#52525B', marginTop: 6 }}>Min CGPA: {p.min.toFixed(2)} · Dept: {p.dept}</div>
                </button>
              ))}
            </div>

            {/* Matcher layout */}
            <div style={{ border: '1px solid #D4D4D8', borderRadius: 4, overflow: 'hidden' }} className="grid grid-cols-1 lg:grid-cols-[7fr_5fr]">
              {/* Left */}
              <div className="p-6 lg:p-7 border-b lg:border-b-0 lg:border-r border-[#E4E4E7]">
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 12 }}>1. Academic eligibility preview</div>
                <div style={{ padding: 15, background: '#F4F4F5', border: '1px solid #E4E4E7', borderRadius: 4, marginBottom: 28 }} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: '#52525B', marginBottom: 9 }}>
                      <span>Candidate CGPA</span><span>Cutoff: {preset.min.toFixed(2)}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button onClick={() => adjustCgpa(-0.25)} style={{ height: 36, width: 36, background: '#fff', border: '1px solid #D4D4D8', borderRadius: 4, fontSize: 18, cursor: 'pointer' }} aria-label="Decrease">−</button>
                      <div style={{ height: 36, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', border: '1px solid #111', borderRadius: 4, fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 700 }}>{cgpa.toFixed(2)} / 10.00</div>
                      <button onClick={() => adjustCgpa(0.25)} style={{ height: 36, width: 36, background: '#fff', border: '1px solid #D4D4D8', borderRadius: 4, fontSize: 18, cursor: 'pointer' }} aria-label="Increase">+</button>
                    </div>
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: '#52525B', marginBottom: 9 }}>
                      <span>Academic record review</span><span>Sample state</span>
                    </div>
                    <button
                      onClick={() => setRecordReviewed(!recordReviewed)}
                      style={{ width: '100%', height: 36, textAlign: 'left', padding: '0 10px', border: `1px solid ${recordReviewed ? '#111' : '#D4D4D8'}`, background: recordReviewed ? '#111' : '#fff', color: recordReviewed ? '#fff' : '#111', borderRadius: 4, fontFamily: "'JetBrains Mono', monospace", fontSize: 9, fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                    >
                      <span>{recordReviewed ? 'STATUS: REVIEWED' : 'STATUS: PENDING'}</span>
                      <span style={{ textDecoration: 'underline' }}>Toggle</span>
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>2. Skills in this sample resume ({selectedSkills.length} selected)</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: '#52525B' }}>Select or clear a skill to explore the match</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                  {allSkills.map(s => (
                    <button
                      key={s}
                      onClick={() => toggleSkill(s)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 10px', background: selectedSkills.includes(s) ? '#111' : '#fff', border: `1px solid ${selectedSkills.includes(s) ? '#111' : '#D4D4D8'}`, color: selectedSkills.includes(s) ? '#fff' : '#111', borderRadius: 4, fontFamily: "'JetBrains Mono', monospace", fontSize: 9, fontWeight: 600, cursor: 'pointer', transition: 'all .15s' }}
                    >
                      {selectedSkills.includes(s) ? '✓' : '+'} {s}
                    </button>
                  ))}
                </div>
                <div style={{ borderTop: '1px solid #E4E4E7', paddingTop: 15, marginTop: 22, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: '#52525B' }}>
                  <span>Sample opportunity: <strong style={{ color: '#111' }}>{preset.label}</strong></span>
                  <span>Departments: <strong style={{ color: '#111' }}>{preset.dept}</strong></span>
                </div>
              </div>

              {/* Right */}
              <div style={{ background: '#F4F4F5', padding: 28, display: 'flex', flexDirection: 'column', gap: 17 }}>
                {/* Score card */}
                <div style={{ background: '#fff', border: '1px solid #E4E4E7', borderRadius: 4, padding: 17 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginBottom: 13 }}>
                    <div>
                      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, fontWeight: 600, color: '#52525B', textTransform: 'uppercase' }}>Resume skill alignment</div>
                      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 38, fontWeight: 800, letterSpacing: '-0.07em' }}>{score}%</div>
                    </div>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: '#52525B', textAlign: 'right' }}>How your skills<br />relate to this role</div>
                  </div>
                  <div style={{ height: 11, border: '1px solid #D4D4D8', background: '#F4F4F5', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ width: `${score}%`, height: '100%', background: '#111', transition: 'width .35s ease' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 9, fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: '#52525B' }}>
                    <span>{matched.length} of {preset.skills.length} required skills</span>
                    <span>Skill insight only</span>
                  </div>
                </div>

                {/* Verdict */}
                <div style={{ border: `1px solid ${academicPass ? '#111' : '#D4D4D8'}`, borderRadius: 4, padding: 14, background: academicPass ? '#111' : '#fff', color: academicPass ? '#fff' : '#111' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 9, fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700, marginBottom: 8 }}>
                    <span>{academicPass ? 'ACADEMIC REQUIREMENTS MET' : 'ACADEMIC REVIEW NEEDED'}</span>
                    <span style={{ padding: '4px 7px', background: academicPass ? '#fff' : '#F4F4F5', border: `1px solid ${academicPass ? '#fff' : '#D4D4D8'}`, color: '#111', fontSize: 9, borderRadius: 4 }}>{academicPass ? 'MEETS' : 'PENDING'}</span>
                  </div>
                  <p style={{ fontSize: 10, lineHeight: 1.6, color: academicPass ? '#D4D4D8' : '#52525B', margin: 0 }}>
                    {!recordReviewed
                      ? 'The sample academic record is awaiting review. Resume skill alignment is shown separately and does not change this status.'
                      : cgpa < preset.min
                        ? `The sample CGPA of ${cgpa.toFixed(2)} is below this drive's minimum requirement of ${preset.min.toFixed(2)}. Resume skill alignment is shown separately.`
                        : 'The sample academic record meets the CGPA requirement for this drive. Resume skill alignment is shown separately as an additional insight.'}
                  </p>
                </div>

                {/* Matched skills */}
                <div style={{ background: '#fff', border: '1px solid #E4E4E7', borderRadius: 4, padding: 17 }}>
                  <h4 style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '0 0 12px', fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700, letterSpacing: '0.05em' }}>
                    MATCHED SKILLS
                    <span style={{ padding: '4px 7px', background: '#F4F4F5', border: '1px solid #D4D4D8', borderRadius: 4, fontSize: 9 }}>{matched.length}</span>
                  </h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, minHeight: 26 }}>
                    {matched.length > 0
                      ? matched.map(s => <span key={s} style={{ padding: '5px 8px', border: '1px solid #111', borderRadius: 4, background: '#111', color: '#fff', fontFamily: "'JetBrains Mono', monospace", fontSize: 9, fontWeight: 600 }}>✓ {s}</span>)
                      : <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: '#52525B' }}>No required skills matched yet.</span>}
                  </div>
                </div>

                {/* Missing skills */}
                <div style={{ background: '#fff', border: '1px solid #E4E4E7', borderRadius: 4, padding: 17 }}>
                  <h4 style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '0 0 12px', fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700, letterSpacing: '0.05em' }}>
                    SKILLS TO DEVELOP
                    <span style={{ padding: '4px 7px', background: '#F4F4F5', border: '1px solid #D4D4D8', borderRadius: 4, fontSize: 9 }}>{missing.length}</span>
                  </h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, minHeight: 26 }}>
                    {missing.length > 0
                      ? missing.map(s => <span key={s} style={{ padding: '5px 8px', border: '1px solid #D4D4D8', borderRadius: 4, background: '#F4F4F5', color: '#52525B', fontFamily: "'JetBrains Mono', monospace", fontSize: 9, fontWeight: 600 }}>− {s}</span>)
                      : <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: '#52525B' }}>All required drive skills are represented.</span>}
                  </div>
                </div>

                <div style={{ background: '#fff', border: '1px solid #E4E4E7', borderRadius: 4, padding: '11px 13px', display: 'flex', justifyContent: 'space-between', fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: '#52525B' }}>
                  <span>resume_match_results.match_score</span>
                  <strong style={{ color: '#111' }}>{score}.00</strong>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ─── FOOTER ──────────────────────────────────────────────────── */}
      <footer style={{ background: '#F4F4F5', borderTop: '1px solid #E4E4E7', padding: '36px 0' }}>
        <div style={{ width: 'min(calc(100% - 32px), 1280px)', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <svg viewBox="0 0 28 28" fill="none" width={22} height={22}>
                <rect x="1.5" y="1.5" width="25" height="25" rx="3" stroke="#111" strokeWidth="1.75"/>
                <path d="M6.5 20V13.5C6.5 11.2909 8.29086 9.5 10.5 9.5H17.5C19.7091 9.5 21.5 11.2909 21.5 13.5V20M14 9.5V20M5.5 20H22.5" stroke="#111" strokeWidth="1.75"/>
              </svg>
              <span style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.04em' }}>CareerBridge</span>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', padding: '5px 8px', background: '#fff', border: '1px solid #D4D4D8', borderRadius: 4 }}>v1.0</span>
            </div>
            <p style={{ fontSize: 10, color: '#52525B', lineHeight: 1.6, maxWidth: 460, margin: '7px 0 0' }}>
              Every campus has students preparing for what comes next, departments supporting their progress and placement teams opening doors. CareerBridge keeps that journey connected—from the first opportunity to the application outcome.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <span style={{ background: '#fff', border: '1px solid #D4D4D8', borderRadius: 4, padding: '8px 10px', fontFamily: "'JetBrains Mono', monospace", fontSize: 9, fontWeight: 600 }}>React · Spring Boot · PostgreSQL</span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: '#52525B' }}>© 2026 CareerBridge</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ─── Floating UI panel components (from prototype, light theme) ───────────────
function floatStyle(extra: React.CSSProperties): React.CSSProperties {
  return {
    position: 'absolute', zIndex: 1, width: 300, padding: '14px 15px 13px',
    background: '#fff', border: '1px solid #D4D4D8', borderRadius: 4,
    color: '#111', pointerEvents: 'none',
    animation: 'floatDrift 8s ease-in-out infinite',
    ...extra,
  };
}

function FloatingStudentProfile() {
  return (
    <div className="hidden xl:block opacity-90" style={floatStyle({ left: '3%', top: '21%', transform: 'rotate(-5deg)', animationDelay: '-1.8s' })} aria-hidden>
      <style>{`@keyframes floatDrift{0%,100%{translate:0 0}50%{translate:0 -13px}} @media(prefers-reduced-motion:reduce){[style*="floatDrift"]{animation:none!important}}`}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, paddingBottom: 11, borderBottom: '1px solid #E4E4E7', fontFamily: "'JetBrains Mono', monospace", fontSize: 8, fontWeight: 600, letterSpacing: '0.11em', color: '#52525B' }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#111', display: 'inline-block' }} />
        STUDENT PROFILE
        <span style={{ marginLeft: 'auto', fontSize: 7, color: '#52525B' }}>01 / 03</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 0 11px' }}>
        <div style={{ width: 35, height: 35, border: '1px solid #D4D4D8', background: '#F4F4F5', display: 'grid', placeItems: 'center', borderRadius: 4, fontSize: 10, fontWeight: 800 }}>RA</div>
        <div>
          <strong style={{ display: 'block', fontSize: 11 }}>Rahul A.</strong>
          <small style={{ display: 'block', fontSize: 8, color: '#52525B', marginTop: 4 }}>Computer Science · 2027</small>
        </div>
        <span style={{ marginLeft: 'auto', border: '1px solid #D4D4D8', color: '#111', padding: '4px 5px', fontFamily: "'JetBrains Mono', monospace", fontSize: 7, fontWeight: 700 }}>REVIEWED</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', borderTop: '1px solid #E4E4E7', borderBottom: '1px solid #E4E4E7', padding: '9px 0' }}>
        {[['CGPA', '8.76'], ['BACKLOGS', '00'], ['SKILLS', '06']].map(([l, v], i) => (
          <div key={l} style={{ borderLeft: i > 0 ? '1px solid #E4E4E7' : 'none', paddingLeft: i > 0 ? 12 : 0 }}>
            <small style={{ display: 'block', fontFamily: "'JetBrains Mono', monospace", fontSize: 7, color: '#52525B' }}>{l}</small>
            <b style={{ display: 'block', fontSize: 13, marginTop: 3 }}>{v}</b>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', paddingTop: 10 }}>
        {['JAVA', 'SPRING BOOT', 'SQL', 'REST API'].map(s => (
          <i key={s} style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 7, fontStyle: 'normal', padding: '4px 5px', background: '#F4F4F5', border: '1px solid #E4E4E7', borderRadius: 3 }}>{s}</i>
        ))}
      </div>
    </div>
  );
}

function FloatingDrivePanel() {
  return (
    <div className="hidden xl:block opacity-90" style={floatStyle({ right: '4%', top: '22%', width: 278, transform: 'rotate(4deg)', animationDelay: '-4s' })} aria-hidden>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, paddingBottom: 11, borderBottom: '1px solid #E4E4E7', fontFamily: "'JetBrains Mono', monospace", fontSize: 8, color: '#52525B' }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#111', display: 'inline-block' }} />
        NEW OPPORTUNITY
        <span style={{ marginLeft: 'auto', fontSize: 7 }}>DRIVE 024</span>
      </div>
      <div style={{ width: 30, height: 30, display: 'grid', placeItems: 'center', margin: '13px 0 8px', background: '#111', color: '#fff', borderRadius: 4, fontSize: 17, fontWeight: 900 }}>N</div>
      <div style={{ fontSize: 14, fontWeight: 800 }}>Graduate Software Engineer</div>
      <div style={{ fontSize: 9, color: '#52525B', marginTop: 5 }}>Northstar Technologies · Bengaluru</div>
      <div style={{ borderTop: '1px solid #E4E4E7', margin: '13px 0 10px' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: "'JetBrains Mono', monospace", fontSize: 7, color: '#52525B' }}>
        <span>MIN CGPA <b style={{ display: 'block', color: '#111', fontSize: 8, marginTop: 4 }}>7.50</b></span>
        <span>DEPARTMENTS <b style={{ display: 'block', color: '#111', fontSize: 8, marginTop: 4 }}>CSE · ISE</b></span>
      </div>
    </div>
  );
}

function FloatingPipeline() {
  return (
    <div className="hidden xl:block opacity-90" style={floatStyle({ right: '7%', bottom: '13%', width: 320, animationDelay: '-2.4s' })} aria-hidden>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, paddingBottom: 11, borderBottom: '1px solid #E4E4E7', fontFamily: "'JetBrains Mono', monospace", fontSize: 8, color: '#52525B' }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#111', display: 'inline-block' }} />
        APPLICATION JOURNEY
        <span style={{ marginLeft: 'auto', fontSize: 7 }}>TRACKING</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', padding: '22px 5px 7px' }}>
        {[true, true, 'active', false].map((n, i) => (
          <div key={i} style={{ display: 'contents' }}>
            {i > 0 && <div style={{ height: 1, flex: 1, background: '#D4D4D8' }} />}
            <div style={{
              width: 13, height: 13, borderRadius: '50%', flexShrink: 0,
              background: n === true ? '#111' : n === 'active' ? '#fff' : '#F4F4F5',
              border: n === 'active' ? '3px solid #fff' : '1px solid #D4D4D8',
              outline: n === 'active' ? '1px solid #111' : 'none',
            }} />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: "'JetBrains Mono', monospace", fontSize: 7, color: '#52525B' }}>
        {['Applied', 'Reviewed', 'Interview', 'Selected'].map(l => <span key={l}>{l}</span>)}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, borderTop: '1px solid #E4E4E7', paddingTop: 10 }}>
        <b style={{ fontSize: 9 }}>Application in review</b>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 7, color: '#52525B' }}>UPDATED JUST NOW</span>
      </div>
    </div>
  );
}

function FloatingDeptView() {
  const bars = [34, 55, 46, 76, 64, 91, 72];
  return (
    <div className="hidden xl:block opacity-90" style={floatStyle({ left: '5%', bottom: '12%', width: 270, animationDelay: '-5.4s' })} aria-hidden>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, paddingBottom: 11, borderBottom: '1px solid #E4E4E7', fontFamily: "'JetBrains Mono', monospace", fontSize: 8, color: '#52525B' }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#111', display: 'inline-block' }} />
        DEPARTMENT VIEW
      </div>
      <div style={{ fontSize: 11, fontWeight: 800, margin: '14px 0 12px' }}>CSE · Placement progress</div>
      <div style={{ height: 61, display: 'flex', alignItems: 'flex-end', gap: 7, borderBottom: '1px solid #D4D4D8', padding: '0 4px' }}>
        {bars.map((h, i) => (
          <div key={i} style={{ flex: 1, background: '#A1A1AA', borderTop: '2px solid #111', borderRadius: '2px 2px 0 0', height: `${h}%` }} />
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontFamily: "'JetBrains Mono', monospace", fontSize: 7, color: '#52525B' }}>
        <span>Applications across the department</span>
        <b style={{ color: '#111' }}>WEEKLY VIEW</b>
      </div>
    </div>
  );
}
