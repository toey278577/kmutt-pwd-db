import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, XCircle, Mail, Lock, Users, BarChart3, FileText, KeyRound, Info } from 'lucide-react';
import { login, getHealth } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { loginSuccess } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [serverReady, setServerReady] = useState(false);

  // ปลุก/เช็คหลังบ้านทันทีที่เปิดหน้า — ระหว่างรอขึ้น "กำลังเชื่อมต่อเซิร์ฟเวอร์..."
  useEffect(() => {
    getHealth()
      .then(() => setServerReady(true))
      .catch(() => setServerReady(true)); // ถ้า error ก็ถือว่าพยายามแล้ว
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await login(form);
      // ถ้า server ยังไม่ ready → รอให้ health check เสร็จก่อน แล้วค่อยเข้าระบบ
      if (!serverReady) await getHealth().catch(() => {}).then(() => new Promise(r => setTimeout(r, 300)));
      loginSuccess(res.data);
      navigate('/', { replace: true });
    } catch (err) {
      // หลังบ้านส่งข้อความไทยมาเอง (รหัสผิด / ลองผิดเกินกำหนด) · ไม่มีข้อความ = เซิร์ฟเวอร์ล่ม/เน็ตหลุด อย่าบอกว่ารหัสผิด
      const status = err.response?.status;
      setError(err.response?.data?.error
        || (status && status < 500 ? 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' : 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่อีกครั้ง'));
      setLoading(false);
    }
  };

  return (
    <div className="login-page min-h-screen flex bg-[#faf6f2] overflow-hidden">

      {/* ════════ LEFT — BRAND PANEL (desktop) ════════ */}
      <div className="login-brand hidden lg:flex flex-col justify-between w-[52%] relative overflow-hidden p-12">

        {/* animated floating blobs */}
        <div className="absolute -top-20 -left-20 w-96 h-96 rounded-full opacity-30 blur-3xl pointer-events-none animate-[float1_14s_ease-in-out_infinite]"
          style={{ background: 'radial-gradient(circle,#fbbf24,transparent 70%)' }} />
        <div className="absolute bottom-0 -right-16 w-[28rem] h-[28rem] rounded-full opacity-25 blur-3xl pointer-events-none animate-[float2_18s_ease-in-out_infinite]"
          style={{ background: 'radial-gradient(circle,#f2622b,transparent 70%)' }} />
        <div className="absolute top-1/3 left-1/4 w-72 h-72 rounded-full opacity-20 blur-3xl pointer-events-none animate-[float1_20s_ease-in-out_infinite_reverse]"
          style={{ background: 'radial-gradient(circle,#ffa783,transparent 70%)' }} />
        {/* dot grid */}
        <div className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '34px 34px' }} />

        {/* Logo + Title */}
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-14">
            <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center shadow-2xl ring-4 ring-white/20">
              <img src="/logo-seal.png" alt="KMUTT" className="h-12 w-12 object-contain rounded-full"
                onError={e => { e.target.style.display='none'; }} />
            </div>
            <div>
              <p className="text-white text-sm font-black tracking-[0.2em] uppercase">KMUTT</p>
              <p className="text-orange-100/70 text-xs">มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าธนบุรี</p>
            </div>
          </div>

          <h1 className="text-[2.7rem] font-black text-white leading-[1.1] mb-5 drop-shadow-sm">
            ระบบฐานข้อมูล<br />
            <span style={{ WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              backgroundImage: 'linear-gradient(90deg,#fff5f0,#fde68a)' }}>
              คนพิการ มจธ.
            </span>
          </h1>
          <p className="text-white/70 text-sm leading-relaxed max-w-md">
            โครงการฝึกอบรม-ฝึกงานคนพิการ เพื่อเตรียมความพร้อม
            เข้าสู่สถานประกอบการอย่างมีคุณภาพและยั่งยืน
          </p>
        </div>

        {/* Feature chips */}
        <div className="relative z-10 space-y-3.5">
          {[
            { icon: Users, text: 'จัดการข้อมูลคนพิการครบวงจร แยกตามรุ่น' },
            { icon: BarChart3, text: 'Dashboard สถิติแบบ real-time พร้อมประเมินทักษะ' },
            { icon: FileText, text: 'ออกรายงาน & ใบ Certificate พิมพ์/PDF ได้ทันที' },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-3.5 group">
              <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0 group-hover:bg-white/25 transition-colors">
                <Icon size={18} className="text-white" />
              </div>
              <p className="text-white/85 text-sm font-medium">{text}</p>
            </div>
          ))}
          {/* ป้ายเวอร์ชัน — LIVE + แสงวิ่งผ่าน */}
          <div className="flex items-center gap-3 pt-5 flex-wrap">
            <span className="relative inline-flex items-center gap-2 px-3 py-1.5 rounded-full
              bg-white/10 border border-white/25 backdrop-blur-md overflow-hidden animate-glow-pulse">
              {/* แสงวิ่งผ่าน */}
              <span className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shine pointer-events-none" />
              {/* จุดเขียวเต้น */}
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"
                  style={{ boxShadow: '0 0 8px 2px rgba(52,211,153,0.8)' }} />
              </span>
              <span className="relative text-emerald-200 text-[10px] font-black tracking-[0.2em]">LIVE</span>
              <span className="relative w-px h-3.5 bg-white/25" />
              <span className="relative text-white text-xs font-black tracking-wider">v{__APP_VERSION__}</span>
            </span>
            <p className="text-white/40 text-xs">Developed by Suthat Srisawat · 2026</p>
          </div>
        </div>
      </div>

      {/* ════════ RIGHT — FORM PANEL ════════ */}
      <div className="flex-1 flex items-center justify-center px-4 py-8 sm:p-6 relative">
        {/* soft accent glows */}
        <div className="login-glow absolute top-10 right-10 w-72 h-72 rounded-full opacity-30 blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(circle,#ffcdb6,transparent 70%)' }} />
        <div className="login-glow absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-20 blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(circle,#ffa783,transparent 70%)' }} />

        <div className="w-full max-w-[440px] relative z-10 animate-[cardIn_.5s_ease-out]">
          {/* Card */}
          <div className="login-card rounded-[1.25rem] bg-white border border-[#ece4dd] overflow-hidden">
            {/* หัวการ์ด — พื้นส้มอ่อนไล่สี + ตรา มจธ. */}
            <div className="login-head px-6 pt-8 pb-6 text-center border-b">
              <img src="/logo-seal.png" alt="ตรา มจธ." className="mx-auto h-16 w-16 object-contain rounded-full drop-shadow-sm"
                onError={e => { e.target.style.display='none'; }} />
              <h2 className="login-title text-2xl sm:text-[1.75rem] font-bold leading-tight mt-4">เข้าสู่ระบบ</h2>
              {/* แยกเป็น 2 ก้อน — จอแคบตัดบรรทัดตรงกลาง ไม่ให้คำท้ายตกบรรทัดเดี่ยว */}
              <p className="login-sub mt-1.5 text-[15px] leading-relaxed">
                <span className="inline-block">ระบบฐานข้อมูลคนพิการ มจธ.</span>{' '}
                <span className="inline-block">สำหรับเจ้าหน้าที่โครงการ</span>
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-4">
              {error && (
                <div role="alert" data-login-error className="login-alert flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm font-medium">
                  <XCircle size={18} className="flex-shrink-0 mt-px" />
                  <span>{error}</span>
                </div>
              )}

              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="login-email" className="login-label font-semibold">อีเมล</label>
                <div className="login-field group flex items-center gap-2.5 h-12 px-3.5 rounded-xl border transition-all">
                  <Mail size={18} className="login-icon flex-shrink-0 transition-colors" />
                  <input
                    id="login-email"
                    type="email"
                    placeholder="เช่น somchai@kmutt.ac.th"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    required
                    autoComplete="username"
                    autoCapitalize="off"
                    spellCheck={false}
                    className="grow min-w-0 h-full bg-transparent outline-none text-[15px]"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="login-password" className="login-label font-semibold">รหัสผ่าน</label>
                <div className="login-field group flex items-center gap-2.5 h-12 pl-3.5 pr-1.5 rounded-xl border transition-all">
                  <Lock size={18} className="login-icon flex-shrink-0 transition-colors" />
                  <input
                    id="login-password"
                    type={showPw ? 'text' : 'password'}
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    required
                    autoComplete="current-password"
                    className="grow min-w-0 h-full bg-transparent outline-none text-[15px]"
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    aria-label={showPw ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'} title={showPw ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                    className="login-eye w-9 h-9 flex-shrink-0 rounded-lg flex items-center justify-center transition-colors">
                    {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="login-btn w-full h-12 rounded-xl text-base font-semibold text-white flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-70 !mt-5">
                {loading
                  ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />กำลังเข้าสู่ระบบ...</>
                  : <><LogIn size={18} />เข้าสู่ระบบ</>}
              </button>

              {/* ช่วยเหลือ */}
              {/* แต่ละวลีเป็นก้อน inline-block — จอแคบตัดบรรทัดระหว่างวลี ไม่ตัดกลางคำ (เช่น "ผู้|ใช้") */}
              <p className="login-help text-sm leading-relaxed flex items-start gap-2 !mt-5">
                <KeyRound size={16} className="flex-shrink-0 mt-0.5" />
                <span><span className="inline-block">ลืมรหัสผ่าน? ติดต่อผู้ดูแลระบบ</span>{' '}
                  <span className="inline-block">เพื่อตั้งรหัสผ่านใหม่ให้</span></span>
              </p>
              <p className="login-help text-sm leading-relaxed flex items-start gap-2">
                <Info size={16} className="flex-shrink-0 mt-0.5" />
                <span><span className="inline-block">ยังไม่มีบัญชี? ติดต่อผู้ดูแลระบบ</span>{' '}
                  <span className="inline-block">เพื่อขอเปิดบัญชีผู้ใช้</span></span>
              </p>
            </form>
          </div>

          {/* Server warm-up indicator */}
          {!serverReady && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <div className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
              <p className="login-meta-text text-xs">กำลังเชื่อมต่อเซิร์ฟเวอร์...</p>
            </div>
          )}

          {/* เวอร์ชัน + ผู้พัฒนา (จอเล็ก — จอใหญ่อยู่ในแผงซ้าย) */}
          <p className="login-meta lg:hidden login-meta-text text-center text-xs mt-4">
            v{__APP_VERSION__} · Developed by Suthat Srisawat · 2026
          </p>
        </div>
      </div>

      {/* animations */}
      <style>{`
        @keyframes float1 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(30px,-20px) scale(1.08); } }
        @keyframes float2 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-25px,20px) scale(1.1); } }
        @keyframes cardIn { from { opacity: 0; transform: translateY(16px) scale(.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
      `}</style>
    </div>
  );
}
