import { useState, useEffect, useRef } from "react";

const LIFE_EXPECTANCY = 80;

function calcRemaining(birthDate) {
  const now = new Date();
  const birth = new Date(birthDate);
  const deathDate = new Date(birth);
  deathDate.setFullYear(birth.getFullYear() + LIFE_EXPECTANCY);
  const msLeft = deathDate - now;
  if (msLeft <= 0) return null;
  const totalMs = deathDate - birth;
  const lived = now - birth;
  const pctLived = (lived / totalMs) * 100;
  const years = deathDate.getFullYear() - now.getFullYear() -
    (now > new Date(now.getFullYear(), deathDate.getMonth(), deathDate.getDate()) ? 1 : 0);
  const weeks = Math.floor(msLeft / (1000 * 60 * 60 * 24 * 7));
  const days = Math.floor(msLeft / (1000 * 60 * 60 * 24));
  const hours = Math.floor(msLeft / (1000 * 60 * 60));
  const ageNow = (lived / (1000 * 60 * 60 * 24 * 365.25));
  return { years, weeks, days, hours, pctLived, ageNow, deathDate };
}

function AnimatedNumber({ value }) {
  const [display, setDisplay] = useState(0);
  const prevRef = useRef(0);
  useEffect(() => {
    const start = prevRef.current;
    const end = value;
    if (start === end) return;
    const duration = 1200;
    const startTime = performance.now();
    const step = (now) => {
      const t = Math.min((now - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 4);
      const current = Math.round(start + (end - start) * ease);
      setDisplay(current);
      if (t < 1) requestAnimationFrame(step);
      else prevRef.current = end;
    };
    requestAnimationFrame(step);
  }, [value]);
  return <span>{display.toLocaleString("ja-JP")}</span>;
}

function WeeksGrid({ pctLived }) {
  const totalWeeks = LIFE_EXPECTANCY * 52;
  const livedWeeks = Math.floor((pctLived / 100) * totalWeeks);
  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(52, 1fr)", gap:"2px", width:"100%", maxWidth:"600px", margin:"0 auto" }}>
      {Array.from({ length: totalWeeks }).map((_, i) => (
        <div key={i} style={{
          width:"100%", aspectRatio:"1", borderRadius:"1px",
          background: i < livedWeeks ? `hsl(${10+(i/totalWeeks)*40},90%,${40+(i/totalWeeks)*20}%)` : "rgba(255,255,255,0.07)",
          border: i < livedWeeks ? "none" : "1px solid rgba(255,255,255,0.08)",
        }} />
      ))}
    </div>
  );
}

