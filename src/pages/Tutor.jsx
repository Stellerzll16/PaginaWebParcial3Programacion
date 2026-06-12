import { useState, useEffect, useRef } from "react";
import { db, auth } from "../firebase";
import { collection, onSnapshot, updateDoc, doc } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars, Float, Torus } from "@react-three/drei";

function Background3D() {
  const torusRef = useRef();
  useFrame((state) => {
    torusRef.current.rotation.x = state.clock.elapsedTime * 0.2;
    torusRef.current.rotation.y = state.clock.elapsedTime * 0.3;
  });
  return (
    <>
      <Stars radius={100} depth={50} count={2000} factor={4} fade speed={1} />
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={0.8} color="#6366F1" />
      <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
        <Torus ref={torusRef} args={[2, 0.3, 16, 100]} position={[4, 0, -3]}>
          <meshStandardMaterial color="#6366F1" metalness={0.8} roughness={0.2} emissive="#6366F1" emissiveIntensity={0.2} />
        </Torus>
      </Float>
      <Float speed={2} rotationIntensity={1} floatIntensity={1}>
        <Torus args={[1.5, 0.2, 16, 100]} position={[-4, 2, -4]}>
          <meshStandardMaterial color="#EC4899" metalness={0.8} roughness={0.2} emissive="#EC4899" emissiveIntensity={0.2} />
        </Torus>
      </Float>
    </>
  );
}

