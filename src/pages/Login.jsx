import { useState, useRef, useEffect } from "react";
import { auth, db } from "../firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { gsap } from "gsap";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef(null);
  const containerRef = useRef(null);
  const cardRef = useRef(null);
  const titleRef = useRef(null);
  const formRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline();
    tl.fromTo(containerRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.5 }
    )
    .fromTo(cardRef.current,
      { y: 60, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, "-=0.2"
    )
    .fromTo(titleRef.current,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4 }, "-=0.2"
    )
    .fromTo(formRef.current,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4 }, "-=0.1"
    );
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      const uid = result.user.uid;
      const docSnap = await getDoc(doc(db, "usuarios", uid));
      if (docSnap.exists()) {
        gsap.to(cardRef.current, {
          scale: 0.95, opacity: 0, duration: 0.3, ease: "power2.in",
          onComplete: () => onLogin(docSnap.data().rol, uid, docSnap.data().nombre)
        });
      }
    } catch (e) {
      setError("Correo o contraseña incorrectos");
      gsap.fromTo(cardRef.current,
        { x: -10 },
        { x: 10, duration: 0.05, repeat: 5, yoyo: true, ease: "power1.inOut" }
      );
    }
    setLoading(false);
  };

  return (
    <div ref={containerRef} style={styles.page}>
      <div style={styles.bgGlow1} />
      <div style={styles.bgGlow2} />

      <div ref={cardRef} style={styles.card}>
        <div ref={titleRef} style={styles.logoSection}>
          <div style={styles.logoIcon}>📋</div>
          <h1 style={styles.title}>Sistema de Evidencias</h1>
          <p style={styles.subtitle}>Plataforma Universitaria</p>
        </div>

        <div ref={formRef} style={styles.formSection}>
          <h2 style={styles.welcomeText}>Bienvenido</h2>
          <p style={styles.welcomeSub}>Inicia sesión para continuar</p>

          <label style={styles.label}>Correo electrónico</label>
          <input
            style={styles.input}
            type="email"
            placeholder="ejemplo@correo.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === "Enter" && passwordRef.current.focus()}
          />

          <label style={styles.label}>Contraseña</label>
          <input
            ref={passwordRef}
            style={styles.input}
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleLogin()}
          />

          {error && <p style={styles.error}>⚠️ {error}</p>}

          <button
            style={{...styles.button, opacity: loading ? 0.7 : 1}}
            onClick={handleLogin}
            onMouseEnter={e => gsap.to(e.target, { scale: 1.03, duration: 0.2 })}
            onMouseLeave={e => gsap.to(e.target, { scale: 1, duration: 0.2 })}
            disabled={loading}>
            {loading ? "Iniciando..." : "INICIAR SESIÓN →"}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    width: "100%",
    background: "#0F0F1A",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
  },
  bgGlow1: {
    position: "absolute",
    width: 400,
    height: 400,
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)",
    top: -100,
    left: -100,
  },
  bgGlow2: {
    position: "absolute",
    width: 400,
    height: 400,
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)",
    bottom: -100,
    right: -100,
  },
  card: {
    background: "rgba(255,255,255,0.03)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 24,
    width: "90%",
    maxWidth: 420,
    overflow: "hidden",
    position: "relative",
    zIndex: 1,
  },
  logoSection: {
    background: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
    padding: "36px 32px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  logoIcon: { fontSize: 48, marginBottom: 12 },
  title: { color: "#fff", fontSize: 22, fontWeight: 700, margin: 0, textAlign: "center" },
  subtitle: { color: "rgba(255,255,255,0.7)", fontSize: 13, margin: "6px 0 0", textAlign: "center" },
  formSection: {
    padding: "32px",
    display: "flex",
    flexDirection: "column",
  },
  welcomeText: { color: "#E0E0FF", fontSize: 20, fontWeight: 700, margin: "0 0 4px" },
  welcomeSub: { color: "rgba(255,255,255,0.4)", fontSize: 13, margin: "0 0 24px" },
  label: { color: "#8B8BFF", fontSize: 12, fontWeight: 600, marginBottom: 6, letterSpacing: 0.5 },
  input: {
    padding: "13px 16px",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.1)",
    background: "rgba(255,255,255,0.05)",
    marginBottom: 18,
    fontSize: 14,
    color: "#E0E0FF",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
    transition: "border 0.2s",
  },
  button: {
    padding: "15px",
    background: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
    color: "#fff",
    border: "none",
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 700,
    cursor: "pointer",
    marginTop: 8,
    width: "100%",
    letterSpacing: 1,
    boxShadow: "0 4px 20px rgba(99,102,241,0.4)",
  },
  error: { color: "#FF6B6B", fontSize: 13, margin: "0 0 12px" },
};