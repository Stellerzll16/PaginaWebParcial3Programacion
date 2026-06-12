import { useState, useEffect } from "react";
import { db } from "../firebase";
import { collection, onSnapshot, doc, updateDoc, getDoc, setDoc } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { Estudiante } from "../models";

export default function ResponderEncuesta({ uid, nombre }) {
  const [encuestas, setEncuestas] = useState([]);
  const [respondidas, setRespondidas] = useState({});
  const [celebrando, setCelebrando] = useState(null);
  const [cargando, setCargando] = useState(true);

  const estudiante = new Estudiante(uid, nombre);

  useEffect(() => {
    const cargarRespondidas = async () => {
      const docRef = doc(db, "respuestas", uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setRespondidas(docSnap.data());
      }
      setCargando(false);
    };
    cargarRespondidas();
  }, [uid]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "encuestas"), snap => {
      setEncuestas(snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(e => e.activa));
    });
    return unsub;
  }, []);

  const responder = async (encuestaId, opcionIndex, opciones) => {
    if (!estudiante.puedeResponderEncuesta()) return;
    if (respondidas[encuestaId] !== undefined) return alert("Ya respondiste esta encuesta");

    const nuevasOpciones = opciones.map((op, i) => ({
      ...op, votos: i === opcionIndex ? (op.votos || 0) + 1 : (op.votos || 0)
    }));

    await updateDoc(doc(db, "encuestas", encuestaId), { opciones: nuevasOpciones });

    const nuevasRespondidas = { ...respondidas, [encuestaId]: opcionIndex };
    await setDoc(doc(db, "respuestas", uid), nuevasRespondidas);
    setRespondidas(nuevasRespondidas);

    setCelebrando(encuestaId);
    setTimeout(() => setCelebrando(null), 2000);
  };

  if (cargando) return (
    <motion.div style={styles.loading}
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 1.5, repeat: Infinity }}>
      ⏳ Cargando encuestas...
    </motion.div>
  );

  return (
    <div style={styles.container}>
      <motion.h3 style={styles.sectionTitle}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}>
        📝 Encuestas Disponibles
      </motion.h3>

      {encuestas.length === 0 ? (
        <motion.div style={styles.empty}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}>
          <motion.p style={{ fontSize: 52 }}
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}>📭</motion.p>
          <p>No hay encuestas disponibles por ahora</p>
        </motion.div>
      ) : (
        <AnimatePresence>
          {encuestas.map((enc, idx) => (
            <motion.div key={enc.id} style={styles.encuestaCard}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: idx * 0.15, type: "spring", stiffness: 200 }}>

              <AnimatePresence>
                {celebrando === enc.id && (
                  <div style={styles.confettiWrapper}>
                    {[...Array(12)].map((_, i) => (
                      <motion.div key={i} style={{
                        position: "absolute",
                        width: 8, height: 8, borderRadius: "50%",
                        background: ["#6366F1","#8B5CF6","#EC4899","#F59E0B","#10B981"][i % 5],
                        left: `${Math.random() * 100}%`,
                        top: "50%",
                      }}
                        initial={{ y: 0, opacity: 1, scale: 1 }}
                        animate={{ y: -80, opacity: 0, scale: 0, x: Math.random() * 60 - 30 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8, delay: i * 0.05 }}
                      />
                    ))}
                  </div>
                )}
              </AnimatePresence>

              <motion.p style={styles.pregunta}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: idx * 0.15 + 0.2 }}>
                {enc.pregunta}
              </motion.p>

              {respondidas[enc.id] !== undefined ? (
                <motion.div style={styles.respondidaMsg}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 300 }}>
                  <motion.span style={{ fontSize: 24 }}
                    animate={{ rotate: [0, 20, -20, 0] }}
                    transition={{ duration: 0.5 }}>✅</motion.span>
                  <span>Respondiste: <b style={{ color: "#8B8BFF" }}>{enc.opciones[respondidas[enc.id]]?.texto}</b></span>
                </motion.div>
              ) : (
                <div style={styles.opcionesGrid}>
                  {enc.opciones.map((op, i) => (
                    <motion.button key={i} style={styles.opcionBtn}
                      onClick={() => responder(enc.id, i, enc.opciones)}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: idx * 0.15 + 0.3 + i * 0.08, type: "spring" }}
                      whileHover={{ scale: 1.04, background: "rgba(99,102,241,0.2)", borderColor: "rgba(99,102,241,0.5)" }}
                      whileTap={{ scale: 0.96 }}>
                      {op.texto}
                    </motion.button>
                  ))}
                </div>
              )}
              <motion.p style={styles.meta}>Creada: {enc.fecha}</motion.p>
            </motion.div>
          ))}
        </AnimatePresence>
      )}
    </div>
  );
}

const styles = {
  container: { width: "100%", paddingBottom: 24 },
  loading: { color: "rgba(255,255,255,0.5)", fontSize: 16, textAlign: "center", padding: 40 },
  sectionTitle: { color: "rgba(255,255,255,0.5)", fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 20 },
  encuestaCard: { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 20, padding: 24, marginBottom: 16, position: "relative", overflow: "hidden" },
  pregunta: { color: "#E0E0FF", fontSize: 16, fontWeight: 700, margin: "0 0 20px", lineHeight: 1.4 },
  opcionesGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 },
  opcionBtn: { padding: "16px", background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.15)", color: "#C0C0FF", borderRadius: 14, cursor: "pointer", fontSize: 14, fontWeight: 500, textAlign: "left", transition: "all 0.2s" },
  respondidaMsg: { display: "flex", alignItems: "center", gap: 10, color: "rgba(255,255,255,0.6)", fontSize: 14, padding: "16px", background: "rgba(34,197,94,0.05)", border: "1px solid rgba(34,197,94,0.15)", borderRadius: 12, marginBottom: 8 },
  meta: { color: "rgba(255,255,255,0.2)", fontSize: 11, margin: "8px 0 0" },
  empty: { display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: 48, color: "rgba(255,255,255,0.3)", fontSize: 14 },
  confettiWrapper: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "hidden" },
};