export default function Tutor({ onLogout }) {
  const [evidencias, setEvidencias] = useState([]);
  const [seleccionada, setSeleccionada] = useState(null);
  const [estado, setEstado] = useState("Sin revisar");
  const [calificacion, setCalificacion] = useState("");
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "evidencias"), snap => {
      setEvidencias(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (seleccionada) {
      setEstado(seleccionada.estado || "Sin revisar");
      setCalificacion(seleccionada.calificacion || "");
    }
  }, [seleccionada]);

  const revisar = async () => {
    if (!seleccionada) return;
    await updateDoc(doc(db, "evidencias", seleccionada.id), {
      estado, calificacion,
      profesor: auth.currentUser.uid.substring(0, 8),
      fechaCalificacion: new Date().toLocaleDateString("es-CO"),
    });
    setSeleccionada(null);
  };

  const getIcono = (url) => {
    if (!url) return "📄";
    if (url.match(/\.(jpg|jpeg|png|gif|webp)$/i)) return "🖼️";
    if (url.match(/\.pdf$/i) || url.includes("raw/upload")) return "📕";
    if (url.match(/\.(doc|docx)$/i)) return "📝";
    if (url.match(/\.(xls|xlsx)$/i)) return "📊";
    return "📎";
  };

  return (
    <div style={styles.page}>
      {/* Canvas 3D fondo */}
      <div style={styles.canvasWrapper}>
        <Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
          <Background3D />
        </Canvas>
      </div>
      <div style={styles.overlay} />

      {/* Modal preview */}
      <AnimatePresence>
        {preview && (
          <motion.div style={styles.modalOverlay}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setPreview(null)}>
            <motion.div style={styles.modal}
              initial={{ scale: 0.7, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              onClick={e => e.stopPropagation()}>
              <motion.button style={styles.closeBtn} onClick={() => setPreview(null)}
                whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>✕</motion.button>
              {preview.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                <img src={preview} style={styles.previewImg} alt="preview" />
              ) : (
                <div style={styles.previewOther}>
                  <p style={{fontSize:48}}>📄</p>
                  <p style={{color:"#E0E0FF"}}>No se puede previsualizar</p>
                  <a href={preview} target="_blank" rel="noreferrer" style={styles.downloadBtn}>⬇️ Abrir archivo</a>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.div style={styles.header}
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}>
        <div style={styles.headerContent}>
          <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
            <h2 style={styles.headerTitle}>📋 Sistema de Evidencias</h2>
            <p style={styles.headerSub}>Tutor Académico · Revisar Evidencias</p>
          </motion.div>
          <motion.button style={styles.logoutBtn} onClick={onLogout}
            whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(239,68,68,0.4)" }}
            whileTap={{ scale: 0.95 }}>
            Salir →
          </motion.button>
        </div>
      </motion.div>

      <div style={styles.content}>
        <motion.div style={styles.card}
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, type: "spring" }}>
          <h3 style={styles.cardTitle}>Evidencias de Estudiantes</h3>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  {["ID Est.", "Nombre", "Evidencia", "Archivo", "Estado", "Calif.", "Observ."].map((h, i) => (
                    <motion.th key={h} style={styles.th}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 + i * 0.05 }}>
                      {h}
                    </motion.th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {evidencias.map((ev, i) => (
                    <motion.tr key={ev.id}
                      onClick={() => setSeleccionada(ev)}
                      style={{ ...styles.tr, background: seleccionada?.id === ev.id ? "rgba(99,102,241,0.2)" : "transparent", cursor: "pointer" }}
                      initial={{ x: -30, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.5 + i * 0.08 }}
                      whileHover={{ background: "rgba(99,102,241,0.1)" }}>
                      <td style={styles.td}>{ev.idEstudiante}</td>
                      <td style={styles.td}>{ev.nombreEstudiante}</td>
                      <td style={styles.td}>{ev.nombreEvidencia}</td>
                      <td style={styles.td}>
                        {ev.archivoPath ? (
                          <motion.span onClick={e => { e.stopPropagation(); setPreview(ev.archivoPath); }}
                            style={styles.fileLink} whileHover={{ scale: 1.1 }}>
                            {getIcono(ev.archivoPath)} Ver
                          </motion.span>
                        ) : "—"}
                      </td>
                      <td style={styles.td}>
                        <motion.span style={{
                          ...styles.badge,
                          background: ev.estado === "Revisado" ? "rgba(34,197,94,0.15)" : "rgba(251,191,36,0.15)",
                          color: ev.estado === "Revisado" ? "#22C55E" : "#FBBF24",
                          border: `1px solid ${ev.estado === "Revisado" ? "rgba(34,197,94,0.3)" : "rgba(251,191,36,0.3)"}`,
                        }} animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                          {ev.estado}
                        </motion.span>
                      </td>
                      <td style={styles.td}>{ev.calificacion || "—"}</td>
                      <td style={styles.td}>{ev.observacion || "—"}</td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </motion.div>

        <AnimatePresence>
          {seleccionada && (
            <motion.div style={styles.card}
              initial={{ y: 30, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 30, opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300 }}>
              <h3 style={styles.cardTitle}>Revisar Evidencia</h3>
              <div style={styles.infoGrid}>
                {[
                  { label: "ID Estudiante", val: seleccionada.idEstudiante },
                  { label: "Nombre", val: seleccionada.nombreEstudiante },
                ].map((item, i) => (
                  <motion.div key={i} style={styles.infoItem}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: i * 0.1 }}>
                    <span style={styles.infoLabel}>{item.label}</span>
                    <span style={styles.infoVal}>{item.val}</span>
                  </motion.div>
                ))}
                {seleccionada.archivoPath && (
                  <motion.div style={styles.infoItem}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}>
                    <span style={styles.infoLabel}>Archivo</span>
                    <motion.span onClick={() => setPreview(seleccionada.archivoPath)}
                      style={styles.fileLink} whileHover={{ scale: 1.05 }}>
                      {getIcono(seleccionada.archivoPath)} Ver archivo
                    </motion.span>
                  </motion.div>
                )}
              </div>

              <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
                <label style={styles.label}>Estado</label>
                <select style={styles.input} value={estado} onChange={e => setEstado(e.target.value)}>
                  <option>Sin revisar</option>
                  <option>Revisado</option>
                </select>
              </motion.div>

              <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
                <label style={styles.label}>Calificación</label>
                <input style={styles.input} type="number" placeholder="Ej: 4.5" value={calificacion} onChange={e => setCalificacion(e.target.value)} />
              </motion.div>

              <div style={styles.btnRow}>
                <motion.button style={{...styles.btn, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)"}}
                  onClick={() => setSeleccionada(null)}
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  Cancelar
                </motion.button>
                <motion.button style={{...styles.btn, background:"linear-gradient(135deg, #6366F1, #8B5CF6)", boxShadow:"0 4px 15px rgba(99,102,241,0.3)"}}
                  onClick={revisar}
                  whileHover={{ scale: 1.05, boxShadow: "0 8px 30px rgba(99,102,241,0.6)" }}
                  whileTap={{ scale: 0.95 }}>
                  Aceptar ✓
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", width: "100%", background: "#0F0F1A", display: "flex", flexDirection: "column", alignItems: "center", position: "relative", overflow: "hidden" },
  canvasWrapper: { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0 },
  overlay: { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "radial-gradient(ellipse at center, rgba(15,15,26,0.5) 0%, rgba(15,15,26,0.9) 100%)", zIndex: 1 },
  header: { width: "100%", background: "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "16px 24px", position: "sticky", top: 0, zIndex: 100, boxSizing: "border-box" },
  headerContent: { maxWidth: 900, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" },
  headerTitle: { color: "#E0E0FF", fontSize: 18, fontWeight: 700, margin: 0 },
  headerSub: { color: "rgba(255,255,255,0.35)", fontSize: 12, margin: "2px 0 0" },
  logoutBtn: { padding: "8px 16px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#EF4444", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 },
  content: { width: "90%", maxWidth: 900, paddingTop: 24, paddingBottom: 24, position: "relative", zIndex: 2 },
  card: { background: "rgba(255,255,255,0.03)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 20, padding: 24, marginBottom: 16, boxShadow: "0 8px 32px rgba(0,0,0,0.3)" },
  cardTitle: { color: "rgba(255,255,255,0.35)", fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 16 },
  infoGrid: { display: "flex", gap: 24, flexWrap: "wrap", marginBottom: 20 },
  infoItem: { display: "flex", flexDirection: "column", gap: 4 },
  infoLabel: { color: "rgba(255,255,255,0.35)", fontSize: 11, letterSpacing: 0.5 },
  infoVal: { color: "#8B8BFF", fontSize: 14, fontWeight: 600 },
  tableWrapper: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { color: "rgba(255,255,255,0.35)", padding: "10px 8px", fontSize: 11, textAlign: "left", fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase", borderBottom: "1px solid rgba(255,255,255,0.06)" },
  tr: { borderBottom: "1px solid rgba(255,255,255,0.04)", transition: "background 0.2s" },
  td: { padding: "12px 8px", fontSize: 13, color: "#E0E0FF" },
  badge: { padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600 },
  label: { color: "#8B8BFF", fontSize: 12, fontWeight: 600, marginBottom: 6, display: "block", marginTop: 12, letterSpacing: 0.5 },
  input: { width: "100%", padding: "12px 16px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", marginBottom: 4, fontSize: 14, color: "#E0E0FF", boxSizing: "border-box", outline: "none" },
  btnRow: { display: "flex", gap: 8, marginTop: 16 },
  btn: { flex: 1, padding: "13px 0", color: "#E0E0FF", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer" },
  fileLink: { color: "#8B8BFF", cursor: "pointer", textDecoration: "underline", fontSize: 13 },
  modalOverlay: { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.85)", backdropFilter: "blur(12px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "linear-gradient(135deg, #1A1A2E, #16213E)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 24, padding: 24, width: "90%", maxWidth: 700, maxHeight: "90vh", overflow: "auto", position: "relative" },
  closeBtn: { position: "absolute", top: 12, right: 12, background: "rgba(239,68,68,0.2)", color: "#EF4444", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 14, fontWeight: "bold" },
  previewImg: { width: "100%", borderRadius: 12 },
  previewOther: { display: "flex", flexDirection: "column", alignItems: "center", padding: 32, gap: 16 },
  downloadBtn: { padding: "12px 24px", background: "linear-gradient(135deg, #6366F1, #8B5CF6)", color: "#fff", borderRadius: 10, textDecoration: "none", fontWeight: "bold" },
};