"use client";

import { useState, useEffect, useRef } from "react";

// ─── Particle Canvas Background ───────────────────────────────────────────────
function ParticleCanvas() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const particles = Array.from({ length: 90 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.5 + 0.5,
    }));
    let raf;
    function draw() {
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0,200,255,0.55)";
        ctx.fill();
      });
      particles.forEach((a, i) => {
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(0,200,255,${0.12 * (1 - d / 130)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      });
      raf = requestAnimationFrame(draw);
    }
    draw();
    const onResize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, zIndex: 0, opacity: 0.7 }} />;
}

// ─── Animated Counter ─────────────────────────────────────────────────────────
function Counter({ to, suffix = "" }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        let start = 0;
        const step = to / 60;
        const t = setInterval(() => {
          start += step;
          if (start >= to) { setVal(to); clearInterval(t); } else setVal(Math.floor(start));
        }, 20);
        obs.disconnect();
      }
    }, { threshold: 0.4 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [to]);
  return <span ref={ref}>{val}{suffix}</span>;
}

// ─── Fade-in on scroll ────────────────────────────────────────────────────────
function FadeIn({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold: 0.15 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} className={className} style={{
      opacity: vis ? 1 : 0, transform: vis ? "translateY(0)" : "translateY(28px)",
      transition: `opacity 0.7s ease ${delay}s, transform 0.7s ease ${delay}s`,
    }}>
      {children}
    </div>
  );
}

// ─── Service Card ─────────────────────────────────────────────────────────────
function ServiceCard({ icon, title, desc, delay }) {
  const [hovered, setHovered] = useState(false);
  return (
    <FadeIn delay={delay}>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          background: hovered ? "rgba(0,200,255,0.07)" : "rgba(255,255,255,0.03)",
          border: `1px solid ${hovered ? "rgba(0,200,255,0.4)" : "rgba(255,255,255,0.08)"}`,
          borderRadius: 16, padding: "28px 24px", cursor: "default",
          transition: "all 0.3s ease", transform: hovered ? "translateY(-4px)" : "none",
        }}
      >
        <div style={{ fontSize: 32, marginBottom: 12 }}>{icon}</div>
        <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 18, fontWeight: 700, color: "#fff", marginBottom: 8 }}>{title}</div>
        <div style={{ fontSize: 13.5, color: "rgba(255,255,255,0.5)", lineHeight: 1.6 }}>{desc}</div>
      </div>
    </FadeIn>
  );
}

// ─── Case Study Card ──────────────────────────────────────────────────────────
function CaseCard({ tag, title, metric, metricLabel, desc, delay }) {
  return (
    <FadeIn delay={delay}>
      <div style={{
        background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 20, padding: "32px 28px", height: "100%",
      }}>
        <span style={{
          background: "rgba(0,200,255,0.12)", color: "#00C8FF", fontSize: 11,
          fontWeight: 700, letterSpacing: 2, padding: "4px 12px", borderRadius: 100,
          textTransform: "uppercase", fontFamily: "'Rajdhani', sans-serif",
        }}>{tag}</span>
        <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 22, fontWeight: 700, color: "#fff", margin: "16px 0 8px" }}>{title}</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 12 }}>
          <span style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 42, fontWeight: 800, color: "#00C8FF", lineHeight: 1 }}>{metric}</span>
          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>{metricLabel}</span>
        </div>
        <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 14, lineHeight: 1.7 }}>{desc}</div>
      </div>
    </FadeIn>
  );
}

