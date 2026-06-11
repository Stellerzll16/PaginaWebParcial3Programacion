import { useState } from "react";
import Login from "./pages/Login";
import Estudiante from "./pages/Estudiante";
import Tutor from "./pages/Tutor";
import Asesor from "./pages/Asesor";

export default function App() {
  const [rol, setRol] = useState(null);
  const [uid, setUid] = useState(null);
  const [nombre, setNombre] = useState(null);

  const handleLogin = (rol, uid, nombre) => {
    setRol(rol);
    setUid(uid);
    setNombre(nombre);
  };

  const handleLogout = () => {
    setRol(null);
    setUid(null);
    setNombre(null);
  };

  if (!rol) return <Login onLogin={handleLogin} />;
  if (rol === "estudiante") return <Estudiante uid={uid} nombre={nombre} onLogout={handleLogout} />;
  if (rol === "tutor") return <Tutor onLogout={handleLogout} />;
  if (rol === "asesor") return <Asesor onLogout={handleLogout} />;
}