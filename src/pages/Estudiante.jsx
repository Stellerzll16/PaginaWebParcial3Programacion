import { useState, useEffect, useRef } from "react";
import { db } from "../firebase";
import { collection, addDoc, updateDoc, deleteDoc, doc, query, where, onSnapshot } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars, Float, Octahedron } from "@react-three/drei";
import { Estudiante as EstudianteModel } from "../models";
import ResponderEncuesta from "./ResponderEncuesta";

const CLOUD_NAME = "diid6g9lo";
const UPLOAD_PRESET = "evidencias_upload";

function Background3D() {
  const mesh1 = useRef();
  const mesh2 = useRef();
  useFrame((state) => {
    mesh1.current.rotation.x = state.clock.elapsedTime * 0.3;
    mesh1.current.rotation.y = state.clock.elapsedTime * 0.2;
    mesh2.current.rotation.x = state.clock.elapsedTime * 0.2;
    mesh2.current.rotation.z = state.clock.elapsedTime * 0.3;
  });
  return (
    <>
      <Stars radius={100} depth={50} count={2000} factor={4} fade speed={1} />
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={0.8} color="#6366F1" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#10B981" />
      <Float speed={1.5} rotationIntensity={1} floatIntensity={2}>
        <Octahedron ref={mesh1} args={[1.5]} position={[4, 1, -3]}>
          <meshStandardMaterial color="#6366F1" metalness={0.9} roughness={0.1} emissive="#6366F1" emissiveIntensity={0.3} wireframe />
        </Octahedron>
      </Float>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        <Octahedron ref={mesh2} args={[1]} position={[-4, -1, -4]}>
          <meshStandardMaterial color="#10B981" metalness={0.9} roughness={0.1} emissive="#10B981" emissiveIntensity={0.3} wireframe />
        </Octahedron>
      </Float>
    </>
  );
}

