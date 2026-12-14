/* ==========================================================================
   LEARNING OS — PROYECTOS TRIMESTRALES (4), INSIGNIAS (7) Y RECURSOS OFICIALES
   ========================================================================== */
window.LearningOS = window.LearningOS || {};

(function (ns) {
  const QUARTERLY_PROJECTS = [
    {
      id: "qp-1",
      quarter: "Trimestre 1 (Meses 1–3)",
      title: "Proyecto 1: Biblioteca Digital",
      stack: ["Modelado ER", "Normalización 3FN", "SQL", "PostgreSQL", "Git & GitHub"],
      summary: "Sistema de gestión integral de catálogo bibliográfico, socios, préstamos, reservas y cálculo automático de multas con integridad referencial estricta.",
      requirements: [
        "RF1: Registrar libros con ISBN único, título, editorial, año y ejemplares disponibles.",
        "RF2: Gestionar autores con relación N:M hacia libros (tabla puente libro_autor).",
        "RF3: Registrar socios/usuarios con estado activo/suspendido por multas pendientes.",
        "RF4: Controlar préstamos con fecha_prestamo, fecha_vencimiento y fecha_devolucion.",
        "RF5: Generar reportes SQL de libros más prestados, socios morosos y stock disponible."
      ],
      deliverables: [
        "Diagrama Entidad-Relación (ER) exportado en PNG/SVG y fuente editable.",
        "Script DDL completo en PostgreSQL (schema.sql) normalizado hasta 3FN.",
        "Script de datos semilla (seed.sql) con mínimo 30 libros y 50 préstamos.",
        "Archivo queries.sql con 15 consultas analíticas usando JOIN, GROUP BY y CTEs.",
        "Repositorio público en GitHub con README técnico documentado."
      ],
      rubric: [
        { criterion: "Normalización 3FN e Integridad (PK, FK, CHECK, UNIQUE)", weight: "35%" },
        { criterion: "Precisión de Consultas SQL (JOIN, agregaciones, subconsultas)", weight: "30%" },
        { criterion: "Índices y Optimización con EXPLAIN ANALYZE", weight: "20%" },
        { criterion: "Documentación en GitHub y Casos de Prueba", weight: "15%" }
      ],
      checklist: [
        "Diseñar diagrama ER con cardinalidades 1:N y N:M verificadas",
        "Crear tablas en PostgreSQL con llaves foráneas ON DELETE RESTRICT",
        "Implementar índice B-Tree sobre libros(isbn) y prestamos(usuario_id)",
        "Escribir consulta de top 10 libros más solicitados del trimestre",
        "Ejecutar respaldo lógico con pg_dump y verificar restauración",
        "Publicar repositorio en GitHub con instrucciones de ejecución"
      ],
      documentation: "Arquitectura de 6 tablas principales: autores, libros, libro_autor, ejemplares, usuarios y prestamos. Todas las fechas usan DATE/TIMESTAMPTZ y las multas NUMERIC(10,2).",
      testCases: [
        "TC-01: Intentar insertar un libro con ISBN duplicado -> Debe fallar por restricción UNIQUE.",
        "TC-02: Intentar eliminar un usuario con préstamos activos -> Bloqueado por ON DELETE RESTRICT.",
        "TC-03: Consultar libros sin ningún préstamo histórico -> Deben aparecer con conteo 0 mediante LEFT JOIN."
      ]
    },
    {
      id: "qp-2",
      quarter: "Trimestre 2 (Meses 4–6)",
      title: "Proyecto 2: Sistema de Inventario",
      stack: ["PostgreSQL", "Python", "Flask API", "Transacciones ACID", "GitHub"],
      summary: "Backend transaccional para control de bodegas, entradas/salidas de mercancía, alertas de stock mínimo y trazabilidad kardex.",
      requirements: [
        "RF1: CRUD completo de productos, categorías y proveedores vía API REST Flask.",
        "RF2: Registro de movimientos de inventario (ENTRADA, SALIDA, AJUSTE) en kardex.",
        "RF3: Garantizar atomicidad ACID: una salida no puede dejar stock negativo.",
        "RF4: Endpoint de alertas para productos por debajo de stock_minimo.",
        "RF5: Autenticación básica por roles (admin_bodega vs operador_consulta)."
      ],
      deliverables: [
        "API REST construida en Python + Flask conectada a PostgreSQL.",
        "Esquema SQL con disparadores o transacciones explícitas para actualizar stock.",
        "Colección de pruebas de endpoints (Postman / curl / pytest).",
        "Video demo de 3 minutos mostrando flujo completo y manejo de errores."
      ],
      rubric: [
        { criterion: "Control Transaccional ACID y Consistencia de Stock", weight: "35%" },
        { criterion: "Diseño Limpio de Endpoints REST y Códigos HTTP", weight: "30%" },
        { criterion: "Seguridad de Roles PostgreSQL y Variables de Entorno", weight: "20%" },
        { criterion: "Documentación API y Pruebas", weight: "15%" }
      ],
      checklist: [
        "Modelar tablas productos, bodegas, proveedores y movimientos_kardex",
        "Implementar transacción con bloqueo de fila (SELECT ... FOR UPDATE) en salidas",
        "Crear endpoints GET/POST/PUT/DELETE en Flask con validación de payloads",
        "Configurar rol PostgreSQL dedicado sin permisos de SUPERUSER",
        "Documentar endpoints y respuestas en README.md"
      ],
      documentation: "Patrón Repository en Python separando consultas SQL parametrizadas (%s) de los controladores Flask para prevenir inyección SQL.",
      testCases: [
        "TC-01: Registrar salida de 15 unidades cuando solo hay 10 -> Rollback automático y HTTP 409.",
        "TC-02: Dos peticiones concurrentes de salida -> Sin condición de carrera gracias a FOR UPDATE.",
        "TC-03: Consultar /api/alertas-stock -> Retorna exactamente los ítems con stock < stock_minimo."
      ]
    },
    {
      id: "qp-3",
      quarter: "Trimestre 3 (Meses 7–9)",
      title: "Proyecto 3: Analítica Comercial",
      stack: ["PostgreSQL Analítico", "SQL Avanzado", "Python Pandas", "JavaScript", "React"],
      summary: "Tablero de inteligencia comercial para analizar ventas por región, retención de clientes, ticket promedio y cohortes mensuales.",
      requirements: [
        "RF1: Pipeline ETL en Python que limpia archivos CSV de ventas y los carga en PostgreSQL.",
        "RF2: Vistas materializadas y CTEs para KPIs mensuales, crecimiento MoM y ranking de productos.",
        "RF3: API Flask que expone métricas agregadas con filtros por rango de fechas.",
        "RF4: Frontend interactivo en React con tarjetas KPI y gráficas comparativas."
      ],
      deliverables: [
        "Script ETL idempotente en Python con validación de duplicados y nulos.",
        "Vistas SQL optimizadas con índices compuestos (fecha_venta, region_id).",
        "Dashboard React responsivo conectado a la API.",
        "Informe ejecutivo de hallazgos de negocio en el README."
      ],
      rubric: [
        { criterion: "Calidad del Pipeline ETL y Limpieza de Datos", weight: "30%" },
        { criterion: "Consultas Analíticas SQL (CTEs, Window Functions, Vistas)", weight: "35%" },
        { criterion: "Visualización React y Experiencia de Usuario", weight: "20%" },
        { criterion: "Rendimiento y Documentación de Insights", weight: "15%" }
      ],
      checklist: [
        "Construir script Python de limpieza y carga hacia tablas staging y producción",
        "Escribir consultas con funciones ventana (RANK, LAG) para variación mensual",
        "Crear vista materializada mv_resumen_ventas_mensual",
        "Desarrollar componentes React de filtros y gráficas KPI",
        "Grabar demostración navegando filtros y explicando métricas"
      ],
      documentation: "Modelo en estrella simplificado: tabla de hechos fact_ventas rodeada por dimensiones dim_tiempo, dim_cliente, dim_producto y dim_sucursal.",
      testCases: [
        "TC-01: Ejecutar el script ETL dos veces con el mismo CSV -> No duplica ventas (UPSERT / ON CONFLICT).",
        "TC-02: Filtrar rango de fechas sin ventas -> Dashboard muestra estado vacío sin errores.",
        "TC-03: Verificar tiempo de respuesta del dashboard -> Menor a 200ms usando vista materializada."
      ]
    },
    {
      id: "qp-4",
      quarter: "Trimestre 4 (Meses 10–12)",
      title: "Proyecto 4: ERP Lite",
      stack: ["PostgreSQL", "Python Flask", "React", "Docker", "Docker Compose"],
      summary: "Aplicación Full Stack contenerizada que integra clientes (CRM), inventario, facturación electrónica simulada y reportes gerenciales.",
      requirements: [
        "RF1: Arquitectura multi-contenedor orquestada con Docker Compose (Frontend, Flask API, PostgreSQL).",
        "RF2: Flujo completo de cotización -> orden de venta -> descuento automático de inventario -> factura.",
        "RF3: Auditoría de cambios (tabla audit_log) registrando usuario, acción y timestamp.",
        "RF4: Respaldos automatizados y variables de entorno gestionadas con .env."
      ],
      deliverables: [
        "Archivo docker-compose.yml funcional con volúmenes persistentes y healthchecks.",
        "Código fuente completo Backend Flask + Frontend React.",
        "Esquema PostgreSQL con índices, roles y auditoría.",
        "Guía de despliegue rápido en 3 comandos para reclutadores."
      ],
      rubric: [
        { criterion: "Arquitectura Docker Compose y Persistencia de Datos", weight: "30%" },
        { criterion: "Integración Full Stack (React + Flask + PostgreSQL)", weight: "35%" },
        { criterion: "Integridad Transaccional y Auditoría", weight: "20%" },
        { criterion: "Presentación Profesional de Portafolio", weight: "15%" }
      ],
      checklist: [
        "Crear Dockerfile optimizado para Flask y Dockerfile multi-stage para React",
        "Configurar red privada Docker y volumen nombrado para PostgreSQL",
        "Implementar flujo transaccional de facturación + descuento de inventario",
        "Probar `docker compose down` y `docker compose up` verificando persistencia",
        "Publicar caso de estudio completo en Portafolio GitHub"
      ],
      documentation: "Sistema modular en 3 capas: Capa Presentación (React SPA), Capa Servicios REST (Flask Blueprints) y Capa Datos (PostgreSQL 17 en volumen persistente).",
      testCases: [
        "TC-01: Levantar entorno limpio con `docker compose up --build` -> Todos los servicios en estado healthy.",
        "TC-02: Emitir factura de 3 productos -> Descuenta inventario y crea registro en audit_log en una sola transacción.",
        "TC-03: Reiniciar contenedor de base de datos -> Todas las facturas y usuarios permanecen intactos."
      ]
    }
  ];

  const BADGES = [
    {
      id: "badge-first-sql",
      icon: "🔍",
      title: "Primer SQL",
      description: "Completa el tema SQL SELECT o resuelve tu primer ejercicio de SQL."
    },
    {
      id: "badge-first-join",
      icon: "🔗",
      title: "Primer JOIN",
      description: "Domina el tema JOIN en la Ruta Principal de Bases de Datos."
    },
    {
      id: "badge-first-db",
      icon: "🗄️",
      title: "Primera Base de Datos",
      description: "Completa los primeros 11 temas (hasta Normalización 3FN) de Bases de Datos."
    },
    {
      id: "badge-first-project",
      icon: "🚀",
      title: "Primer Proyecto",
      description: "Completa un Proyecto Trimestral (100% checklist) o publica un proyecto en tu Portafolio."
    },
    {
      id: "badge-streak-7",
      icon: "🔥",
      title: "7 días de racha",
      description: "Estudia y registra sesiones de enfoque durante 7 días consecutivos."
    },
    {
      id: "badge-streak-30",
      icon: "⚡",
      title: "30 días de racha",
      description: "Mantén disciplina constante durante 30 días seguidos."
    },
    {
      id: "badge-first-cert",
      icon: "🎓",
      title: "Primer Certificado",
      description: "Registra al menos 1 certificado oficial obtenido (SENA, CS50, freeCodeCamp, etc.)."
    }
  ];

  const FREE_RESOURCES_CATALOG = [
    {
      org: "SENA (Zajuna / Territorium)",
      category: "Formación Tecnólogo BD",
      title: "Implementación y Gestión de Bases de Datos",
      desc: "Materiales oficiales de formación, guías de aprendizaje, modelado ER y administración de SGBD.",
      url: "https://zajuna.sena.edu.co/"
    },
    {
      org: "Harvard CS50",
      category: "SQL & Bases de Datos",
      title: "CS50's Introduction to Databases with SQL",
      desc: "Curso gratuito de Harvard sobre diseño relacional, normalización, índices, vistas y optimización.",
      url: "https://cs50.harvard.edu/sql/"
    },
    {
      org: "freeCodeCamp",
      category: "Certificación Gratuita",
      title: "Relational Database Certification",
      desc: "Proyectos prácticos interactivos en terminal Linux, PostgreSQL, SQL y Git.",
      url: "https://www.freecodecamp.org/learn/relational-database/"
    },
    {
      org: "GitHub Skills",
      category: "Git & Portafolio",
      title: "Introduction to GitHub & Pull Requests",
      desc: "Laboratorios oficiales interactivos dentro de tu propia cuenta de GitHub.",
      url: "https://skills.github.com/"
    },
    {
      org: "PostgreSQL Global Group",
      category: "Documentación Oficial",
      title: "PostgreSQL Official Documentation",
      desc: "Referencia técnica definitiva sobre tipos de datos, índices, roles, pg_dump y EXPLAIN.",
      url: "https://www.postgresql.org/docs/current/"
    },
    {
      org: "MDN Web Docs",
      category: "JavaScript & Web",
      title: "Guía Completa de JavaScript y Fetch API",
      desc: "Documentación estándar de la web mantenida por Mozilla.",
      url: "https://developer.mozilla.org/es/docs/Web/JavaScript"
    },
    {
      org: "React Team",
      category: "Frontend Moderno",
      title: "Documentación Oficial de React (react.dev)",
      desc: "Guía interactiva moderna basada en componentes funcionales y Hooks.",
      url: "https://es.react.dev/learn"
    },
    {
      org: "Docker Inc.",
      category: "Contenedores & DevOps",
      title: "Docker Get Started & Compose Guides",
      desc: "Guías oficiales para empaquetar aplicaciones Python/Flask y PostgreSQL.",
      url: "https://docs.docker.com/get-started/"
    }
  ];

  ns.ProjectsData = {
    QUARTERLY_PROJECTS,
    BADGES,
    FREE_RESOURCES_CATALOG
  };
})(window.LearningOS);
