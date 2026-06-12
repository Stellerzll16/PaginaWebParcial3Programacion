import { useState } from "react";
import Login from "./pages/Login";
import Estudiante from "./pages/Estudiante";
import Tutor from "./pages/Tutor";
import Asesor from "./pages/Asesor";
import Coordinador from "./pages/Coordinador";
import { Usuario } from "./models";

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

  // Usar herencia para verificar rol
  const usuario = uid ? new Usuario(uid, nombre, rol) : null;

  if (!usuario) return <Login onLogin={handleLogin} />;

  if (usuario.getRol() === "estudiante") return <Estudiante uid={uid} nombre={nombre} onLogout={handleLogout} />;
  if (usuario.getRol() === "tutor") return <Tutor onLogout={handleLogout} />;
  if (usuario.getRol() === "asesor") return <Asesor onLogout={handleLogout} />;
  if (usuario.getRol() === "coordinador") return <Coordinador uid={uid} nombre={nombre} onLogout={handleLogout} />;
}