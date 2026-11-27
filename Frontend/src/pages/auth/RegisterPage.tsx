import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { departmentService } from '../../services/departmentService';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { registerStudent } = useAuth();
  const departments = departmentService.getDepartments();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [departmentId, setDepartmentId] = useState(departments[0]?.id ?? 'dept-cse');
  const [graduationYear, setGraduationYear] = useState(2027);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !registrationNumber.trim() || !password.trim()) {
      setError('Please complete all required fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    setLoading(true);
    const res = await registerStudent({
      name,
      email,
      password,
      registrationNumber,
      departmentId,
      graduationYear,
      phone,
    });
    setLoading(false);
    if (res.success && res.redirectTo) {
      navigate(res.redirectTo, { replace: true });
    } else {
      setError(res.error ?? 'Registration failed.');
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="border-b border-[#E4E4E7] h-16 flex items-center px-6 justify-between">
        <button onClick={() => navigate('/')} className="flex items-center gap-2">
          <svg viewBox="0 0 28 28" fill="none" width={22} height={22}>
            <rect x="1.5" y="1.5" width="25" height="25" rx="3" stroke="#111111" strokeWidth="1.75"/>
            <path d="M6.5 20V13.5C6.5 11.2909 8.29086 9.5 10.5 9.5H17.5C19.7091 9.5 21.5 11.2909 21.5 13.5V20M14 9.5V20M5.5 20H22.5" stroke="#111111" strokeWidth="1.75"/>
          </svg>
          <span className="text-[15px] font-black tracking-tight">CareerBridge</span>
        </button>
        <span className="font-mono text-[10px] font-semibold tracking-widest text-[#52525B] uppercase border border-[#D4D4D8] bg-[#F4F4F5] px-2.5 py-1.5 rounded">
          Academic Portal
        </span>
      </header>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="mb-6">
            <div className="font-mono text-[10px] font-semibold tracking-widest text-[#52525B] uppercase mb-2">
              Student Registration · Academic Portal
            </div>
            <h1 className="text-2xl font-black tracking-tight">Create student account</h1>
            <p className="mt-1.5 text-sm text-[#52525B]">
              Self-registration creates a Student account only. HOD and Placement Officer accounts are provisioned by the institution.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-mono text-[10px] font-semibold tracking-wider text-[#52525B] uppercase mb-1.5">Full Name *</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Aditi Rao"
                className="w-full h-10 px-3 border border-[#D4D4D8] rounded text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-mono text-[10px] font-semibold tracking-wider text-[#52525B] uppercase mb-1.5">Registration No. *</label>
                <input
                  type="text"
                  value={registrationNumber}
                  onChange={e => setRegistrationNumber(e.target.value)}
                  placeholder="1EW23CS120"
                  className="w-full h-10 px-3 border border-[#D4D4D8] rounded text-sm font-mono focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] font-semibold tracking-wider text-[#52525B] uppercase mb-1.5">Phone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full h-10 px-3 border border-[#D4D4D8] rounded text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-mono text-[10px] font-semibold tracking-wider text-[#52525B] uppercase mb-1.5">Department *</label>
                <select
                  value={departmentId}
                  onChange={e => setDepartmentId(e.target.value)}
                  className="w-full h-10 px-3 border border-[#D4D4D8] rounded text-sm bg-white focus:outline-none focus:border-[#111111]"
                >
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.code} — {d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] font-semibold tracking-wider text-[#52525B] uppercase mb-1.5">Graduation Year *</label>
                <select
                  value={graduationYear}
                  onChange={e => setGraduationYear(Number(e.target.value))}
                  className="w-full h-10 px-3 border border-[#D4D4D8] rounded text-sm bg-white focus:outline-none focus:border-[#111111]"
                >
                  <option value={2026}>2026</option>
                  <option value={2027}>2027</option>
                  <option value={2028}>2028</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold tracking-wider text-[#52525B] uppercase mb-1.5">Institutional Email *</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@college.edu"
                className="w-full h-10 px-3 border border-[#D4D4D8] rounded text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold tracking-wider text-[#52525B] uppercase mb-1.5">Password *</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full h-10 px-3 border border-[#D4D4D8] rounded text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-700">{error}</div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 bg-[#111111] text-white text-sm font-bold rounded hover:bg-[#27272A] disabled:opacity-50 transition-colors"
            >
              {loading ? 'Creating account…' : 'Create Student Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button onClick={() => navigate('/academic/login')} className="text-xs font-semibold text-[#111111] underline underline-offset-2">
              Already have an account? Sign in →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
