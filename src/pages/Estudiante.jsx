import { useState, useEffect, useRef } from "react";
import { db } from "../firebase";
import { collection, addDoc, updateDoc, deleteDoc, doc, query, where, onSnapshot } from "firebase/firestore";
import { gsap } from "gsap";

const CLOUD_NAME = "diid6g9lo";
const UPLOAD_PRESET = "evidencias_upload";

export default function Estudiante({ uid, nombre, onLogout }) {
  const [evidencias, setEvidencias] = useState([]);
  const [nombreEv, setNombreEv] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [archivoUrl, setArchivoUrl] = useState("");
  const [archivoNombre, setArchivoNombre] = useState("Ningún archivo seleccionado");
  const [seleccionada, setSeleccionada] = useState(null);
  const [subiendo, setSubiendo] = useState(false);
  const [preview, setPreview] = useState(null);
  const pageRef = useRef(null);
  const headerRef = useRef(null);
  const infoRef = useRef(null);
  const formRef = useRef(null);
  const tableRef = useRef(null);
  const btnsRef = useRef(null);
  const modalRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline();
    tl.fromTo(headerRef.current, { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" })
      .fromTo(infoRef.current, { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: "power3.out" }, "-=0.2")
      .fromTo(formRef.current, { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: "power3.out" }, "-=0.2")
      .fromTo(tableRef.current, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power3.out" }, "-=0.2")
      .fromTo(btnsRef.current, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "power3.out" }, "-=0.2");
  }, []);

  useEffect(() => {
    if (preview && modalRef.current) {
      gsap.fromTo(modalRef.current,
        { scale: 0.8, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(1.7)" }
      );
    }
  }, [preview]);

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
    setNombreEv(""); setDescripcion(""); setArchivoUrl(""); setArchivoNombre("Ningún archivo seleccionado"); setSeleccionada(null);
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
    if (url.match(/\.pdf$/i)) return "📕";
    if (url.match(/\.(doc|docx)$/i)) return "📝";
    if (url.match(/\.(xls|xlsx)$/i)) return "📊";
    return "📎";
  };

  const hoverBtn = (e) => gsap.to(e.target, { scale: 1.05, duration: 0.15 });
  const leaveBtn = (e) => gsap.to(e.target, { scale: 1, duration: 0.15 });

  return (
    <div ref={pageRef} style={styles.page}>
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
            <p style={styles.headerSub}>Estudiantes · Gestión de Evidencias</p>
          </div>
          <button style={styles.logoutBtn} onClick={onLogout}
            onMouseEnter={hoverBtn} onMouseLeave={leaveBtn}>
            Salir →
          </button>
        </div>
      </div>

      <div style={styles.content}>
        <div ref={infoRef} style={styles.infoCard}>
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>ID Estudiante</span>
            <span style={styles.infoVal}>{uid.substring(0, 8)}</span>
          </div>
          <div style={styles.infoDivider} />
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>Nombre</span>
            <span style={styles.infoVal}>{nombre}</span>
          </div>
        </div>

        <div ref={formRef} style={styles.card}>
          <h3 style={styles.cardTitle}>Nueva Evidencia</h3>
          <input style={styles.input} placeholder="Nombre de la evidencia" value={nombreEv} onChange={e => setNombreEv(e.target.value)} />
          <textarea style={styles.textarea} placeholder="Descripción" value={descripcion} onChange={e => setDescripcion(e.target.value)} />
          <div style={styles.fileRow}>
            <label style={styles.fileBtn}>
              {subiendo ? "⏳ Subiendo..." : "📎 Cargar Archivo"}
              <input type="file" style={{ display: "none" }} onChange={handleArchivo} disabled={subiendo} />
            </label>
            <span style={styles.fileName}>
              {archivoUrl ? (
                <span onClick={() => setPreview(archivoUrl)} style={styles.fileLink}>
                  {getIcono(archivoUrl)} {archivoNombre}
                </span>
              ) : archivoNombre}
            </span>
          </div>
        </div>

        <div ref={tableRef} style={styles.card}>
          <h3 style={styles.cardTitle}>Mis Evidencias</h3>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>Nombre</th>
                  <th style={styles.th}>Fecha</th>
                  <th style={styles.th}>Archivo</th>
                  <th style={styles.th}>Estado</th>
                  <th style={styles.th}>Calif.</th>
                </tr>
              </thead>
              <tbody>
                {evidencias.map(ev => (
                  <tr key={ev.id} onClick={() => seleccionar(ev)}
                    style={{
                      ...styles.tr,
                      background: seleccionada?.id === ev.id ? "rgba(99,102,241,0.2)" : ev.estado === "Revisado" ? "rgba(34,197,94,0.05)" : "transparent",
                      cursor: "pointer"
                    }}>
                    <td style={styles.td}>{ev.idEstudiante}</td>
                    <td style={styles.td}>{ev.nombreEvidencia}</td>
                    <td style={styles.td}>{ev.fechaCarga}</td>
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
                      }}>
                        {ev.estado}
                      </span>
                    </td>
                    <td style={styles.td}>{ev.calificacion || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div ref={btnsRef} style={styles.btnRow}>
          <button style={{...styles.btn, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)"}} onClick={limpiar} onMouseEnter={hoverBtn} onMouseLeave={leaveBtn}>Nueva</button>
          <button style={{...styles.btn, background:"rgba(251,191,36,0.15)", border:"1px solid rgba(251,191,36,0.3)", color:"#FBBF24"}} onClick={modificar} onMouseEnter={hoverBtn} onMouseLeave={leaveBtn}>Modificar</button>
          <button style={{...styles.btn, background:"rgba(239,68,68,0.15)", border:"1px solid rgba(239,68,68,0.3)", color:"#EF4444"}} onClick={eliminar} onMouseEnter={hoverBtn} onMouseLeave={leaveBtn}>Eliminar</button>
          <button style={{...styles.btn, background:"linear-gradient(135deg, #6366F1, #8B5CF6)", boxShadow:"0 4px 15px rgba(99,102,241,0.3)"}} onClick={guardar} onMouseEnter={hoverBtn} onMouseLeave={leaveBtn}>Guardar</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", width: "100%", background: "#0F0F1A", display: "flex", flexDirection: "column", alignItems: "center", position: "relative", overflow: "hidden" },
  bgGlow1: { position: "fixed", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)", top: -200, left: -200, pointerEvents: "none" },
  bgGlow2: { position: "fixed", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 70%)", bottom: -200, right: -200, pointerEvents: "none" },
  header: { width: "100%", background: "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "16px 24px", position: "sticky", top: 0, zIndex: 100, boxSizing: "border-box" },
  headerContent: { maxWidth: 800, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" },
  headerTitle: { color: "#E0E0FF", fontSize: 18, fontWeight: 700, margin: 0 },
  headerSub: { color: "rgba(255,255,255,0.35)", fontSize: 12, margin: "2px 0 0" },
  logoutBtn: { padding: "8px 16px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#EF4444", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 },
  content: { width: "90%", maxWidth: 800, paddingTop: 24, paddingBottom: 24 },
  infoCard: { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "16px 24px", display: "flex", gap: 32, marginBottom: 16, alignItems: "center" },
  infoItem: { display: "flex", flexDirection: "column", gap: 4 },
  infoLabel: { color: "rgba(255,255,255,0.35)", fontSize: 11, letterSpacing: 0.5 },
  infoVal: { color: "#8B8BFF", fontSize: 15, fontWeight: 700 },
  infoDivider: { width: 1, height: 40, background: "rgba(255,255,255,0.06)" },
  card: { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 20, marginBottom: 16 },
  cardTitle: { color: "rgba(255,255,255,0.5)", fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 16 },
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
  modalOverlay: { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#1A1A2E", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, padding: 24, width: "90%", maxWidth: 700, maxHeight: "90vh", overflow: "auto", position: "relative" },
  closeBtn: { position: "absolute", top: 12, right: 12, background: "rgba(239,68,68,0.2)", color: "#EF4444", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 14, fontWeight: "bold" },
  previewImg: { width: "100%", borderRadius: 12 },
  previewFrame: { width: "100%", height: 500, border: "none", borderRadius: 12 },
  previewOther: { display: "flex", flexDirection: "column", alignItems: "center", padding: 32, gap: 16 },
  downloadBtn: { padding: "12px 24px", background: "linear-gradient(135deg, #6366F1, #8B5CF6)", color: "#fff", borderRadius: 10, textDecoration: "none", fontWeight: "bold" },
};