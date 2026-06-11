import { useState, useEffect, useRef } from "react";
import { db, auth } from "../firebase";
import { collection, onSnapshot, updateDoc, doc } from "firebase/firestore";
import { gsap } from "gsap";

export default function Tutor({ onLogout }) {
  const [evidencias, setEvidencias] = useState([]);
  const [seleccionada, setSeleccionada] = useState(null);
  const [estado, setEstado] = useState("Sin revisar");
  const [calificacion, setCalificacion] = useState("");
  const [preview, setPreview] = useState(null);
  const headerRef = useRef(null);
  const tableRef = useRef(null);
  const formRef = useRef(null);
  const modalRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline();
    tl.fromTo(headerRef.current, { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" })
      .fromTo(tableRef.current, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power3.out" }, "-=0.2");
  }, []);

  useEffect(() => {
    if (seleccionada && formRef.current) {
      gsap.fromTo(formRef.current, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "power3.out" });
    }
  }, [seleccionada]);

  useEffect(() => {
    if (preview && modalRef.current) {
      gsap.fromTo(modalRef.current, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(1.7)" });
    }
  }, [preview]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "evidencias"), snap => {
      setEvidencias(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, []);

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
    if (url.match(/\.pdf$/i)) return "📕";
    if (url.match(/\.(doc|docx)$/i)) return "📝";
    if (url.match(/\.(xls|xlsx)$/i)) return "📊";
    return "📎";
  };

  const hoverBtn = (e) => gsap.to(e.target, { scale: 1.05, duration: 0.15 });
  const leaveBtn = (e) => gsap.to(e.target, { scale: 1, duration: 0.15 });

  return (
    <div style={styles.page}>
      <div style={styles.bgGlow1} />
      <div style={styles.bgGlow2} />

      {preview && (
        <div style={styles.modalOverlay} onClick={() => setPreview(null)}>
          <div ref={modalRef} style={styles.modal} onClick={e => e.stopPropagation()}>
            <button style={styles.closeBtn} onClick={() => setPreview(null)}>✕</button>
            {preview.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
              <img src={preview} style={styles.previewImg} alt="preview" />
            ) : preview.match(/\.pdf$/i) ? (
              <iframe src={preview} style={styles.previewFrame} title="preview" />
            ) : (
              <div style={styles.previewOther}>
                <p style={{fontSize:48}}>📄</p>
                <p style={{color:"#E0E0FF"}}>No se puede previsualizar este archivo</p>
                <a href={preview} target="_blank" rel="noreferrer" style={styles.downloadBtn}>⬇️ Descargar archivo</a>
              </div>
            )}
          </div>
        </div>
      )}

      <div ref={headerRef} style={styles.header}>
        <div style={styles.headerContent}>
          <div>
            <h2 style={styles.headerTitle}>📋 Sistema de Evidencias</h2>
            <p style={styles.headerSub}>Tutor Académico · Revisar Evidencias</p>
          </div>
          <button style={styles.logoutBtn} onClick={onLogout} onMouseEnter={hoverBtn} onMouseLeave={leaveBtn}>Salir →</button>
        </div>
      </div>

      <div style={styles.content}>
        <div ref={tableRef} style={styles.card}>
          <h3 style={styles.cardTitle}>Evidencias de Estudiantes</h3>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>ID Est.</th>
                  <th style={styles.th}>Nombre</th>
                  <th style={styles.th}>Evidencia</th>
                  <th style={styles.th}>Archivo</th>
                  <th style={styles.th}>Estado</th>
                  <th style={styles.th}>Calif.</th>
                  <th style={styles.th}>Observ.</th>
                </tr>
              </thead>
              <tbody>
                {evidencias.map(ev => (
                  <tr key={ev.id}
                    onClick={() => { setSeleccionada(ev); setEstado(ev.estado || "Sin revisar"); setCalificacion(ev.calificacion || ""); }}
                    style={{ ...styles.tr, background: seleccionada?.id === ev.id ? "rgba(99,102,241,0.2)" : "transparent", cursor: "pointer" }}>
                    <td style={styles.td}>{ev.idEstudiante}</td>
                    <td style={styles.td}>{ev.nombreEstudiante}</td>
                    <td style={styles.td}>{ev.nombreEvidencia}</td>
                    <td style={styles.td}>
                      {ev.archivoPath ? (
                        <span onClick={e => { e.stopPropagation(); setPreview(ev.archivoPath); }} style={styles.fileLink}>
                          {getIcono(ev.archivoPath)} Ver
                        </span>
                      ) : "—"}
                    </td>
                    <td style={styles.td}>
                      <span style={{
                        ...styles.badge,
                        background: ev.estado === "Revisado" ? "rgba(34,197,94,0.15)" : "rgba(251,191,36,0.15)",
                        color: ev.estado === "Revisado" ? "#22C55E" : "#FBBF24",
                        border: `1px solid ${ev.estado === "Revisado" ? "rgba(34,197,94,0.3)" : "rgba(251,191,36,0.3)"}`,
                      }}>{ev.estado}</span>
                    </td>
                    <td style={styles.td}>{ev.calificacion || "—"}</td>
                    <td style={styles.td}>{ev.observacion || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {seleccionada && (
          <div ref={formRef} style={styles.card}>
            <h3 style={styles.cardTitle}>Revisar Evidencia</h3>
            <div style={styles.infoGrid}>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>ID Estudiante</span>
                <span style={styles.infoVal}>{seleccionada.idEstudiante}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Nombre</span>
                <span style={styles.infoVal}>{seleccionada.nombreEstudiante}</span>
              </div>
              {seleccionada.archivoPath && (
                <div style={styles.infoItem}>
                  <span style={styles.infoLabel}>Archivo</span>
                  <span onClick={() => setPreview(seleccionada.archivoPath)} style={styles.fileLink}>
                    {getIcono(seleccionada.archivoPath)} Ver archivo
                  </span>
                </div>
              )}
            </div>

            <label style={styles.label}>Estado</label>
            <select style={styles.input} value={estado} onChange={e => setEstado(e.target.value)}>
              <option>Sin revisar</option>
              <option>Revisado</option>
            </select>

            <label style={styles.label}>Calificación</label>
            <input style={styles.input} type="number" placeholder="Ej: 4.5" value={calificacion} onChange={e => setCalificacion(e.target.value)} />

            <div style={styles.btnRow}>
              <button style={{...styles.btn, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)"}} onClick={() => setSeleccionada(null)} onMouseEnter={hoverBtn} onMouseLeave={leaveBtn}>Cancelar</button>
              <button style={{...styles.btn, background:"linear-gradient(135deg, #6366F1, #8B5CF6)", boxShadow:"0 4px 15px rgba(99,102,241,0.3)"}} onClick={revisar} onMouseEnter={hoverBtn} onMouseLeave={leaveBtn}>Aceptar</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", width: "100%", background: "#0F0F1A", display: "flex", flexDirection: "column", alignItems: "center", position: "relative", overflow: "hidden" },
  bgGlow1: { position: "fixed", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)", top: -200, left: -200, pointerEvents: "none" },
  bgGlow2: { position: "fixed", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 70%)", bottom: -200, right: -200, pointerEvents: "none" },
  header: { width: "100%", background: "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "16px 24px", position: "sticky", top: 0, zIndex: 100, boxSizing: "border-box" },
  headerContent: { maxWidth: 900, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" },
  headerTitle: { color: "#E0E0FF", fontSize: 18, fontWeight: 700, margin: 0 },
  headerSub: { color: "rgba(255,255,255,0.35)", fontSize: 12, margin: "2px 0 0" },
  logoutBtn: { padding: "8px 16px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#EF4444", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 },
  content: { width: "90%", maxWidth: 900, paddingTop: 24, paddingBottom: 24 },
  card: { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 20, marginBottom: 16 },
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
  modalOverlay: { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#1A1A2E", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, padding: 24, width: "90%", maxWidth: 700, maxHeight: "90vh", overflow: "auto", position: "relative" },
  closeBtn: { position: "absolute", top: 12, right: 12, background: "rgba(239,68,68,0.2)", color: "#EF4444", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 14, fontWeight: "bold" },
  previewImg: { width: "100%", borderRadius: 12 },
  previewFrame: { width: "100%", height: 500, border: "none", borderRadius: 12 },
  previewOther: { display: "flex", flexDirection: "column", alignItems: "center", padding: 32, gap: 16 },
  downloadBtn: { padding: "12px 24px", background: "linear-gradient(135deg, #6366F1, #8B5CF6)", color: "#fff", borderRadius: 10, textDecoration: "none", fontWeight: "bold" },
};