export default function Estudiante({ uid, nombre, onLogout }) {
  const [evidencias, setEvidencias] = useState([]);
  const [nombreEv, setNombreEv] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [archivoUrl, setArchivoUrl] = useState("");
  const [archivoNombre, setArchivoNombre] = useState("Ningún archivo seleccionado");
  const [seleccionada, setSeleccionada] = useState(null);
  const [subiendo, setSubiendo] = useState(false);
  const [preview, setPreview] = useState(null);
  const [tab, setTab] = useState("evidencias");

  const estudianteModel = new EstudianteModel(uid, nombre);

  useEffect(() => {
    const q = query(collection(db, "evidencias"), where("uidEstudiante", "==", uid));
    const unsub = onSnapshot(q, snap => {
      setEvidencias(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [uid]);

  const handleArchivo = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSubiendo(true);
    setArchivoNombre(file.name);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`, {
      method: "POST", body: formData,
    });
    const data = await res.json();
    setArchivoUrl(data.secure_url);
    setSubiendo(false);
  };

  const guardar = async () => {
    if (!nombreEv) return alert("Ingresa el nombre de la evidencia");
    const data = {
      idEstudiante: uid.substring(0, 8),
      nombreEstudiante: nombre,
      nombreEvidencia: nombreEv,
      descripcion,
      fechaCarga: new Date().toLocaleDateString("es-CO"),
      archivoPath: archivoUrl,
      archivoNombre,
      estado: "Sin revisar",
      calificacion: "",
      profesor: "",
      fechaCalificacion: "",
      observacion: "",
      uidEstudiante: uid,
    };
    if (seleccionada) {
      await updateDoc(doc(db, "evidencias", seleccionada.id), data);
    } else {
      await addDoc(collection(db, "evidencias"), data);
    }
    limpiar();
  };

  const eliminar = async () => {
    if (!seleccionada) return alert("Selecciona una evidencia");
    if (seleccionada.estado === "Revisado") return alert("No puedes eliminar una evidencia ya revisada");
    await deleteDoc(doc(db, "evidencias", seleccionada.id));
    limpiar();
  };

  const modificar = () => {
    if (!seleccionada) return alert("Selecciona una evidencia");
    if (seleccionada.estado === "Revisado") return alert("No puedes modificar una evidencia ya revisada");
    guardar();
  };

  const limpiar = () => {
    setNombreEv(""); setDescripcion(""); setArchivoUrl("");
    setArchivoNombre("Ningún archivo seleccionado"); setSeleccionada(null);
  };

  const seleccionar = (ev) => {
    setSeleccionada(ev);
    setNombreEv(ev.nombreEvidencia);
    setDescripcion(ev.descripcion);
    setArchivoUrl(ev.archivoPath);
    setArchivoNombre(ev.archivoNombre || ev.archivoPath || "Sin archivo");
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
      <div style={styles.canvasWrapper}>
        <Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
          <Background3D />
        </Canvas>
      </div>
      <div style={styles.overlay} />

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

      <motion.div style={styles.header}
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}>
        <div style={styles.headerContent}>
          <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
            <h2 style={styles.headerTitle}>📋 Sistema de Evidencias</h2>
            <p style={styles.headerSub}>Estudiantes · {tab === "evidencias" ? "Gestión de Evidencias" : "Encuestas"}</p>
          </motion.div>
          <motion.button style={styles.logoutBtn} onClick={onLogout}
            whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(239,68,68,0.4)" }}
            whileTap={{ scale: 0.95 }}>
            Salir →
          </motion.button>
        </div>

        <div style={styles.tabs}>
          {["evidencias", "encuestas"].map((t) => (
            <motion.button key={t} style={{...styles.tab, ...(tab === t ? styles.tabActive : {})}}
              onClick={() => setTab(t)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}>
              {t === "evidencias" ? "📁 Evidencias" : "📝 Encuestas"}
            </motion.button>
          ))}
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {tab === "evidencias" ? (
          <motion.div key="evidencias" style={styles.content}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            transition={{ duration: 0.3 }}>

            <motion.div style={styles.infoCard}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>ID Estudiante</span>
                <span style={styles.infoVal}>{uid.substring(0, 8)}</span>
              </div>
              <div style={styles.infoDivider} />
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Nombre</span>
                <span style={styles.infoVal}>{nombre}</span>
              </div>
            </motion.div>

            <motion.div style={styles.card}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}>
              <h3 style={styles.cardTitle}>Nueva Evidencia</h3>
              <motion.input style={styles.input} placeholder="Nombre de la evidencia"
                value={nombreEv} onChange={e => setNombreEv(e.target.value)}
                whileFocus={{ borderColor: "rgba(99,102,241,0.8)", boxShadow: "0 0 20px rgba(99,102,241,0.2)" }} />
              <motion.textarea style={styles.textarea} placeholder="Descripción"
                value={descripcion} onChange={e => setDescripcion(e.target.value)}
                whileFocus={{ borderColor: "rgba(99,102,241,0.8)", boxShadow: "0 0 20px rgba(99,102,241,0.2)" }} />
              <div style={styles.fileRow}>
                <motion.label style={styles.fileBtn}
                  whileHover={{ scale: 1.05, background: "rgba(99,102,241,0.2)" }}
                  whileTap={{ scale: 0.95 }}>
                  {subiendo ? "⏳ Subiendo..." : "📎 Cargar Archivo"}
                  <input type="file" style={{ display: "none" }} onChange={handleArchivo} disabled={subiendo} />
                </motion.label>
                <span style={styles.fileName}>
                  {archivoUrl ? (
                    <motion.span onClick={() => setPreview(archivoUrl)} style={styles.fileLink}
                      whileHover={{ scale: 1.05 }}>
                      {getIcono(archivoUrl)} {archivoNombre}
                    </motion.span>
                  ) : archivoNombre}
                </span>
              </div>
            </motion.div>

            <motion.div style={styles.card}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}>
              <h3 style={styles.cardTitle}>Mis Evidencias</h3>
              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      {["ID", "Nombre", "Fecha", "Archivo", "Estado", "Calif."].map((h, i) => (
                        <motion.th key={h} style={styles.th}
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.5 + i * 0.05 }}>
                          {h}
                        </motion.th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence>
                      {evidencias.map((ev, i) => (
                        <motion.tr key={ev.id} onClick={() => seleccionar(ev)}
                          style={{
                            ...styles.tr,
                            background: seleccionada?.id === ev.id ? "rgba(99,102,241,0.2)" : ev.estado === "Revisado" ? "rgba(34,197,94,0.05)" : "transparent",
                            cursor: "pointer"
                          }}
                          initial={{ x: -30, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          transition={{ delay: 0.6 + i * 0.08 }}
                          whileHover={{ background: "rgba(99,102,241,0.1)" }}>
                          <td style={styles.td}>{ev.idEstudiante}</td>
                          <td style={styles.td}>{ev.nombreEvidencia}</td>
                          <td style={styles.td}>{ev.fechaCarga}</td>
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
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            </motion.div>

            <motion.div style={styles.btnRow}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}>
              {[
                { label: "Nueva", color: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", fn: limpiar },
                { label: "Modificar", color: "rgba(251,191,36,0.15)", border: "1px solid rgba(251,191,36,0.3)", fn: modificar, textColor: "#FBBF24" },
                { label: "Eliminar", color: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", fn: eliminar, textColor: "#EF4444" },
                { label: "Guardar ✓", color: "linear-gradient(135deg, #6366F1, #8B5CF6)", fn: guardar, shadow: "0 4px 15px rgba(99,102,241,0.3)" },
              ].map((b, i) => (
                <motion.button key={i}
                  style={{...styles.btn, background: b.color, border: b.border, color: b.textColor || "#E0E0FF", boxShadow: b.shadow}}
                  onClick={b.fn}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6 + i * 0.08 }}
                  whileHover={{ scale: 1.05, boxShadow: "0 8px 20px rgba(99,102,241,0.3)" }}
                  whileTap={{ scale: 0.95 }}>
                  {b.label}
                </motion.button>
              ))}
            </motion.div>
          </motion.div>
        ) : (
          <motion.div key="encuestas" style={styles.content}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}>
            <ResponderEncuesta uid={uid} nombre={nombre} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", width: "100%", background: "#0F0F1A", display: "flex", flexDirection: "column", alignItems: "center", position: "relative", overflow: "hidden" },
  canvasWrapper: { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0 },
  overlay: { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "radial-gradient(ellipse at center, rgba(15,15,26,0.5) 0%, rgba(15,15,26,0.9) 100%)", zIndex: 1 },
  header: { width: "100%", background: "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "16px 24px 0", position: "sticky", top: 0, zIndex: 100, boxSizing: "border-box" },
  headerContent: { maxWidth: 800, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 12 },
  headerTitle: { color: "#E0E0FF", fontSize: 18, fontWeight: 700, margin: 0 },
  headerSub: { color: "rgba(255,255,255,0.35)", fontSize: 12, margin: "2px 0 0" },
  logoutBtn: { padding: "8px 16px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#EF4444", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 },
  tabs: { maxWidth: 800, margin: "0 auto", display: "flex", gap: 4 },
  tab: { padding: "10px 20px", background: "transparent", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 13, fontWeight: 600, borderRadius: "8px 8px 0 0" },
  tabActive: { background: "rgba(99,102,241,0.15)", color: "#8B8BFF", borderBottom: "2px solid #6366F1" },
  content: { width: "90%", maxWidth: 800, paddingTop: 24, paddingBottom: 24, position: "relative", zIndex: 2 },
  infoCard: { background: "rgba(255,255,255,0.03)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "16px 24px", display: "flex", gap: 32, marginBottom: 16, alignItems: "center" },
  infoItem: { display: "flex", flexDirection: "column", gap: 4 },
  infoLabel: { color: "rgba(255,255,255,0.35)", fontSize: 11, letterSpacing: 0.5 },
  infoVal: { color: "#8B8BFF", fontSize: 15, fontWeight: 700 },
  infoDivider: { width: 1, height: 40, background: "rgba(255,255,255,0.06)" },
  card: { background: "rgba(255,255,255,0.03)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 20, padding: 24, marginBottom: 16, boxShadow: "0 8px 32px rgba(0,0,0,0.3)" },
  cardTitle: { color: "rgba(255,255,255,0.35)", fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 16 },
  input: { width: "100%", padding: "12px 16px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", marginBottom: 10, fontSize: 14, color: "#E0E0FF", boxSizing: "border-box", outline: "none" },
  textarea: { width: "100%", padding: "12px 16px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", marginBottom: 10, fontSize: 14, color: "#E0E0FF", minHeight: 90, boxSizing: "border-box", outline: "none", resize: "vertical" },
  fileRow: { display: "flex", alignItems: "center", gap: 12 },
  fileBtn: { padding: "9px 16px", background: "rgba(99,102,241,0.1)", color: "#8B8BFF", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer", border: "1px solid rgba(99,102,241,0.3)", whiteSpace: "nowrap" },
  fileName: { fontSize: 12, color: "rgba(255,255,255,0.4)" },
  fileLink: { color: "#8B8BFF", cursor: "pointer", textDecoration: "underline", fontSize: 13 },
  tableWrapper: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { color: "rgba(255,255,255,0.35)", padding: "10px 8px", fontSize: 11, textAlign: "left", fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase", borderBottom: "1px solid rgba(255,255,255,0.06)" },
  tr: { borderBottom: "1px solid rgba(255,255,255,0.04)", transition: "background 0.2s" },
  td: { padding: "12px 8px", fontSize: 13, color: "#E0E0FF" },
  badge: { padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600 },
  btnRow: { display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" },
  btn: { flex: 1, minWidth: 80, padding: "13px 0", color: "#E0E0FF", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer" },
  modalOverlay: { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.85)", backdropFilter: "blur(12px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "linear-gradient(135deg, #1A1A2E, #16213E)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 24, padding: 24, width: "90%", maxWidth: 700, maxHeight: "90vh", overflow: "auto", position: "relative" },
  closeBtn: { position: "absolute", top: 12, right: 12, background: "rgba(239,68,68,0.2)", color: "#EF4444", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 14, fontWeight: "bold" },
  previewImg: { width: "100%", borderRadius: 12 },
  previewOther: { display: "flex", flexDirection: "column", alignItems: "center", padding: 32, gap: 16 },
  downloadBtn: { padding: "12px 24px", background: "linear-gradient(135deg, #6366F1, #8B5CF6)", color: "#fff", borderRadius: 10, textDecoration: "none", fontWeight: "bold" },
};