"use client";
import React, { useEffect, useRef } from "react";
import logoSrc from "../assets/logodark.png";

interface LandingPageProps {
  onOpenAuth: (mode?: "login" | "register") => void;
}

function useScrollReveal() {
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          (e.target as HTMLElement).classList.add("revealed");
        }
      }),
      { threshold: 0.1 }
    );
    document.querySelectorAll(".reveal").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
}

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenAuth }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -9999, y: -9999, active: false });
  const rafRef = useRef<number>(0);
  useScrollReveal();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);
    const colors = ["#0058bc","#0070eb","#00c1fd","#75d1ff","#adc6ff"];
    const pts = Array.from({ length: 80 }, () => ({
      x: Math.random() * (canvas.width || 1200),
      y: Math.random() * (canvas.height || 700),
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      r: Math.random() * 2 + 1,
      baseR: 0,
      alpha: Math.random() * 0.35 + 0.15,
      ang: Math.random() * Math.PI * 2,
      spd: Math.random() * 0.015 + 0.008,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
    pts.forEach(p => { p.baseR = p.r; });
    const draw = () => {
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const mx = mouseRef.current.x, my = mouseRef.current.y;
      pts.forEach(p => {
        p.ang += p.spd;
        p.x += p.vx + Math.sin(p.ang) * 0.25;
        p.y += p.vy + Math.cos(p.ang * 0.8) * 0.25;
        if (mouseRef.current.active) {
          const dx = p.x - mx, dy = p.y - my, d = Math.sqrt(dx*dx+dy*dy);
          if (d < 120 && d > 0) { const f = (120-d)/120; p.x += (dx/d)*f*2.5; p.y += (dy/d)*f*2.5; p.r = p.baseR + f*3; }
          else p.r = Math.max(p.baseR, p.r - 0.08);
        }
        if (p.x < 0) p.x = canvas.width; if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height; if (p.y > canvas.height) p.y = 0;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
        ctx.fillStyle = p.color; ctx.globalAlpha = p.alpha; ctx.fill();
      });
      ctx.lineWidth = 0.5;
      for (let i = 0; i < pts.length; i++) for (let j = i+1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d = Math.sqrt(dx*dx+dy*dy);
        if (d < 90) { ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.strokeStyle = "#0058bc"; ctx.globalAlpha = (1-d/90)*0.12; ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
      rafRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { window.removeEventListener("resize", resize); cancelAnimationFrame(rafRef.current); };
  }, []);

  const onMM = (e: React.MouseEvent) => {
    const r = canvasRef.current?.getBoundingClientRect();
    if (r) mouseRef.current = { x: e.clientX - r.left, y: e.clientY - r.top, active: true };
  };

  return (
    <>
      <style>{`
        body { overflow-x: hidden; }
        .lp-root { font-family: 'Inter', sans-serif; background: #faf8ff; color: #131b2e; }
        .glass-nav { background: rgba(255,255,255,0.85); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); }
        .ambient-shadow { box-shadow: 0 4px 24px rgba(0,88,188,0.08); }
        .ambient-shadow-hover:hover { box-shadow: 0 12px 32px rgba(0,88,188,0.12); transform: translateY(-2px); transition: all 0.3s ease; }
        .reveal { opacity: 0; transform: translateY(24px); transition: opacity 0.6s ease, transform 0.6s ease; }
        .reveal.revealed { opacity: 1; transform: translateY(0); }
        .reveal-d1 { transition-delay: 0.1s; }
        .reveal-d2 { transition-delay: 0.2s; }
      `}</style>

      <div className="lp-root">
        {/* ── STICKY HEADER ── */}
        <header className="glass-nav sticky top-0 z-50 shadow-sm border-b border-[#c1c6d7]/30">
          <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px", height: 80, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 22, fontWeight: 700, color: "#0058bc" }}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
              <img src={logoSrc} alt="SmartTask" style={{ width: 32, height: 32, borderRadius: 8, objectFit: "contain" }} />
              SmartTask
            </div>
            <nav style={{ display: "flex", gap: 32, fontSize: 14, fontWeight: 600, color: "#414755" }}>
              {[["Process","#problem"],["Features","#solution"],["Stories","#proof"],["Pricing","#cta"]].map(([l,h]) => (
                <a key={l} href={h} style={{ color: "#414755", textDecoration: "none" }}
                  onMouseEnter={e => (e.currentTarget.style.color = "#0058bc")}
                  onMouseLeave={e => (e.currentTarget.style.color = "#414755")}>{l}</a>
              ))}
            </nav>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <button onClick={() => onOpenAuth("login")} style={{ fontSize: 14, fontWeight: 600, color: "#131b2e", background: "none", border: "none", cursor: "pointer" }}>Log In</button>
              <button onClick={() => onOpenAuth("register")} style={{ fontSize: 14, fontWeight: 600, color: "white", background: "#0058bc", border: "none", borderRadius: 9999, padding: "12px 24px", cursor: "pointer", boxShadow: "0 2px 8px rgba(0,88,188,0.2)" }}>Get Started</button>
            </div>
          </div>
        </header>

        {/* ── HERO ── */}
        <section style={{ position: "relative", paddingTop: 80, paddingBottom: 120, overflow: "hidden" }}
          onMouseMove={onMM} onMouseLeave={() => { mouseRef.current.active = false; }}>
          <div style={{ position: "absolute", inset: 0, opacity: 0.45, zIndex: 0, pointerEvents: "none" }}>
            <div style={{ position: "absolute", top: "25%", left: "50%", transform: "translate(-50%,-50%)", width: 700, height: 400, background: "#c2e8ff", borderRadius: "50%", filter: "blur(120px)" }} />
            <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
          </div>
          <div style={{ position: "relative", zIndex: 10, maxWidth: 1280, margin: "0 auto", padding: "0 24px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
            <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(40px, 5vw, 64px)", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em", maxWidth: 800, marginBottom: 24, color: "#131b2e" }}>
              Xoay Chuyển Cách Bạn <br />
              <span style={{ color: "#0058bc", position: "relative", display: "inline-block" }}>
                Quản Lý Dự Án
                <svg style={{ position: "absolute", bottom: -4, left: 0, width: "100%", height: 12 }} viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0 5 Q 50 10 100 5" fill="transparent" stroke="#00c1fd" strokeWidth="4" />
                </svg>
              </span>
            </h1>
            <p style={{ fontSize: 18, lineHeight: 1.6, color: "#414755", maxWidth: 640, marginBottom: 40 }}>
              Từ những ý tưởng rời rạc đến những kết quả phi thường. SmartTask giúp đội ngũ của bạn viết nên câu chuyện thành công của chính mình.
            </p>
            <div style={{ display: "flex", gap: 16, marginBottom: 80, flexWrap: "wrap", justifyContent: "center" }}>
              <button onClick={() => onOpenAuth("register")} style={{ fontSize: 14, fontWeight: 600, color: "white", background: "#0058bc", border: "none", borderRadius: 9999, padding: "16px 32px", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 4px 16px rgba(0,88,188,0.3)" }}>
                Bắt đầu miễn phí <span className="material-symbols-outlined" style={{ fontSize: 20 }}>arrow_forward</span>
              </button>
            </div>

            {/* Hero Image Overlapping */}
            <div style={{ width: "100%", maxWidth: 1000, position: "relative", zIndex: 20, marginBottom: -192 }}>
              <div className="ambient-shadow" style={{ borderRadius: 16, border: "1px solid rgba(193,198,215,0.3)", overflow: "hidden", background: "white", transform: "perspective(1200px) rotateX(6deg)", transition: "transform 0.7s ease" }}
                onMouseEnter={e => (e.currentTarget.style.transform = "perspective(1200px) rotateX(0deg)")}
                onMouseLeave={e => (e.currentTarget.style.transform = "perspective(1200px) rotateX(6deg)")}>
                <img alt="SmartTask Dashboard Interface" style={{ width: "100%", height: "auto", objectFit: "cover", display: "block" }}
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCoQ__kRdQLvAzNI4mmeZGzggFTU-_RFDFv30gFKCJI8Aovr7oDkCOJoJdiBIrWWhq2ubR6FIl9XpgWjIwNi4SJtzkDwxHgqyYV8Mf4xnWLk4CTzrfslYgW60GUEZffOe0hNHQQnD6gxcxW3ezD8c6K3osw-lFNVIgbP---TauNCENpMG0Q3ZCQHMxWsJcuBr5AgZzY71ZxOH3dW8vOkfieSoCKk-QCS_SAzpz1c-kEPnwahh5PQITptg" />
              </div>
            </div>
          </div>
        </section>

        {/* Spacer for overlap */}
        <div style={{ height: 192, background: "#faf8ff" }} />

        {/* ── PROBLEM ── */}
        <section id="problem" style={{ padding: "64px 24px 120px", background: "#faf8ff" }}>
          <div style={{ maxWidth: 1280, margin: "0 auto" }}>
            <div className="reveal" style={{ textAlign: "center", maxWidth: 720, margin: "0 auto 64px" }}>
              <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(32px,4vw,48px)", fontWeight: 700, letterSpacing: "-0.01em", lineHeight: 1.2, marginBottom: 24, color: "#131b2e" }}>Hỗn loạn là rào cản của sáng tạo.</h2>
              <p style={{ fontSize: 18, lineHeight: 1.6, color: "#414755" }}>Giao tiếp đứt gãy, trễ deadline, và những ý tưởng bị lãng quên trong chuỗi email dài vô tận. Chúng tôi hiểu nỗi đau đó.</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px,1fr))", gap: 32 }}>
              {[
                { icon: "timeline", bg: "#ffdad6", ic: "#93000a", title: "Mất Kiểm Soát Tiến Độ", desc: "Các công việc không được liên kết rõ ràng khiến dự án trượt dốc không phanh.", mt: 0, delay: "" },
                { icon: "forum", bg: "#e2e7ff", ic: "#131b2e", title: "Thông Tin Phân Tán", desc: "Team chat một nơi, tài liệu một nơi, tiến độ một nơi khác. Mọi thứ rời rạc.", mt: 32, delay: "reveal-d1" },
                { icon: "group_off", bg: "#dae2fd", ic: "#414755", title: "Thiếu Gắn Kết", desc: "Thành viên không thấy bức tranh tổng thể, dẫn đến mất động lực làm việc.", mt: 64, delay: "reveal-d2" },
              ].map(c => (
                <div key={c.title} className={`reveal ${c.delay} ambient-shadow ambient-shadow-hover`}
                  style={{ background: "white", borderRadius: 24, padding: 32, border: "1px solid rgba(193,198,215,0.2)", display: "flex", flexDirection: "column", marginTop: c.mt }}>
                  <div style={{ width: 48, height: 48, borderRadius: "50%", background: c.bg, color: c.ic, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 24, fontVariationSettings: "'FILL' 1" }}>{c.icon}</span>
                  </div>
                  <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 24, fontWeight: 600, lineHeight: 1.4, marginBottom: 12, color: "#131b2e" }}>{c.title}</h3>
                  <p style={{ fontSize: 16, lineHeight: 1.6, color: "#414755" }}>{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── SOLUTION ── */}
        <section id="solution" style={{ padding: "120px 24px", background: "#f2f3ff", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -80, right: -80, width: 384, height: 384, background: "#d8e2ff", borderRadius: "50%", filter: "blur(80px)", opacity: 0.5, pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: -60, left: -60, width: 288, height: 288, background: "#c2e8ff", borderRadius: "50%", filter: "blur(80px)", opacity: 0.5, pointerEvents: "none" }} />
          <div style={{ maxWidth: 1280, margin: "0 auto", position: "relative", zIndex: 1 }}>
            <div className="reveal" style={{ textAlign: "center", maxWidth: 720, margin: "0 auto 80px" }}>
              <span style={{ display: "inline-block", background: "#0070eb", color: "white", fontSize: 12, fontWeight: 500, borderRadius: 9999, padding: "4px 12px", marginBottom: 16 }}>Giải pháp</span>
              <h2 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(32px,4vw,48px)", fontWeight: 700, letterSpacing: "-0.01em", lineHeight: 1.2, marginBottom: 24, color: "#131b2e" }}>Câu trả lời nằm ở sự kết nối.</h2>
              <p style={{ fontSize: 18, lineHeight: 1.6, color: "#414755" }}>SmartTask biến mọi quy trình phức tạp thành một dòng chảy liền mạch.</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px,1fr))", gap: 64, alignItems: "center" }}>
              <div className="reveal">
                <h3 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 32, fontWeight: 700, lineHeight: 1.3, marginBottom: 16, color: "#131b2e" }}>Dòng Chảy Công Việc Trực Quan</h3>
                <p style={{ fontSize: 16, lineHeight: 1.6, color: "#414755", marginBottom: 24 }}>Không còn những bảng tính nhàm chán. SmartTask trực quan hóa dự án của bạn thành một câu chuyện có mở đầu, cao trào và kết thúc.</p>
                {["Bảng Kanban linh hoạt cho mọi quy trình.", "Timeline tương tác, dễ dàng điều chỉnh.", "Tự động hóa các tác vụ lặp đi lặp lại."].map(t => (
                  <div key={t} style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 16 }}>
                    <span className="material-symbols-outlined" style={{ color: "#0058bc", fontSize: 20, marginTop: 2 }}>check_circle</span>
                    <span style={{ fontSize: 16, lineHeight: 1.6, color: "#414755" }}>{t}</span>
                  </div>
                ))}
              </div>
              <div className="reveal reveal-d1">
                <div className="ambient-shadow" style={{ background: "white", borderRadius: 24, padding: 8, border: "1px solid rgba(193,198,215,0.3)" }}>
                  <img style={{ width: "100%", height: "auto", borderRadius: 18, objectFit: "cover", aspectRatio: "16/9", display: "block" }}
                    alt="Project management timeline interface"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDKPT-fCIz_4BLYdVYWIjevIpcC3_rKWdY4ne9bXuXjnFM__ebB90NIs5ZWVIn0H-vciOoj2d6JiLq-Uui0DvM4I2zLvOHJIMbx9OUt6i_UAKVvfPdg-7PwJhVlFQbhZluYjrDNFxg-1tKCoD9MxIqai0wX8sJ3yQgAQF-8Om3Dd0GHWvS7nuouH0uBWja0nnhuYueObp4GyKCO2sQrrvoK6CDFdBpGYRCQZ6PF-qrcVk23os4qd_1Ceg" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── PROOF ── */}
        <section id="proof" style={{ padding: "120px 24px", background: "#faf8ff" }}>
          <div style={{ maxWidth: 1280, margin: "0 auto", textAlign: "center" }}>
            <h2 className="reveal" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 32, fontWeight: 700, lineHeight: 1.3, color: "#131b2e", marginBottom: 48 }}>Hàng ngàn đội ngũ đã thay đổi.</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px,1fr))", gap: 32, marginBottom: 64 }}>
              {[{v:"500+",l:"Đội ngũ sáng tạo",c:"#0058bc"},{v:"10k+",l:"Dự án hoàn thành",c:"#006688"},{v:"40%",l:"Tăng hiệu suất",c:"#0058bc"},{v:"99%",l:"Hài lòng",c:"#006688"}].map((s,i) => (
                <div key={s.l} className={`reveal ${i > 0 ? `reveal-d${Math.min(i,2)}` : ""}`}>
                  <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(36px,5vw,48px)", fontWeight: 800, letterSpacing: "-0.01em", color: s.c, marginBottom: 8 }}>{s.v}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "0.05em", color: "#414755" }}>{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section id="cta" style={{ padding: "120px 24px", background: "#283044" }}>
          <div style={{ maxWidth: 1280, margin: "0 auto", textAlign: "center" }}>
            <h2 className="reveal" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: "clamp(40px,5vw,48px)", fontWeight: 700, letterSpacing: "-0.01em", lineHeight: 1.2, color: "white", marginBottom: 24 }}>Sẵn sàng viết tiếp chương mới?</h2>
            <p className="reveal reveal-d1" style={{ fontSize: 18, lineHeight: 1.6, color: "#adc6ff", maxWidth: 640, margin: "0 auto 40px", opacity: 0.9 }}>Tham gia cùng các đội ngũ tiên phong và đưa dự án của bạn lên một tầm cao mới ngay hôm nay.</p>
            <button className="reveal reveal-d2" onClick={() => onOpenAuth("register")}
              style={{ fontSize: 14, fontWeight: 600, letterSpacing: "0.05em", color: "white", background: "#0070eb", border: "none", borderRadius: 9999, padding: "16px 32px", cursor: "pointer", boxShadow: "0 4px 16px rgba(0,88,188,0.4)", transform: "scale(1)", transition: "transform 0.3s, box-shadow 0.3s" }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = "scale(1.05)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = "scale(1)"; }}>
              Dùng thử ngay
            </button>
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer style={{ background: "#f2f3ff", borderTop: "1px solid #c1c6d7", padding: "0 24px" }}>
          <div style={{ maxWidth: 1280, margin: "0 auto", padding: "120px 0", display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 32 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 22, fontWeight: 700, color: "#131b2e", marginBottom: 16 }}>
                <img src={logoSrc} alt="SmartTask" style={{ width: 24, height: 24, borderRadius: 6, objectFit: "contain" }} />
                SmartTask
              </div>
              <p style={{ fontSize: 12, fontWeight: 500, color: "#414755" }}>© {new Date().getFullYear()} SmartTask Inc. All narratives reserved.</p>
            </div>
            {[
              { title: "Product", links: ["Features", "Pricing"] },
              { title: "Company", links: ["About Us", "Careers"] },
              { title: "Support & Privacy", links: ["Help Center", "Privacy Policy"] },
            ].map(col => (
              <div key={col.title}>
                <h4 style={{ fontSize: 14, fontWeight: 600, letterSpacing: "0.05em", color: "#0058bc", marginBottom: 16 }}>{col.title}</h4>
                <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
                  {col.links.map(l => <li key={l}><a href="#" style={{ fontSize: 16, lineHeight: 1.6, color: "#414755", textDecoration: "none" }}>{l}</a></li>)}
                </ul>
              </div>
            ))}
          </div>
        </footer>
      </div>
    </>
  );
};
