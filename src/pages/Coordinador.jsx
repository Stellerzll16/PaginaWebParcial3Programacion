import { useState, useEffect, useRef } from "react";
import { db } from "../firebase";
import { collection, addDoc, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { CoordinadorAcademico } from "../models";

export default function Coordinador({ uid, nombre, onLogout }) {
  const [encuestas, setEncuestas] = useState([]);
  const [pregunta, setPregunta] = useState("");
  const [opciones, setOpciones] = useState(["", "", "", ""]);
  const [vistaResultados, setVistaResultados] = useState(null);

  const coordinador = new CoordinadorAcademico(uid, nombre);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "encuestas"), snap => {
      setEncuestas(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, []);

  const crearEncuesta = async () => {
    if (!coordinador.puedeCrearEncuesta()) return;
    if (!pregunta) return alert("Ingresa la pregunta");
    const opcionesValidas = opciones.filter(o => o.trim() !== "");
    if (opcionesValidas.length < 2) return alert("Ingresa al menos 2 opciones");
    await addDoc(collection(db, "encuestas"), {
      pregunta,
      opciones: opcionesValidas.map(o => ({ texto: o, votos: 0 })),
      creadoPor: uid.substring(0, 8),
      fecha: new Date().toLocaleDateString("es-CO"),
      activa: true,
    });
    setPregunta("");
    setOpciones(["", "", "", ""]);
  };

  const toggleEncuesta = async (encuesta) => {
    await updateDoc(doc(db, "encuestas", encuesta.id), { activa: !encuesta.activa });
  };

  const totalVotos = (ops) => ops.reduce((acc, o) => acc + (o.votos || 0), 0);

  const COLORES = ["#6366F1", "#8B5CF6", "#EC4899", "#F59E0B", "#10B981", "#3B82F6"];

  const RADIAN = Math.PI / 180;
  const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return percent > 0.05 ? (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={13} fontWeight={700}>
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    ) : null;
  };

  return (
    <div style={styles.page}>
      {[...Array(15)].map((_, i) => (
        <motion.div key={i} style={{
          position: "fixed", width: Math.random() * 4 + 2, height: Math.random() * 4 + 2,
          borderRadius: "50%", background: `rgba(99,102,241,${Math.random() * 0.3 + 0.1})`,
          left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`,
        }}
          animate={{ y: [0, -40, 0], opacity: [0.2, 0.7, 0.2] }}
          transition={{ duration: Math.random() * 5 + 3, repeat: Infinity, delay: Math.random() * 3 }}
        />
      ))}

      <motion.div style={styles.header}
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}>
        <div style={styles.headerContent}>
          <div>
            <h2 style={styles.headerTitle}>📋 Sistema de Evidencias</h2>
            <p style={styles.headerSub}>Coordinador Académico · Encuestas de Satisfacción</p>
          </div>
          <motion.button style={styles.logoutBtn} onClick={onLogout}
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            Salir →
          </motion.button>
        </div>
      </motion.div>

      <div style={styles.content}>
        <motion.div style={styles.card}
          initial={{ x: -40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}>
          <h3 style={styles.cardTitle}>✏️ Crear Nueva Encuesta</h3>
          <input style={styles.input} placeholder="Pregunta de la encuesta" value={pregunta} onChange={e => setPregunta(e.target.value)} />
          <p style={styles.label}>Opciones de respuesta</p>
          {opciones.map((op, i) => (
            <motion.input key={i} style={styles.input}
              placeholder={`Opción ${i + 1}`} value={op}
              onChange={e => { const n = [...opciones]; n[i] = e.target.value; setOpciones(n); }}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 + i * 0.1 }}
            />
          ))}
          <motion.button style={styles.btnPrimary} onClick={crearEncuesta}
            whileHover={{ scale: 1.02, boxShadow: "0 8px 30px rgba(99,102,241,0.5)" }}
            whileTap={{ scale: 0.98 }}>
            ✨ Crear Encuesta
          </motion.button>
        </motion.div>

        <motion.div style={styles.card}
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}>
          <h3 style={styles.cardTitle}>📋 Encuestas Creadas</h3>
          <AnimatePresence>
            {encuestas.length === 0 ? (
              <motion.p style={styles.empty} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                No hay encuestas creadas aún
              </motion.p>
            ) : (
              encuestas.map((enc, i) => (
                <motion.div key={enc.id} style={styles.encuestaItem}
                  initial={{ x: -30, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ background: "rgba(99,102,241,0.05)", borderRadius: 12 }}>
                  <div style={styles.encuestaInfo}>
                    <p style={styles.encuestaPregunta}>{enc.pregunta}</p>
                    <p style={styles.encuestaMeta}>
                      {enc.opciones.length} opciones · {totalVotos(enc.opciones)} votos · {enc.fecha}
                      <motion.span style={{
                        ...styles.badge,
                        background: enc.activa ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)",
                        color: enc.activa ? "#22C55E" : "#EF4444",
                        border: `1px solid ${enc.activa ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`,
                        marginLeft: 8,
                      }} animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                        {enc.activa ? "● Activa" : "○ Cerrada"}
                      </motion.span>
                    </p>
                  </div>
                  <div style={styles.encuestaBtns}>
                    <motion.button style={styles.btnVer} onClick={() => setVistaResultados(enc)}
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      📊 Ver
                    </motion.button>
                    <motion.button style={{
                      ...styles.btnToggle,
                      background: enc.activa ? "rgba(239,68,68,0.1)" : "rgba(34,197,94,0.1)",
                      color: enc.activa ? "#EF4444" : "#22C55E",
                      border: `1px solid ${enc.activa ? "rgba(239,68,68,0.3)" : "rgba(34,197,94,0.3)"}`,
                    }} onClick={() => toggleEncuesta(enc)}
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      {enc.activa ? "Cerrar" : "Abrir"}
                    </motion.button>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Modal resultados */}
      <AnimatePresence>
        {vistaResultados && (
          <motion.div style={styles.modalOverlay}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setVistaResultados(null)}>
            <motion.div style={styles.modal}
              initial={{ scale: 0.7, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.7, opacity: 0, y: 50 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              onClick={e => e.stopPropagation()}>
              <motion.button style={styles.closeBtn} onClick={() => setVistaResultados(null)}
                whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>✕</motion.button>

              <motion.h3 style={styles.modalTitle}
                initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
                📊 Resultados
              </motion.h3>
              <motion.p style={styles.modalPregunta}
                initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
                {vistaResultados.pregunta}
              </motion.p>

              {totalVotos(vistaResultados.opciones) === 0 ? (
                <motion.p style={styles.empty} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  Sin votos aún
                </motion.p>
              ) : (
                <>
                  <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3, type: "spring" }}>
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie
                          data={vistaResultados.opciones.map(o => ({ name: o.texto, value: o.votos || 0 }))}
                          cx="50%" cy="50%"
                          outerRadius={110} innerRadius={50}
                          labelLine={false} label={renderLabel}
                          animationBegin={0} animationDuration={1200}
                          dataKey="value">
                          {vistaResultados.opciones.map((_, i) => (
                            <Cell key={i} fill={COLORES[i % COLORES.length]}
                              stroke="rgba(255,255,255,0.1)" strokeWidth={2} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ background: "#1A1A2E", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "#E0E0FF" }}
                          formatter={(value) => [`${value} votos`, ""]}
                        />
                        <Legend
                          formatter={(value) => <span style={{ color: "#E0E0FF", fontSize: 13 }}>{value}</span>}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </motion.div>

                  <div style={styles.barras}>
                    {vistaResultados.opciones.map((op, i) => {
                      const total = totalVotos(vistaResultados.opciones);
                      const pct = total > 0 ? Math.round((op.votos / total) * 100) : 0;
                      return (
                        <motion.div key={i} style={styles.barWrapper}
                          initial={{ x: -30, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          transition={{ delay: 0.4 + i * 0.1 }}>
                          <div style={styles.barLabel}>
                            <span style={{ color: "#E0E0FF", fontSize: 13 }}>{op.texto}</span>
                            <span style={{ color: COLORES[i % COLORES.length], fontSize: 13, fontWeight: 700 }}>{pct}%</span>
                          </div>
                          <div style={styles.barBg}>
                            <motion.div style={{
                              height: "100%", borderRadius: 6,
                              background: `linear-gradient(90deg, ${COLORES[i % COLORES.length]}, ${COLORES[(i + 1) % COLORES.length]})`,
                              boxShadow: `0 0 12px ${COLORES[i % COLORES.length]}60`,
                            }}
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ delay: 0.5 + i * 0.1, duration: 0.8, ease: "easeOut" }}
                            />
                          </div>
                          <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 11 }}>{op.votos || 0} votos</span>
                        </motion.div>
                      );
                    })}
                  </div>
                  <motion.p style={{ color: "rgba(255,255,255,0.3)", fontSize: 12, textAlign: "right", marginTop: 8 }}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
                    Total: {totalVotos(vistaResultados.opciones)} votos
                  </motion.p>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", width: "100%", background: "#0F0F1A", display: "flex", flexDirection: "column", alignItems: "center", position: "relative", overflow: "hidden" },
  header: { width: "100%", background: "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "16px 24px", position: "sticky", top: 0, zIndex: 100, boxSizing: "border-box" },
  headerContent: { maxWidth: 800, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" },
  headerTitle: { color: "#E0E0FF", fontSize: 18, fontWeight: 700, margin: 0 },
  headerSub: { color: "rgba(255,255,255,0.35)", fontSize: 12, margin: "2px 0 0" },
  logoutBtn: { padding: "8px 16px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#EF4444", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 },
  content: { width: "90%", maxWidth: 800, paddingTop: 24, paddingBottom: 24 },
  card: { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 20, marginBottom: 16 },
  cardTitle: { color: "rgba(255,255,255,0.35)", fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 16 },
  input: { width: "100%", padding: "12px 16px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", marginBottom: 10, fontSize: 14, color: "#E0E0FF", boxSizing: "border-box", outline: "none" },
  label: { color: "#8B8BFF", fontSize: 12, fontWeight: 600, marginBottom: 8, letterSpacing: 0.5 },
  btnPrimary: { width: "100%", padding: "13px", background: "linear-gradient(135deg, #4F46E5, #7C3AED)", color: "#fff", border: "none", borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer", marginTop: 4 },
  encuestaItem: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 8px", borderBottom: "1px solid rgba(255,255,255,0.04)" },
  encuestaInfo: { flex: 1 },
  encuestaPregunta: { color: "#E0E0FF", fontSize: 14, fontWeight: 600, margin: "0 0 4px" },
  encuestaMeta: { color: "rgba(255,255,255,0.35)", fontSize: 12, margin: 0, display: "flex", alignItems: "center", flexWrap: "wrap" },
  encuestaBtns: { display: "flex", gap: 8, marginLeft: 16 },
  btnVer: { padding: "7px 14px", background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.3)", color: "#8B8BFF", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 600 },
  btnToggle: { padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 600 },
  badge: { padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600 },
  empty: { color: "rgba(255,255,255,0.3)", fontSize: 14, textAlign: "center", padding: 20 },
  modalOverlay: { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.85)", backdropFilter: "blur(12px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "linear-gradient(135deg, #1A1A2E, #16213E)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 24, padding: 32, width: "90%", maxWidth: 600, maxHeight: "90vh", overflow: "auto", position: "relative", boxShadow: "0 24px 60px rgba(0,0,0,0.6)" },
  closeBtn: { position: "absolute", top: 12, right: 12, background: "rgba(239,68,68,0.2)", color: "#EF4444", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 14, fontWeight: "bold" },
  modalTitle: { color: "#E0E0FF", fontSize: 22, fontWeight: 800, margin: "0 0 8px" },
  modalPregunta: { color: "rgba(255,255,255,0.5)", fontSize: 14, margin: "0 0 24px" },
  barras: { display: "flex", flexDirection: "column", gap: 14, marginTop: 8 },
  barWrapper: { display: "flex", flexDirection: "column", gap: 4 },
  barLabel: { display: "flex", justifyContent: "space-between" },
  barBg: { width: "100%", height: 10, background: "rgba(255,255,255,0.05)", borderRadius: 6, overflow: "hidden" },
};