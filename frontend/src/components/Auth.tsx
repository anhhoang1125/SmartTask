import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import logoSrc from "../assets/logodark.png";

interface AuthProps {
  defaultMode?: "login" | "register";
  isModal?: boolean;
}

export const Auth: React.FC<AuthProps> = ({ defaultMode = "login", isModal = false }) => {
  const { login, register, error, loading, clearError } = useAuth();
  const [isLogin, setIsLogin] = useState<boolean>(defaultMode === "login");
  
  // Login State
  const [loginEmail, setLoginEmail] = useState<string>("");
  const [loginPassword, setLoginPassword] = useState<string>("");
  
  // Register State
  const [regEmail, setRegEmail] = useState<string>("");
  const [regPassword, setRegPassword] = useState<string>("");
  const [regFullName, setRegFullName] = useState<string>("");
  const [regPhoneNumber, setRegPhoneNumber] = useState<string>("");

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    const success = await login(loginEmail, loginPassword);
    if (success) {
      sessionStorage.setItem("show_login_success_toast", "true");
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    const success = await register(regEmail, regPassword, regFullName, regPhoneNumber || undefined);
    if (success) {
      sessionStorage.setItem("show_register_success_toast", "true");
    }
  };

  const formCard = (
    <div className="relative w-full md:h-[540px] min-h-[480px] bg-white border border-[#c1c6d7]/40 rounded-[24px] shadow-[0_12px_40px_rgba(0,88,188,0.12)] overflow-hidden flex select-none text-[#131b2e] font-['Inter',sans-serif]">
      {/* ==================== SIGN UP FORM ==================== */}
      <div className={`absolute top-0 left-0 w-full md:w-1/2 h-full transition-all duration-[750ms] cubic-bezier(0.4, 0, 0.2, 1) flex flex-col justify-center px-8 sm:px-12 bg-white ${isLogin ? 'opacity-0 z-10 translate-x-0 pointer-events-none' : 'opacity-100 z-50 md:translate-x-full pointer-events-auto'}`}>
        <div className="mb-6 text-left">
          <h2 className="text-2xl sm:text-3xl font-extrabold font-['Plus_Jakarta_Sans',sans-serif] text-[#131b2e] tracking-tight">
            Tạo Tài Khoản
          </h2>
          <p className="text-xs font-medium text-[#414755] mt-1.5 leading-relaxed">
            Quản lý dự án thông minh cùng đội ngũ của bạn.
          </p>
        </div>
        
        {!isLogin && error && (
          <div className="mb-4 flex justify-between items-center bg-red-50 border border-red-200 text-red-600 px-4 py-2.5 rounded-xl text-xs font-bold">
            <span>{error}</span>
            <button type="button" className="text-red-500 font-bold text-lg hover:text-red-700 leading-none" onClick={clearError}>&times;</button>
          </div>
        )}

        <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[11px] font-bold text-[#414755] uppercase tracking-wider mb-1" htmlFor="regFullName">HỌ VÀ TÊN</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#0058bc] transition-colors">
                <span className="material-symbols-outlined text-[18px]">badge</span>
              </div>
              <input
                className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-[#c1c6d7]/50 rounded-xl text-sm text-[#131b2e] focus:outline-none focus:border-[#0058bc] focus:ring-4 focus:ring-[#0058bc]/10 transition-all placeholder:text-slate-400 font-medium"
                id="regFullName" placeholder="Nguyễn Văn A" required type="text"
                value={regFullName} onChange={(e) => setRegFullName(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#414755] uppercase tracking-wider mb-1" htmlFor="regPhoneNumber">SỐ ĐIỆN THOẠI (TÙY CHỌN)</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#0058bc] transition-colors">
                <span className="material-symbols-outlined text-[18px]">call</span>
              </div>
              <input
                className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-[#c1c6d7]/50 rounded-xl text-sm text-[#131b2e] focus:outline-none focus:border-[#0058bc] focus:ring-4 focus:ring-[#0058bc]/10 transition-all placeholder:text-slate-400 font-medium"
                id="regPhoneNumber" placeholder="0912345678" type="tel"
                value={regPhoneNumber} onChange={(e) => setRegPhoneNumber(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#414755] uppercase tracking-wider mb-1" htmlFor="regEmail">EMAIL CÔNG VIỆC</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#0058bc] transition-colors">
                <span className="material-symbols-outlined text-[18px]">mail</span>
              </div>
              <input
                className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-[#c1c6d7]/50 rounded-xl text-sm text-[#131b2e] focus:outline-none focus:border-[#0058bc] focus:ring-4 focus:ring-[#0058bc]/10 transition-all placeholder:text-slate-400 font-medium"
                id="regEmail" placeholder="name@company.com" required type="email"
                value={regEmail} onChange={(e) => setRegEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#414755] uppercase tracking-wider mb-1" htmlFor="regPassword">MẬT KHẨU</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#0058bc] transition-colors">
                <span className="material-symbols-outlined text-[18px]">lock</span>
              </div>
              <input
                className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-[#c1c6d7]/50 rounded-xl text-sm text-[#131b2e] focus:outline-none focus:border-[#0058bc] focus:ring-4 focus:ring-[#0058bc]/10 transition-all placeholder:text-slate-400 font-medium"
                id="regPassword" placeholder="••••••••" required type="password"
                value={regPassword} onChange={(e) => setRegPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            className="w-full mt-3 flex justify-center py-3.5 px-6 rounded-full font-bold text-white bg-[#0058bc] hover:bg-[#004493] active:scale-[0.98] transition-all disabled:opacity-60 items-center gap-2 shadow-md shadow-[#0058bc]/25 cursor-pointer text-xs uppercase tracking-wider"
            type="submit" disabled={loading}
          >
            {loading && !isLogin && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>}
            ĐĂNG KÝ TÀI KHOẢN
          </button>
        </form>
        
        <div className="md:hidden text-center mt-6">
          <p className="text-xs font-medium text-slate-500">
            Đã có tài khoản?{" "}
            <button type="button" onClick={() => { setIsLogin(true); clearError(); }} className="text-[#0058bc] font-bold hover:underline">
              Đăng nhập
            </button>
          </p>
        </div>
      </div>

      {/* ==================== SIGN IN FORM ==================== */}
      <div className={`absolute top-0 left-0 w-full md:w-1/2 h-full transition-all duration-[750ms] cubic-bezier(0.4, 0, 0.2, 1) flex flex-col justify-center px-8 sm:px-12 bg-white ${isLogin ? 'opacity-100 z-20 translate-x-0 pointer-events-auto' : 'opacity-0 z-10 md:translate-x-full pointer-events-none'}`}>
        <div className="mb-6 text-left">
          <h2 className="text-2xl sm:text-3xl font-extrabold font-['Plus_Jakarta_Sans',sans-serif] text-[#131b2e] tracking-tight">
            Đăng Nhập
          </h2>
          <p className="text-xs font-medium text-[#414755] mt-1.5 leading-relaxed">
            Chào mừng quay trở lại SmartTask Workspace.
          </p>
        </div>

        {isLogin && error && (
          <div className="mb-5 flex justify-between items-center bg-red-50 border border-red-200 text-red-600 px-4 py-2.5 rounded-xl text-xs font-bold">
            <span>{error}</span>
            <button type="button" className="text-red-500 font-bold text-lg hover:text-red-700 leading-none" onClick={clearError}>&times;</button>
          </div>
        )}

        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-[#414755] uppercase tracking-wider mb-1" htmlFor="loginEmail">EMAIL CÔNG VIỆC</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#0058bc] transition-colors">
                <span className="material-symbols-outlined text-[18px]">mail</span>
              </div>
              <input
                className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-[#c1c6d7]/50 rounded-xl text-sm text-[#131b2e] focus:outline-none focus:border-[#0058bc] focus:ring-4 focus:ring-[#0058bc]/10 transition-all placeholder:text-slate-400 font-medium"
                id="loginEmail" placeholder="name@company.com" required type="email"
                value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-[11px] font-bold text-[#414755] uppercase tracking-wider" htmlFor="loginPassword">MẬT KHẨU</label>
              <button type="button" onClick={() => alert("Tính năng quên mật khẩu đang phát triển")} className="text-[11px] font-semibold text-[#0058bc] hover:underline cursor-pointer">Quên mật khẩu?</button>
            </div>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#0058bc] transition-colors">
                <span className="material-symbols-outlined text-[18px]">lock</span>
              </div>
              <input
                className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-[#c1c6d7]/50 rounded-xl text-sm text-[#131b2e] focus:outline-none focus:border-[#0058bc] focus:ring-4 focus:ring-[#0058bc]/10 transition-all placeholder:text-slate-400 font-medium"
                id="loginPassword" placeholder="••••••••" required type="password"
                value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            className="w-full mt-4 flex justify-center py-3.5 px-6 rounded-full font-bold text-white bg-[#0058bc] hover:bg-[#004493] active:scale-[0.98] transition-all disabled:opacity-60 items-center gap-2 shadow-md shadow-[#0058bc]/25 cursor-pointer text-xs uppercase tracking-wider"
            type="submit" disabled={loading}
          >
            {loading && isLogin && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>}
            ĐĂNG NHẬP
          </button>
        </form>

        <div className="md:hidden text-center mt-6">
          <p className="text-xs font-medium text-slate-500">
            Chưa có tài khoản?{" "}
            <button type="button" onClick={() => { setIsLogin(false); clearError(); }} className="text-[#0058bc] font-bold hover:underline">
              Đăng ký ngay
            </button>
          </p>
        </div>
      </div>

      {/* ==================== OVERLAY CONTAINER (Desktop Only) ==================== */}
      <div className={`hidden md:block absolute top-0 left-1/2 w-1/2 h-full overflow-hidden transition-transform duration-[750ms] cubic-bezier(0.4, 0, 0.2, 1) z-50 ${isLogin ? 'translate-x-0' : '-translate-x-full'}`}>
        <div
          className={`relative -left-full h-full w-[200%] transition-transform duration-[750ms] cubic-bezier(0.4, 0, 0.2, 1) text-white ${isLogin ? 'translate-x-0' : 'translate-x-1/2'}`}
          style={{
            backgroundColor: "#0058bc",
            backgroundImage: `linear-gradient(135deg, #0058bc 0%, #004493 60%, #001a41 100%)`
          }}
        >
          {/* Overlay Soft Glow */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.15)_0%,transparent_50%)] pointer-events-none" />

          {/* Overlay Left Panel (Shown when user is on Sign Up) */}
          <div className={`absolute top-0 left-0 w-1/2 h-full flex flex-col items-center justify-center p-10 text-center transition-transform duration-[750ms] cubic-bezier(0.4, 0, 0.2, 1) ${isLogin ? '-translate-x-[20%]' : 'translate-x-0'}`}>
            <div className="flex items-center gap-2.5 mb-6 bg-white px-4 py-2 rounded-xl shadow-md border border-white/20">
              <img src={logoSrc} alt="SmartTask Logo" className="w-6 h-6 object-contain rounded-md" />
              <span className="font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold text-[#0058bc]">SmartTask</span>
            </div>

            <h3 className="text-2xl font-extrabold font-['Plus_Jakarta_Sans',sans-serif] tracking-tight text-white mb-2 leading-snug">
              CHÀO MỪNG TRỞ LẠI!
            </h3>
            <p className="text-xs text-slate-100/90 mb-8 max-w-[260px] leading-relaxed font-medium">
              Để duy trì đồng bộ công việc và giao tiếp với đội nhóm, vui lòng đăng nhập bằng tài khoản của bạn.
            </p>

            <button
              type="button"
              onClick={() => { setIsLogin(true); clearError(); }}
              className="px-7 py-3 rounded-full border-2 border-white text-white text-xs font-bold tracking-wider hover:bg-white hover:text-[#0058bc] transition-all duration-300 shadow-md active:scale-95 cursor-pointer uppercase"
            >
              ĐĂNG NHẬP NGAY
            </button>
          </div>

          {/* Overlay Right Panel (Shown when user is on Sign In) */}
          <div className={`absolute top-0 right-0 w-1/2 h-full flex flex-col items-center justify-center p-10 text-center transition-transform duration-[750ms] cubic-bezier(0.4, 0, 0.2, 1) ${isLogin ? 'translate-x-0' : 'translate-x-[20%]'}`}>
            <div className="flex items-center gap-2.5 mb-6 bg-white px-4 py-2 rounded-xl shadow-md border border-white/20">
              <img src={logoSrc} alt="SmartTask Logo" className="w-6 h-6 object-contain rounded-md" />
              <span className="font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold text-[#0058bc]">SmartTask</span>
            </div>

            <h3 className="text-2xl font-extrabold font-['Plus_Jakarta_Sans',sans-serif] tracking-tight text-white mb-2 leading-snug">
              XIN CHÀO BẠN MỚI!
            </h3>
            <p className="text-xs text-slate-100/90 mb-8 max-w-[260px] leading-relaxed font-medium">
              Thiết lập tài khoản doanh nghiệp của bạn và bắt đầu hành trình cải tiến hiệu suất đội ngũ.
            </p>

            <button
              type="button"
              onClick={() => { setIsLogin(false); clearError(); }}
              className="px-7 py-3 rounded-full border-2 border-white text-white text-xs font-bold tracking-wider hover:bg-white hover:text-[#0058bc] transition-all duration-300 shadow-md active:scale-95 cursor-pointer uppercase"
            >
              TẠO TÀI KHOẢN NGAY
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (isModal) return formCard;

  return (
    <div 
      className="min-h-screen flex flex-col justify-center items-center p-4 sm:p-6 overflow-hidden relative w-full select-none text-[#131b2e]"
      style={{ backgroundColor: "#faf8ff" }}
    >
      <main className="w-full max-w-4xl relative z-10">
        {formCard}
      </main>
    </div>
  );
};
