/*
  kits-data.js
  -------------------------------------------------------------
  Aquí se guarda la lista de kits que se muestra en la sección
  "Kits de equipo" del sitio.

  Para agregar, editar o eliminar kits SIN tocar código:
  1. Entra al sitio.
  2. Da 5 clics rápidos sobre el logo de AlarmasPro en la esquina
     superior izquierda (o usa el botón invisible en la esquina
     inferior derecha de la pantalla).
  3. Escribe la contraseña del panel.
  4. Agrega, edita o elimina kits desde ahí.
  5. Cuando termines, da clic en "Exportar archivo kits-data.js"
     y reemplaza este archivo dentro de la carpeta assets/js/
     antes de subir el sitio a tu hosting.

  Si prefieres editarlo a mano, cada kit es un objeto con:
  - id: identificador único (texto, sin espacios)
  - nombre: nombre del kit
  - descripcion: texto descriptivo
  - imagen: ruta de la imagen dentro de assets/img/ (o vacío "")
  - tag: etiqueta corta opcional, por ejemplo "Más vendido"
*/

const KITS_DATA = [
  {
    id: "kit_hilook_4cam_nvr_ssd",
    nombre: "Kit 4 cámaras con grabador y disco SSD",
    descripcion: "Sistema completo de 4 cámaras con grabador digital y disco de almacenamiento incluido. Listo para instalar y monitorear desde tu celular.",
    imagen: "assets/img/kit_hilook_4cam_nvr_ssd.jpg",
    tag: ""
  },
  {
    id: "kit_hikvision_4cam_audio_box",
    nombre: "Kit 4 cámaras con audio bidireccional",
    descripcion: "Sistema de videovigilancia con 4 cámaras y grabador que permite escuchar y hablar a través de las cámaras. Ideal para negocios y hogares.",
    imagen: "assets/img/kit_hikvision_4cam_audio_box.jpg",
    tag: ""
  },
  {
    id: "kit_ptz_dual_hikvision",
    nombre: "Cámara PTZ doble lente con seguimiento",
    descripcion: "Cámara motorizada de doble lente con movimiento y seguimiento automático. Cobertura amplia para patios, accesos y áreas exteriores.",
    imagen: "assets/img/kit_ptz_dual_hikvision.jpg",
    tag: "Alta cobertura"
  },
  {
    id: "kit_hilook_5cam_nvr_ssd",
    nombre: "Kit 5 cámaras con grabador y disco SSD",
    descripcion: "Sistema de videovigilancia con 5 cámaras, grabador digital y disco de almacenamiento incluido. Pensado para propiedades más grandes.",
    imagen: "assets/img/kit_hilook_5cam_nvr_ssd.jpg",
    tag: ""
  },
  {
    id: "videoportero_hikvision",
    nombre: "Videoportero con pantalla y tarjeta de acceso",
    descripcion: "Sistema de video portero con pantalla interior y frente de calle con lector de tarjeta. Mira y habla con quien llega antes de abrir.",
    imagen: "assets/img/videoportero_hikvision.jpg",
    tag: ""
  },
  {
    id: "kit_hikvision_4cam_turret_nvr",
    nombre: "Kit 4 cámaras tipo turret con grabador",
    descripcion: "Sistema de videovigilancia con 4 cámaras tipo turret y grabador digital. Diseño compacto y discreto para interiores y exteriores.",
    imagen: "assets/img/kit_hikvision_4cam_turret_nvr.jpg",
    tag: ""
  }
];
