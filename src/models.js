// Clase base - Herencia
export class Usuario {
  constructor(uid, nombre, rol) {
    this.uid = uid;
    this.nombre = nombre;
    this.rol = rol;
  }

  getRol() {
    return this.rol;
  }

  getNombre() {
    return this.nombre;
  }
}

// Herencia - Estudiante extiende Usuario
export class Estudiante extends Usuario {
  constructor(uid, nombre) {
    super(uid, nombre, "estudiante");
  }

  puedeResponderEncuesta() {
    return true;
  }

  puedeCrearEncuesta() {
    return false;
  }
}

// Herencia - Tutor extiende Usuario
export class Tutor extends Usuario {
  constructor(uid, nombre) {
    super(uid, nombre, "tutor");
  }

  puedeRevisarEvidencias() {
    return true;
  }
}

// Herencia - Asesor extiende Usuario
export class Asesor extends Usuario {
  constructor(uid, nombre) {
    super(uid, nombre, "asesor");
  }

  puedeAgregarObservaciones() {
    return true;
  }
}

// Herencia - CoordinadorAcademico extiende Usuario
export class CoordinadorAcademico extends Usuario {
  constructor(uid, nombre) {
    super(uid, nombre, "coordinador");
  }

  puedeCrearEncuesta() {
    return true;
  }

  puedeVerResultados() {
    return true;
  }
}