function StatCard({ label, value, unit, color, delay, icon }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div style={{ background:"rgba(255,255,255,0.04)", border:`1px solid ${color}40`, borderRadius:"16px", padding:"28px 24px", display:"flex", flexDirection:"column", gap:"8px", opacity:visible?1:0, transform:visible?"translateY(0)":"translateY(20px)", transition:"opacity 0.6s ease, transform 0.6s ease", position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", top:0, right:0, width:"80px", height:"80px", background:`radial-gradient(circle at top right, ${color}20, transparent 70%)` }} />
      <div style={{ fontSize:"22px" }}>{icon}</div>
      <div style={{ fontSize:"clamp(28px,5vw,42px)", fontFamily:"'DM Mono',monospace", fontWeight:500, color:color, letterSpacing:"-1px", lineHeight:1 }}>
        <AnimatedNumber value={value} />
      </div>
      <div style={{ fontSize:"13px", color:color, opacity:0.7, fontWeight:600, letterSpacing:"0.1em", textTransform:"uppercase" }}>{unit}</div>
      <div style={{ fontSize:"15px", color:"rgba(255,255,255,0.5)", marginTop:"4px" }}>{label}</div>
    </div>
  );
}

export default function App() {
  const [birthDate, setBirthDate] = useState("");
  const [result, setResult] = useState(null);
  const [inputFocused, setInputFocused] = useState(false);
  useEffect(() => { if (birthDate) setResult(calcRemaining(birthDate)); }, [birthDate]);
  useEffect(() => {
    if (!birthDate) return;
    const interval = setInterval(() => setResult(calcRemaining(birthDate)), 60000);
    return () => clearInterval(interval);
  }, [birthDate]);

  return (
    <div style={{ minHeight:"100vh", background:"#080808", color:"#fff", fontFamily:"'Noto Sans JP',sans-serif", padding:"40px 20px 80px", boxSizing:"border-box" }}>
      <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;600&family=DM+Mono:wght@400;500&family=Shippori+Mincho:wght@400;600&display=swap" rel="stylesheet" />
      <div style={{ position:"relative", zIndex:1, maxWidth:"680px", margin:"0 auto" }}>
        <div style={{ textAlign:"center", marginBottom:"52px" }}>
          <div style={{ fontFamily:"'Shippori Mincho',serif", fontSize:"clamp(28px,6vw,48px)", fontWeight:400, letterSpacing:"0.15em", lineHeight:1.3, marginBottom:"12px" }}>
            <span style={{ color:"rgba(255,255,255,0.3)" }}>あなたの</span>
            <span style={{ color:"#fff" }}>残り時間</span>
          </div>
          <p style={{ color:"rgba(255,255,255,0.35)", fontSize:"14px", letterSpacing:"0.08em", margin:0 }}>平均寿命80歳を基準に、あなたに残された時間を可視化します</p>
        </div>

        <div style={{ background:inputFocused?"rgba(255,255,255,0.06)":"rgba(255,255,255,0.03)", border:`1px solid ${inputFocused?"rgba(255,160,80,0.6)":"rgba(255,255,255,0.12)"}`, borderRadius:"16px", padding:"20px 24px", marginBottom:"36px", transition:"all 0.3s ease", display:"flex", alignItems:"center", gap:"16px" }}>
          <div style={{ fontSize:"24px" }}>🎂</div>
          <div style={{ flex:1 }}>
            <label style={{ display:"block", fontSize:"11px", letterSpacing:"0.15em", color:"rgba(255,255,255,0.4)", marginBottom:"8px", textTransform:"uppercase" }}>生年月日を入力</label>
            <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} onFocus={() => setInputFocused(true)} onBlur={() => setInputFocused(false)}
              style={{ background:"transparent", border:"none", outline:"none", color:"#fff", fontSize:"18px", fontFamily:"'DM Mono',monospace", width:"100%", cursor:"pointer", colorScheme:"dark" }} />
          </div>
        </div>

        {!result && !birthDate && (
          <div style={{ textAlign:"center", color:"rgba(255,255,255,0.15)", fontSize:"13px", letterSpacing:"0.1em", paddingTop:"20px" }}>
            ↑ 生年月日を入力して、あなたの残り時間を確認しましょう
          </div>
        )}

        {result && (
          <div>
            <div style={{ marginBottom:"36px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"10px", fontSize:"12px", color:"rgba(255,255,255,0.4)", letterSpacing:"0.08em" }}>
                <span>0歳</span>
                <span style={{ color:"rgba(255,160,80,0.8)", fontFamily:"'DM Mono',monospace" }}>現在 {result.ageNow.toFixed(1)}歳（{result.pctLived.toFixed(1)}% 経過）</span>
                <span>80歳</span>
              </div>
              <div style={{ height:"10px", background:"rgba(255,255,255,0.06)", borderRadius:"999px", overflow:"hidden" }}>
                <div style={{ height:"100%", width:`${result.pctLived}%`, background:"linear-gradient(90deg,#ff6b35,#ffa040,#ffcc70)", borderRadius:"999px", transition:"width 1s ease", boxShadow:"0 0 12px #ff8c4080" }} />
              </div>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))", gap:"16px", marginBottom:"44px" }}>
              <StatCard icon="🗓️" label="残りの年数" value={result.years} unit="年" color="#ff9040" delay={0} />
              <StatCard icon="📅" label="残りの週数" value={result.weeks} unit="週間" color="#e86dff" delay={120} />
              <StatCard icon="📆" label="残りの日数" value={result.days} unit="日" color="#60c8ff" delay={240} />
              <StatCard icon="⏰" label="残りの時間" value={result.hours} unit="時間" color="#4dffb0" delay={360} />
            </div>

            <div style={{ background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"20px", padding:"28px", marginBottom:"28px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"20px" }}>
                <div>
                  <div style={{ fontFamily:"'Shippori Mincho',serif", fontSize:"16px", letterSpacing:"0.1em", marginBottom:"4px" }}>人生の週カレンダー</div>
                  <div style={{ fontSize:"12px", color:"rgba(255,255,255,0.3)" }}>1マス＝1週間（全80年 × 52週 = {(80*52).toLocaleString("ja-JP")}週）</div>
                </div>
              </div>
              <WeeksGrid pctLived={result.pctLived} />
              <div style={{ display:"flex", justifyContent:"space-between", marginTop:"12px", fontSize:"11px", color:"rgba(255,255,255,0.25)" }}>
                {[0,10,20,30,40,50,60,70,80].map(age => <span key={age}>{age}</span>)}
              </div>
            </div>

            <div style={{ textAlign:"center", padding:"24px", background:"rgba(255,144,64,0.05)", border:"1px solid rgba(255,144,64,0.15)", borderRadius:"16px" }}>
              <div style={{ fontFamily:"'Shippori Mincho',serif", fontSize:"15px", color:"rgba(255,255,255,0.6)", lineHeight:2, letterSpacing:"0.08em" }}>
                あなたには残り <span style={{ color:"#ff9040", fontWeight:600 }}>{result.days.toLocaleString("ja-JP")}日</span> あります。<br />
                今日という日は、あなたの残り {result.days.toLocaleString("ja-JP")}日 の、最初の1日です。
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}