// ─── Nav ──────────────────────────────────────────────────────────────────────
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      padding: "0 40px", height: 68, display: "flex", alignItems: "center", justifyContent: "space-between",
      background: scrolled ? "rgba(5,5,10,0.92)" : "transparent",
      backdropFilter: scrolled ? "blur(20px)" : "none",
      borderBottom: scrolled ? "1px solid rgba(255,255,255,0.06)" : "none",
      transition: "all 0.4s ease",
    }}>
      <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 22, fontWeight: 800, letterSpacing: 1 }}>
        <span style={{ color: "#00C8FF" }}>ALONE</span>
        <span style={{ color: "#fff" }}> INTELLIGENCE</span>
      </div>
      <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
        {["Services", "Work", "About", "Contact"].map(item => (
          <a key={item} href={`#${item.toLowerCase()}`} style={{
            color: "rgba(255,255,255,0.6)", fontSize: 14, fontWeight: 500,
            textDecoration: "none", letterSpacing: 0.5,
            transition: "color 0.2s",
          }}
            onMouseEnter={e => e.target.style.color = "#00C8FF"}
            onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.6)"}
          >{item}</a>
        ))}
        <a href="#contact" style={{
          background: "#00C8FF", color: "#050510", fontSize: 13, fontWeight: 800,
          padding: "9px 22px", borderRadius: 8, textDecoration: "none",
          fontFamily: "'Rajdhani', sans-serif", letterSpacing: 1,
        }}>BOOK CALL</a>
      </div>
    </nav>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function AloneIntelligence() {
  const services = [
    { icon: "🤖", title: "GenAI Chatbots", desc: "Custom LLM-powered assistants trained on your business data. GPT-4 / Gemini / Anthropic." },
    { icon: "⚡", title: "AI Agents & Automation", desc: "Multi-agent systems using CrewAI that handle complex workflows end-to-end autonomously." },
    { icon: "📊", title: "Predictive Analytics", desc: "ML forecasting models for sales, demand, churn, and growth planning." },
    { icon: "🧠", title: "RAG Knowledge Systems", desc: "Retrieval-Augmented Generation — give your team instant answers from internal docs." },
    { icon: "💬", title: "NLP & Text Intelligence", desc: "Sentiment analysis, classification, summarization and extraction pipelines." },
    { icon: "📈", title: "BI Dashboards", desc: "Real-time data dashboards that turn raw numbers into decisions." },
    { icon: "📱", title: "WhatsApp AI Bots", desc: "24/7 lead capture, customer support & sales automation on WhatsApp." },
    { icon: "🔗", title: "LLM Internal Tools", desc: "AI-powered internal tools that replace repetitive tasks for your team." },
  ];

  const cases = [
    { tag: "HR Tech", title: "AI Resume Screener", metric: "75%", metricLabel: "less shortlisting time", desc: "Built an LLM pipeline that auto-screened 500+ resumes per week, surfacing top candidates in seconds." },
    { tag: "E-commerce", title: "Sales Forecasting Engine", metric: "18%", metricLabel: "accuracy improvement", desc: "ML model predicting weekly sales with ARIMA + XGBoost ensemble, integrated into their Shopify dashboard." },
    { tag: "SaaS", title: "RAG Knowledge Assistant", metric: "98%", metricLabel: "query resolution rate", desc: "Internal AI chatbot trained on 2,000+ support docs — employees stopped raising IT tickets." },
    { tag: "Real Estate", title: "WhatsApp Lead Bot", metric: "24/7", metricLabel: "lead capture", desc: "Automated qualification bot that captured, scored and routed leads round the clock without any human." },
  ];

  const whyUs = [
    { icon: "🏗️", title: "Real Engineering", desc: "Not a prompt wrapper. Full-stack AI systems with APIs, databases, and proper architecture." },
    { icon: "🚀", title: "Fast MVP Delivery", desc: "First working version in 2–4 weeks. You validate before spending big." },
    { icon: "💰", title: "Startup Pricing", desc: "Enterprise-grade results at startup-friendly budgets. No bloated agency overhead." },
    { icon: "🎯", title: "Business-First AI", desc: "Every system built around a real ROI metric — cost saved, revenue added, hours freed." },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { background: #050510; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #050510; }
        ::-webkit-scrollbar-thumb { background: #00C8FF; border-radius: 4px; }
        ::selection { background: rgba(0,200,255,0.3); }
      `}</style>

      <div style={{ background: "#050510", color: "#fff", fontFamily: "'DM Sans', sans-serif", position: "relative", minHeight: "100vh" }}>
        <ParticleCanvas />
        <Nav />

        {/* ── HERO ─────────────────────────────────────────────────────── */}
        <section style={{
          position: "relative", zIndex: 1, minHeight: "100vh",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          textAlign: "center", padding: "0 24px",
        }}>
          {/* Glow blob */}
          <div style={{
            position: "absolute", top: "30%", left: "50%", transform: "translate(-50%,-50%)",
            width: 600, height: 600, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(0,200,255,0.08) 0%, transparent 70%)",
            pointerEvents: "none",
          }} />

          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "rgba(0,200,255,0.08)", border: "1px solid rgba(0,200,255,0.2)",
            borderRadius: 100, padding: "6px 18px", marginBottom: 32,
            fontSize: 12, color: "#00C8FF", fontWeight: 600, letterSpacing: 2,
            textTransform: "uppercase", opacity: 0,
            animation: "fadeDown 0.8s ease 0.3s forwards",
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#00C8FF", display: "inline-block" }} />
            AI Consulting & Systems • Ahmedabad, India
          </div>

          <h1 style={{
            fontFamily: "'Rajdhani', sans-serif",
            fontSize: "clamp(42px, 8vw, 96px)",
            fontWeight: 800, lineHeight: 1.05, letterSpacing: -1,
            opacity: 0, animation: "fadeUp 0.9s ease 0.5s forwards",
          }}>
            <span style={{ color: "#fff" }}>We Build AI Systems</span><br />
            <span style={{
              background: "linear-gradient(135deg, #00C8FF 0%, #0066FF 100%)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>That Actually Work.</span>
          </h1>

          <p style={{
            maxWidth: 560, margin: "24px auto 0", color: "rgba(255,255,255,0.55)",
            fontSize: 18, lineHeight: 1.7, fontWeight: 300,
            opacity: 0, animation: "fadeUp 0.9s ease 0.7s forwards",
          }}>
            GenAI, LLM Apps, AI Agents & Data Science for businesses ready to scale. Real systems. Real ROI.
          </p>

          <div style={{
            display: "flex", gap: 16, marginTop: 40, flexWrap: "wrap", justifyContent: "center",
            opacity: 0, animation: "fadeUp 0.9s ease 0.9s forwards",
          }}>
            <a href="#contact" style={{
              background: "#00C8FF", color: "#050510", padding: "14px 32px",
              borderRadius: 10, fontWeight: 800, fontSize: 15, textDecoration: "none",
              fontFamily: "'Rajdhani', sans-serif", letterSpacing: 1,
              boxShadow: "0 0 32px rgba(0,200,255,0.35)",
            }}>BOOK FREE STRATEGY CALL</a>
            <a href="#work" style={{
              background: "rgba(255,255,255,0.06)", color: "#fff", padding: "14px 32px",
              borderRadius: 10, fontWeight: 600, fontSize: 15, textDecoration: "none",
              border: "1px solid rgba(255,255,255,0.12)",
            }}>View Case Studies</a>
          </div>

          {/* Stats row */}
          <div style={{
            display: "flex", gap: 48, marginTop: 72, flexWrap: "wrap", justifyContent: "center",
            opacity: 0, animation: "fadeUp 0.9s ease 1.1s forwards",
          }}>
            {[["6+", "Years Experience"], ["30+", "Projects Delivered"], ["100%", "Client Satisfaction"]].map(([n, l]) => (
              <div key={l} style={{ textAlign: "center" }}>
                <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 36, fontWeight: 800, color: "#00C8FF" }}>{n}</div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", letterSpacing: 1, textTransform: "uppercase", marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>

          {/* Scroll indicator */}
          <div style={{
            position: "absolute", bottom: 40, left: "50%", transform: "translateX(-50%)",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
            opacity: 0, animation: "fadeUp 1s ease 1.4s forwards",
          }}>
            <div style={{ width: 1, height: 48, background: "linear-gradient(to bottom, rgba(0,200,255,0.6), transparent)" }} />
            <span style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", letterSpacing: 3, textTransform: "uppercase" }}>scroll</span>
          </div>
        </section>

        {/* ── SERVICES ─────────────────────────────────────────────────── */}
        <section id="services" style={{ position: "relative", zIndex: 1, padding: "100px 40px", maxWidth: 1200, margin: "0 auto" }}>
          <FadeIn>
            <div style={{ marginBottom: 64, textAlign: "center" }}>
              <span style={{ color: "#00C8FF", fontSize: 12, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase" }}>What We Build</span>
              <h2 style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: "clamp(32px, 5vw, 56px)", fontWeight: 800, marginTop: 12 }}>
                AI Solutions for Every Layer<br />of Your Business
              </h2>
            </div>
          </FadeIn>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 20 }}>
            {services.map((s, i) => <ServiceCard key={s.title} {...s} delay={i * 0.07} />)}
          </div>
        </section>

        {/* ── METRICS BAND ─────────────────────────────────────────────── */}
        <section style={{
          position: "relative", zIndex: 1,
          background: "linear-gradient(90deg, rgba(0,200,255,0.05) 0%, rgba(0,100,255,0.05) 100%)",
          borderTop: "1px solid rgba(0,200,255,0.1)", borderBottom: "1px solid rgba(0,200,255,0.1)",
          padding: "60px 40px",
        }}>
          <div style={{ maxWidth: 1000, margin: "0 auto", display: "flex", justifyContent: "space-around", flexWrap: "wrap", gap: 32 }}>
            {[
              { to: 75, suffix: "%", label: "Average Time Saved for Clients" },
              { to: 18, suffix: "%", label: "Avg Forecast Accuracy Gain" },
              { to: 98, suffix: "%", label: "Query Resolution via AI" },
              { to: 4, suffix: " Wks", label: "Average MVP Delivery Time" },
            ].map(({ to, suffix, label }) => (
              <div key={label} style={{ textAlign: "center" }}>
                <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 52, fontWeight: 800, color: "#00C8FF" }}>
                  <Counter to={to} suffix={suffix} />
                </div>
                <div style={{ color: "rgba(255,255,255,0.45)", fontSize: 13, marginTop: 6, maxWidth: 150 }}>{label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── CASE STUDIES ─────────────────────────────────────────────── */}
        <section id="work" style={{ position: "relative", zIndex: 1, padding: "100px 40px", maxWidth: 1200, margin: "0 auto" }}>
          <FadeIn>
            <div style={{ marginBottom: 64, textAlign: "center" }}>
              <span style={{ color: "#00C8FF", fontSize: 12, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase" }}>Results</span>
              <h2 style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: "clamp(32px, 5vw, 56px)", fontWeight: 800, marginTop: 12 }}>
                Case Studies
              </h2>
              <p style={{ color: "rgba(255,255,255,0.45)", marginTop: 12 }}>Real problems. Real systems. Real results.</p>
            </div>
          </FadeIn>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 24 }}>
            {cases.map((c, i) => <CaseCard key={c.title} {...c} delay={i * 0.1} />)}
          </div>
        </section>

        {/* ── WHY US ───────────────────────────────────────────────────── */}
        <section style={{ position: "relative", zIndex: 1, padding: "80px 40px", background: "rgba(255,255,255,0.015)" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <FadeIn>
              <div style={{ marginBottom: 56, textAlign: "center" }}>
                <span style={{ color: "#00C8FF", fontSize: 12, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase" }}>Why Alone Intelligence</span>
                <h2 style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 800, marginTop: 12 }}>Built Different.</h2>
              </div>
            </FadeIn>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 24 }}>
              {whyUs.map((w, i) => (
                <FadeIn key={w.title} delay={i * 0.1}>
                  <div style={{ padding: "28px 24px" }}>
                    <div style={{ fontSize: 28, marginBottom: 14 }}>{w.icon}</div>
                    <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 20, fontWeight: 700, marginBottom: 8 }}>{w.title}</div>
                    <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, lineHeight: 1.7 }}>{w.desc}</div>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── PRICING ──────────────────────────────────────────────────── */}
        <section id="pricing" style={{ position: "relative", zIndex: 1, padding: "100px 40px", maxWidth: 1100, margin: "0 auto" }}>
          <FadeIn>
            <div style={{ marginBottom: 56, textAlign: "center" }}>
              <span style={{ color: "#00C8FF", fontSize: 12, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase" }}>Pricing</span>
              <h2 style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 800, marginTop: 12 }}>
                Transparent. Startup-Friendly.
              </h2>
            </div>
          </FadeIn>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 24 }}>
            {[
              { name: "Starter MVP", price: "₹40K – ₹80K", usd: "$500 – $1K", items: ["Custom AI Chatbot", "Basic Automation Pipeline", "Data Dashboard", "2 Weeks Delivery"], highlight: false },
              { name: "Growth Package", price: "₹1L – ₹3L", usd: "$1.5K – $4K", items: ["Full LLM App / Agent System", "API Integrations", "ML Forecasting Model", "4 Weeks Delivery", "3 Months Support"], highlight: true },
              { name: "Retainer", price: "₹50K – ₹2L/mo", usd: "$600 – $2.5K/mo", items: ["Ongoing AI Consulting", "Monthly Model Updates", "Performance Monitoring", "Priority Support", "Dedicated Availability"], highlight: false },
            ].map((plan, i) => (
              <FadeIn key={plan.name} delay={i * 0.12}>
                <div style={{
                  background: plan.highlight ? "linear-gradient(145deg, rgba(0,200,255,0.1), rgba(0,100,255,0.05))" : "rgba(255,255,255,0.03)",
                  border: `1px solid ${plan.highlight ? "rgba(0,200,255,0.4)" : "rgba(255,255,255,0.08)"}`,
                  borderRadius: 20, padding: "36px 28px", position: "relative", overflow: "hidden",
                }}>
                  {plan.highlight && (
                    <span style={{
                      position: "absolute", top: 16, right: 16, background: "#00C8FF", color: "#050510",
                      fontSize: 10, fontWeight: 800, padding: "3px 10px", borderRadius: 100, letterSpacing: 1,
                    }}>POPULAR</span>
                  )}
                  <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.5)", letterSpacing: 2, textTransform: "uppercase", marginBottom: 8 }}>{plan.name}</div>
                  <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 34, fontWeight: 800, color: plan.highlight ? "#00C8FF" : "#fff", marginBottom: 4 }}>{plan.price}</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", marginBottom: 24 }}>{plan.usd} for international</div>
                  <div style={{ borderTop: "1px solid rgba(255,255,255,0.07)", paddingTop: 20 }}>
                    {plan.items.map(item => (
                      <div key={item} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, fontSize: 14, color: "rgba(255,255,255,0.7)" }}>
                        <span style={{ color: "#00C8FF", fontSize: 16 }}>✓</span> {item}
                      </div>
                    ))}
                  </div>
                  <a href="#contact" style={{
                    display: "block", textAlign: "center", marginTop: 24,
                    background: plan.highlight ? "#00C8FF" : "rgba(255,255,255,0.06)",
                    color: plan.highlight ? "#050510" : "#fff",
                    padding: "12px", borderRadius: 10, fontWeight: 700, fontSize: 14,
                    textDecoration: "none", fontFamily: "'Rajdhani', sans-serif", letterSpacing: 1,
                    border: plan.highlight ? "none" : "1px solid rgba(255,255,255,0.1)",
                  }}>GET STARTED</a>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* ── FOUNDER ──────────────────────────────────────────────────── */}
        <section id="about" style={{
          position: "relative", zIndex: 1, padding: "80px 40px",
          background: "rgba(0,200,255,0.02)", borderTop: "1px solid rgba(255,255,255,0.05)",
        }}>
          <div style={{ maxWidth: 720, margin: "0 auto", textAlign: "center" }}>
            <FadeIn>
              <div style={{
                width: 88, height: 88, borderRadius: "50%", margin: "0 auto 24px",
                background: "linear-gradient(135deg, #00C8FF, #0066FF)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 36, fontWeight: 800, fontFamily: "'Rajdhani', sans-serif", color: "#050510",
              }}>L</div>
              <h3 style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 32, fontWeight: 800 }}>Lalit Alone</h3>
              <p style={{ color: "#00C8FF", fontSize: 13, letterSpacing: 2, fontWeight: 600, marginTop: 6, textTransform: "uppercase" }}>
                Founder · Alone Intelligence
              </p>
              <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 16, lineHeight: 1.8, marginTop: 20, maxWidth: 560, margin: "20px auto 0" }}>
                6+ years in Data Science, Analytics & AI Engineering. I help companies stop theorising about AI and start deploying systems that deliver measurable results — from LLM apps to multi-agent automation to forecasting engines.
              </p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 28, flexWrap: "wrap" }}>
                {["Python", "LangChain", "CrewAI", "OpenAI", "Machine Learning", "FastAPI", "SQL", "Power BI"].map(tag => (
                  <span key={tag} style={{
                    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                    padding: "5px 14px", borderRadius: 100, fontSize: 12, color: "rgba(255,255,255,0.6)",
                  }}>{tag}</span>
                ))}
              </div>
            </FadeIn>
          </div>
        </section>

        {/* ── CTA / CONTACT ─────────────────────────────────────────────── */}
        <section id="contact" style={{ position: "relative", zIndex: 1, padding: "100px 40px" }}>
          <div style={{ maxWidth: 680, margin: "0 auto", textAlign: "center" }}>
            <FadeIn>
              <div style={{
                background: "linear-gradient(145deg, rgba(0,200,255,0.08), rgba(0,100,255,0.04))",
                border: "1px solid rgba(0,200,255,0.2)", borderRadius: 28, padding: "60px 48px",
              }}>
                <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 12, color: "#00C8FF", letterSpacing: 3, textTransform: "uppercase", marginBottom: 16 }}>Ready to Start?</div>
                <h2 style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: "clamp(28px, 4vw, 52px)", fontWeight: 800, lineHeight: 1.1, marginBottom: 16 }}>
                  Let's Turn Your Business<br />Into an AI-Powered One.
                </h2>
                <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 15, lineHeight: 1.7, marginBottom: 36 }}>
                  Free 30-min strategy call. No obligations. We'll map out exactly what AI can do for your business right now.
                </p>
                <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                  <a href="https://cal.com/lalit-alone-8ikci0/30min" target="_blank" rel="noreferrer" style={{
                    background: "#00C8FF", color: "#050510", padding: "14px 28px", borderRadius: 10,
                    fontWeight: 800, fontSize: 14, textDecoration: "none",
                    fontFamily: "'Rajdhani', sans-serif", letterSpacing: 1,
                    boxShadow: "0 0 32px rgba(0,200,255,0.3)",
                  }}>📅 BOOK CALL (Cal.com)</a>
                  <a href="https://wa.me/+91 9356628533" target="_blank" rel="noreferrer" style={{
                    background: "rgba(37,211,102,0.15)", color: "#25D366", padding: "14px 28px",
                    borderRadius: 10, fontWeight: 700, fontSize: 14, textDecoration: "none",
                    border: "1px solid rgba(37,211,102,0.3)",
                  }}>💬 WhatsApp</a>
                  <a href="mailto:lalitalone1@gmail.com" style={{
                    background: "rgba(255,255,255,0.06)", color: "#fff", padding: "14px 28px",
                    borderRadius: 10, fontWeight: 600, fontSize: 14, textDecoration: "none",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}>✉️ Email</a>
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* ── FOOTER ───────────────────────────────────────────────────── */}
        <footer style={{
          position: "relative", zIndex: 1, padding: "32px 40px",
          borderTop: "1px solid rgba(255,255,255,0.06)", textAlign: "center",
        }}>
          <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
            <span style={{ color: "#00C8FF" }}>ALONE</span><span style={{ color: "rgba(255,255,255,0.8)" }}> INTELLIGENCE</span>
          </div>
          <p style={{ color: "rgba(255,255,255,0.25)", fontSize: 13 }}>© 2026 Alone Intelligence · Ahmedabad, India · Serving Global Clients</p>
        </footer>

        {/* ── Keyframe animations ───────────────────────────────────────── */}
        <style>{`
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(24px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes fadeDown {
            from { opacity: 0; transform: translateY(-12px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      </div>
    </>
  );
}
