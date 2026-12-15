/* Datos del sistema 3D. Todas las cifras y frases vienen del sitio «Atlas de campo»
   (Sitio_Metodologia_Elqui), que sigue la tesis final. Se cargan después de datos.js. */
window.SISTEMA = {
  nucleo: {
    num: "00", nombre: "Tramo urbano del río Elqui", sub: "Vicuña · entre el puente de la Ruta 41 y el Puente Fiscal",
    color: "#f3c76a", pagina: "nucleo.html",
    resumen: "El objeto de estudio: unos 3,5 km del río Elqui en Vicuña. Las seis etapas giran en torno a este tramo y todas trabajan en el mismo marco, WGS 84 / UTM 19S (EPSG:32719) con alturas EGM2008.",
    kpis: [["≈ 3,5 km", "tramo entre puentes"], ["3.520,018 m", "eje longitudinal (Civil 3D)"], ["EPSG:32719", "UTM 19S · EGM2008"], ["6 etapas", "de la metodología"]]
  },
  etapas: {
    "01": {
      pagina: "etapa-01.html", aporte: "Marco y apoyo geodésico",
      resumen: "Desde el monolito DOH LE-12 se determinó una Base PPK propia y, desde ella, siete puntos de apoyo (PC1–PC7) en vectores radiales.",
      kpis: [["8", "vectores ajustados"], ["1–3 mm", "RMS de los vectores"], ["14–17", "satélites por sesión"], ["≈ 1,7 km", "cobertura de los PC"]],
      insumos: ["Monolito DOH LE-12", "Base PPK", "EPSG:32719 · EGM2008"]
    },
    "02": {
      pagina: "etapa-02.html", aporte: "Fotos georreferenciadas",
      resumen: "DJI Mavic 3E con PPK: tres vuelos a 110–111 m por viento, 1.037 fotografías con traslape 70 % / 70 %.",
      kpis: [["1.037", "fotografías"], ["3", "vuelos · 110–111 m"], ["2,92 cm/px", "GSD obtenido"], ["100·80·70 %", "PPK FIX por vuelo"]],
      insumos: ["DJI Mavic 3E", "DJI Pilot 2", "Emlid Studio"]
    },
    "03": {
      pagina: "etapa-03.html", aporte: "MDT y ortomosaico",
      resumen: "Alineación de 1.037 cámaras, apoyo en PC1–PC7 y densificación: nube de 158.702.448 puntos y ortomosaico de 172,7 ha.",
      kpis: [["780.778", "puntos de enlace"], ["1,46 cm", "RMS XY en PC1–PC7"], ["158,7 M", "puntos de la nube densa"], ["11,27 cm", "resolución del MDT"]],
      insumos: ["Agisoft Metashape", "ArcGIS Pro · ModelBuilder"]
    },
    "04": {
      pagina: "etapa-04.html", aporte: "Forma del cauce",
      resumen: "Clasificación del suelo (78,88 %), MDT de 11,27 cm/px, perfil longitudinal y secciones transversales cada 100 m; delimitación de agua, barras y brazos.",
      kpis: [["3.520 m", "eje longitudinal"], ["36,02 m", "desnivel del perfil"], ["22,99 ha", "cauce activo"], ["12,6 ha", "lámina de agua"]],
      insumos: ["Civil 3D", "ArcGIS Pro", "Excel"]
    },
    "05": {
      pagina: "etapa-05.html", aporte: "Cambio jul–sep 2026",
      resumen: "PlanetScope (julio, agosto, septiembre de 2026) clasificado con Random Forest en 5 coberturas, y retrodispersión Sentinel-1 VV/VH en torno al evento de julio.",
      kpis: [["61,8 → 81,9 %", "exactitud global"], ["0,52 → 0,77", "kappa"], ["5,75 → 14,23 ha", "agua clasificada"], ["149,9 mm", "lluvia 16–21 jul"]],
      insumos: ["PlanetScope", "Sentinel-1", "Random Forest"]
    },
    "06": {
      pagina: "etapa-06.html", aporte: "Prioridades GRD",
      resumen: "Fuera del cauce, la priorización de unidades habitacionales con I = S × P × H y de vías de evacuación, sobre las 301 manzanas urbanas.",
      kpis: [["301", "manzanas urbanas"], ["5.595", "personas en susceptibilidad a inundación"], ["4 + 1", "manzanas Alta + Muy alta"], ["24,9 %", "vías Alta + Muy alta"]],
      insumos: ["Cartografía GRD municipal", "ALOS PALSAR 12,5 m", "Censo 2024"]
    }
  },
  /* Vectores entre etapas: solo relaciones que el sitio documenta. */
  vinculos: [
    { de: "01", a: "02", nombre: "Base PPK", texto: "Emlid Studio procesó cada vuelo con los registros de la Base PPK: así se corrigen los centros de foto." },
    { de: "01", a: "03", nombre: "PC1–PC7 como GCP", texto: "Los siete puntos de apoyo entran al ajuste del bloque como GCP. RMS: 1,46 cm en XY, 0,12 cm en Z y 1,47 cm total (precisión interna)." },
    { de: "02", a: "03", nombre: "1.037 fotos", texto: "Las 1.037 fotos, con centros corregidos por PPK, se orientaron en un solo bloque: 780.778 puntos de enlace." },
    { de: "03", a: "04", nombre: "MDT + ortomosaico", texto: "Sobre el MDT y el ortomosaico se trazó el eje del cauce, se muestrearon secciones transversales y se delimitaron por fotointerpretación el agua, las barras y los brazos." },
    { de: "03", a: "05", nombre: "Apoyo visual", aviso: true, texto: "Septiembre contó con el apoyo visual del ortomosaico de octubre, lo que puede haber influido; su efecto no se cuantificó. No equivale a validación independiente." },
    { de: "03", a: "06", nombre: "Huella del MDT", texto: "El 100 % de la huella del MDT (33,99 ha) está en susceptibilidad Muy Alta de inundación; además, 12,8 % en Alta a flujos y 7,3 % en Alta a anegamiento." },
    { de: "04", a: "06", nombre: "Diferenciación interna", texto: "Como la cartografía municipal asigna Muy Alta a todo el tramo, no diferencia sectores dentro del corredor: esa diferenciación interna depende de los productos topográficos e hidrogeomorfológicos (etapa 04)." }
  ]
};
