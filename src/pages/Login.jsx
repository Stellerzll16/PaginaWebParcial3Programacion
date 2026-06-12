import { useState, useRef, useEffect } from "react";
import { auth, db } from "../firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sphere, MeshDistortMaterial, Float, Stars } from "@react-three/drei";

function AnimatedSphere() {
  const meshRef = useRef();
  useFrame((state) => {
    meshRef.current.rotation.x = state.clock.elapsedTime * 0.3;
    meshRef.current.rotation.y = state.clock.elapsedTime * 0.5;
  });
  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={2}>
      <Sphere ref={meshRef} args={[1, 64, 64]}>
        <MeshDistortMaterial
          color="#6366F1"
          attach="material"
          distort={0.5}
          speed={2}
          roughness={0.1}
          metalness={0.8}
        />
      </Sphere>
    </Float>
  );
}

function FloatingCubes() {
  return (
    <>
      {[...Array(6)].map((_, i) => (
        <Float key={i} speed={1 + i * 0.5} rotationIntensity={2} floatIntensity={1}>
          <mesh position={[
            (Math.random() - 0.5) * 8,
            (Math.random() - 0.5) * 6,
            (Math.random() - 0.5) * 4 - 3
          ]}>
            <boxGeometry args={[0.3, 0.3, 0.3]} />
            <meshStandardMaterial
              color={["#6366F1", "#8B5CF6", "#EC4899", "#F59E0B"][i % 4]}
              metalness={0.8}
              roughness={0.2}
              emissive={["#6366F1", "#8B5CF6", "#EC4899", "#F59E0B"][i % 4]}
              emissiveIntensity={0.3}
            />
          </mesh>
        </Float>
      ))}
    </>
  );
}

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef(null);

  const handleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      const uid = result.user.uid;
      const docSnap = await getDoc(doc(db, "usuarios", uid));
      if (docSnap.exists()) {
        onLogin(docSnap.data().rol, uid, docSnap.data().nombre);
      }
    } catch (e) {
      setError("Correo o contraseña incorrectos");
    }
    setLoading(false);
  };

  return (
    <div style={styles.page}>
      {/* Canvas 3D de fondo */}
      <div style={styles.canvasWrapper}>
        <Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1} color="#6366F1" />
          <pointLight position={[-10, -10, -10]} intensity={0.5} color="#EC4899" />
          <Stars radius={100} depth={50} count={3000} factor={4} fade speed={1} />
          <AnimatedSphere />
          <FloatingCubes />
        </Canvas>
      </div>

      {/* Overlay gradiente */}
      <div style={styles.overlay} />

      {/* Card login */}
      <motion.div style={styles.card}
        initial={{ y: 100, opacity: 0, scale: 0.8 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, type: "spring", stiffness: 100 }}>

        <motion.div style={styles.cardHeader}>
          <motion.div
            animate={{
              rotate: [0, 360],
              scale: [1, 1.2, 1],
            }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            style={{ fontSize: 52, display: "inline-block" }}>
            📋
          </motion.div>

          <motion.h1 style={styles.title}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}>
            Sistema de Evidencias
          </motion.h1>

          <motion.p style={styles.subtitle}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}>
            Plataforma Universitaria
          </motion.p>

          {/* Línea animada */}
          <motion.div style={styles.line}
            initial={{ width: 0 }}
            animate={{ width: "60%" }}
            transition={{ delay: 0.5, duration: 0.8 }} />
        </motion.div>

        <motion.div style={styles.form}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}>

          <motion.h2 style={styles.welcomeText}
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}>
            Bienvenido 👋
          </motion.h2>

          <motion.p style={styles.welcomeSub}
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.65 }}>
            Inicia sesión para continuar
          </motion.p>

          <motion.div
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.7 }}>
            <label style={styles.label}>Correo electrónico</label>
            <motion.input
              style={styles.input}
              type="email"
              placeholder="ejemplo@correo.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === "Enter" && passwordRef.current.focus()}
              whileFocus={{ borderColor: "rgba(99,102,241,0.8)", boxShadow: "0 0 20px rgba(99,102,241,0.3)" }}
            />
          </motion.div>

          <motion.div
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}>
            <label style={styles.label}>Contraseña</label>
            <motion.input
              ref={passwordRef}
              style={styles.input}
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleLogin()}
              whileFocus={{ borderColor: "rgba(99,102,241,0.8)", boxShadow: "0 0 20px rgba(99,102,241,0.3)" }}
            />
          </motion.div>

          <AnimatePresence>
            {error && (
              <motion.p style={styles.error}
                initial={{ opacity: 0, x: -10, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}>
                ⚠️ {error}
              </motion.p>
            )}
          </AnimatePresence>

          <motion.button
            style={styles.button}
            onClick={handleLogin}
            disabled={loading}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.9 }}
            whileHover={{
              scale: 1.03,
              boxShadow: "0 0 40px rgba(99,102,241,0.8), 0 0 80px rgba(139,92,246,0.4)"
            }}
            whileTap={{ scale: 0.97 }}>
            {loading ? (
              <motion.span animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 1, repeat: Infinity }}>
                ⏳ Iniciando...
              </motion.span>
            ) : (
              <span>INICIAR SESIÓN →</span>
            )}
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh", width: "100%", background: "#0F0F1A",
    display: "flex", alignItems: "center", justifyContent: "center",
    position: "relative", overflow: "hidden",
  },
  canvasWrapper: {
    position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
    zIndex: 0,
  },
  overlay: {
    position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
    background: "radial-gradient(ellipse at center, rgba(15,15,26,0.4) 0%, rgba(15,15,26,0.85) 100%)",
    zIndex: 1,
  },
  card: {
    background: "rgba(255,255,255,0.04)", backdropFilter: "blur(24px)",
    border: "1px solid rgba(255,255,255,0.1)", borderRadius: 28,
    width: "90%", maxWidth: 420, overflow: "hidden",
    position: "relative", zIndex: 2,
    boxShadow: "0 24px 80px rgba(0,0,0,0.6), 0 0 40px rgba(99,102,241,0.2)",
  },
  cardHeader: {
    background: "linear-gradient(135deg, #4F46E5 0%, #7C3AED 50%, #EC4899 100%)",
    padding: "36px 32px", display: "flex", flexDirection: "column",
    alignItems: "center", gap: 8, position: "relative",
  },
  line: {
    height: 2, background: "rgba(255,255,255,0.4)",
    borderRadius: 2, marginTop: 8,
  },
  title: { color: "#fff", fontSize: 22, fontWeight: 800, margin: 0, textAlign: "center", letterSpacing: -0.5 },
  subtitle: { color: "rgba(255,255,255,0.7)", fontSize: 13, margin: 0 },
  form: { padding: "32px" },
  welcomeText: { color: "#E0E0FF", fontSize: 22, fontWeight: 700, margin: "0 0 4px" },
  welcomeSub: { color: "rgba(255,255,255,0.35)", fontSize: 13, margin: "0 0 24px" },
  label: { color: "#8B8BFF", fontSize: 12, fontWeight: 600, marginBottom: 6, display: "block", letterSpacing: 0.5 },
  input: {
    padding: "13px 16px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.08)",
    background: "rgba(255,255,255,0.05)", marginBottom: 18, fontSize: 14, color: "#E0E0FF",
    outline: "none", width: "100%", boxSizing: "border-box",
  },
  button: {
    padding: "15px", background: "linear-gradient(135deg, #4F46E5, #7C3AED, #EC4899)",
    backgroundSize: "200% 200%",
    color: "#fff", border: "none", borderRadius: 14, fontSize: 14, fontWeight: 700,
    cursor: "pointer", width: "100%", letterSpacing: 1,
    boxShadow: "0 4px 20px rgba(99,102,241,0.4)",
  },
  error: { color: "#FF6B6B", fontSize: 13, margin: "0 0 12px" },
};