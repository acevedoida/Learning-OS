/* ==========================================================================
   LEARNING OS — CURRÍCULO COMPLETO Y MODO APRENDIZ (67 TEMAS EN ORDEN EXACTO)
   Prioridad 1 (Etapa Inicial): Git & GitHub (8 temas)
   Prioridad 2 (Ruta Principal): Bases de Datos (25 temas)
   Prioridad 3: Python (10 temas)
   Prioridad 4: JavaScript (10 temas)
   Prioridad 5: React (7 temas)
   Prioridad 6: Docker (7 temas)
   ========================================================================== */
window.LearningOS = window.LearningOS || {};

(function (ns) {
  const OFFICIAL_LINKS = {
    sena: { label: "SENA Zajuna / Territorium — Gestión de Bases de Datos", url: "https://zajuna.sena.edu.co/" },
    cs50: { label: "CS50's Introduction to Databases with SQL (Harvard)", url: "https://cs50.harvard.edu/sql/" },
    fcc: { label: "freeCodeCamp — Relational Database & Backend", url: "https://www.freecodecamp.org/learn/" },
    gh: { label: "GitHub Skills — Cursos Interactivos Oficiales", url: "https://skills.github.com/" },
    gitdoc: { label: "Pro Git Book — Documentación Oficial de Git", url: "https://git-scm.com/book/es/v2" },
    pg: { label: "PostgreSQL 17 Official Documentation", url: "https://www.postgresql.org/docs/current/" },
    mdn: { label: "MDN Web Docs — JavaScript & Web APIs", url: "https://developer.mozilla.org/es/docs/Web/JavaScript" },
    react: { label: "React Official Documentation (react.dev)", url: "https://es.react.dev/learn" },
    docker: { label: "Docker Official Docs & Guides", url: "https://docs.docker.com/get-started/" },
    py: { label: "Python 3 Official Tutorial", url: "https://docs.python.org/es/3/tutorial/" }
  };

  const GIT_SPECS = [
    ["git-01", "Fundamentos de Git y Configuración Inicial", 40, "Primer paso obligatorio para respaldar y versionar todos tus proyectos desde el día 1.",
     "Git es un sistema de control de versiones distribuido que registra cada cambio en tu código. Maneja tres áreas: Directorio de Trabajo (Working Directory), Área de Preparación (Staging/Index) y Repositorio Local (.git).",
     "git --version\ngit config --global user.name \"Nicolás Acevedo\"\ngit config --global user.email \"tu-correo@ejemplo.com\"\ngit init -b main",
     "Trabajar sin Git guardando carpetas llamadas proyecto_final, proyecto_final_v2, proyecto_bueno.",
     "Si algo falla, no puedes comparar líneas cambiadas ni volver atrás de forma segura.",
     "¿Qué comando inicializa un nuevo repositorio Git local con rama principal 'main'?",
     ["git init -b main", "git start main", "git create repo"], 0,
     "Configura tu identidad global de Git en terminal/VS Code e inicializa un repositorio de práctica."],

    ["git-02", "Commits Atómicos, .gitignore e Historial", 45, "Permite guardar puntos de restauración limpios y evitar subir archivos basura o credenciales.",
     "Cada commit debe representar un cambio lógico completo con un mensaje claro. El archivo .gitignore indica qué carpetas o archivos (como .env, node_modules o respaldos locales) debe ignorar Git.",
     "git status\ngit add index.html js/app.js\ngit commit -m \"feat: agrega guía de botones y deshacer global\"\ngit log --oneline",
     "Ejecutar `git add .` y `git commit -m \"cambios\"` subiendo archivos .env con contraseñas.",
     "Los mensajes genéricos impiden entender el historial y subir secretos expone tus credenciales.",
     "¿Para qué sirve el archivo .gitignore en la raíz de un proyecto?",
     ["Indicar qué archivos o carpetas no deben ser rastreados por Git", "Borrar automáticamente archivos antiguos", "Guardar las contraseñas de GitHub"], 0,
     "Crea un .gitignore adecuado y realiza 3 commits atómicos verificando cada paso con `git status` y `git log --oneline`."],

    ["git-03", "Ramas (Branches) y Fusión (Merge)", 50, "Te permite experimentar con nuevas funciones sin romper la versión estable del proyecto.",
     "Una rama (branch) es un puntero móvil a una línea de desarrollo independiente. Desarrollas una mejora en una rama secundaria (ej. feat/guia-ayuda) y luego la integras en main mediante git merge.",
     "git switch -c feat/nueva-funcion\n# ... realizas commits ...\ngit switch main\ngit merge feat/nueva-funcion",
     "Probar cambios experimentales grandes directamente sobre la rama main en producción.",
     "Si la prueba queda a medias, dejas roto el proyecto principal.",
     "¿Qué comando crea y cambia inmediatamente a una nueva rama en Git moderno?",
     ["git switch -c nombre-rama", "git branch delete nombre-rama", "git merge --new"], 0,
     "Crea una rama `feat/readme`, edita un archivo, haz commit y fusiónala de vuelta en `main`."],

    ["git-04", "Repositorios Remotos en GitHub (Push y Pull)", 50, "Conecta tu código local con la nube para respaldo permanente y visibilidad profesional.",
     "GitHub aloja tus repositorios remotos en la nube. Vinculas tu repositorio local mediante `git remote add origin <URL>`, subes cambios con `git push` y descargas actualizaciones con `git pull`.",
     "git remote add origin https://github.com/acevedoida/mi-proyecto.git\ngit push -u origin main\ngit pull origin main",
     "Hacer `git push --force` sobre ramas compartidas sin revisar cambios remotos.",
     "Sobrescribe el historial remoto y puede destruir commits realizados previamente.",
     "¿Qué hace la bandera `-u` en `git push -u origin main`?",
     ["Vincula la rama local main con origin/main para futuros push/pull directos", "Borra las ramas remotas antiguas", "Comprime el repositorio en ZIP"], 0,
     "Crea un repositorio en GitHub, conéctalo a una carpeta local y sube tus primeros commits."],

    ["git-05", "Deshacer Errores en Git sin Perder Trabajo", 50, "Te da tranquilidad total al programar: cualquier error tiene reversa controlada.",
     "Git ofrece herramientas precisas según el estado del cambio: `git restore <archivo>` descarta cambios no confirmados; `git stash` guarda trabajo temporal sin hacer commit; `git revert <hash>` crea un commit inverso seguro sin reescribir historia pública.",
     "git stash push -m \"trabajo en progreso\"\ngit stash pop\ngit revert HEAD",
     "Usar `git reset --hard` sin revisar qué archivos sin guardar vas a destruir.",
     "`reset --hard` borra permanentemente cambios no confirmados en el directorio de trabajo.",
     "¿Cuál es la forma más segura de deshacer un commit que ya fue subido a GitHub?",
     ["git revert <id-commit>", "git reset --hard HEAD~1 && git push -f", "Borrar la carpeta .git"], 0,
     "Practica guardar cambios temporales con `git stash` y revertir un commit de prueba con `git revert`."],

    ["git-06", "Pull Requests (PR) y Flujo Colaborativo", 45, "Estándar profesional utilizado en equipos de desarrollo y proyectos open-source.",
     "El flujo GitHub Flow consiste en crear una rama, subirla con push, abrir un Pull Request (PR) describiendo los cambios, revisar el diff línea por línea y aprobar el merge hacia main.",
     "git push -u origin feat/mejora-ui\n# Luego en GitHub: Compare & Pull Request -> Review -> Merge",
     "Aprobar Pull Requests sin revisar los archivos modificados (Files changed).",
     "Pueden colarse errores de sintaxis, conflictos o archivos temporales.",
     "¿Qué es un Pull Request en GitHub?",
     ["Una solicitud para revisar y fusionar cambios de una rama hacia otra", "Un comando para descargar Git en Windows", "Una copia privada de la base de datos"], 0,
     "Abre un Pull Request entre dos ramas de uno de tus repositorios en GitHub y complétalo."],

    ["git-07", "Documentación Profesional con README.md", 50, "Convierte tus repositorios en cartas de presentación listas para reclutadores y docentes.",
     "Un buen README.md explica qué problema resuelve el proyecto, qué tecnologías utiliza, cómo instalarlo/ejecutarlo localmente y muestra capturas o arquitectura.",
     "# Nombre del Proyecto\n\n## Descripción\nSistema web...\n\n## Tecnologías\n- HTML5, CSS3, JavaScript\n\n## Ejecución Local\n```bash\npython -m http.server 8080\n```",
     "Dejar repositorios públicos sin README o con solo el título por defecto.",
     "Quien visite tu perfil de GitHub no sabrá qué hace el proyecto ni cómo probarlo.",
     "¿Qué lenguaje de marcado se utiliza para redactar archivos README en GitHub?",
     ["Markdown (.md)", "XML", "LaTeX puro"], 0,
     "Redacta o mejora el README.md de un proyecto incluyendo descripción, stack, estructura y pasos de ejecución."],

    ["git-08", "Despliegue Web Gratuito con GitHub Pages", 55, "Publica tus aplicaciones web (como Learning OS o Rueda Libre) en una URL real accesible desde cualquier dispositivo.",
     "GitHub Pages publica sitios estáticos (HTML, CSS, JS) directamente desde tu rama `main` sin costo de hosting. Cada vez que haces `git push`, la web publicada se actualiza automáticamente.",
     "# 1. Sube index.html en la raíz del repositorio\n# 2. En GitHub: Settings -> Pages -> Source: Deploy from a branch (main / root)\n# 3. Tu sitio queda vivo en https://usuario.github.io/repositorio/",
     "Usar rutas absolutas tipo `C:/Users/Nicolas/proyecto/styles.css` en HTML.",
     "Las rutas locales de Windows fallan en la web; siempre usa rutas relativas como `./css/styles.css`.",
     "¿Por qué deben usarse rutas relativas (`./css/styles.css`) al desplegar en GitHub Pages?",
     ["Porque el sitio se sirve bajo una subruta URL del repositorio y no desde el disco C:", "Porque GitHub no soporta archivos CSS", "Para que cargue sin internet"], 0,
     "Activa GitHub Pages en uno de tus repositorios web y verifica la URL pública desde tu móvil."]
  ];

  // Especificación detallada por tema BD: [id, title, duration, rationale, theory, codeSample, badCode, badReason, quizQ, quizOpts, quizAns, miniProject]
  const DB_SPECS = [
    ["db-01", "¿Qué es una base de datos?", 45, "Base conceptual indispensable antes de modelar tablas o escribir SQL.",
     "Una base de datos es una colección organizada, persistente y estructurada de datos diseñada para almacenarse, consultarse y actualizarse de forma rápida, segura y sin redundancias innecesarias.",
     "-- Ejemplo de estructura lógica de usuarios\nID | Nombre          | Correo\n1  | Nicolás Acevedo | nicolas@ejemplo.com",
     "Guardar clientes en 15 archivos Excel distintos llamados clientes_final_v2.xlsx.",
     "Genera duplicidad de datos, pérdida de integridad y bloqueos cuando dos personas editan al mismo tiempo.",
     "¿Cuál es la ventaja principal de una base de datos frente a archivos planos sueltos?",
     ["Permite integridad, concurrencia y consultas estructuradas eficientes", "No requiere diseño previo ni reglas", "Solo sirve para guardar imágenes"], 0,
     "Lista 5 entidades de datos que maneja una tienda de bicicletas (ej. Clientes, Bicicletas, Ventas, Proveedores, Reparaciones)."],

    ["db-02", "Datos vs información", 40, "Permite distinguir hechos crudos de conocimiento útil para reportes y toma de decisiones.",
     "Un dato es un hecho crudo aislado (ej. '45000', '2026-12-13'). La información surge cuando esos datos se procesan, relacionan y contextualizan para responder preguntas de negocio (ej. 'El total vendido el 13 de diciembre fue $45.000 COP').",
     "-- Dato crudo: 85000\n-- Información: El cliente #14 gastó $85.000 COP en 3 libros este mes.",
     "Almacenar una columna texto 'Vendimos $85.000 el martes' en lugar de separar monto y fecha.",
     "Mezclar contexto y valor impide sumar montos o filtrar por rangos de fechas.",
     "¿Cuál de los siguientes ejemplos representa INFORMACIÓN y no solo un dato crudo?",
     ["Promedio de ventas mensuales por sede en Antioquia: $12.4M", "El número 1045", "La cadena 'Medellín'"], 0,
     "Toma 10 registros crudos de préstamos de libros y redacta 3 indicadores de información útil para el bibliotecario."],

    ["db-03", "SGBD", 50, "Necesario para comprender cómo el motor gestiona transacciones, usuarios y almacenamiento.",
     "Un Sistema Gestor de Bases de Datos (SGBD o DBMS) es el software intermediario entre los usuarios/aplicaciones y los archivos físicos (ej. PostgreSQL, MySQL, SQL Server). Garantiza propiedades ACID (Atomicidad, Consistencia, Aislamiento, Durabilidad).",
     "-- Verificar versión del SGBD PostgreSQL\nSELECT version();",
     "Permitir que la aplicación web abra y modifique archivos internos del disco de PostgreSQL directamente.",
     "Corrompería los bloques de datos y rompería el control transaccional ACID.",
     "¿Qué garantiza la propiedad 'A' (Atomicidad) en un SGBD?",
     ["Que una transacción se ejecuta completa o no se aplica nada", "Que los datos se comprimen en ZIP", "Que solo un usuario puede conectarse"], 0,
     "Compara en una tabla PostgreSQL, MySQL y SQLite según concurrencia, tipos de datos y casos de uso."],

    ["db-04", "Entidades", 50, "Primer bloque estructural del diseño conceptual antes de crear tablas.",
     "Una entidad es un objeto, persona, lugar o evento del mundo real sobre el cual necesitamos guardar datos (ej. Estudiante, Libro, Préstamo). Se dividen en entidades fuertes (existen por sí mismas) y débiles (dependen de otra entidad).",
     "[ENTIDAD: LIBRO]\n- Representa cada obra catalogada en la biblioteca.",
     "Crear una entidad llamada 'ImprimirReportePDF'.",
     "Imprimir un reporte es una acción o proceso de software, no una entidad persistente de datos.",
     "¿Cuál es un ejemplo válido de entidad en un sistema académico del SENA?",
     ["Aprendiz", "HacerClicEnGuardar", "ColorAzulPantalla"], 0,
     "Identifica 6 entidades fuertes y 1 entidad débil para una clínica veterinaria."],

    ["db-05", "Atributos", 50, "Define las propiedades exactas y llaves primarias de cada entidad.",
     "Los atributos son las características que describen a una entidad (ej. para Libro: isbn, titulo, anio_publicacion). Existen atributos simples, compuestos, multivaluados, derivados y la Llave Primaria (PK) que identifica de forma única cada registro.",
     "ENTIDAD: APRENDIZ\n- documento_id (PK)\n- nombres\n- apellidos\n- fecha_nacimiento\n- edad (atributo derivado)",
     "Guardar 'edad' como columna fija sin guardar 'fecha_nacimiento'.",
     "La edad cambia cada año; debe calcularse dinámicamente a partir de fecha_nacimiento.",
     "¿Qué característica debe cumplir obligatoriamente una Llave Primaria (PK)?",
     ["Ser única y nunca nula (NOT NULL)", "Repetirse por cada categoría", "Ser siempre un texto largo"], 0,
     "Define los atributos (marcando PK, obligatorios y derivados) de las entidades Paciente, Médico y Cita."],

    ["db-06", "Relaciones", 55, "Conecta las entidades entre sí para evitar tablas aisladas.",
     "Una relación es la asociación lógica entre dos o más entidades (ej. Un Autor ESCRIBE un Libro; un Cliente REALIZA un Pedido). Se implementan en el modelo relacional mediante Llaves Foráneas (FK).",
     "CLIENTE (cliente_id PK) <--- realiza --- PEDIDO (pedido_id PK, cliente_id FK)",
     "Guardar el nombre y teléfono del cliente dentro de cada fila de la tabla PEDIDO sin relación.",
     "Si el cliente cambia de teléfono, habría que actualizar cientos de pedidos antiguos (anomalía de actualización).",
     "¿Mediante qué mecanismo se materializa una relación en bases de datos relacionales?",
     ["Llave Foránea (Foreign Key)", "Comentario SQL", "Indice de texto completo"], 0,
     "Define los verbos de relación entre: Usuario, Rol, Factura, Producto y Categoría."],

    ["db-07", "Cardinalidad", 60, "Necesaria para el Modelo ER y saber dónde ubicar las llaves foráneas.",
     "La cardinalidad define cuántas instancias de una entidad se asocian con instancias de otra: Uno a Uno (1:1), Uno a Muchos (1:N) y Muchos a Muchos (N:M). En 1:N la FK va en el lado 'Muchos'; en N:M se crea una tabla intermedia.",
     "-- Relación N:M (Estudiante <-> Curso)\nMATRICULA (matricula_id PK, estudiante_id FK, curso_id FK, fecha)",
     "Intentar guardar 'curso_id_1, curso_id_2, curso_id_3' separados por comas en la tabla ESTUDIANTE.",
     "Rompe la atomicidad de columnas y hace imposibles los JOINs y restricciones de integridad.",
     "En una relación 1:N entre Departamento (1) y Empleado (N), ¿dónde se coloca la Llave Foránea?",
     ["En la tabla Empleado (lado N)", "En la tabla Departamento (lado 1)", "En ninguna de las dos"], 0,
     "Determina la cardinalidad exacta (1:1, 1:N, N:M) de 8 pares de entidades de un e-commerce."],

    ["db-08", "Modelo ER", 75, "Plano arquitectónico oficial antes de escribir una sola línea de DDL.",
     "El Modelo Entidad-Relación (ER) representa gráficamente entidades, atributos, llaves primarias/foráneas y cardinalidades (notación Chen o Crow's Foot / Pata de Gallina) para validar reglas de negocio antes de pasar a SQL.",
     "[CLIENTE] 1 ---< [PEDIDO] 1 ---< [DETALLE_PEDIDO] >--- 1 [PRODUCTO]",
     "Pasar directo a crear tablas en PostgreSQL sin validar cardinalidades N:M.",
     "Obliga a rediseñar tablas en producción cuando aparecen casos reales no contemplados.",
     "En notación Crow's Foot (Pata de Gallina), ¿qué indica el símbolo de tres patas abiertas?",
     ["Cardinalidad 'Muchos' (N)", "Llave primaria compuesta", "Tabla eliminada"], 0,
     "Dibuja el Modelo ER completo (con PK, FK y cardinalidades) de una Biblioteca Digital."],

    ["db-09", "Normalización 1FN", 60, "Elimina grupos repetitivos y garantiza valores atómicos en cada celda.",
     "La Primera Forma Normal (1FN) exige que cada columna contenga valores atómicos (indivisibles), no existan listas separadas por comas ni grupos de columnas repetidas (tel1, tel2, tel3), y cada fila tenga llave primaria.",
     "-- Cumple 1FN:\nUSUARIO_TELEFONO (usuario_id FK, telefono PK)",
     "Tabla CLIENTE con columna telefonos = '3001112233, 3109998877'.",
     "Viola 1FN: buscar un número específico requiere patrones lentos y no puede indexarse correctamente.",
     "¿Qué condición viola directamente la Primera Forma Normal (1FN)?",
     ["Guardar múltiples valores separados por comas en una misma celda", "Tener una llave primaria numérica", "Usar nombres de tablas en singular"], 0,
     "Toma una factura desnormalizada con 5 columnas de ítems repetidos y llévala a 1FN."],

    ["db-10", "Normalización 2FN", 65, "Elimina dependencias parciales en tablas con llaves primarias compuestas.",
     "La Segunda Forma Normal (2FN) requiere estar en 1FN y que todo atributo no clave dependa COMPLETAMENTE de toda la llave primaria compuesta, no solo de una parte de ella.",
     "-- Tabla DETALLE_VENTA (venta_id PK, producto_id PK, cantidad, precio_unitario)\n-- nombre_producto depende solo de producto_id -> va en tabla PRODUCTO.",
     "Poner 'nombre_producto' dentro de DETALLE_VENTA cuya PK es (venta_id, producto_id).",
     "nombre_producto depende únicamente de producto_id (dependencia parcial), duplicando el nombre en cada venta.",
     "¿Cuándo puede existir una violación a la 2FN?",
     ["Cuando la tabla tiene una llave primaria compuesta y un atributo depende solo de una parte de ella", "Cuando la tabla tiene solo 2 columnas", "Cuando no hay llaves foráneas"], 0,
     "Normaliza a 2FN una tabla ASIGNACION_PROYECTO(empleado_id, proyecto_id, nombre_empleado, horas)."],

    ["db-11", "Normalización 3FN", 70, "Elimina dependencias transitivas para lograr un diseño relacional limpio.",
     "La Tercera Forma Normal (3FN) exige estar en 2FN y que ningún atributo no clave dependa de otro atributo no clave (dependencia transitiva: A -> B -> C).",
     "-- EMPLEADO (emp_id PK, nombre, ciudad_id FK)\n-- CIUDAD (ciudad_id PK, nombre_ciudad, departamento)",
     "Guardar 'codigo_postal' y 'nombre_ciudad' juntos dentro de EMPLEADO.",
     "nombre_ciudad depende de codigo_postal, no directamente del empleado (dependencia transitiva).",
     "Si en una tabla Producto(id, categoria_id, nombre_categoria), nombre_categoria depende de categoria_id, ¿qué forma normal se viola?",
     ["Tercera Forma Normal (3FN)", "Primera Forma Normal (1FN)", "Ninguna forma normal"], 0,
     "Aplica 1FN, 2FN y 3FN paso a paso a una hoja de cálculo de pedidos de restaurante."],

    ["db-12", "SQL SELECT", 55, "Primera instrucción de consulta para extraer datos de tus tablas normalizadas.",
     "SELECT recupera columnas específicas o calculadas desde una o más tablas usando FROM. Evita SELECT * en producción para optimizar red y memoria.",
     "SELECT titulo, anio_publicacion\nFROM libros;",
     "Usar SELECT * FROM usuarios en tablas con 40 columnas y millones de filas.",
     "Consume ancho de banda innecesario y puede romper aplicaciones si cambia el orden de columnas.",
     "¿Qué cláusula especifica la tabla de origen en una consulta SQL?",
     ["FROM", "WHERE", "INSERT"], 0,
     "Escribe 5 consultas SELECT con alias de columna (AS) sobre una tabla de productos."],

    ["db-13", "INSERT", 45, "Permite poblar tus tablas con registros válidos respetando restricciones.",
     "INSERT INTO agrega nuevas filas a una tabla especificando explícitamente las columnas y los valores correspondientes en el mismo orden.",
     "INSERT INTO autores (nombre, pais)\nVALUES ('Gabriel García Márquez', 'Colombia');",
     "INSERT INTO autores VALUES ('Gabriel García Márquez'); -- omitiendo columnas sin indicar cuáles",
     "Si la tabla tiene 3 columnas y no especificas los nombres de columna, SQL arroja error de conteo.",
     "¿Por qué es buena práctica listar explícitamente los nombres de columnas en un INSERT?",
     ["Evita errores si se agregan nuevas columnas con valores por defecto en el futuro", "Hace que la tabla ocupe menos disco", "Borra duplicados automáticamente"], 0,
     "Inserta 5 autores y 8 libros vinculados mediante sus llaves foráneas."],

    ["db-14", "UPDATE", 50, "Actualiza registros existentes de forma segura y controlada.",
     "UPDATE modifica valores en filas existentes. SIEMPRE debe acompañarse de una cláusula WHERE precisa (idealmente filtrando por PK) para no sobrescribir toda la tabla.",
     "UPDATE libros\nSET disponibles = disponibles - 1\nWHERE libro_id = 10;",
     "UPDATE libros SET disponibles = 0; -- sin cláusula WHERE",
     "Pone en cero el inventario de TODOS los libros de la base de datos irreversiblemente.",
     "¿Qué sucede si ejecutas un UPDATE sin cláusula WHERE?",
     ["Se modifican todas las filas de la tabla", "SQL rechaza la consulta por seguridad por defecto", "Solo se modifica la primera fila"], 0,
     "Actualiza el precio de una categoría aplicando un incremento del 10% usando WHERE."],

    ["db-15", "DELETE", 45, "Elimina registros obsoletos respetando la integridad referencial.",
     "DELETE FROM elimina filas que cumplen la condición WHERE. Si existen registros hijos con FK, el SGBD protegerá la integridad según ON DELETE RESTRICT o CASCADE.",
     "DELETE FROM prestamos\nWHERE estado = 'CANCELADO' AND prestamo_id = 42;",
     "DELETE FROM usuarios; -- olvidando el WHERE",
     "Elimina absolutamente todos los registros de la tabla usuarios.",
     "¿Cuál es la diferencia clave entre DELETE con WHERE y TRUNCATE?",
     ["DELETE elimina filas filtradas registro a registro; TRUNCATE vacía toda la tabla rápidamente", "Son exactamente idénticos", "TRUNCATE solo borra columnas"], 0,
     "Practica eliminación segura verificando primero con SELECT los registros afectados."],

    ["db-16", "WHERE", 55, "Filtra exactamente los registros relevantes mediante operadores lógicos y de comparación.",
     "WHERE filtra filas antes de agrupar o proyectar. Soporta =, <>, >, <, >=, <=, BETWEEN, IN, LIKE/ILIKE y IS NULL (nunca uses = NULL).",
     "SELECT nombre, precio\nFROM productos\nWHERE categoria = 'Redes' AND precio BETWEEN 50000 AND 200000;",
     "SELECT * FROM clientes WHERE telefono = NULL;",
     "En SQL, NULL representa ausencia de valor; comparar con = NULL siempre devuelve desconocido (falso). Debe usarse IS NULL.",
     "¿Cómo se filtran correctamente los registros donde el campo 'fecha_devolucion' está vacío?",
     ["WHERE fecha_devolucion IS NULL", "WHERE fecha_devolucion = NULL", "WHERE fecha_devolucion == ''"], 0,
     "Escribe 6 consultas combinando AND, OR, IN, BETWEEN e IS NOT NULL."],

    ["db-17", "ORDER BY", 45, "Ordena resultados para paginación, rankings y reportes ejecutivos.",
     "ORDER BY ordena el conjunto resultante de forma ascendente (ASC, por defecto) o descendente (DESC), permitiendo múltiples criterios y LIMIT/OFFSET.",
     "SELECT titulo, precio\nFROM libros\nORDER BY precio DESC, titulo ASC\nLIMIT 10;",
     "Asumir que una tabla devuelve registros ordenados por ID sin incluir ORDER BY.",
     "El estándar SQL no garantiza ningún orden de filas sin ORDER BY explícito.",
     "¿En qué posición lógica de la consulta se ejecuta ORDER BY?",
     ["Después de WHERE y GROUP BY", "Antes de FROM", "Antes de filtrar con WHERE"], 0,
     "Crea un Top 5 de productos más costosos y los 5 más económicos usando ORDER BY y LIMIT."],

    ["db-18", "GROUP BY", 65, "Base de la analítica SQL: agrupa filas y calcula métricas con COUNT, SUM, AVG, MIN y MAX.",
     "GROUP BY agrupa filas con valores iguales para aplicar funciones de agregación. Toda columna en el SELECT que no esté dentro de una función agregada debe estar en el GROUP BY. Para filtrar grupos se usa HAVING.",
     "SELECT categoria_id, COUNT(*) AS total_productos, AVG(precio) AS promedio\nFROM productos\nGROUP BY categoria_id\nHAVING COUNT(*) > 3;",
     "SELECT categoria_id, nombre, COUNT(*) FROM productos GROUP BY categoria_id;",
     "'nombre' no está agrupado ni dentro de una función agregada; SQL lanzará error.",
     "¿Qué cláusula se utiliza para filtrar resultados DESPUÉS de aplicar GROUP BY?",
     ["HAVING", "WHERE", "ORDER BY"], 0,
     "Calcula total vendido por mes y por vendedor filtrando ventas mayores a $1.000.000."],

    ["db-19", "JOIN", 80, "Habilidad estrella en entrevistas SQL: combina información de múltiples tablas normalizadas.",
     "JOIN relaciona filas de dos o más tablas mediante sus llaves PK/FK. INNER JOIN devuelve coincidencias en ambas; LEFT JOIN mantiene todos los registros de la tabla izquierda aunque no tengan coincidencia derecha.",
     "SELECT p.prestamo_id, u.nombre, l.titulo\nFROM prestamos p\nINNER JOIN usuarios u ON p.usuario_id = u.usuario_id\nINNER JOIN libros l ON p.libro_id = l.libro_id;",
     "SELECT * FROM prestamos, usuarios; -- producto cartesiano sin condición ON",
     "Genera un CROSS JOIN multiplicando todas las filas (1.000 x 1.000 = 1.000.000 filas erróneas).",
     "¿Qué tipo de JOIN usarías para listar TODOS los clientes, incluso aquellos que nunca han hecho una compra?",
     ["LEFT JOIN desde clientes hacia compras", "INNER JOIN", "CROSS JOIN"], 0,
     "Construye 4 consultas con INNER JOIN y LEFT JOIN sobre Biblioteca Digital (incluyendo libros nunca prestados)."],

    ["db-20", "Subconsultas", 75, "Permite resolver preguntas complejas anidando consultas o usando CTEs (WITH).",
     "Una subconsulta es una consulta dentro de otra (en WHERE, FROM o SELECT). Para mayor legibilidad y mantenimiento en PostgreSQL, se combinan con CTEs (Common Table Expressions usando WITH).",
     "SELECT nombre, precio\nFROM productos\nWHERE precio > (SELECT AVG(precio) FROM productos);",
     "Usar '=' con una subconsulta que devuelve múltiples filas en lugar de 'IN'.",
     "Arroja error: 'more than one row returned by a subquery used as an expression'.",
     "¿Qué operador debes usar en WHERE cuando una subconsulta puede devolver varias filas?",
     ["IN o EXISTS", "= (igual)", "BETWEEN"], 0,
     "Encuentra los clientes cuyo gasto total supera el promedio de gasto de todos los clientes."],

    ["db-21", "PostgreSQL", 75, "SGBD empresarial open-source líder para producción, analítica y backend.",
     "PostgreSQL destaca por su cumplimiento estricto del estándar SQL, tipos avanzados (JSONB, UUID, ARRAY, NUMERIC exacto), concurrencia MVCC y extensibilidad.",
     "CREATE TABLE eventos (\n  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  payload JSONB NOT NULL,\n  creado_en TIMESTAMPTZ DEFAULT NOW()\n);",
     "Usar FLOAT/REAL para almacenar dinero o precios contables.",
     "Los tipos flotantes sufren errores de redondeo binario; para dinero siempre se usa NUMERIC(12,2).",
     "¿Qué tipo de dato en PostgreSQL es el estándar recomendado para valores monetarios exactos?",
     ["NUMERIC(p, s) / DECIMAL", "REAL", "TEXT"], 0,
     "Crea una base de datos en PostgreSQL con tipos SERIAL/UUID, NUMERIC, TIMESTAMPTZ y restricciones CHECK."],

    ["db-22", "Índices", 70, "Acelera consultas de lectura de segundos a milisegundos.",
     "Un índice (por defecto B-Tree en PostgreSQL) es una estructura auxiliar ordenada que evita escaneos secuenciales completos (Seq Scan) en columnas frecuentemente filtradas en WHERE, JOIN u ORDER BY.",
     "CREATE INDEX idx_libros_titulo ON libros(titulo);\nEXPLAIN ANALYZE SELECT * FROM libros WHERE titulo = 'Clean Code';",
     "Crear índices en absolutamente todas las columnas de una tabla con muchas inserciones.",
     "Cada INSERT/UPDATE/DELETE debe actualizar todos los índices, degradando el rendimiento de escritura.",
     "¿Qué comando de PostgreSQL muestra el plan de ejecución real y tiempos de una consulta?",
     ["EXPLAIN ANALYZE", "SHOW PLAN", "DESCRIBE QUERY"], 0,
     "Mide con EXPLAIN ANALYZE una búsqueda antes y después de crear un índice B-Tree."],

    ["db-23", "Roles", 60, "Seguridad y principio de mínimo privilegio en entornos reales.",
     "En PostgreSQL los permisos se gestionan mediante ROLES y usuarios (GRANT / REVOKE). Una aplicación web nunca debe conectarse como superusuario 'postgres', sino con un rol limitado.",
     "CREATE ROLE app_lectura LOGIN PASSWORD 'clave_segura';\nGRANT CONNECT ON DATABASE biblioteca TO app_lectura;\nGRANT SELECT ON ALL TABLES IN SCHEMA public TO app_lectura;",
     "Conectar la API Flask en producción usando el superusuario 'postgres'.",
     "Si ocurre una vulnerabilidad, el atacante tendría control total sobre todo el servidor de bases de datos.",
     "¿Qué sentencia otorga permisos de lectura sobre una tabla a un rol en PostgreSQL?",
     ["GRANT SELECT ON tabla TO rol;", "ALLOW READ tabla FOR rol;", "PERMIT SELECT rol;"], 0,
     "Crea dos roles en PostgreSQL: 'analista_ro' (solo lectura) y 'app_rw' (lectura/escritura sin DROP)."],

    ["db-24", "Backups", 60, "Garantiza recuperación ante desastres y migraciones seguras.",
     "PostgreSQL ofrece pg_dump (respaldo lógico de una base de datos en SQL o formato custom comprimido -Fc) y pg_restore para restaurar de forma selectiva y rápida.",
     "pg_dump -U postgres -Fc -f respaldo_biblioteca.dump biblioteca_db\npg_restore -U postgres -d biblioteca_db respaldo_biblioteca.dump",
     "Copiar la carpeta de datos mientras PostgreSQL está encendido y escribiendo.",
     "Produce un respaldo inconsistente y corrupto.",
     "¿Qué herramienta oficial de PostgreSQL genera respaldos lógicos de una base de datos?",
     ["pg_dump", "pg_copyfile", "sql_export"], 0,
     "Realiza un respaldo comprimido con pg_dump, borra una tabla de prueba y restáurala con pg_restore."],

    ["db-25", "Optimización", 85, "Cierre maestro de la ruta: diagnóstico de cuellos de botella y tuning SQL.",
     "Optimizar consultas implica analizar planes con EXPLAIN ANALYZE, evitar funciones sobre columnas indexadas en WHERE, usar índices compuestos adecuados, paginar con keyset y mantener estadísticas con VACUUM ANALYZE.",
     "-- Sargable (usa índice):\nSELECT * FROM ventas WHERE fecha >= '2026-01-01' AND fecha < '2026-02-01';",
     "WHERE EXTRACT(YEAR FROM fecha) = 2026 -- impide usar el índice normal sobre 'fecha'",
     "Aplicar funciones sobre la columna filtrada obliga a evaluar fila por fila (Seq Scan).",
     "¿Por qué 'WHERE LOWER(email) = ...' puede ignorar un índice estándar sobre 'email'?",
     ["Porque la función transforma la columna y requiere un índice funcional", "Porque PostgreSQL no soporta LOWER()", "Porque email es texto"], 0,
     "Refactoriza 3 consultas lentas eliminando SELECT *, subconsultas correlacionadas innecesarias y filtros no-sargables."]
  ];

  const OTHER_ROUTES_SPECS = [
    // PYTHON (10)
    {
      routeId: "python", title: "Ruta Python", priority: 3,
      desc: "Automatización, lógica de backend, análisis de datos y APIs con Flask.",
      topics: [
        ["py-01", "Variables", 45, "Almacena datos en memoria con tipado dinámico claro.", "En Python las variables vinculan nombres a objetos (int, float, str, bool) sin declarar tipo explícito, siguiendo convención snake_case.", "nombre_curso = 'Bases de Datos'\nhoras_estudio = 2.5\nactivo = True", "1valor = 100 # nombre empieza con número", "Los identificadores en Python no pueden comenzar con dígitos ni usar palabras reservadas.", "¿Cuál nombre de variable sigue PEP 8 en Python?", ["total_ventas_mes", "TotalVentasMes", "2total"], 0, "Crea un script que calcule horas semanales y mensuales de estudio."],
        ["py-02", "Condicionales", 45, "Toma decisiones lógicas sobre reglas de negocio y validaciones.", "Las estructuras if, elif y else evalúan expresiones booleanas usando indentación de 4 espacios.", "if nota >= 3.5:\n    print('Aprobado')\nelse:\n    print('Refuerzo requerido')", "if nota = 5: # asignación en lugar de comparación", "Debe usarse '==' para comparar igualdad, no '='.", "¿Qué operador verifica igualdad en Python?", ["==", "===", ":="], 0, "Valida si un préstamo de libro está vencido o vigente según días transcurridos."],
        ["py-03", "Ciclos", 50, "Itera registros de consultas, filas CSV y listas de datos.", "for recorre iterables (listas, rangos, archivos) y while repite mientras una condición sea verdadera.", "for i in range(1, 6):\n    print(f'Ejercicio #{i}')", "while True:\n    print('Bucle infinito sin break')", "Un while cuya condición nunca cambia bloquea el programa indefinidamente.", "¿Qué función genera una secuencia numérica en un ciclo for?", ["range()", "loop()", "sequence()"], 0, "Procesa una lista de 12 montos de venta y calcula el total y el máximo sin usar sum()."],
        ["py-04", "Funciones", 55, "Encapsula lógica reutilizable y limpia con parámetros y retorno.", "Las funciones se definen con def, reciben argumentos, aplican lógica y devuelven resultados con return.", "def calcular_multa(dias_retraso, tarifa=2000):\n    return max(0, dias_retraso) * tarifa", "def sumar(a, b):\n    print(a + b) # no retorna valor (devuelve None)", "Imprimir en consola no devuelve el dato para reutilizarlo en cálculos posteriores.", "¿Qué devuelve una función en Python si no incluye sentencia return?", ["None", "0", "False"], 0, "Crea un módulo de utilidades para validar correos, ISBN y calcular intereses."],
        ["py-05", "Listas", 50, "Estructura ordenada y mutable esencial para colecciones de registros.", "Las listas almacenan secuencias ordenadas, soportan slicing, append, comprensiones de lista y ordenamiento.", "notas = [4.2, 3.8, 4.9]\naprobadas = [n for n in notas if n >= 4.0]", "lista[10] # IndexError si solo tiene 3 elementos", "Acceder a un índice fuera de rango lanza IndexError.", "¿Qué método agrega un elemento al final de una lista?", ["append()", "push()", "add()"], 0, "Filtra y ordena una lista de registros de estudiantes por calificación."],
        ["py-06", "Diccionarios", 55, "Estructura clave-valor idéntica a filas JSON y registros de BD.", "Los diccionarios (dict) mapean claves únicas a valores con búsqueda O(1), ideales para representar filas de PostgreSQL o payloads JSON.", "libro = {'isbn': '978-013', 'titulo': 'SQL Antipatterns', 'stock': 4}\nprint(libro.get('autor', 'Desconocido'))", "libro['autor'] # KeyError si la clave no existe", "Usar corchetes con clave inexistente lanza KeyError; .get() evita el fallo.", "¿Cuál es la forma segura de leer una clave opcional de un diccionario?", ["diccionario.get('clave', valor_defecto)", "diccionario['clave']", "diccionario.find('clave')"], 0, "Modela un catálogo en memoria usando lista de diccionarios y busca por clave."],
        ["py-07", "Archivos", 60, "Lee y exporta reportes CSV y JSON para análisis de datos.", "El gestor de contexto 'with open(..., encoding=\"utf-8\")' garantiza el cierre automático de archivos CSV y JSON.", "import json\nwith open('datos.json', 'w', encoding='utf-8') as f:\n    json.dump({'ok': True}, f, ensure_ascii=False)", "f = open('datos.txt', 'w')\nf.write('hola') # sin f.close() ni with", "Dejar archivos abiertos puede truncar escritura o agotar descriptores del sistema.", "¿Por qué se recomienda usar 'with open(...)' en Python?", ["Cierra automáticamente el archivo incluso si ocurre una excepción", "Comprime el archivo automáticamente", "Lo convierte a binario"], 0, "Lee un archivo CSV de ventas y genera un resumen JSON con totales por categoría."],
        ["py-08", "POO", 70, "Modela entidades de negocio y repositorios de acceso a datos.", "La Programación Orientada a Objetos organiza estado (atributos) y comportamiento (métodos) en clases con __init__.", "class Libro:\n    def __init__(self, titulo, stock):\n        self.titulo = titulo\n        self.stock = stock", "def prestar(titulo): # olvidar 'self' como primer parámetro de instancia", "Sin 'self', Python lanza TypeError al invocar el método sobre un objeto.", "¿Qué método especial inicializa los atributos de una nueva instancia en Python?", ["__init__", "__start__", "__new_obj__"], 0, "Implementa las clases Libro, Usuario y Biblioteca con métodos de préstamo y devolución."],
        ["py-09", "API", 65, "Consume e integra servicios REST externos mediante HTTP y JSON.", "Las APIs REST intercambian recursos mediante verbos HTTP (GET, POST, PUT, DELETE), códigos de estado (200, 201, 400, 404) y JSON.", "import urllib.request, json\n# Patrón estándar de consulta GET y parseo JSON", "No verificar el código de estado HTTP (404/500) antes de parsear JSON.", "Si el servidor responde HTML de error, parsear JSON fallará con excepción.", "¿Qué código de estado HTTP indica que un recurso fue creado exitosamente?", ["201 Created", "404 Not Found", "500 Internal Server Error"], 0, "Construye un cliente Python que consulte una API pública y guarde resultados filtrados."],
        ["py-10", "Flask", 80, "Construye tu propio backend REST conectado a PostgreSQL.", "Flask es un microframework Python ligero para exponer endpoints REST (@app.route), validar JSON y conectarse a PostgreSQL.", "from flask import Flask, jsonify\napp = Flask(__name__)\n\n@app.get('/api/health')\ndef health():\n    return jsonify({'status': 'ok'})", "Devolver directamente un objeto conexión o cursor en lugar de jsonify().", "Flask solo serializa tipos primitivos, listas y diccionarios a JSON.", "¿Qué función de Flask serializa diccionarios Python a respuestas HTTP JSON?", ["jsonify()", "to_sql()", "render_html()"], 0, "Crea una API REST CRUD para gestionar tareas conectada a PostgreSQL o JSON."]
      ]
    },
    // JAVASCRIPT (10)
    {
      routeId: "javascript", title: "Ruta JavaScript", priority: 4,
      desc: "Interactividad web moderna, manipulación del DOM, asincronía y base para React.",
      topics: [
        ["js-01", "Variables", 40, "Base de memoria y alcance léxico en JavaScript moderno.", "Usa const por defecto para referencias inmutables y let cuando el valor deba reasignarse; evita var por su alcance de función.", "const curso = 'Learning OS';\nlet progreso = 0;", "var total = 10; // hoisting confuso y alcance global/función", "var ignora bloques if/for y puede sobrescribir variables inesperadamente.", "¿Cuál palabra clave debes preferir por defecto en JavaScript moderno?", ["const", "var", "global"], 0, "Declara constantes y variables tipadas lógicamente para el estado de un usuario."],
        ["js-02", "Funciones", 45, "Modulariza eventos, cálculos y transformaciones de datos.", "JavaScript soporta declaraciones de función y funciones flecha (arrow functions) concisas para callbacks.", "const calcularPorcentaje = (done, total) => total ? Math.round((done / total) * 100) : 0;", "const sumar = (a, b) => { a + b }; // llaves sin return devuelve undefined", "En arrow functions con llaves {}, es obligatorio escribir return explícito.", "¿Qué devuelve `const f = x => { x * 2 }; f(4)`?", ["undefined", "8", "4"], 0, "Escribe 5 funciones puras para calcular métricas de estudio y formatear fechas."],
        ["js-03", "Arrays", 55, "Transforma colecciones de registros con map, filter y reduce.", "Los métodos funcionales .filter(), .map() y .reduce() permiten transformar listas de datos sin mutar el array original.", "const pendientes = tareas.filter(t => t.status === 'pending');\nconst titulos = pendientes.map(t => t.title);", "tareas.forEach(t => t.title) // esperando que forEach devuelva un nuevo array", "forEach siempre devuelve undefined; para transformar se usa .map().", "¿Qué método de Array crea un nuevo arreglo solo con los elementos que cumplen una condición?", ["filter()", "forEach()", "push()"], 0, "Filtra ejercicios por dificultad y calcula el total de minutos usando filter y reduce."],
        ["js-04", "Objetos", 50, "Modela entidades y desestructura propiedades limpiamente.", "Los objetos agrupan pares clave-valor y permiten desestructuración y operador spread (...) para actualizaciones inmutables.", "const { title, duration } = tarea;\nconst actualizada = { ...tarea, status: 'completed' };", "Mutar directamente objetos de estado compartidos en interfaces reactivas.", "Dificulta detectar cambios y provoca errores sutiles en React.", "¿Qué operador permite clonar y combinar propiedades de un objeto en ES6?", ["Spread operator (...)", "typeof", "instanceof"], 0, "Modela una entidad Proyecto con métodos de resumen y clonación inmutable."],
        ["js-05", "DOM", 55, "Conecta tu lógica JavaScript con los elementos visuales HTML.", "El DOM representa el documento HTML como árbol de nodos manipulables con querySelector, createElement y classList.", "const panel = document.querySelector('#app');\npanel.classList.toggle('active');", "Usar innerHTML con texto ingresado directamente por el usuario sin sanitizar.", "Expone la aplicación a vulnerabilidades XSS (Cross-Site Scripting).", "¿Qué método moderno selecciona el primer elemento que coincide con un selector CSS?", ["document.querySelector()", "document.getElement()", "document.findCSS()"], 0, "Renderiza dinámicamente una lista de tarjetas de tareas desde un array JS."],
        ["js-06", "Eventos", 50, "Responde a clics, formularios y teclado de forma eficiente.", "addEventListener escucha eventos del usuario; event.preventDefault() evita recargas en formularios y la delegación optimiza listas grandes.", "form.addEventListener('submit', (e) => {\n  e.preventDefault();\n  guardarTarea();\n});", "Asignar 500 listeners individuales dentro de un bucle en lugar de delegar en el contenedor.", "Consume memoria innecesaria y no funciona para elementos agregados dinámicamente.", "¿Qué método evita que un formulario HTML recargue la página al enviarse?", ["event.preventDefault()", "event.stopPage()", "return false en addEventListener"], 0, "Implementa delegación de eventos para marcar, editar y eliminar tareas en una lista."],
        ["js-07", "ES6", 50, "Sintaxis moderna indispensable antes de dar el salto a React.", "ES6+ introduce template literals, destructuring, parámetros por defecto, optional chaining (?.) y módulos import/export.", "const repo = proyecto?.repoUrl ?? 'Sin repositorio';", "Concatenar decenas de cadenas con '+' y saltos de línea manuales.", "Reduce legibilidad y facilita errores de sintaxis en plantillas HTML.", "¿Qué operador devuelve el operando derecho solo cuando el izquierdo es null o undefined?", ["Nullish coalescing (??)", "OR lógico (||)", "AND lógico (&&)"], 0, "Refactoriza un script ES5 antiguo usando template literals, destructuring y ?."],
        ["js-08", "Fetch", 55, "Comunica el frontend con APIs REST en Python/Flask.", "fetch() realiza peticiones HTTP asíncronas y devuelve una Promesa con el objeto Response (donde response.ok valida el éxito HTTP).", "fetch('/api/tareas')\n  .then(res => { if (!res.ok) throw new Error(res.status); return res.json(); })", "Asumir que fetch() rechaza la promesa automáticamente ante un error HTTP 404 o 500.", "fetch() solo rechaza por fallo de red; los códigos 404/500 requieren revisar response.ok.", "¿Cuándo rechaza su promesa la función nativa fetch()?", ["Ante fallos de red o CORS, no en códigos HTTP 404/500", "Siempre que el servidor responda 404", "Cuando el JSON está vacío"], 0, "Crea una función cliente HTTP reutilizable para GET y POST contra una API JSON."],
        ["js-09", "Async Await", 60, "Escribe código asíncrono legible con manejo estructurado de errores.", "async/await es azúcar sintáctico sobre Promesas que permite esperar operaciones asíncronas dentro de bloques try/catch.", "async function cargarDatos() {\n  try {\n    const res = await fetch('/api/stats');\n    return await res.json();\n  } catch (err) { console.error(err); }\n}", "Olvidar 'await' delante de una función async, recibiendo una Promise pendiente.", "Intentar leer propiedades sobre una Promise en lugar del dato resuelto.", "¿Dónde debe usarse la palabra clave 'await'?", ["Dentro de una función marcada como 'async' (o top-level module)", "Dentro de cualquier función síncrona normal", "Únicamente dentro de bucles while"], 0, "Encadena dos llamadas asíncronas con try/catch/finally y estado de carga visual."],
        ["js-10", "Node.js", 60, "Entorno de ejecución JS fuera del navegador y herramientas de build.", "Node.js ejecuta JavaScript en servidor/terminal usando el motor V8 y gestiona paquetes con npm, base para Vite y React.", "node -v\nnpm init -y", "Subir la carpeta node_modules al repositorio de GitHub.", "node_modules contiene miles de archivos pesados; siempre debe ir en .gitignore.", "¿Qué archivo registra las dependencias y scripts de un proyecto Node.js?", ["package.json", "requirements.txt", "composer.json"], 0, "Inicializa un proyecto Node.js con script CLI que lea y valide un archivo JSON."]
      ]
    },
    // REACT (7)
    {
      routeId: "react", title: "Ruta React", priority: 5,
      desc: "Interfaces reactivas basadas en componentes para escalar Learning OS V2.",
      topics: [
        ["rc-01", "Componentes", 50, "Divide la interfaz en piezas reutilizables e independientes.", "En React, un componente es una función que empieza en mayúscula y retorna JSX describiendo la UI.", "function KpiCard({ label, value }) {\n  return <div className='kpi-card'><span>{label}</span><strong>{value}</strong></div>;\n}", "Definir componentes con minúscula como `function kpicard()`.", "React interpreta etiquetas en minúscula como elementos HTML nativos, no componentes.", "¿Qué extensión o sintaxis permite escribir etiquetas tipo HTML dentro de JavaScript en React?", ["JSX", "SQLX", "XML-DOM"], 0, "Diseña los componentes Header, Sidebar y KpiCard para Learning OS."],
        ["rc-02", "Props", 45, "Flujo de datos unidireccional de componentes padre a hijo.", "Las props son argumentos de solo lectura pasados a componentes hijos para personalizar su renderizado.", "<RouteProgress title='Bases de Datos' percent={68} />", "Modificar directamente `props.percent = 100` dentro del componente hijo.", "Las props son inmutables; mutarlas rompe el modelo unidireccional de React.", "¿Cómo fluyen los datos mediante props en React?", ["De componente padre a componente hijo (unidireccional)", "De hijo a padre automáticamente", "Bidireccionalmente como v-model"], 0, "Construye un componente BadgeCard reutilizable que reciba icono, título y estado."],
        ["rc-03", "State", 60, "Memoria reactiva interna que actualiza la vista automáticamente.", "El hook useState crea estado local; al llamar su setter con un nuevo valor inmutable, React re-renderiza el componente.", "const [completed, setCompleted] = useState(false);\n<button onClick={() => setCompleted(prev => !prev)}>Toggle</button>", "Hacer `items.push(nuevo); setItems(items);` mutando el mismo array en memoria.", "Como la referencia en memoria no cambia, React ignora el re-renderizado.", "¿Cómo se debe agregar un elemento a un estado de tipo array en React?", ["setItems(prev => [...prev, nuevoItem])", "items.push(nuevoItem)", "setItems(items.push(nuevoItem))"], 0, "Crea un contador Pomodoro interactivo con useState para minutos y estado activo."],
        ["rc-04", "Hooks", 65, "Sincroniza efectos secundarios, LocalStorage y peticiones API.", "useEffect ejecuta efectos después del renderizado (como guardar en LocalStorage o llamar APIs) controlados por su array de dependencias.", "useEffect(() => {\n  localStorage.setItem('tasks', JSON.stringify(tasks));\n}, [tasks]);", "Actualizar un estado dentro de useEffect sin array de dependencias.", "Provoca un bucle infinito de renderizados hasta bloquear la pestaña.", "¿Qué indica un array de dependencias vacío `[]` en useEffect?", ["Que el efecto se ejecuta solo una vez al montar el componente", "Que el efecto nunca se ejecuta", "Que se ejecuta en cada clic"], 0, "Implementa un custom hook `useLocalStorage(key, initialValue)`."],
        ["rc-05", "Router", 55, "Navegación SPA multi-vista sin recargar el navegador.", "React Router sincroniza la URL del navegador con vistas específicas (<Routes>, <Route>, <Link>, useParams).", "<Route path='/rutas/:routeId' element={<ApprenticeView />} />", "Usar etiquetas `<a href='/rutas'>` tradicionales dentro de una SPA React.", "Recarga toda la aplicación y destruye el estado en memoria.", "¿Qué componente de React Router permite navegar sin recargar la página?", ["<Link to='...'>", "<a href='...'>", "<redirect>"], 0, "Configura rutas para Dashboard, Rutas, Ejercicios y Portafolio con parámetro dinámico."],
        ["rc-06", "API", 65, "Conecta componentes React con tu backend Flask + PostgreSQL.", "Combina useEffect + fetch/async-await manejando tres estados explícitos: loading, error y data.", "if (loading) return <p>Cargando...</p>;\nif (error) return <p>Error: {error}</p>;", "Renderizar `data.map(...)` antes de validar si `data` ya llegó de la API.", "Lanza TypeError: Cannot read properties of null/undefined reading 'map'.", "¿Cuáles son los tres estados esenciales al consumir una API en React?", ["Cargando (loading), Error y Datos (data)", "SQL, CSS y HTML", "Build, Deploy y Test"], 0, "Conecta una vista React a un endpoint JSON de tareas con estado de carga y error."],
        ["rc-07", "Dashboard", 75, "Integra métricas, gráficas y filtros en una interfaz ejecutiva.", "Un Dashboard en React compone tarjetas KPI, filtros controlados y gráficas alimentadas por estado derivado con useMemo.", "const pct = useMemo(() => Math.round((done / total) * 100), [done, total]);", "Duplicar en un segundo useState valores que pueden calcularse directo del estado principal.", "Genera desincronización entre estados derivados.", "¿Qué hook optimiza cálculos derivados costosos entre renderizados?", ["useMemo", "useRef", "useId"], 0, "Ensambla el Dashboard completo de Learning OS en React con filtros por ruta."]
      ]
    },
    // DOCKER (7)
    {
      routeId: "docker", title: "Ruta Docker", priority: 6,
      desc: "Empaquetado reproducible y despliegue profesional de Flask + PostgreSQL.",
      topics: [
        ["dk-01", "Contenedores", 45, "Ejecuta aplicaciones aisladas sin conflictos de dependencias.", "Un contenedor es una instancia ligera y aislada en ejecución que empaqueta código y librerías compartiendo el kernel del sistema operativo.", "docker run --name pg-estudio -e POSTGRES_PASSWORD=secret -p 5432:5432 -d postgres:17", "Confiar en que los datos dentro de un contenedor efímero sobreviven si lo eliminas sin volumen.", "Al ejecutar `docker rm`, el sistema de archivos interno del contenedor desaparece.", "¿Qué diferencia un contenedor de una máquina virtual tradicional?", ["Comparte el kernel del host y arranca en segundos con mínimo consumo", "Emula un BIOS y hardware completo por cada app", "Solo funciona en Windows"], 0, "Levanta un contenedor de PostgreSQL 17 y conéctate mediante psql."],
        ["dk-02", "Imágenes", 45, "Plantillas inmutables por capas para construir entornos.", "Una imagen Docker es una plantilla de solo lectura construida por capas (layers) desde registros como Docker Hub.", "docker pull postgres:17-alpine\ndocker images", "Usar la etiqueta `:latest` en producción sin fijar versión.", "Una actualización mayor inesperada puede romper compatibilidad de tu aplicación.", "¿Qué comando descarga una imagen desde Docker Hub sin iniciar el contenedor?", ["docker pull", "docker push", "docker exec"], 0, "Descarga imágenes oficiales de python:3.12-slim y postgres:17-alpine y compara tamaños."],
        ["dk-03", "Dockerfile", 55, "Automatiza la construcción de tu propia imagen de aplicación.", "Un Dockerfile define instrucciones declarativas (FROM, WORKDIR, COPY, RUN, EXPOSE, CMD) para empaquetar tu API Flask.", "FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nCMD [\"python\", \"app.py\"]", "Copiar todo el proyecto `COPY . .` ANTES de `RUN pip install -r requirements.txt`.", "Invalida la caché de capas cada vez que cambias una línea de código, reinstalando paquetes innecesariamente.", "¿Qué instrucción de Dockerfile establece el directorio de trabajo dentro de la imagen?", ["WORKDIR", "CD", "PATH"], 0, "Escribe un Dockerfile optimizado con caché de capas para una API Flask."],
        ["dk-04", "Volúmenes", 55, "Persistencia real para los datos de PostgreSQL fuera del contenedor.", "Los volúmenes Docker (named volumes) almacenan datos persistentes gestionados por Docker fuera del ciclo de vida del contenedor.", "docker volume create pgdata_learning_os\ndocker run -v pgdata_learning_os:/var/lib/postgresql/data postgres:17", "Ejecutar PostgreSQL en contenedor sin montar `/var/lib/postgresql/data` en un volumen.", "Reiniciar o recrear el contenedor borraría toda la base de datos.", "¿Cuál es la ruta interna donde PostgreSQL guarda sus archivos de datos por defecto?", ["/var/lib/postgresql/data", "/etc/postgres/db", "/tmp/sql"], 0, "Crea un volumen nombrado, inserta tablas, destruye el contenedor y verifica que los datos persisten."],
        ["dk-05", "Redes", 50, "Comunicación privada y resolución DNS interna entre contenedores.", "Las redes bridge personalizadas en Docker permiten que el contenedor `api` se conecte a `db` usando su nombre de servicio como hostname.", "docker network create learning-net\ndocker run --network learning-net --name db postgres:17", "Intentar conectarse desde el contenedor Flask a PostgreSQL usando `localhost`.", "Dentro de un contenedor, `localhost` apunta al propio contenedor Flask, no al contenedor de PostgreSQL.", "¿Cómo se conecta un contenedor Flask a un contenedor PostgreSQL en la misma red Docker?", ["Usando el nombre del contenedor/servicio como host (ej. host='db')", "Usando 127.0.0.1", "Usando la IP pública de Internet"], 0, "Conecta dos contenedores en una red bridge personalizada y prueba ping/conexión."],
        ["dk-06", "Compose", 60, "Orquesta múltiples servicios con un único archivo YAML.", "Docker Compose define servicios, redes, volúmenes y variables de entorno en `docker-compose.yml` iniciando todo con `docker compose up -d`.", "services:\n  db:\n    image: postgres:17-alpine\n    volumes: [pgdata:/var/lib/postgresql/data]", "Hardcodear contraseñas reales en `docker-compose.yml` y subirlo a GitHub público.", "Las credenciales deben inyectarse mediante archivo `.env` excluido en `.gitignore`.", "¿Qué comando levanta todos los servicios definidos en docker-compose.yml en segundo plano?", ["docker compose up -d", "docker build all", "docker start compose"], 0, "Crea un docker-compose.yml con PostgreSQL + pgAdmin listos para desarrollo local."],
        ["dk-07", "Flask + PostgreSQL", 80, "Arquitectura Full Stack profesional lista para portafolio y despliegue.", "Integra contenedor web Flask + contenedor PostgreSQL con healthcheck, variables de entorno y volumen persistente en un stack reproducible.", "depends_on:\n  db:\n    condition: service_healthy", "Arrancar Flask sin esperar a que PostgreSQL termine de inicializar.", "Flask falla al arrancar con 'Connection refused' antes de que PostgreSQL acepte conexiones.", "¿Qué directiva de Docker Compose asegura que la API espere a que PostgreSQL esté listo?", ["depends_on con condition: service_healthy", "sleep 1 en Dockerfile", "links"], 0, "Despliega localmente el stack completo Learning OS V3 (Frontend + Flask API + PostgreSQL) con Docker Compose."]
      ]
    }
  ];

  function buildTopicObject(routeId, routeTitle, idx, spec) {
    const [id, title, duration, rationale, theory, codeSample, badCode, badReason, quizQ, quizOpts, quizAns, miniProject] = spec;
    const refs = [OFFICIAL_LINKS.sena, OFFICIAL_LINKS.cs50, OFFICIAL_LINKS.fcc];
    if (routeId === "git-github") refs.unshift(OFFICIAL_LINKS.gh, OFFICIAL_LINKS.gitdoc);
    if (routeId === "databases") refs.unshift(OFFICIAL_LINKS.pg);
    if (routeId === "python") refs.unshift(OFFICIAL_LINKS.py);
    if (routeId === "javascript") refs.unshift(OFFICIAL_LINKS.mdn);
    if (routeId === "react") refs.unshift(OFFICIAL_LINKS.react);
    if (routeId === "docker") refs.unshift(OFFICIAL_LINKS.docker);

    return {
      id,
      routeId,
      routeTitle,
      order: idx + 1,
      title,
      duration,
      rationale,
      theory,
      resources: [
        { type: "Documentación Oficial", title: refs[0].label, url: refs[0].url },
        { type: "Curso / Referencia", title: refs[1].label, url: refs[1].url },
        { type: "Práctica Gratuita", title: refs[2].label, url: refs[2].url },
        { type: "GitHub / Hands-on", title: OFFICIAL_LINKS.gh.label, url: OFFICIAL_LINKS.gh.url }
      ],
      exercises: [
        {
          level: "Básico",
          prompt: `Aplica los fundamentos de "${title}" construyendo un ejemplo mínimo funcional aplicable a tus proyectos de desarrollo.`,
          hint: `Revisa la sintaxis base de ${title} y asegúrate de identificar claramente entradas, reglas y salida esperada.`,
          steps: [
            `Paso 1: Identifica el objetivo principal de aplicar ${title}.`,
            `Paso 2: Estructura el bloque base siguiendo el patrón estándar mostrado en la teoría.`,
            `Paso 3: Verifica que no existan ambigüedades ni errores de sintaxis.`,
            `Solución Final:\n${codeSample}`
          ]
        },
        {
          level: "Intermedio",
          prompt: `Resuelve un caso con restricciones reales usando "${title}" para evitar inconsistencias o fallos en producción.`,
          hint: `Piensa en qué ocurre cuando hay conflictos, datos nulos o múltiples cambios relacionados.`,
          steps: [
            `Paso 1: Analiza los casos borde o posibles errores operativos.`,
            `Paso 2: Aplica las reglas y buenas prácticas propias de ${title}.`,
            `Paso 3: Valida el comportamiento con una prueba controlada.`,
            `Solución Final:\n// Implementación validada para ${title}\n${codeSample}`
          ]
        },
        {
          level: "Avanzado",
          prompt: `Optimiza y audita una implementación existente de "${title}" pensando en escalabilidad y mantenimiento profesional.`,
          hint: `Compara el enfoque ingenuo frente a las buenas prácticas documentadas en ${refs[0].label}.`,
          steps: [
            `Paso 1: Detecta cuellos de botella o deuda técnica en la solución inicial.`,
            `Paso 2: Refactoriza aplicando estándares profesionales de ${title}.`,
            `Paso 3: Documenta el porqué técnico de la decisión para tu portafolio GitHub.`,
            `Solución Final:\n// Versión optimizada de ${title}\n${codeSample}`
          ]
        }
      ],
      commonError: {
        wrongExample: badCode,
        explanation: badReason
      },
      quiz: {
        question: quizQ,
        options: quizOpts,
        correctIndex: quizAns
      },
      miniProject
    };
  }

  const ROUTES = [
    {
      id: "git-github",
      title: "Git & GitHub (Inicial)",
      priority: 1,
      description: "Etapa inicial obligatoria: control de versiones, ramas, pull requests, documentación y despliegue en GitHub Pages.",
      topics: GIT_SPECS.map((s, i) => buildTopicObject("git-github", "Git & GitHub (Inicial)", i, s))
    },
    {
      id: "databases",
      title: "Bases de Datos (Principal)",
      priority: 2,
      description: "Ruta troncal SENA: fundamentos conceptuales, Modelado ER, Normalización (1FN-3FN), SQL completo y PostgreSQL.",
      topics: DB_SPECS.map((s, i) => buildTopicObject("databases", "Bases de Datos (Principal)", i, s))
    },
    ...OTHER_ROUTES_SPECS.map(r => ({
      id: r.routeId,
      title: r.title,
      priority: r.priority,
      description: r.desc,
      topics: r.topics.map((s, i) => buildTopicObject(r.routeId, r.title, i, s))
    }))
  ];

  ns.CurriculumData = {
    ROUTES,
    OFFICIAL_LINKS,
    getAllTopics() {
      return ROUTES.flatMap(r => r.topics);
    },
    getTopicById(id) {
      return this.getAllTopics().find(t => t.id === id);
    }
  };
})(window.LearningOS);