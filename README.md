# Learning OS — Sistema Operativo de Aprendizaje Tecnológico

Aplicación web progresiva (PWA) diseñada para planificar, ejecutar y medir el aprendizaje técnico en **Bases de Datos, SQL, PostgreSQL, Python, JavaScript, React y Docker**.

---

## Transparencia y Enfoque de Aprendizaje

Este proyecto fue diseñado y estructurado como herramienta personal de estudio para mi formación como Tecnólogo en **Implementación y Gestión de Bases de Datos (SENA)** y desarrollo FullStack.

La base de código inicial y el banco de ejercicios se construyeron mediante **desarrollo asistido por IA**, utilizando la propia aplicación como laboratorio práctico para analizar arquitectura frontend modular (HTML5, CSS3, JavaScript vanilla sin dependencias externas), persistencia híbrida en el navegador (`localStorage` + `IndexedDB`) y diseño de bases de datos relacionales normalizadas (`backend-migration/schema.sql`). Las mejoras, correcciones y nuevos módulos se desarrollan de forma incremental como parte de mi proceso de aprendizaje.

---

## Características Principales

* **Dashboard Analítico:** Visualización de racha de estudio, métricas clave (KPIs), horas semanales/mensuales y progreso por ruta de aprendizaje.
* **Rutas & Modo Aprendiz:** Temario secuencial priorizado (*Bases de Datos → SQL → PostgreSQL → Python → JavaScript → React → Docker*) con teoría, mini-proyectos y autoevaluaciones.
* **Banco de Ejercicios (300):** Práctica filtrable por tecnología, dificultad (Básico, Intermedio, Avanzado) y estado de resolución.
* **Planificador Adaptativo:** Motor que detecta tareas vencidas y recalcula fechas automáticamente ante retrasos sin sobrecargar la meta diaria de minutos.
* **Calendario Interactivo & Proyectos Trimestrales:** Gestión de tareas diarias, prioridades y listas de chequeo por trimestre.
* **Portafolio GitHub:** Registro estructurado de proyectos con stack tecnológico, evidencias y aprendizajes técnicos.
* **Temporizador Pomodoro & Logros:** Sesiones configurables (`25/5`, `50/10` o personalizado), historial de enfoque e insignias por hitos.
* **Respaldo Portátil:** Exportación e importación manual de todo el progreso en formato `.json` desde la barra lateral.

---

## Arquitectura del Proyecto

```text
learning-os/
├── index.html                   # Estructura principal y vistas modulares
├── manifest.json                # Configuración PWA (instalable en navegador/móvil)
├── sw.js                        # Service Worker para caché offline
├── css/
│   └── styles.css               # Sistema de diseño, variables CSS y tema claro/oscuro
├── js/
│   ├── storage.js               # Capa de persistencia (LocalStorage + snapshot IndexedDB)
│   ├── data-curriculum.js       # Estructura de rutas de aprendizaje y contenido teórico
│   ├── data-exercises.js        # Banco de 300 ejercicios prácticos
│   ├── data-projects.js         # Especificaciones de proyectos trimestrales
│   ├── engines.js               # Motores de recomendación, adaptación y analítica
│   └── app.js                   # Controlador de interfaz, eventos y renderizado
└── backend-migration/
    └── schema.sql               # Esquema relacional en 3FN para futura migración a PostgreSQL
```

---

## Ejecución Local

No requiere compilación ni instalación de dependencias para su versión frontend:

1. Clona el repositorio:
   ```bash
   git clone https://github.com/acevedoida/learning-os.git
   cd learning-os
   ```
2. Abre `index.html` directamente en tu navegador o levanta un servidor estático local:
   ```bash
   # Con Python 3
   python -m http.server 8080
   ```
3. Ingresa a `http://localhost:8080` en tu navegador.

---

## Hoja de Ruta (Próximos Pasos)

* [ ] Añadir nuevos ejercicios prácticos de normalización (1FN, 2FN, 3FN) y consultas con `JOIN` y subconsultas.
* [ ] Implementar backend REST en Python (Flask/FastAPI) conectado a PostgreSQL usando `backend-migration/schema.sql`.
* [ ] Agregar pruebas unitarias para los motores de recomendación y reprogramación en `js/engines.js`.
