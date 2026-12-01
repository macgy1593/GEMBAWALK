import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  getDocs,
  collection,
  query,
  orderBy,
  limit,
  enableIndexedDbPersistence
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const CORREO_PROVEEDOR_CANELLA = "requerimientos@canella.com.gt";

const KEYS = {
  RECORRIDO: "gemba_recorrido_lugares_v5",
  USUARIOS: "gemba_usuarios_lugares_v5",
  SUGERENCIAS: "gemba_sugerencias_lugares_v5",
  HISTORIAL: "gemba_historial_lugares_v5",
  SESION: "gemba_sesion_lugares_v5",
  FICHAS_IMP: "gemba_fichas_impresoras_v5"
};

// Listado consolidado de las 23 impresoras adjuntas
const FICHAS_INICIALES = [
  { id: "imp_01", numero: 1, marca: "Canon", modelo: "imageFORCE C521", hostname: "Canon4CF100", hostnameNew: "ADM_HPCN2-1", conexion: "Wifi", redWifi: "Agilidad", tipoIp: "Manual", ip: "10.10.15.103", serie: "48V00839", edificio: "Hpc", nivel: "2", lugar: "Administración", pin: "6146", contrasena: "6146" },
  { id: "imp_02", numero: 2, marca: "Hp", modelo: "HP DesignJet T250 24-in", hostname: "HPC97867", hostnameNew: "PLOTHPCN2", conexion: "Wifi", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.17.37", serie: "CN6343M07R", edificio: "Hpc", nivel: "2", lugar: "Administración", pin: "admin", contrasena: "52572290" },
  { id: "imp_03", numero: 3, marca: "Canon", modelo: "iRADV527if", hostname: "CanonFD46B4", hostnameNew: "BKL1-FACTN1-1", conexion: "Wifi", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.17.204", serie: "23D01703", edificio: "Bodega", nivel: "1", lugar: "Facturacion 1, Proveedores AKI", pin: "7654321", contrasena: "7654321" },
  { id: "imp_04", numero: 4, marca: "Canon", modelo: "iRADV529if", hostname: "CanonDEE116", hostnameNew: "BKL1-FACTN1-2", conexion: "Wifi", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.17.206", serie: "4GN17673", edificio: "Bodega", nivel: "1", lugar: "Facturacion 1, Proveedores AKI", pin: "7654321", contrasena: "7654321" },
  { id: "imp_05", numero: 5, marca: "Canon", modelo: "imageFORCE 610", hostname: "CANON4BAC43", hostnameNew: "BLK1-INCIN1-1", conexion: "Ubiquiti", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.17.171", serie: "48L00732", edificio: "Bodega", nivel: "2", lugar: "Incidencias", pin: "7654321", contrasena: "7654321" },
  { id: "imp_06", numero: 6, marca: "Canon", modelo: "iR1643P", hostname: "CanonIR1643P", hostnameNew: "BLK1-INCIN1-2", conexion: "Usb+Wif", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.17.11", serie: "NQKA007131", edificio: "Bodega", nivel: "1", lugar: "Incidencias", pin: "sin PIN", contrasena: "SIN CLAVE" },
  { id: "imp_07", numero: 7, marca: "Canon", modelo: "iR1643i II", hostname: "Canon5c92b9", hostnameNew: "", conexion: "Wifi", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.13.42", serie: "35B34681", edificio: "Bodega", nivel: "1", lugar: "Liquidacion", pin: "sin PIN", contrasena: "SIN CLAVE" },
  { id: "imp_08", numero: 8, marca: "Canon", modelo: "imageFORCE 610fz", hostname: "Canon4BA7EA", hostnameNew: "BKL1-CARGN1-1", conexion: "Wifi", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.18.42", serie: "48L00574", edificio: "Bodega", nivel: "1", lugar: "Inbound California Area de Carga", pin: "7654321", contrasena: "7654321" },
  { id: "imp_09", numero: 9, marca: "Canon", modelo: "iRADV527if", hostname: "iR-ADV 527", hostnameNew: "BKL1-CALIN1-1", conexion: "Cable+Wifi", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.16.70", serie: "23D21271", edificio: "Outbound", nivel: "1", lugar: "Outbound California Transporte 1", pin: "7654321", contrasena: "7654321" },
  { id: "imp_10", numero: 10, marca: "Canon", modelo: "iRADV527if", hostname: "CanonE148E0", hostnameNew: "BKL1-CALIN1-2", conexion: "Cable+Wifi", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.16.71", serie: "23D21495", edificio: "Outbound", nivel: "1", lugar: "Outbound California Transporte 2", pin: "7654321", contrasena: "7654321" },
  { id: "imp_11", numero: 11, marca: "Canon", modelo: "ImageRunner1435if", hostname: "", hostnameNew: "", conexion: "", redWifi: "Dañada", tipoIp: "No conectada", ip: "", serie: "RZJ22445", edificio: "Outbound", nivel: "1", lugar: "Outbound California Transporte 3", pin: "sin PIN", contrasena: "SIN CLAVE" },
  { id: "imp_12", numero: 12, marca: "Canon", modelo: "MF1538C II", hostname: "CanonBC405A", hostnameNew: "BKL1-DESPN1-1", conexion: "Usb+Wif", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.16.168", serie: "4UN028611", edificio: "Bodega", nivel: "1", lugar: "Playas, Despacho departamental", pin: "7654321", contrasena: "7654321" },
  { id: "imp_13", numero: 13, marca: "Canon", modelo: "iRADV527if", hostname: "CanonE1248B", hostnameNew: "BKL1-DESPN1-2", conexion: "Usb+Wif", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.17.34", serie: "23D13993", edificio: "Bodega", nivel: "1", lugar: "Playas, Tiendas propias", pin: "7654321", contrasena: "7654321" },
  { id: "imp_14", numero: 14, marca: "Canon", modelo: "ImageRunner1730if", hostname: "", hostnameNew: "", conexion: "Cable", redWifi: "No conectada", tipoIp: "Manual", ip: "10.10.36.6", serie: "HHCC14907", edificio: "Bodega", nivel: "1", lugar: "NASA", pin: "sin PIN", contrasena: "SIN CLAVE" },
  { id: "imp_15", numero: 15, marca: "Hp", modelo: "Laser MFP 137fnw", hostname: "HP7C4D8F6D123", hostnameNew: "", conexion: "Usb+Wif", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.16.238", serie: "CNB1R57VQ2", edificio: "Bodega", nivel: "1", lugar: "NASA", pin: "sin PIN", contrasena: "SIN CLAVE" },
  { id: "imp_16", numero: 16, marca: "Canon", modelo: "iRADV527if", hostname: "CanonE12277", hostnameNew: "BKL1-BATEN2-1", conexion: "Wifi", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.17.161", serie: "23D13735", edificio: "Baterias", nivel: "2", lugar: "Area de Inventarios", pin: "7654321", contrasena: "7654321" },
  { id: "imp_17", numero: 17, marca: "Canon", modelo: "Canon iR1643i", hostname: "CanonE12257", hostnameNew: "BKL2-MEZAN3-1", conexion: "Wifi", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.16.220", serie: "2TP07527", edificio: "Mezanine", nivel: "3", lugar: "Cemaco Mezanine", pin: "7654321", contrasena: "7654321" },
  { id: "imp_18", numero: 18, marca: "Canon", modelo: "Canon iR1643P", hostname: "", hostnameNew: "", conexion: "Ubiquiti", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.16.31", serie: "NQKA006913", edificio: "Servicios Truppen", nivel: "1", lugar: "Nivel 1, Servicios Truppen, taller", pin: "sin PIN", contrasena: "SIN CLAVE" },
  { id: "imp_19", numero: 19, marca: "Canon", modelo: "Canon iR1643P", hostname: "", hostnameNew: "", conexion: "Ubiquiti", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.18.10", serie: "NQKA006899", edificio: "Servicios Truppen", nivel: "2", lugar: "Nivel 2, Call Center Servicios Truppen", pin: "sin PIN", contrasena: "SIN CLAVE" },
  { id: "imp_20", numero: 20, marca: "Hp", modelo: "MFP 3303", hostname: "HPMFP3303", hostnameNew: "SVR-TRUPP-1", conexion: "Wifi", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.18.70", serie: "VND1202527", edificio: "Servicios Truppen", nivel: "2", lugar: "Nivel 2, Call Center Servicios Truppen", pin: "sin PIN", contrasena: "SIN CLAVE" },
  { id: "imp_21", numero: 21, marca: "EPSON", modelo: "L3250 Series", hostname: "EPSONDB3171", hostnameNew: "", conexion: "Wifi", redWifi: "Nodus", tipoIp: "Manual", ip: "10.40.1.38", serie: "XAGZG64292", edificio: "Parque Logistico", nivel: "1", lugar: "Oficina de Carlos Ceballos", pin: "sin PIN", contrasena: "SIN CLAVE" },
  { id: "imp_22", numero: 22, marca: "Canon", modelo: "imageFORCE C521", hostname: "CanonE12257", hostnameNew: "BKL2-MEZAN1-2", conexion: "Wifi", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.17.31", serie: "2TP20716", edificio: "Mezanine", nivel: "1", lugar: "Cemaco Mezanine Nivel1. Frente a despacho", pin: "6146", contrasena: "6146" },
  { id: "imp_23", numero: 23, marca: "Canon", modelo: "iR-ADV 4551 III", hostname: "Canon9B1FF4", hostnameNew: "BKL1-IMZIGO-1", conexion: "Wifi", redWifi: "Reloj", tipoIp: "Manual", ip: "10.10.17.136", serie: "2ND02560", edificio: "Bodega", nivel: "1", lugar: "Importaciones Zigo", pin: "7654321", contrasena: "7654321" }
];

const NIVELES_TONER = [
  "Tóner / Suministro OK (75–100%)",
  "Tóner / Suministro Medio (25–50%)",
  "Tóner Bajo (Cambiar pronto)",
  "Tóner Agotado / Crítico"
];

function leerJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function guardarJson(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

// --- FIREBASE FIRESTORE ---
let db = null;
let nubeActiva = false;

function actualizarBadgeNube(texto) {
  const b = document.getElementById("modoDatosBadge");
  if (b) b.textContent = texto;
}

try {
  const cfg = window.GEMBA_FIREBASE_CONFIG;
  if (cfg && cfg.enabled && cfg.apiKey && cfg.projectId) {
    const app = initializeApp(cfg);
    db = getFirestore(app);
    enableIndexedDbPersistence(db).catch(() => { });
    nubeActiva = true;
    actualizarBadgeNube("FIRESTORE ACTIVO (GRATIS)");
  } else {
    actualizarBadgeNube("MODO LOCAL");
  }
} catch (err) {
  console.warn("Firebase no inicializado:", err);
  actualizarBadgeNube("MODO LOCAL");
}

// --- ESTADO ---
let fichasImpresoras = leerJson(KEYS.FICHAS_IMP, FICHAS_INICIALES);
let usuarios = leerJson(KEYS.USUARIOS, [
  { id: "u1", nombre: "Juan Hernandez", area: "Bodega", pin: "1234" },
  { id: "u2", nombre: "Encargado Outbound", area: "Outbound", pin: "1111" }
]);
let sesion = leerJson(KEYS.SESION, null);
let sugerencias = leerJson(KEYS.SUGERENCIAS, []);
let historial = leerJson(KEYS.HISTORIAL, []);
let areaActivaId = null;
let rondaGuiadaActiva = false;
let listaImpresorasDashAbierta = false;
const fichasDesplegadas = {};

function slugId(texto) {
  return String(texto || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

function construirLugaresConfig() {
  const mapa = new Map();
  fichasImpresoras.forEach((f) => {
    const key = slugId(f.lugar);
    if (!mapa.has(key)) {
      mapa.set(key, {
        id: key,
        nombre: f.lugar,
        edificio: f.edificio || "",
        nivel: f.nivel || "",
        items: [
          { id: "op", label: "Operación y estado físico del lugar" },
          { id: "red", label: "Conectividad de red / energía" }
        ]
      });
    }
  });
  return Array.from(mapa.values());
}

let LUGARES_CONFIG = construirLugaresConfig();

function esMarcaCanon(marca) {
  return String(marca || "").trim().toLowerCase() === "canon";
}

function esTonerCritico(nivel) {
  return nivel === "Tóner Bajo (Cambiar pronto)" || nivel === "Tóner Agotado / Crítico";
}

function obtenerFotosArreglo(obj) {
  if (!obj) return [];
  if (Array.isArray(obj.fotosDataUrl)) return obj.fotosDataUrl;
  return obj.fotoDataUrl ? [obj.fotoDataUrl] : [];
}

function crearInstanciaImpresora(ficha) {
  return {
    id: "inst_" + ficha.id + "_" + Math.random().toString(16).slice(2, 6),
    fichaId: ficha.id,
    contador: "",
    fotoContadorDataUrl: "",
    suministro: "Tóner / Suministro OK (75–100%)",
    observacionImp: "",
    fotosDataUrl: []
  };
}

function crearRecorridoVacio(usuario = "Encargado", turno = "Mañana") {
  LUGARES_CONFIG = construirLugaresConfig();
  const areas = {};
  LUGARES_CONFIG.forEach((lug) => {
    const respuestas = {};
    lug.items.forEach((it) => {
      respuestas[it.id] = { estado: null, detalle: "", fotosDataUrl: [] };
    });
    const impresorasDelLugar = fichasImpresoras.filter((f) => slugId(f.lugar) === lug.id);
    areas[lug.id] = {
      completado: false,
      encargado: "",
      firmaDataUrl: "",
      observaciones: "",
      respuestas,
      impresoras: impresorasDelLugar.map(crearInstanciaImpresora)
    };
  });

  return {
    id: "gemba_" + Date.now(),
    fechaIso: new Date().toISOString(),
    responsable: usuario,
    turno,
    archivado: false,
    areas
  };
}

let recorrido = leerJson(KEYS.RECORRIDO, crearRecorridoVacio());

function obtenerFichaPorId(fichaId) {
  return fichasImpresoras.find((f) => f.id === fichaId) || null;
}

// --- COMPRESIÓN Y FOTOS ---
function comprimirImagen(file, maxWidth = 640, quality = 0.56) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function procesarMultiplesArchivos(fileList, destinoArreglo) {
  for (const f of Array.from(fileList || [])) {
    if (!f.type.startsWith("image/")) continue;
    destinoArreglo.push(await comprimirImagen(f));
  }
}

// --- OBJETO SOBREPUESTO PARA CAPTURAR MÚLTIPLES FOTOS POR CASO ---
const CapturadorFotosGemba = {
  _ocupado: false,
  _stream: null,
  _video: null,
  _callback: null,

  _limpiarRecursos() {
    const stream = this._stream;
    const video = this._video;
    this._stream = null;
    this._video = null;

    if (stream) {
      stream.getTracks().forEach((track) => {
        try { track.enabled = false; } catch { }
        try { track.stop(); } catch { }
      });
    }

    if (video) {
      try { video.pause(); } catch { }
      try { video.srcObject = null; } catch { }
      try { video.remove(); } catch { }
    }

    const cont = document.getElementById("contenedorVideoCamara");
    if (cont) cont.innerHTML = "";
  },

  _cerrarModal() {
    this._limpiarRecursos();
    this._callback = null;
    this._ocupado = false;
    const modal = document.getElementById("modalCamara");
    if (modal) modal.classList.add("hidden");
  },

  _abrirSelectorNativo(cb, multiple = true) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.capture = "environment";
    input.multiple = multiple;

    input.onchange = async (e) => {
      const archivos = Array.from(e.target.files || []);
      for (const archivo of archivos) {
        if (!archivo.type.startsWith("image/")) continue;
        try {
          const dataUrl = await comprimirImagen(archivo);
          if (typeof cb === "function") {
            await cb(dataUrl);
          }
        } catch (err) {
          console.error("Error al comprimir imagen nativa:", err);
        }
      }
    };

    input.click();
  },

  async tomarFoto({ titulo, subtitulo, multipleNativo = true, onFoto }) {
    if (this._ocupado) return;
    this._ocupado = true;
    this._callback = onFoto;

    const modal = document.getElementById("modalCamara");
    const cont = document.getElementById("contenedorVideoCamara");
    const errBox = document.getElementById("errorCamaraMsg");
    const btnCapturar = document.getElementById("btnTomarFotoCamara");
    const btnCancelar = document.getElementById("btnCancelarCamara");
    const btnArchivo = document.getElementById("btnRespaldoArchivoCamara");

    this._limpiarRecursos();

    document.getElementById("tituloModalCamara").textContent = titulo || "Capturar Foto";
    document.getElementById("subtituloModalCamara").textContent = subtitulo || "";
    errBox.classList.add("hidden");
    errBox.textContent = "";
    btnCapturar.disabled = true;
    modal.classList.remove("hidden");

    btnCancelar.onclick = () => this._cerrarModal();

    btnArchivo.onclick = () => {
      const cbActual = this._callback;
      this._cerrarModal();
      this._abrirSelectorNativo(cbActual, multipleNativo);
    };

    btnCapturar.onclick = async () => {
      const video = this._video;
      const canvas = document.getElementById("canvasCapturaCamara");
      if (!video || !video.videoWidth || !video.videoHeight || !canvas) return;

      const maxWidth = 640;
      const scale = Math.min(1, maxWidth / video.videoWidth);
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.62);

      const cbActual = this._callback;
      this._cerrarModal();
      if (typeof cbActual === "function") {
        await cbActual(dataUrl);
      }
    };

    await new Promise((r) => setTimeout(r, 450));

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      errBox.textContent = "Cámara directa no disponible aquí. Usa 'Cámara / Archivo del Equipo'.";
      errBox.classList.remove("hidden");
      this._ocupado = false;
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false
      });

      const video = document.createElement("video");
      video.autoplay = true;
      video.playsInline = true;
      video.muted = true;
      video.style.display = "block";
      video.style.width = "100%";
      video.style.height = "100%";
      video.style.objectFit = "cover";
      video.srcObject = stream;

      if (cont) {
        cont.innerHTML = "";
        cont.appendChild(video);
      }

      this._stream = stream;
      this._video = video;

      await video.play();
      btnCapturar.disabled = false;
    } catch (err) {
      console.warn("Cámara ocupada o bloqueada:", err);
      errBox.textContent =
        "La cámara quedó retenida o no respondió en este intento. Usa 'Cámara / Archivo del Equipo' para capturar o adjuntar.";
      errBox.classList.remove("hidden");
      this._ocupado = false;
    }
  },

  agregarAArreglo({ titulo, subtitulo, arregloDestino, onActualizar }) {
    this.tomarFoto({
      titulo,
      subtitulo,
      multipleNativo: true,
      onFoto: async (dataUrl) => {
        if (Array.isArray(arregloDestino)) {
          arregloDestino.push(dataUrl);
        }
        if (typeof onActualizar === "function") {
          await onActualizar(dataUrl, arregloDestino);
        }
      }
    });
  }
};

function renderGaleriaFotos(fotosArr) {
  if (!fotosArr.length) return "";
  return `
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;">
      ${fotosArr
      .map(
        (src, i) => `
        <div style="position:relative;display:inline-block;">
          <img src="${src}" class="photo-preview" alt="Foto ${i + 1}" />
          <button type="button" data-idx="${i}" class="btn btn-danger-outline btn-sm btn-rm-foto" style="position:absolute;top:4px;right:4px;padding:2px 6px;">✕</button>
        </div>`
      )
      .join("")}
    </div>
  `;
}

// --- CORREO A CANELLA SOLO PARA CANON AL TERMINAR EL GEMBA ---
function obtenerCanonTonerBajo(recObj) {
  const lista = [];
  LUGARES_CONFIG.forEach((lug) => {
    const st = recObj.areas[lug.id];
    (st?.impresoras || []).forEach((inst, idx) => {
      const ficha = obtenerFichaPorId(inst.fichaId);
      if (!ficha || !esMarcaCanon(ficha.marca)) return;
      if (esTonerCritico(inst.suministro)) {
        lista.push({
          lugar: lug.nombre,
          edificio: ficha.edificio,
          nivel: ficha.nivel,
          idx: idx + 1,
          modelo: ficha.modelo,
          serie: ficha.serie,
          ip: ficha.ip,
          hostnameNew: ficha.hostnameNew,
          suministro: inst.suministro,
          contador: inst.contador || "No registrado"
        });
      }
    });
  });
  return lista;
}

function obtenerAlertasOtrasMarcas(recObj) {
  const alertas = [];
  LUGARES_CONFIG.forEach((lug) => {
    const st = recObj.areas[lug.id];
    (st?.impresoras || []).forEach((inst, idx) => {
      const ficha = obtenerFichaPorId(inst.fichaId);
      if (!ficha || esMarcaCanon(ficha.marca)) return;
      if (esTonerCritico(inst.suministro)) {
        alertas.push({
          lugar: lug.nombre,
          idx: idx + 1,
          marca: ficha.marca,
          modelo: ficha.modelo,
          serie: ficha.serie,
          ip: ficha.ip,
          motivo: inst.suministro
        });
      }
    });
  });
  return alertas;
}

function rondaEstaCompleta(recObj) {
  return LUGARES_CONFIG.every((l) => Boolean(recObj.areas[l.id]?.completado));
}

function enviarRequerimientoCanellaSiAplica(recObj) {
  const canonBajos = obtenerCanonTonerBajo(recObj);
  if (!canonBajos.length) return false;

  const asunto = `Requerimiento Tóner CANON - GEMBA Hamilton (${recObj.responsable})`;
  const cuerpo = [
    `Estimados Canella,`,
    ``,
    `Al concluir la ronda GEMBA en Hamilton (${new Date().toLocaleString("es-GT")}), se reportan las siguientes impresoras MARCA CANON con tóner bajo o crítico:`,
    ``,
    ...canonBajos.map(
      (c, i) =>
        `${i + 1}. LUGAR: ${c.lugar} (Edificio: ${c.edificio || "-"} | Nivel: ${c.nivel || "-"}) | MODELO: ${c.modelo} | SERIE: ${c.serie || "-"} | IP: ${c.ip || "-"} | COLA: ${c.hostnameNew || "-"} | NIVEL: ${c.suministro} | CONTADOR: ${c.contador}`
    ),
    ``,
    `Responsable: ${recObj.responsable} (${recObj.turno}) | ID Ronda: ${recObj.id}`
  ].join("\n");

  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(cuerpo).catch(() => { });
  }
  const mailtoUrl = `mailto:${encodeURIComponent(CORREO_PROVEEDOR_CANELLA)}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
  window.location.href = mailtoUrl;
  alert(`Se detectaron ${canonBajos.length} impresora(s) CANON con tóner bajo/crítico. Se abrió el correo para Canella y se copió el detalle al portapapeles.`);
  return true;
}

// --- GUARDAR PARA DESPUÉS VS. TERMINAR RONDA ---
async function guardarParaContinuarLuego() {
  recorrido.archivado = false;
  persistirLocal();
  await guardarRecorridoCompletoNube(recorrido);
  await guardarMetaNube();
  alert("Avance guardado. Puedes continuar la ronda en cualquier momento sin cerrarla.");
}

async function terminarYArchivarRonda() {
  const alc = calcularAlcanceRecorrido(recorrido);
  if (alc.hechas < alc.total) {
    const continuar = confirm(
      `Llevas ${alc.hechas} de ${alc.total} ubicaciones validadas (${alc.pct}%). ¿Deseas terminar y archivar la ronda de todas formas?`
    );
    if (!continuar) return;
  }

  const archivada = JSON.parse(JSON.stringify(recorrido));
  archivada.archivado = true;
  archivada.finalizadaEn = new Date().toISOString();
  historial.unshift(archivada);
  recorrido = crearRecorridoVacio(sesion.nombre, sesion.turno);

  persistirLocal();
  await guardarRecorridoCompletoNube(archivada);
  await guardarMetaNube();

  renderTablero();
  renderDashboard();
  renderHistorial();
  enviarRequerimientoCanellaSiAplica(archivada);
  alert("Ronda terminada y archivada. Nueva ronda lista.");
}

// --- FIRESTORE ---
async function guardarMetaNube() {
  if (!nubeActiva || !db) return;
  try {
    await setDoc(doc(db, "gemba_meta", "usuarios"), { lista: usuarios });
    await setDoc(doc(db, "gemba_meta", "fichas_impresoras"), { fichas: fichasImpresoras });
  } catch (e) {
    console.warn("Error guardando meta en Firestore:", e);
  }
}

async function guardarSugerenciaNube(sugObj) {
  if (!nubeActiva || !db) return;
  try {
    await setDoc(doc(db, "gemba_sugerencias", sugObj.id), sugObj);
  } catch (e) {
    console.warn("Error guardando sugerencia:", e);
  }
}

async function guardarAreaNube(recObj, lugarId) {
  if (!nubeActiva || !db) return;
  try {
    actualizarBadgeNube("GUARDANDO EN NUBE...");
    await setDoc(
      doc(db, "gemba_recorridos", recObj.id),
      {
        id: recObj.id,
        fechaIso: recObj.fechaIso,
        responsable: recObj.responsable,
        turno: recObj.turno,
        archivado: Boolean(recObj.archivado),
        actualizadoEn: new Date().toISOString()
      },
      { merge: true }
    );
    await setDoc(doc(db, "gemba_recorridos", recObj.id, "areas", lugarId), recObj.areas[lugarId]);
    actualizarBadgeNube("FIRESTORE SINCRONIZADO ✓");
  } catch (e) {
    console.error("Error guardando lugar en Firestore:", e);
    actualizarBadgeNube("ERROR NUBE (LOCAL)");
  }
}

async function guardarRecorridoCompletoNube(recObj) {
  if (!nubeActiva || !db) return;
  for (const l of LUGARES_CONFIG) {
    await guardarAreaNube(recObj, l.id);
  }
}

async function sincronizarDesdeFirestore() {
  if (!nubeActiva || !db) return;
  try {
    actualizarBadgeNube("SINCRONIZANDO...");
    const uSnap = await getDoc(doc(db, "gemba_meta", "usuarios"));
    if (uSnap.exists() && Array.isArray(uSnap.data().lista)) {
      usuarios = uSnap.data().lista;
      guardarJson(KEYS.USUARIOS, usuarios);
    }

    const fSnap = await getDoc(doc(db, "gemba_meta", "fichas_impresoras"));
    if (fSnap.exists() && Array.isArray(fSnap.data().fichas) && fSnap.data().fichas.length) {
      fichasImpresoras = fSnap.data().fichas;
      guardarJson(KEYS.FICHAS_IMP, fichasImpresoras);
      LUGARES_CONFIG = construirLugaresConfig();
    }

    const sugQ = query(collection(db, "gemba_sugerencias"), orderBy("fechaIso", "desc"), limit(100));
    const sugSnap = await getDocs(sugQ);
    if (!sugSnap.empty) {
      sugerencias = sugSnap.docs.map((d) => d.data());
      guardarJson(KEYS.SUGERENCIAS, sugerencias);
    }

    const recQ = query(collection(db, "gemba_recorridos"), orderBy("fechaIso", "desc"), limit(30));
    const recSnap = await getDocs(recQ);
    if (!recSnap.empty) {
      const listaHist = [];
      for (const recDoc of recSnap.docs) {
        const meta = recDoc.data();
        const areasSnap = await getDocs(collection(db, "gemba_recorridos", meta.id, "areas"));
        const areasMap = {};
        LUGARES_CONFIG.forEach((lc) => {
          areasMap[lc.id] = {
            completado: false,
            encargado: "",
            firmaDataUrl: "",
            observaciones: "",
            respuestas: {
              op: { estado: null, detalle: "", fotosDataUrl: [] },
              red: { estado: null, detalle: "", fotosDataUrl: [] }
            },
            impresoras: fichasImpresoras.filter((f) => slugId(f.lugar) === lc.id).map(crearInstanciaImpresora)
          };
        });
        areasSnap.forEach((ad) => {
          areasMap[ad.id] = ad.data();
        });
        const fullRec = { ...meta, areas: areasMap };
        if (meta.archivado) listaHist.push(fullRec);
      }
      historial = listaHist;
      guardarJson(KEYS.HISTORIAL, historial);
    }

    actualizarBadgeNube("FIRESTORE SINCRONIZADO ✓");
    poblarSelectLugares();
    poblarSelectUsuarios();
    renderBannerRelevo();
    if (areaActivaId && !document.getElementById("vistaArea").classList.contains("hidden")) {
      abrirLugar(areaActivaId, rondaGuiadaActiva);
    } else {
      renderTablero();
    }
    renderDashboard();
    renderSugerencias();
    renderHistorial();
    renderCatalogo();
  } catch (e) {
    console.warn("Error leyendo Firestore:", e);
    actualizarBadgeNube("MODO OFFLINE / LOCAL");
  }
}

function persistirLocal() {
  guardarJson(KEYS.RECORRIDO, recorrido);
  guardarJson(KEYS.USUARIOS, usuarios);
  guardarJson(KEYS.SUGERENCIAS, sugerencias);
  guardarJson(KEYS.HISTORIAL, historial);
  guardarJson(KEYS.SESION, sesion);
  guardarJson(KEYS.FICHAS_IMP, fichasImpresoras);
  actualizarCabecera();
  renderBannerRelevo();
}

// --- SEMÁFORO POR LUGAR ---
function evaluarSemaforoLugar(lugConfig, lState) {
  const fallas = Object.values(lState.respuestas || {}).filter((r) => r.estado === "FALLA").length;
  let alertasImp = 0;
  (lState.impresoras || []).forEach((inst) => {
    if (esTonerCritico(inst.suministro)) {
      alertasImp++;
    }
  });

  if (fallas > 0 || alertasImp > 0) {
    return { color: "sem-rojo", texto: `Alerta (${fallas + alertasImp})`, fallas, alertasImp };
  }
  if (lState.completado) {
    return { color: "sem-verde", texto: "Completado ✓", fallas: 0, alertasImp: 0 };
  }
  return { color: "sem-amarillo", texto: "Pendiente", fallas: 0, alertasImp: 0 };
}

function renderBannerRelevo() {
  const banner = document.getElementById("bannerRelevo");
  if (!historial.length) {
    banner.classList.add("hidden");
    return;
  }
  const ultimo = historial[0];
  banner.classList.remove("hidden");
  banner.innerHTML = `
    <div>
      <strong>Última ronda archivada:</strong> ${ultimo.responsable} (${ultimo.turno}) • ${new Date(ultimo.fechaIso).toLocaleString("es-GT")}
    </div>
  `;
}

// --- SELECTORES Y LOGIN ---
function poblarSelectLugares() {
  LUGARES_CONFIG = construirLugaresConfig();
  ["sugArea", "catLugar"].forEach((idSel) => {
    const sel = document.getElementById(idSel);
    if (!sel) return;
    sel.innerHTML = "";
    LUGARES_CONFIG.forEach((l) => {
      const opt = document.createElement("option");
      opt.value = l.id;
      opt.textContent = `${l.nombre} (${l.edificio || "-"})`;
      sel.appendChild(opt);
    });
  });
}

function poblarSelectUsuarios() {
  const sel = document.getElementById("loginUsuarioSelect");
  if (!sel) return;
  sel.innerHTML = "";
  usuarios.forEach((u) => {
    const opt = document.createElement("option");
    opt.value = u.id;
    opt.textContent = `${u.nombre} (${u.area})`;
    sel.appendChild(opt);
  });
}

function mostrarLogin(prellenar = false) {
  poblarSelectUsuarios();
  if (prellenar && sesion) {
    document.getElementById("loginUsuarioSelect").value = sesion.userId || usuarios[0]?.id || "";
    document.getElementById("loginTurno").value = sesion.turno || "Mañana";
  }
  document.getElementById("pantallaLogin").classList.remove("hidden");
  document.getElementById("appShell").classList.add("hidden");
}

async function entrarApp() {
  document.getElementById("pantallaLogin").classList.add("hidden");
  document.getElementById("appShell").classList.remove("hidden");
  recorrido.responsable = sesion.nombre;
  recorrido.turno = sesion.turno;
  poblarSelectLugares();
  persistirLocal();
  renderTablero();
  renderDashboard();
  renderSugerencias();
  renderHistorial();
  renderCatalogo();
  await sincronizarDesdeFirestore();
}

document.getElementById("tabIniciarSesion").onclick = () => {
  document.getElementById("tabIniciarSesion").classList.add("active");
  document.getElementById("tabRegistrarUsuario").classList.remove("active");
  document.getElementById("formLogin").classList.remove("hidden");
  document.getElementById("formRegistro").classList.add("hidden");
};

document.getElementById("tabRegistrarUsuario").onclick = () => {
  document.getElementById("tabRegistrarUsuario").classList.add("active");
  document.getElementById("tabIniciarSesion").classList.remove("active");
  document.getElementById("formRegistro").classList.remove("hidden");
  document.getElementById("formLogin").classList.add("hidden");
};

document.getElementById("formLogin").onsubmit = (e) => {
  e.preventDefault();
  const user = usuarios.find((u) => u.id === document.getElementById("loginUsuarioSelect").value);
  const pin = document.getElementById("loginPin").value.trim();
  const turno = document.getElementById("loginTurno").value;
  if (!user || user.pin !== pin) return alert("PIN incorrecto.");
  sesion = { userId: user.id, nombre: user.nombre, area: user.area, turno };
  document.getElementById("loginPin").value = "";
  entrarApp();
};

document.getElementById("formRegistro").onsubmit = async (e) => {
  e.preventDefault();
  const nombre = document.getElementById("regNombre").value.trim();
  const area = document.getElementById("regArea").value;
  const pin = document.getElementById("regPin").value.trim();
  if (!nombre || pin.length !== 4) return alert("Ingresa nombre y PIN de 4 dígitos.");
  const nuevo = { id: "u_" + Date.now(), nombre, area, pin };
  usuarios.push(nuevo);
  guardarJson(KEYS.USUARIOS, usuarios);
  await guardarMetaNube();
  alert(`Encargado "${nombre}" registrado.`);
  document.getElementById("formRegistro").reset();
  document.getElementById("tabIniciarSesion").click();
  poblarSelectUsuarios();
  document.getElementById("loginUsuarioSelect").value = nuevo.id;
};

document.getElementById("btnCambiarUsuario").onclick = () => mostrarLogin(true);
document.getElementById("btnSincronizarNube").onclick = sincronizarDesdeFirestore;
document.getElementById("btnGuardarContinuarHeader").onclick = guardarParaContinuarLuego;
document.getElementById("btnTerminarRondaHeader").onclick = terminarYArchivarRonda;
document.getElementById("btnGuardarParaDespues").onclick = guardarParaContinuarLuego;
document.getElementById("btnTerminarRondaTablero").onclick = terminarYArchivarRonda;
document.getElementById("btnTerminarRondaHistorial").onclick = terminarYArchivarRonda;

// --- NAVEGACIÓN ---
function irAPestana(tab) {
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  document.querySelectorAll(".tab-panel").forEach((p) => p.classList.add("hidden"));
  document.getElementById(`tab-${tab}`).classList.remove("hidden");
  if (tab === "recorrido") renderTablero();
  if (tab === "dashboard") renderDashboard();
  if (tab === "sugerencias") renderSugerencias();
  if (tab === "historial") renderHistorial();
  if (tab === "catalogo") renderCatalogo();
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.onclick = () => irAPestana(btn.dataset.tab);
});

function actualizarCabecera() {
  if (!sesion) return;
  document.getElementById("usuarioActivoLabel").textContent = sesion.nombre;
  document.getElementById("turnoActivoLabel").textContent = `Turno ${sesion.turno}`;
  document.getElementById("fechaHoraActual").textContent = new Date().toLocaleString("es-GT", {
    dateStyle: "short",
    timeStyle: "short"
  });
  const completadas = Object.values(recorrido.areas).filter((a) => a.completado).length;
  document.getElementById("resumenProgreso").textContent =
    `${completadas} / ${LUGARES_CONFIG.length} ubicaciones listas`;
  document.getElementById("badgeSugerencias").textContent = sugerencias.length;
}

// --- PANTALLA 1: BURBUJAS DE UBICACIÓN (SOLO EDIFICIO, UBICACIÓN Y CANTIDAD DE IMPRESORAS) ---
function renderTablero() {
  LUGARES_CONFIG = construirLugaresConfig();
  areaActivaId = null;
  rondaGuiadaActiva = false;
  document.getElementById("vistaArea").classList.add("hidden");
  document.getElementById("vistaTablero").classList.remove("hidden");

  const grid = document.getElementById("gridAreas");
  grid.innerHTML = "";

  LUGARES_CONFIG.forEach((lug) => {
    if (!recorrido.areas[lug.id]) {
      recorrido.areas[lug.id] = {
        completado: false,
        encargado: "",
        firmaDataUrl: "",
        observaciones: "",
        respuestas: {
          op: { estado: null, detalle: "", fotosDataUrl: [] },
          red: { estado: null, detalle: "", fotosDataUrl: [] }
        },
        impresoras: fichasImpresoras.filter((f) => slugId(f.lugar) === lug.id).map(crearInstanciaImpresora)
      };
    }
    const lState = recorrido.areas[lug.id];
    const sem = evaluarSemaforoLugar(lug, lState);
    const cantImp = (lState.impresoras || []).length;

    const card = document.createElement("article");
    card.className = `area-card ${sem.color}`;
    card.onclick = () => abrirLugar(lug.id, false);

    card.innerHTML = `
      <div>
        <div class="area-card-top">
          <span class="area-edificio">${lug.edificio || "Sin edificio"}</span>
          <span class="status-pill ${sem.color}">${sem.texto}</span>
        </div>
        <h3>${lug.nombre}</h3>
      </div>
      <div class="area-printer-count">
        ${cantImp} ${cantImp === 1 ? "impresora" : "impresoras"}
      </div>
    `;
    grid.appendChild(card);
  });

  actualizarCabecera();
}

document.getElementById("btnIniciarRondaGuiada").onclick = () => {
  if (LUGARES_CONFIG.length) abrirLugar(LUGARES_CONFIG[0].id, true);
};

// --- PANTALLA 2: PANTALLA DEDICADA DE UNA SOLA UBICACIÓN ---
function abrirLugar(lugarId, guiada = rondaGuiadaActiva) {
  rondaGuiadaActiva = guiada;
  areaActivaId = lugarId;
  const idx = LUGARES_CONFIG.findIndex((l) => l.id === lugarId);
  const config = LUGARES_CONFIG[idx];
  const lState = recorrido.areas[lugarId];
  const sem = evaluarSemaforoLugar(config, lState);

  document.getElementById("vistaTablero").classList.add("hidden");
  document.getElementById("vistaArea").classList.remove("hidden");

  const barGuiada = document.getElementById("barraRondaGuiada");
  barGuiada.classList.remove("hidden");
  document.getElementById("textoRondaGuiada").textContent =
    `Pantalla de Ubicación ${idx + 1} de ${LUGARES_CONFIG.length} — ${config.nombre}`;
  document.getElementById("btnAreaAnterior").disabled = idx === 0;
  document.getElementById("btnAreaSiguiente").textContent =
    idx === LUGARES_CONFIG.length - 1 ? "Finalizar Ronda ✓" : "Siguiente Ubicación →";

  document.getElementById("tituloAreaActual").textContent = config.nombre;
  document.getElementById("subtituloAreaActual").textContent =
    `EDIFICIO: ${config.edificio || "-"} • NIVEL: ${config.nivel || "-"} • LUGAR: ${config.nombre}`;

  const badge = document.getElementById("estadoBadgeArea");
  badge.textContent = sem.texto;
  badge.className = `status-pill ${sem.color}`;

  renderChecklist(config, lState);
  renderImpresoras(config, lState);

  document.getElementById("obsArea").value = lState.observaciones || "";
  document.getElementById("tituloFirma").textContent = `Firma del Encargado — ${config.nombre}`;
  document.getElementById("labelNombreFirmante").textContent = `Nombre del Encargado (${config.nombre}):`;
  document.getElementById("nombreEncargado").value = lState.encargado || "";

  configurarCanvasFirma(lState.firmaDataUrl);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.getElementById("btnAreaAnterior").onclick = () => {
  const idx = LUGARES_CONFIG.findIndex((l) => l.id === areaActivaId);
  if (idx > 0) abrirLugar(LUGARES_CONFIG[idx - 1].id, rondaGuiadaActiva);
};

document.getElementById("btnAreaSiguiente").onclick = async () => {
  const idx = LUGARES_CONFIG.findIndex((l) => l.id === areaActivaId);
  if (idx < LUGARES_CONFIG.length - 1) {
    abrirLugar(LUGARES_CONFIG[idx + 1].id, rondaGuiadaActiva);
  } else {
    await terminarYArchivarRonda();
  }
};

document.getElementById("btnMarcarTodoOk").onclick = () => {
  const config = LUGARES_CONFIG.find((l) => l.id === areaActivaId);
  const lState = recorrido.areas[areaActivaId];
  config.items.forEach((it) => {
    lState.respuestas[it.id].estado = "OK";
  });
  persistirLocal();
  renderChecklist(config, lState);
};

function renderChecklist(config, lState) {
  const cont = document.getElementById("contenedorChecklist");
  cont.innerHTML = "";

  config.items.forEach((item) => {
    const r = lState.respuestas[item.id];
    const fotos = obtenerFotosArreglo(r);
    r.fotosDataUrl = fotos;

    const card = document.createElement("div");
    card.className = "item-card";
    card.innerHTML = `
      <div class="item-title">${item.label}</div>
      <div class="choice-group">
        <button type="button" class="choice-btn ${r.estado === "OK" ? "active-ok" : ""}" data-val="OK">Sí / OK</button>
        <button type="button" class="choice-btn ${r.estado === "FALLA" ? "active-fail" : ""}" data-val="FALLA">No / Falla</button>
        <button type="button" class="choice-btn ${r.estado === "NA" ? "active-na" : ""}" data-val="NA">N/A</button>
      </div>
      <div class="fail-box ${r.estado === "FALLA" ? "" : "hidden"}">
        <label>Detalle de la falla y fotos (${r.fotosDataUrl.length} adjuntas):</label>
        <input type="text" class="input-detalle" placeholder="Describe la novedad..." value="${(r.detalle || "").replace(/"/g, "&quot;")}" />
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">
          <button type="button" class="btn btn-blue btn-sm btn-cam-item">📷 Agregar Foto Falla</button>
          <input type="file" class="input-foto-item" accept="image/*" multiple />
        </div>
        ${renderGaleriaFotos(fotos)}
      </div>
    `;

    card.querySelectorAll(".choice-btn").forEach((btn) => {
      btn.onclick = () => {
        r.estado = btn.dataset.val;
        persistirLocal();
        renderChecklist(config, lState);
      };
    });
    const det = card.querySelector(".input-detalle");
    if (det) det.oninput = (e) => { r.detalle = e.target.value; persistirLocal(); };

    const camBtn = card.querySelector(".btn-cam-item");
    if (camBtn) {
      camBtn.onclick = () => {
        CapturadorFotosGemba.agregarAArreglo({
          titulo: `Foto Falla — ${config.nombre}`,
          subtitulo: `${item.label} • Puedes tomar varias fotos una tras otra`,
          arregloDestino: r.fotosDataUrl,
          onActualizar: () => {
            persistirLocal();
            renderChecklist(config, lState);
          }
        });
      };
    }

    const foto = card.querySelector(".input-foto-item");
    if (foto) {
      foto.onchange = async (e) => {
        await procesarMultiplesArchivos(e.target.files, r.fotosDataUrl);
        persistirLocal();
        renderChecklist(config, lState);
      };
    }
    card.querySelectorAll(".btn-rm-foto").forEach((bRm) => {
      bRm.onclick = () => {
        r.fotosDataUrl.splice(Number(bRm.dataset.idx), 1);
        persistirLocal();
        renderChecklist(config, lState);
      };
    });
    cont.appendChild(card);
  });
}

// --- IMPRESORAS: FICHA OCULTA + FOTO DE CONTADOR + MÚLTIPLES FOTOS DE EVIDENCIA ---
function renderImpresoras(config, lState) {
  const bloque = document.getElementById("bloqueImpresoras");
  const lista = document.getElementById("listaImpresoras");
  bloque.classList.remove("hidden");
  lista.innerHTML = "";

  if (!lState.impresoras.length) {
    lista.innerHTML = `<p style="color:#475569">No hay impresoras registradas en este lugar.</p>`;
    return;
  }

  lState.impresoras.forEach((inst, idx) => {
    const ficha = obtenerFichaPorId(inst.fichaId) || {};
    const esCanon = esMarcaCanon(ficha.marca);
    const critToner = esTonerCritico(inst.suministro);
    const desplegada = Boolean(fichasDesplegadas[ficha.id]);
    const fotosImp = obtenerFotosArreglo(inst);
    inst.fotosDataUrl = fotosImp;

    const pCard = document.createElement("div");
    pCard.className = `printer-card ${critToner ? "critical-toner" : ""}`;

    const opcionesToner = NIVELES_TONER.map(
      (niv) => `<option value="${niv}" ${inst.suministro === niv ? "selected" : ""}>${niv}</option>`
    ).join("");

    pCard.innerHTML = `
      <div class="area-topbar">
        <div>
          <strong>#${idx + 1} • ${ficha.modelo || "Impresora"}</strong>
          <span class="printer-ref"> • Marca: <strong>${ficha.marca || "-"}</strong></span>
          ${esCanon
        ? '<span class="tag-printer">Aplica correo Canella</span>'
        : '<span class="tag-alert">No Canella • Solo alerta</span>'
      }
          ${critToner ? '<span class="tag-alert">TÓNER CRÍTICO</span>' : ""}
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn btn-ghost btn-sm btn-toggle-ficha">
            ${desplegada ? "▲ Ocultar ficha" : "▼ Ver ficha técnica"}
          </button>
          <button type="button" class="btn btn-danger-outline btn-sm btn-del-imp">Quitar</button>
        </div>
      </div>

      <div class="ficha-tecnica-panel ${desplegada ? "" : "hidden"}" style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:10px;margin:8px 0;font-size:0.84rem;display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:6px;">
        <div><strong>MODELO:</strong> ${ficha.modelo || "-"}</div>
        <div><strong>HOSTNAME:</strong> ${ficha.hostname || "-"}</div>
        <div><strong>HOSTNAME NEW:</strong> ${ficha.hostnameNew || "-"}</div>
        <div><strong>CONEXIÓN:</strong> ${ficha.conexion || "-"}</div>
        <div><strong>RED WIFI:</strong> ${ficha.redWifi || "-"}</div>
        <div><strong>TIPO DE IP:</strong> ${ficha.tipoIp || "-"}</div>
        <div><strong>IP:</strong> ${ficha.ip || "-"}</div>
        <div><strong>SERIE:</strong> ${ficha.serie || "-"}</div>
        <div><strong>EDIFICIO:</strong> ${ficha.edificio || "-"}</div>
        <div><strong>NIVEL:</strong> ${ficha.nivel || "-"}</div>
        <div><strong>LUGAR:</strong> ${ficha.lugar || "-"}</div>
        <div><strong>PIN:</strong> ${ficha.pin || "-"}</div>
        <div><strong>CONTRASEÑA:</strong> ${ficha.contrasena || "-"}</div>
      </div>

      <div class="printer-grid">
        <div>
          <label>Contador actual:</label>
          <input type="number" class="imp-contador" placeholder="Ej. 150250" value="${inst.contador}" />
        </div>
        <div>
          <label>Nivel de Tóner / Suministros:</label>
          <select class="imp-suministro">${opcionesToner}</select>
        </div>
        <div>
          <label>Observación de la impresora:</label>
          <input type="text" class="imp-obs" placeholder="Ej. Cambio de tóner / atasco..." value="${(inst.observacionImp || "").replace(/"/g, "&quot;")}" />
        </div>
      </div>

      <div class="field-group" style="background:#f8fafc;border:1px dashed #94a3b8;border-radius:8px;padding:10px;margin-top:8px;">
        <label><strong>Foto del Contador (por impresora):</strong></label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <button type="button" class="btn btn-primary btn-sm btn-cam-contador">📷 Foto Contador</button>
          <input type="file" class="imp-foto-contador" accept="image/*" />
          ${inst.fotoContadorDataUrl ? `<button type="button" class="btn btn-danger-outline btn-sm btn-rm-contador">Quitar foto contador</button>` : ""}
        </div>
        ${inst.fotoContadorDataUrl
        ? `<div style="margin-top:8px;"><img src="${inst.fotoContadorDataUrl}" class="photo-preview" alt="Foto contador" /></div>`
        : `<small style="color:#64748b;display:block;margin-top:4px;">Sin foto de contador capturada aún.</small>`
      }
      </div>

      <div class="field-group">
        <label>Fotos de Evidencia / Estado (${fotosImp.length} adjuntas):</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <button type="button" class="btn btn-blue btn-sm btn-cam-evidencia">📷 Agregar Foto Evidencia</button>
          <input type="file" class="imp-foto" accept="image/*" multiple />
        </div>
        ${renderGaleriaFotos(fotosImp)}
      </div>
    `;

    pCard.querySelector(".btn-toggle-ficha").onclick = () => {
      fichasDesplegadas[ficha.id] = !fichasDesplegadas[ficha.id];
      renderImpresoras(config, lState);
    };
    pCard.querySelector(".imp-contador").oninput = (e) => {
      inst.contador = e.target.value;
      persistirLocal();
    };
    pCard.querySelector(".imp-suministro").onchange = (e) => {
      inst.suministro = e.target.value;
      persistirLocal();
      renderImpresoras(config, lState);
    };
    pCard.querySelector(".imp-obs").oninput = (e) => {
      inst.observacionImp = e.target.value;
      persistirLocal();
    };

    pCard.querySelector(".btn-cam-contador").onclick = () => {
      seleccionarFotosDesdeDispositivo({
        multiple: false,
        onFoto: (imgDataUrl) => {
          inst.fotoContadorDataUrl = imgDataUrl;
          persistirLocal();
          renderImpresoras(config, lState);
        }
      });
    };

    pCard.querySelector(".imp-foto-contador").onchange = async (e) => {
      const fArchivo = e.target.files?.[0];
      if (!fArchivo) return;
      inst.fotoContadorDataUrl = await comprimirImagen(fArchivo);
      persistirLocal();
      renderImpresoras(config, lState);
    };

    const btnRmCont = pCard.querySelector(".btn-rm-contador");
    if (btnRmCont) {
      btnRmCont.onclick = () => {
        inst.fotoContadorDataUrl = "";
        persistirLocal();
        renderImpresoras(config, lState);
      };
    }

    pCard.querySelector(".btn-cam-evidencia").onclick = () => {
      seleccionarFotosDesdeDispositivo({
        multiple: true,
        onFoto: (imgDataUrl) => {
          inst.fotosDataUrl.push(imgDataUrl);
          persistirLocal();
          renderImpresoras(config, lState);
        }
      });
    };

    pCard.querySelector(".imp-foto").onchange = async (e) => {
      await procesarMultiplesArchivos(e.target.files, inst.fotosDataUrl);
      persistirLocal();
      renderImpresoras(config, lState);
    };
    pCard.querySelectorAll(".btn-rm-foto").forEach((bRm) => {
      bRm.onclick = () => {
        inst.fotosDataUrl.splice(Number(bRm.dataset.idx), 1);
        persistirLocal();
        renderImpresoras(config, lState);
      };
    });
    pCard.querySelector(".btn-del-imp").onclick = () => {
      lState.impresoras.splice(idx, 1);
      persistirLocal();
      renderImpresoras(config, lState);
    };

    lista.appendChild(pCard);
  });
}
function seleccionarFotosDesdeDispositivo({ multiple = true, onFoto }) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.multiple = multiple;

  input.onchange = async (e) => {
    const archivos = Array.from(e.target.files || []);
    for (const archivo of archivos) {
      if (!archivo.type.startsWith("image/")) continue;
      try {
        const dataUrl = await comprimirImagen(archivo);
        if (typeof onFoto === "function") {
          await onFoto(dataUrl);
        }
      } catch (err) {
        console.error("Error al procesar archivo:", err);
      }
    }
  };

  input.click();
}

// --- FIRMA ---
let dibujando = false;
function configurarCanvasFirma(dataUrlGuardada) {
  const canvas = document.getElementById("canvasFirma");
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#18132a";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (dataUrlGuardada) {
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    img.src = dataUrlGuardada;
  }

  const getPos = (evt) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((evt.clientX - rect.left) / rect.width) * canvas.width,
      y: ((evt.clientY - rect.top) / rect.height) * canvas.height
    };
  };

  canvas.onpointerdown = (evt) => {
    evt.preventDefault();
    dibujando = true;
    const pos = getPos(evt);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };
  canvas.onpointermove = (evt) => {
    if (!dibujando) return;
    evt.preventDefault();
    const pos = getPos(evt);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };
  canvas.onpointerup = canvas.onpointerleave = () => {
    if (!dibujando) return;
    dibujando = false;
    recorrido.areas[areaActivaId].firmaDataUrl = canvas.toDataURL("image/png");
    persistirLocal();
  };
}

document.getElementById("btnVolver").onclick = renderTablero;

document.getElementById("btnAgregarImpresora").onclick = () => {
  const lugarActual = LUGARES_CONFIG.find((l) => l.id === areaActivaId);
  const extraId = "ficha_extra_" + Date.now();
  const nuevaFicha = {
    id: extraId,
    numero: fichasImpresoras.length + 1,
    marca: "Canon",
    modelo: "Equipo adicional",
    hostname: "",
    hostnameNew: "",
    conexion: "Wifi",
    redWifi: "Reloj",
    tipoIp: "Manual",
    ip: "",
    serie: "",
    edificio: lugarActual?.edificio || "",
    nivel: lugarActual?.nivel || "",
    lugar: lugarActual?.nombre || "",
    pin: "",
    contrasena: ""
  };
  fichasImpresoras.push(nuevaFicha);
  recorrido.areas[areaActivaId].impresoras.push(crearInstanciaImpresora(nuevaFicha));
  persistirLocal();
  renderImpresoras(lugarActual, recorrido.areas[areaActivaId]);
};

document.getElementById("obsArea").oninput = (e) => {
  recorrido.areas[areaActivaId].observaciones = e.target.value;
  persistirLocal();
};

document.getElementById("nombreEncargado").oninput = (e) => {
  recorrido.areas[areaActivaId].encargado = e.target.value;
  persistirLocal();
};

document.getElementById("btnLimpiarFirma").onclick = () => {
  const canvas = document.getElementById("canvasFirma");
  canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
  recorrido.areas[areaActivaId].firmaDataUrl = "";
  persistirLocal();
};

document.getElementById("btnGuardarContinuarArea").onclick = async () => {
  recorrido.areas[areaActivaId].encargado = document.getElementById("nombreEncargado").value.trim();
  persistirLocal();
  await guardarAreaNube(recorrido, areaActivaId);
  await guardarMetaNube();
  alert("Cambios de esta ubicación guardados para continuar después.");
};

document.getElementById("btnGuardarArea").onclick = async () => {
  const lState = recorrido.areas[areaActivaId];
  const encargado = document.getElementById("nombreEncargado").value.trim();
  if (!encargado) return alert("Ingresa el nombre del encargado.");
  if (!lState.firmaDataUrl) return alert("Captura la firma en el recuadro.");

  lState.encargado = encargado;
  lState.completado = true;

  persistirLocal();
  await guardarAreaNube(recorrido, areaActivaId);
  await guardarMetaNube();

  const completa = rondaEstaCompleta(recorrido);
  if (rondaGuiadaActiva) {
    const idx = LUGARES_CONFIG.findIndex((l) => l.id === areaActivaId);
    if (idx < LUGARES_CONFIG.length - 1) abrirLugar(LUGARES_CONFIG[idx + 1].id, true);
    else {
      if (completa) enviarRequerimientoCanellaSiAplica(recorrido);
      renderTablero();
    }
  } else {
    if (completa) enviarRequerimientoCanellaSiAplica(recorrido);
    renderTablero();
  }
};

// --- DASHBOARD: BOTÓN DESPLEGABLE "LISTA DE IMPRESORAS" + MÉTRICAS ---
document.getElementById("btnToggleListaImpresoras").onclick = () => {
  listaImpresorasDashAbierta = !listaImpresorasDashAbierta;
  const panel = document.getElementById("panelListaImpresorasDash");
  const btn = document.getElementById("btnToggleListaImpresoras");
  panel.classList.toggle("hidden", !listaImpresorasDashAbierta);
  btn.textContent = listaImpresorasDashAbierta ? "▲ Ocultar lista de impresoras" : "▼ Lista de impresoras";
};

function calcularAlcanceRecorrido(recObj) {
  const total = Math.max(1, LUGARES_CONFIG.length);
  const hechas = Object.values(recObj.areas || {}).filter((a) => a.completado).length;
  return { hechas, total, pct: Math.round((hechas / total) * 100) };
}

function obtenerMejorasSemana() {
  const hace7Dias = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  return sugerencias.filter((s) => new Date(s.fechaIso) >= hace7Dias);
}

function renderDashboard() {
  const diario = calcularAlcanceRecorrido(recorrido);
  document.getElementById("kpiDiarioPct").textContent = `${diario.pct}%`;
  document.getElementById("kpiDiarioSub").textContent = `${diario.hechas} de ${diario.total} ubicaciones completadas`;
  document.getElementById("barDiario").style.width = `${diario.pct}%`;

  const ahora = new Date();
  const hace7Dias = new Date(ahora.getTime() - 7 * 24 * 60 * 60 * 1000);
  const mismoMes = (iso) => {
    const d = new Date(iso);
    return d.getMonth() === ahora.getMonth() && d.getFullYear() === ahora.getFullYear();
  };

  const todos = [...historial, recorrido];
  const semArr = todos.filter((r) => new Date(r.fechaIso) >= hace7Dias);
  const menArr = todos.filter((r) => mismoMes(r.fechaIso));
  const avg = (arr) =>
    arr.length ? Math.round(arr.reduce((acc, r) => acc + calcularAlcanceRecorrido(r).pct, 0) / arr.length) : 0;

  const semPct = avg(semArr);
  const menPct = avg(menArr);
  document.getElementById("kpiSemanalPct").textContent = `${semPct}%`;
  document.getElementById("kpiSemanalSub").textContent = `${semArr.length} ronda(s) en últimos 7 días`;
  document.getElementById("barSemanal").style.width = `${semPct}%`;

  document.getElementById("kpiMensualPct").textContent = `${menPct}%`;
  document.getElementById("kpiMensualSub").textContent = `${menArr.length} ronda(s) en el mes`;
  document.getElementById("barMensual").style.width = `${menPct}%`;

  const canonBajos = obtenerCanonTonerBajo(recorrido);
  const otrasAlertas = obtenerAlertasOtrasMarcas(recorrido);
  const mejorasSemana = obtenerMejorasSemana();

  let lugaresRojo = 0;
  let fallasLugar = 0;
  let fotosContadorTomadas = 0;
  LUGARES_CONFIG.forEach((lug) => {
    const st = recorrido.areas[lug.id];
    const sem = evaluarSemaforoLugar(lug, st);
    if (sem.color === "sem-rojo") lugaresRojo++;
    fallasLugar += sem.fallas;
    (st?.impresoras || []).forEach((inst) => {
      if (inst.fotoContadorDataUrl) fotosContadorTomadas++;
    });
  });

  document.getElementById("metricRojoHoy").textContent = lugaresRojo;
  document.getElementById("metricCanonCritico").textContent = canonBajos.length;
  document.getElementById("metricOtrasMarcasAlerta").textContent = otrasAlertas.length;
  document.getElementById("metricMejorasSemana").textContent = mejorasSemana.length;

  const porMarca = {};
  fichasImpresoras.forEach((f) => {
    const m = f.marca || "Sin marca";
    porMarca[m] = (porMarca[m] || 0) + 1;
  });

  const consBox = document.getElementById("consolidadoMetricasBox");
  consBox.innerHTML = `
    <div class="breakdown-row">
      <div><strong>Impresoras por Marca (${fichasImpresoras.length} total en ${LUGARES_CONFIG.length} ubicaciones)</strong></div>
      <span>${Object.entries(porMarca).map(([k, v]) => `${k}: ${v}`).join(" • ")}</span>
    </div>
    <div class="breakdown-row">
      <div><strong>Fotos de Contador Capturadas en Ronda</strong></div>
      <span><strong>${fotosContadorTomadas}</strong> / ${fichasImpresoras.length} impresoras</span>
    </div>
    <div class="breakdown-row">
      <div><strong>Tóner Crítico (Correo Canella vs. Otras Marcas)</strong></div>
      <span>Canon para Canella: <strong>${canonBajos.length}</strong> • Otras marcas (solo alerta): <strong>${otrasAlertas.length}</strong></span>
    </div>
    <div class="breakdown-row">
      <div><strong>Fallas de Ubicación y Ubicaciones en Rojo</strong></div>
      <span>Fallas de ítem: <strong>${fallasLugar}</strong> • Ubicaciones en rojo: <strong>${lugaresRojo} / ${LUGARES_CONFIG.length}</strong></span>
    </div>
    <div class="breakdown-row">
      <div><strong>Mejoras / Sugerencias</strong></div>
      <span>Esta semana: <strong>${mejorasSemana.length}</strong> • Pendientes: <strong>${sugerencias.filter((s) => s.estado === "Pendiente").length}</strong> • Atendidas: <strong>${sugerencias.filter((s) => s.estado === "Atendida").length}</strong></span>
    </div>
  `;

  const critCont = document.getElementById("listaPuntosCriticos");
  critCont.innerHTML = "";
  const critRows = [];

  canonBajos.forEach((c) => {
    critRows.push({
      tipo: "CANON → CORREO CANELLA",
      texto: `${c.lugar} (${c.modelo} • Serie: ${c.serie || "-"}): ${c.suministro} | Cont: ${c.contador}`,
      lugarId: slugId(c.lugar),
      rojo: true
    });
  });

  otrasAlertas.forEach((o) => {
    critRows.push({
      tipo: `ALERTA ${o.marca.toUpperCase()} (NO CANELLA)`,
      texto: `${o.lugar} (${o.modelo} • IP: ${o.ip || "-"}): ${o.motivo}`,
      lugarId: slugId(o.lugar),
      rojo: false
    });
  });

  if (!critRows.length) {
    critCont.innerHTML = `<p style="color:#15803d;font-weight:700;margin:0">Sin alertas críticas de tóner ni equipos en este momento.</p>`;
  } else {
    critRows.forEach((r) => {
      const div = document.createElement("div");
      div.className = `critical-row ${r.rojo ? "" : "warn-sug"}`;
      div.innerHTML = `
        <div><strong>[${r.tipo}]</strong> ${r.texto}</div>
        <button type="button" class="btn btn-ghost btn-sm">Ir a la ubicación</button>
      `;
      div.querySelector("button").onclick = () => {
        irAPestana("recorrido");
        abrirLugar(r.lugarId, false);
      };
      critCont.appendChild(div);
    });
  }

  const mejCont = document.getElementById("listaMejorasSemana");
  mejCont.innerHTML = "";
  if (!mejorasSemana.length) {
    mejCont.innerHTML = `<p style="color:#475569;margin:0">No se han registrado mejoras en los últimos 7 días.</p>`;
  } else {
    mejorasSemana.forEach((m) => {
      const div = document.createElement("div");
      div.className = "suggestion-item";
      div.innerHTML = `
        <div class="suggestion-top">
          <strong>${m.area}</strong>
          <span class="pill-prio ${m.prioridad === "Alta" ? "alta" : ""}">${m.prioridad} • ${m.estado}</span>
        </div>
        <p style="margin:4px 0">${m.texto}</p>
        <small style="color:#64748b">${m.encargado} • ${new Date(m.fechaIso).toLocaleDateString("es-GT")}</small>
      `;
      mejCont.appendChild(div);
    });
  }

  // Lista desplegable de impresoras (material de apoyo)
  const impDash = document.getElementById("resumenImpresorasDash");
  impDash.innerHTML = "";
  fichasImpresoras.forEach((f, idx) => {
    const div = document.createElement("div");
    div.className = "breakdown-row";
    div.innerHTML = `
      <div>
        <strong>#${idx + 1} ${f.modelo || ""} (${f.marca || ""})</strong>
        <div style="font-size:0.8rem;color:#475569">
          Lugar: <strong>${f.lugar || "-"}</strong> (${f.edificio || "-"} N${f.nivel || "-"}) • IP: ${f.ip || "-"} • Serie: ${f.serie || "-"} • Cola: ${f.hostnameNew || "-"} • PIN/Clave: ${f.pin || "-"} / ${f.contrasena || "-"}
        </div>
      </div>
      <button type="button" class="btn btn-ghost btn-sm">Ir a ubicación</button>
    `;
    div.querySelector("button").onclick = () => {
      fichasDesplegadas[f.id] = true;
      irAPestana("recorrido");
      abrirLugar(slugId(f.lugar), false);
    };
    impDash.appendChild(div);
  });
}

// --- SUGERENCIAS / MEJORAS ---
document.getElementById("formSugerencia").onsubmit = async (e) => {
  e.preventDefault();
  const selLugar = LUGARES_CONFIG.find((l) => l.id === document.getElementById("sugArea").value);
  const nueva = {
    id: "sug_" + Date.now(),
    fechaIso: new Date().toISOString(),
    area: selLugar ? selLugar.nombre : document.getElementById("sugArea").value,
    encargado: document.getElementById("sugEncargado").value.trim(),
    prioridad: document.getElementById("sugPrioridad").value,
    texto: document.getElementById("sugTexto").value.trim(),
    estado: "Pendiente"
  };
  sugerencias.unshift(nueva);
  persistirLocal();
  await guardarSugerenciaNube(nueva);
  document.getElementById("formSugerencia").reset();
  renderSugerencias();
};

function renderSugerencias() {
  const total = sugerencias.length;
  const semana = obtenerMejorasSemana().length;
  const pendientes = sugerencias.filter((s) => s.estado === "Pendiente").length;
  const atendidas = sugerencias.filter((s) => s.estado === "Atendida").length;

  document.getElementById("sugStatTotal").textContent = total;
  document.getElementById("sugStatSemana").textContent = semana;
  document.getElementById("sugStatPendientes").textContent = pendientes;
  document.getElementById("sugStatAtendidas").textContent = atendidas;

  const lista = document.getElementById("listaSugerencias");
  lista.innerHTML = "";
  if (!sugerencias.length) {
    lista.innerHTML = `<p style="color:#475569">No hay mejoras registradas todavía.</p>`;
    return;
  }

  sugerencias.forEach((s) => {
    const item = document.createElement("div");
    item.className = "suggestion-item";
    item.innerHTML = `
      <div class="suggestion-top">
        <div><strong>${s.area}</strong> • <span>${s.encargado}</span></div>
        <div style="display:flex;gap:8px;align-items:center;">
          <span class="pill-prio ${s.prioridad === "Alta" ? "alta" : ""}">${s.prioridad}</span>
          <select class="sug-estado-sel" data-id="${s.id}">
            <option value="Pendiente" ${s.estado === "Pendiente" ? "selected" : ""}>Pendiente</option>
            <option value="En Proceso" ${s.estado === "En Proceso" ? "selected" : ""}>En Proceso</option>
            <option value="Atendida" ${s.estado === "Atendida" ? "selected" : ""}>Atendida</option>
          </select>
        </div>
      </div>
      <p style="margin:6px 0">${s.texto}</p>
      <small style="color:#64748b">${new Date(s.fechaIso).toLocaleString("es-GT")}</small>
    `;
    item.querySelector(".sug-estado-sel").onchange = async (ev) => {
      const target = sugerencias.find((x) => x.id === ev.target.dataset.id);
      if (target) {
        target.estado = ev.target.value;
        persistirLocal();
        await guardarSugerenciaNube(target);
        renderSugerencias();
      }
    };
    lista.appendChild(item);
  });
}

// --- CENTRO DE REPORTES UNIFICADO + BUSCADOR DE HISTORIAL ---
function generarReporteSemanalTexto() {
  const canonBajos = obtenerCanonTonerBajo(recorrido);
  const otrasAlertas = obtenerAlertasOtrasMarcas(recorrido);
  const mejorasSemana = obtenerMejorasSemana();

  return [
    `REPORTE SEMANAL CONSOLIDADO GEMBA — HAMILTON`,
    `Generado: ${new Date().toLocaleString("es-GT")}`,
    `Total fichas de impresoras: ${fichasImpresoras.length} | Ubicaciones: ${LUGARES_CONFIG.length}`,
    `--------------------------------------------------`,
    `1. TÓNER CRÍTICO CANON (PARA CORREO CANELLA): ${canonBajos.length}`,
    ...(canonBajos.length
      ? canonBajos.map((c) => `   - ${c.lugar}: ${c.modelo} (Serie ${c.serie || "-"}) -> ${c.suministro} [Cont: ${c.contador}]`)
      : ["   - Ninguna impresora Canon con tóner bajo/crítico."]),
    `2. ALERTAS OTRAS MARCAS (NO ENVÍA A CANELLA): ${otrasAlertas.length}`,
    ...(otrasAlertas.length
      ? otrasAlertas.map((o) => `   - [${o.marca}] ${o.lugar}: ${o.modelo} -> ${o.motivo}`)
      : ["   - Sin alertas en otras marcas."]),
    `3. MEJORAS DE LA SEMANA (ÚLTIMOS 7 DÍAS): ${mejorasSemana.length}`,
    ...(mejorasSemana.length
      ? mejorasSemana.map((m) => `   - [${m.prioridad}] ${m.area}: ${m.texto} (${m.encargado} • ${m.estado})`)
      : ["   - Sin mejoras registradas esta semana."])
  ].join("\n");
}

function generarResumenTexto(recObj = recorrido) {
  const alc = calcularAlcanceRecorrido(recObj);
  const lineas = [
    `INFORME RONDA GEMBA — HAMILTON`,
    `ID: ${recObj.id} | Fecha: ${new Date(recObj.fechaIso).toLocaleString("es-GT")}`,
    `Responsable: ${recObj.responsable} | Turno: ${recObj.turno} | Alcance: ${alc.pct}% (${alc.hechas}/${alc.total})`,
    `----------------------------------------`
  ];
  LUGARES_CONFIG.forEach((lug) => {
    const st = recObj.areas[lug.id] || {};
    const sem = evaluarSemaforoLugar(lug, st);
    lineas.push(`${lug.nombre} [${sem.texto}]${st.encargado ? ` | Encargado: ${st.encargado}` : ""}`);
    (st.impresoras || []).forEach((inst, i) => {
      const f = obtenerFichaPorId(inst.fichaId) || {};
      lineas.push(`   Imp #${i + 1} [${f.marca || "-"} ${f.modelo || "-"}]: Cont=${inst.contador || 0} (FotoCont=${inst.fotoContadorDataUrl ? "Sí" : "No"}, Evid=${obtenerFotosArreglo(inst).length}) | ${inst.suministro}`);
    });
    if (st.observaciones) lineas.push(`   Obs: ${st.observaciones}`);
  });
  return lineas.join("\n");
}

function construirHtmlInforme(recObj) {
  const alc = calcularAlcanceRecorrido(recObj);
  const secciones = LUGARES_CONFIG.map((lug) => {
    const st = recObj.areas[lug.id] || {};
    const sem = evaluarSemaforoLugar(lug, st);
    const impsHtml = (st.impresoras || [])
      .map((inst, i) => {
        const f = obtenerFichaPorId(inst.fichaId) || {};
        const fotoContHtml = inst.fotoContadorDataUrl
          ? `<figure><img src="${inst.fotoContadorDataUrl}" alt="Foto contador"/><figcaption>Foto Contador Imp #${i + 1}</figcaption></figure>`
          : "";
        const fotosEvid = obtenerFotosArreglo(inst)
          .map((src, k) => `<figure><img src="${src}" alt="Evidencia"/><figcaption>Evidencia #${i + 1} (${k + 1})</figcaption></figure>`)
          .join("");
        const todasFotos = `${fotoContHtml}${fotosEvid}`;
        return `<div class="imp-box"><strong>#${i + 1} ${f.marca || ""} ${f.modelo || ""}</strong> (Serie: ${f.serie || "-"}, IP: ${f.ip || "-"}) • Contador: <strong>${inst.contador || "N/R"}</strong> • <strong>${inst.suministro}</strong>${todasFotos ? `<div class="fotos">${todasFotos}</div>` : ""}</div>`;
      })
      .join("");
    const firma = st.firmaDataUrl ? `<div class="firma-box"><strong>Firma (${st.encargado || ""}):</strong><br/><img src="${st.firmaDataUrl}" alt="Firma"/></div>` : "";
    return `<section class="area-sec"><h3>${lug.nombre} — <span class="badge">${sem.texto}</span></h3>${impsHtml}${st.observaciones ? `<p><strong>Obs:</strong> ${st.observaciones}</p>` : ""}${firma}</section>`;
  }).join("");

  return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"/><title>Informe ${recObj.id}</title><style>body{font-family:Arial,sans-serif;margin:24px;background:#f8fafc;color:#0f172a}.header{background:#26114d;color:#fff;padding:18px;border-radius:10px;border-bottom:4px solid #7b2ff7}.area-sec{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:14px;margin-top:14px}.imp-box{background:#f1f5f9;padding:10px;border-radius:8px;margin-top:8px}.fotos{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}.fotos img{max-width:220px;max-height:160px;border-radius:6px}.firma-box img{max-width:220px;height:80px;border:1px solid #cbd5e1;background:#fff}</style></head><body><div class="header"><h1>Informe GEMBA — ${recObj.id}</h1><div>${recObj.responsable} (${recObj.turno}) • Alcance: ${alc.pct}%</div></div>${secciones}</body></html>`;
}

function descargarHtmlInforme(recObj) {
  const html = construirHtmlInforme(recObj);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `informe_${recObj.id}.html`;
  a.click();
  URL.revokeObjectURL(url);
}

function actualizarVisorReporteUnificado() {
  const tipo = document.getElementById("selectorTipoReporte").value;
  const visor = document.getElementById("visorReporteUnificado");
  if (tipo === "semanal") {
    visor.textContent = generarReporteSemanalTexto();
  } else if (tipo === "curso") {
    visor.textContent = generarResumenTexto(recorrido);
  } else {
    visor.textContent =
      `INFORME HTML COMPLETO LISTO PARA DESCARGAR\n` +
      `Ronda: ${recorrido.id}\n` +
      `Responsable: ${recorrido.responsable} (${recorrido.turno})\n` +
      `Incluye todas las ubicaciones, contadores, fotos de contador, evidencias y firmas.\n\n` +
      generarResumenTexto(recorrido);
  }
}

document.getElementById("selectorTipoReporte").onchange = actualizarVisorReporteUnificado;

document.getElementById("btnEjecutarReporte").onclick = () => {
  const tipo = document.getElementById("selectorTipoReporte").value;
  if (tipo === "html") {
    descargarHtmlInforme(recorrido);
  } else if (tipo === "semanal") {
    const blob = new Blob([`<pre>${generarReporteSemanalTexto()}</pre>`], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `reporte_semanal_gemba_${Date.now()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  } else {
    actualizarVisorReporteUnificado();
    alert("Resumen de ronda en curso actualizado en el visor.");
  }
};

document.getElementById("btnCopiarReporteActual").onclick = async () => {
  const texto = document.getElementById("visorReporteUnificado").textContent;
  try {
    await navigator.clipboard.writeText(texto);
    alert("Reporte copiado al portapapeles.");
  } catch {
    alert("Copia el contenido desde el recuadro.");
  }
};

function verDetalleRecorrido(recObj) {
  const visor = document.getElementById("visorRecorridoDetalle");
  visor.classList.remove("hidden");
  visor.innerHTML = `
    <div class="area-topbar">
      <div><h3 style="margin:0">Ronda: ${recObj.id}</h3><small>${new Date(recObj.fechaIso).toLocaleString("es-GT")} • ${recObj.responsable}</small></div>
      <div style="display:flex;gap:8px;">
        <button type="button" id="btnExpVisor" class="btn btn-primary btn-sm">Exportar HTML</button>
        <button type="button" id="btnCerrarVisor" class="btn btn-ghost btn-sm">Cerrar</button>
      </div>
    </div>
    <pre class="report-box">${generarResumenTexto(recObj)}</pre>
  `;
  visor.querySelector("#btnExpVisor").onclick = () => descargarHtmlInforme(recObj);
  visor.querySelector("#btnCerrarVisor").onclick = () => visor.classList.add("hidden");
  visor.scrollIntoView({ behavior: "smooth" });
}

function coincideBusquedaRecorrido(recObj, termino) {
  if (!termino) return true;
  const q = termino.toLowerCase().trim();
  const baseMatch =
    String(recObj.id || "").toLowerCase().includes(q) ||
    String(recObj.responsable || "").toLowerCase().includes(q) ||
    String(recObj.turno || "").toLowerCase().includes(q) ||
    new Date(recObj.fechaIso).toLocaleString("es-GT").toLowerCase().includes(q);
  if (baseMatch) return true;

  return LUGARES_CONFIG.some((lug) => {
    if (lug.nombre.toLowerCase().includes(q) || lug.edificio.toLowerCase().includes(q)) return true;
    const st = recObj.areas?.[lug.id];
    if (!st) return false;
    if (String(st.encargado || "").toLowerCase().includes(q) || String(st.observaciones || "").toLowerCase().includes(q)) {
      return true;
    }
    return (st.impresoras || []).some((inst) => {
      const f = obtenerFichaPorId(inst.fichaId) || {};
      return (
        String(f.modelo || "").toLowerCase().includes(q) ||
        String(f.marca || "").toLowerCase().includes(q) ||
        String(f.serie || "").toLowerCase().includes(q) ||
        String(f.ip || "").toLowerCase().includes(q) ||
        String(inst.suministro || "").toLowerCase().includes(q)
      );
    });
  });
}

function renderHistorial() {
  actualizarVisorReporteUnificado();
  const filtro = document.getElementById("inputBuscadorHistorial")?.value || "";
  const lista = document.getElementById("listaHistorial");
  lista.innerHTML = "";

  const filtrados = historial.filter((h) => coincideBusquedaRecorrido(h, filtro));
  if (!filtrados.length) {
    lista.innerHTML = `<p style="color:#475569">${historial.length ? "Sin resultados para la búsqueda." : "No hay rondas archivadas todavía."}</p>`;
    return;
  }

  filtrados.forEach((h) => {
    const alc = calcularAlcanceRecorrido(h);
    const card = document.createElement("div");
    card.className = "history-item";
    card.innerHTML = `
      <div class="history-top">
        <strong>${new Date(h.fechaIso).toLocaleString("es-GT")} — ${h.responsable} (${h.turno})</strong>
        <span class="status-pill ${alc.pct === 100 ? "sem-verde" : "sem-amarillo"}">Alcance: ${alc.pct}%</span>
      </div>
      <div style="display:flex;gap:8px;margin-top:8px;">
        <button type="button" class="btn btn-blue btn-sm btn-ver">Ver Ronda</button>
        <button type="button" class="btn btn-primary btn-sm btn-desc">Descargar HTML</button>
      </div>
    `;
    card.querySelector(".btn-ver").onclick = () => verDetalleRecorrido(h);
    card.querySelector(".btn-desc").onclick = () => descargarHtmlInforme(h);
    lista.appendChild(card);
  });
}

document.getElementById("inputBuscadorHistorial").oninput = renderHistorial;

// --- CATÁLOGO DE FICHAS ---
function renderCatalogo() {
  const cont = document.getElementById("contenedorCatalogoAreas");
  cont.innerHTML = "";

  LUGARES_CONFIG.forEach((lug) => {
    const fichasLugar = fichasImpresoras.filter((f) => slugId(f.lugar) === lug.id);
    if (!fichasLugar.length) return;

    const card = document.createElement("div");
    card.className = "card-block";
    card.innerHTML = `<h3>${lug.nombre} <small style="color:#64748b">(${lug.edificio || "-"} • Nivel ${lug.nivel || "-"})</small></h3>`;

    fichasLugar.forEach((f) => {
      const abierta = Boolean(fichasDesplegadas["cat_" + f.id]);
      const row = document.createElement("div");
      row.className = "catalog-row";
      row.style.marginBottom = "8px";
      row.innerHTML = `
        <div class="area-topbar" style="margin-bottom:0">
          <div>
            <strong>${f.modelo}</strong> • <span>${f.marca}</span> • <small>IP: ${f.ip || "-"} • Serie: ${f.serie || "-"}</small>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-ghost btn-sm btn-toggle-cat">${abierta ? "▲ Ocultar ficha" : "▼ Ver ficha"}</button>
            <button type="button" class="btn btn-danger-outline btn-sm btn-del-cat">Eliminar</button>
          </div>
        </div>
        <div class="${abierta ? "" : "hidden"}" style="margin-top:8px;font-size:0.82rem;color:#334155;">
          HOSTNAME: <strong>${f.hostname || "-"}</strong> | HOSTNAME NEW: <strong>${f.hostnameNew || "-"}</strong> | CONEXIÓN: <strong>${f.conexion || "-"}</strong> | RED WIFI: <strong>${f.redWifi || "-"}</strong> | TIPO DE IP: <strong>${f.tipoIp || "-"}</strong> | PIN: <strong>${f.pin || "-"}</strong> | CONTRASEÑA: <strong>${f.contrasena || "-"}</strong>
        </div>
      `;
      row.querySelector(".btn-toggle-cat").onclick = () => {
        fichasDesplegadas["cat_" + f.id] = !fichasDesplegadas["cat_" + f.id];
        renderCatalogo();
      };
      row.querySelector(".btn-del-cat").onclick = async () => {
        fichasImpresoras = fichasImpresoras.filter((x) => x.id !== f.id);
        persistirLocal();
        await guardarMetaNube();
        renderCatalogo();
      };
      card.appendChild(row);
    });

    cont.appendChild(card);
  });
}

document.getElementById("formAgregarCatalogo").onsubmit = async (e) => {
  e.preventDefault();
  const lugObj = LUGARES_CONFIG.find((l) => l.id === document.getElementById("catLugar").value);
  const nuevaFicha = {
    id: "imp_" + Date.now(),
    numero: fichasImpresoras.length + 1,
    marca: document.getElementById("catMarca").value.trim(),
    modelo: document.getElementById("catModelo").value.trim(),
    hostname: document.getElementById("catHostname").value.trim(),
    hostnameNew: document.getElementById("catHostnameNew").value.trim(),
    conexion: "Wifi",
    redWifi: "Reloj",
    tipoIp: "Manual",
    ip: document.getElementById("catIp").value.trim(),
    serie: document.getElementById("catSerie").value.trim(),
    edificio: lugObj?.edificio || "",
    nivel: lugObj?.nivel || "",
    lugar: lugObj?.nombre || "",
    pin: document.getElementById("catPin").value.trim(),
    contrasena: document.getElementById("catContrasena").value.trim()
  };
  fichasImpresoras.push(nuevaFicha);
  if (lugObj && recorrido.areas[lugObj.id]) {
    recorrido.areas[lugObj.id].impresoras.push(crearInstanciaImpresora(nuevaFicha));
  }
  persistirLocal();
  await guardarMetaNube();
  document.getElementById("formAgregarCatalogo").reset();
  renderCatalogo();
  alert("Ficha agregada correctamente.");
};

// --- RESPALDO JSON Y REINICIO ---
document.getElementById("btnExportarRespaldoJson").onclick = () => {
  const payload = {
    app: "GEMBA",
    exportadoEn: new Date().toISOString(),
    fichasImpresoras,
    recorridoActual: recorrido,
    historial,
    sugerencias,
    usuarios
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `respaldo_gemba_${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

document.getElementById("inputImportarJson").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (Array.isArray(data.fichasImpresoras)) fichasImpresoras = data.fichasImpresoras;
    if (data.recorridoActual) recorrido = data.recorridoActual;
    if (Array.isArray(data.historial)) historial = data.historial;
    if (Array.isArray(data.sugerencias)) sugerencias = data.sugerencias;
    if (Array.isArray(data.usuarios)) usuarios = data.usuarios;
    poblarSelectLugares();
    persistirLocal();
    await guardarMetaNube();
    renderTablero();
    alert("Respaldo JSON importado.");
  } catch {
    alert("JSON no válido.");
  }
  e.target.value = "";
};

document.getElementById("btnLimpiarTodo").onclick = async () => {
  if (confirm("¿Reiniciar la ronda actual y dejar todas las ubicaciones en 0?")) {
    recorrido = crearRecorridoVacio(sesion.nombre, sesion.turno);
    persistirLocal();
    await guardarRecorridoCompletoNube(recorrido);
    renderTablero();
  }
};

if (sesion) {
  entrarApp();
} else {
  mostrarLogin(false);
  sincronizarDesdeFirestore();
}