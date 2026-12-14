/* ==========================================================================
   LEARNING OS — BANCO DE 300 EJERCICIOS PRÁCTICOS GRADUADOS
   100 Bases de Datos | 50 SQL | 50 PostgreSQL | 50 Python | 50 JavaScript
   Cada ejercicio incluye: Enunciado, Pista, Solución, Paso a paso y Error común
   ========================================================================== */
window.LearningOS = window.LearningOS || {};

(function (ns) {
  const DOMAINS = [
    { name: "Biblioteca Digital", e1: "libros", e2: "prestamos", e3: "usuarios", fk: "libro_id", col: "titulo", num: "dias_prestamo" },
    { name: "Sistema de Inventario", e1: "productos", e2: "movimientos", e3: "proveedores", fk: "producto_id", col: "sku", num: "stock_actual" },
    { name: "Analítica Comercial", e1: "ventas", e2: "detalle_ventas", e3: "clientes", fk: "venta_id", col: "canal", num: "monto_total" },
    { name: "ERP Lite Empresarial", e1: "empleados", e2: "ordenes_compra", e3: "departamentos", fk: "empleado_id", col: "cargo", num: "presupuesto" },
    { name: "Plataforma Académica SENA", e1: "aprendices", e2: "evidencias", e3: "fichas", fk: "aprendiz_id", col: "programa", num: "calificacion" },
    { name: "Clínica Salud Integral", e1: "pacientes", e2: "citas_medicas", e3: "medicos", fk: "paciente_id", col: "especialidad", num: "costo_consulta" },
    { name: "Logística y Transporte", e1: "envios", e2: "rutas_entrega", e3: "vehiculos", fk: "envio_id", col: "ciudad_destino", num: "peso_kg" },
    { name: "Tienda de Bicicletas Rueda Libre", e1: "bicicletas", e2: "reparaciones", e3: "mecanicos", fk: "bicicleta_id", col: "marca", num: "precio_cop" },
    { name: "Fintech Pagos Medellín", e1: "cuentas", e2: "transacciones", e3: "comercios", fk: "cuenta_id", col: "moneda", num: "saldo" },
    { name: "Streaming Educativo", e1: "cursos", e2: "inscripciones", e3: "instructores", fk: "curso_id", col: "categoria", num: "duracion_min" }
  ];

  const DB_TEMPLATES = [
    {
      topic: "Identificación de Entidades y Atributos",
      diff: "Básico",
      stmt: (d, i) => `[BD-${i}] En el contexto "${d.name}", identifica las entidades principales (${d.e1}, ${d.e2}, ${d.e3}), define sus llaves primarias (PK) y clasifica 3 atributos de ${d.e1} (simple, obligatorio y derivado).`,
      hint: (d) => `Recuerda que la PK de ${d.e1} debe ser única e inmutable, y un atributo derivado se calcula a partir de otro dato almacenado.`,
      sol: (d) => `ENTIDAD: ${d.e1.toUpperCase()}\n- ${d.fk} (PK, entero autoincremental / UUID)\n- ${d.col} (VARCHAR, NOT NULL)\n- ${d.num} (NUMERIC, NOT NULL)\n- fecha_registro (DATE, NOT NULL)\n- dias_antiguedad (Derivado: CURRENT_DATE - fecha_registro)`,
      steps: (d) => [
        `Paso 1: Separar sustantivos persistentes (${d.e1}, ${d.e2}, ${d.e3}) de acciones de interfaz.`,
        `Paso 2: Asignar una clave primaria artificial o natural estable (${d.fk}).`,
        `Paso 3: Marcar restricciones NOT NULL en atributos críticos como ${d.col}.`
      ],
      err: (d) => ({
        bad: `Guardar "${d.e1}_info_completa" en una sola columna de texto libre.`,
        why: `Impide indexar, validar tipos de datos y relacionar ${d.e1} con ${d.e2}.`
      })
    },
    {
      topic: "Cardinalidad y Llaves Foráneas",
      diff: "Básico",
      stmt: (d, i) => `[BD-${i}] Para "${d.name}", determina la cardinalidad entre ${d.e1} y ${d.e2}, y especifica exactamente en qué tabla va la Llave Foránea (FK) y su regla ON DELETE.`,
      hint: (d) => `Pregúntate: ¿Un registro de ${d.e1} puede tener muchos registros en ${d.e2}? La FK siempre viaja al lado 'Muchos' (N).`,
      sol: (d) => `Cardinalidad: ${d.e1.toUpperCase()} (1) ---> (N) ${d.e2.toUpperCase()}\nUbicación FK: En tabla ${d.e2} -> columna ${d.fk} REFERENCES ${d.e1}(${d.fk}) ON DELETE RESTRICT.`,
      steps: (d) => [
        `Paso 1: Evaluar participación en ambos sentidos (1 a N).`,
        `Paso 2: Ubicar ${d.fk} dentro de la tabla hija ${d.e2}.`,
        `Paso 3: Proteger historial histórico usando ON DELETE RESTRICT en lugar de CASCADE.`
      ],
      err: (d) => ({
        bad: `Agregar columna ${d.e2}_id dentro de la tabla padre ${d.e1}.`,
        why: `Limitaría a cada registro de ${d.e1} a tener un único elemento en ${d.e2}.`
      })
    },
    {
      topic: "Normalización 1FN y 2FN",
      diff: "Intermedio",
      stmt: (d, i) => `[BD-${i}] Audita una tabla desnormalizada en "${d.name}" donde ${d.e2} guarda "${d.col}_1, ${d.col}_2" y repite datos descriptivos de ${d.e1}. Aplica 1FN y 2FN.`,
      hint: (d) => `Elimina listas separadas por comas (1FN) y mueve atributos que dependan solo de ${d.fk} hacia ${d.e1} (2FN).`,
      sol: (d) => `-- 1FN + 2FN aplicados:\n${d.e1}(${d.fk} PK, ${d.col}, ${d.num})\n${d.e2}(id PK, ${d.fk} FK, fecha, estado)`,
      steps: (d) => [
        `Paso 1: Convertir columnas repetidas o listas en filas independientes (1FN).`,
        `Paso 2: Identificar dependencias parciales respecto a llaves compuestas.`,
        `Paso 3: Extraer los atributos propios de ${d.e1} a su tabla maestra (2FN).`
      ],
      err: (d) => ({
        bad: `Mantener ${d.col} duplicado dentro de cada fila de ${d.e2} "para ahorrar un JOIN".`,
        why: `Causa anomalías de actualización: si cambia ${d.col} en ${d.e1}, quedan registros inconsistentes.`
      })
    },
    {
      topic: "Normalización 3FN y Relaciones N:M",
      diff: "Avanzado",
      stmt: (d, i) => `[BD-${i}] Diseña el esquema en Tercera Forma Normal (3FN) para vincular ${d.e1} y ${d.e3} en "${d.name}" mediante una tabla asociativa con atributos propios de la relación.`,
      hint: (d) => `Toda relación N:M requiere una tabla intermedia cuya PK sea compuesta por ambas FKs o un ID subrogado con restricción UNIQUE.`,
      sol: (d) => `CREATE TABLE ${d.e1}_${d.e3} (\n  ${d.fk} INT REFERENCES ${d.e1}(${d.fk}),\n  ${d.e3}_id INT REFERENCES ${d.e3}(${d.e3}_id),\n  fecha_asignacion DATE NOT NULL DEFAULT CURRENT_DATE,\n  PRIMARY KEY (${d.fk}, ${d.e3}_id)\n);`,
      steps: (d) => [
        `Paso 1: Verificar que no existan dependencias transitivas entre columnas no clave (3FN).`,
        `Paso 2: Crear tabla puente ${d.e1}_${d.e3}.`,
        `Paso 3: Definir PRIMARY KEY compuesta para impedir duplicados de asignación.`
      ],
      err: (d) => ({
        bad: `Crear dos relaciones 1:N circulares sin tabla intermedia.`,
        why: `Genera ciclos de referencia imposibles de insertar sin desactivar restricciones.`
      })
    }
  ];

  const SQL_TEMPLATES = [
    {
      topic: "SELECT, WHERE y ORDER BY",
      diff: "Básico",
      stmt: (d, i) => `[SQL-${i}] En "${d.name}", consulta el ${d.col} y ${d.num} de ${d.e1} donde ${d.num} sea mayor a 50 y no sea nulo, ordenado de mayor a menor.`,
      hint: (d) => `Combina WHERE ${d.num} > 50 AND ${d.num} IS NOT NULL con ORDER BY ${d.num} DESC.`,
      sol: (d) => `SELECT ${d.fk}, ${d.col}, ${d.num}\nFROM ${d.e1}\nWHERE ${d.num} > 50\n  AND ${d.num} IS NOT NULL\nORDER BY ${d.num} DESC;`,
      steps: (d) => [
        `Paso 1: Proyectar únicamente las columnas necesarias en SELECT.`,
        `Paso 2: Filtrar filas válidas con WHERE y IS NOT NULL.`,
        `Paso 3: Ordenar descendentemente con ORDER BY ${d.num} DESC.`
      ],
      err: (d) => ({
        bad: `SELECT * FROM ${d.e1} WHERE ${d.num} != NULL ORDER BY ${d.num};`,
        why: `!= NULL no funciona en SQL estándar y el orden por defecto es ASC en lugar de DESC.`
      })
    },
    {
      topic: "GROUP BY y HAVING",
      diff: "Intermedio",
      stmt: (d, i) => `[SQL-${i}] Agrupa los registros de ${d.e1} por ${d.col} en "${d.name}", calcula el conteo y el promedio de ${d.num}, mostrando solo grupos con más de 2 registros.`,
      hint: (d) => `Usa COUNT(*) y AVG(${d.num}) junto con GROUP BY ${d.col} y HAVING COUNT(*) > 2.`,
      sol: (d) => `SELECT ${d.col},\n       COUNT(*) AS total_registros,\n       ROUND(AVG(${d.num}), 2) AS promedio_valor\nFROM ${d.e1}\nGROUP BY ${d.col}\nHAVING COUNT(*) > 2\nORDER BY total_registros DESC;`,
      steps: (d) => [
        `Paso 1: Definir dimensión de agrupación (${d.col}).`,
        `Paso 2: Aplicar agregaciones COUNT y AVG.`,
        `Paso 3: Filtrar grupos agregados mediante HAVING (nunca WHERE).`
      ],
      err: (d) => ({
        bad: `SELECT ${d.col}, COUNT(*) FROM ${d.e1} WHERE COUNT(*) > 2 GROUP BY ${d.col};`,
        why: `WHERE se ejecuta antes de agrupar; las funciones agregadas solo se filtran en HAVING.`
      })
    },
    {
      topic: "INNER JOIN, LEFT JOIN y Subconsultas",
      diff: "Avanzado",
      stmt: (d, i) => `[SQL-${i}] Lista todos los registros de ${d.e1} junto con la cantidad de registros asociados en ${d.e2} (incluyendo aquellos con 0 asociaciones) cuyo ${d.num} supere el promedio general.`,
      hint: (d) => `Usa LEFT JOIN desde ${d.e1} hacia ${d.e2}, agrupa por PK y compara ${d.num} contra una subconsulta escalar (SELECT AVG(${d.num}) FROM ${d.e1}).`,
      sol: (d) => `SELECT a.${d.fk}, a.${d.col}, a.${d.num}, COUNT(b.id) AS total_asociados\nFROM ${d.e1} a\nLEFT JOIN ${d.e2} b ON a.${d.fk} = b.${d.fk}\nWHERE a.${d.num} > (SELECT AVG(${d.num}) FROM ${d.e1})\nGROUP BY a.${d.fk}, a.${d.col}, a.${d.num}\nORDER BY total_asociados DESC;`,
      steps: (d) => [
        `Paso 1: Usar LEFT JOIN para conservar filas de ${d.e1} sin coincidencias en ${d.e2}.`,
        `Paso 2: Filtrar sobre el promedio global mediante subconsulta en WHERE.`,
        `Paso 3: Contar por columna no nula de la tabla derecha COUNT(b.id).`
      ],
      err: (d) => ({
        bad: `Usar COUNT(*) con LEFT JOIN esperando que los sin coincidencia den 0.`,
        why: `COUNT(*) cuenta la fila nula generada por LEFT JOIN y devolvería 1 en vez de 0.`
      })
    }
  ];

  const PG_TEMPLATES = [
    {
      topic: "DDL PostgreSQL, Tipos Exactos y Constraints",
      diff: "Básico",
      stmt: (d, i) => `[PG-${i}] Crea la tabla "${d.e1}" en PostgreSQL usando SERIAL/IDENTITY, tipos estrictos (VARCHAR, NUMERIC(12,2), TIMESTAMPTZ) y restricción CHECK sobre ${d.num} >= 0.`,
      hint: (d) => `Usa GENERATED ALWAYS AS IDENTITY y CHECK (${d.num} >= 0) para proteger integridad a nivel de motor.`,
      sol: (d) => `CREATE TABLE ${d.e1} (\n  ${d.fk} INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  ${d.col} VARCHAR(120) NOT NULL,\n  ${d.num} NUMERIC(12,2) NOT NULL CHECK (${d.num} >= 0),\n  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()\n);`,
      steps: (d) => [
        `Paso 1: Preferir GENERATED ALWAYS AS IDENTITY sobre SERIAL antiguo.`,
        `Paso 2: Usar NUMERIC(12,2) para exactitud decimal sin redondeo flotante.`,
        `Paso 3: Agregar CHECK (${d.num} >= 0) como defensa en profundidad.`
      ],
      err: (d) => ({
        bad: `Usar MONEY o FLOAT8 para cálculos financieros y fechas sin zona horaria.`,
        why: `FLOAT8 pierde precisión decimal y TIMESTAMP sin TZ causa desfases entre servidores.`
      })
    },
    {
      topic: "Índices B-Tree, JSONB y EXPLAIN ANALYZE",
      diff: "Intermedio",
      stmt: (d, i) => `[PG-${i}] Optimiza las búsquedas por ${d.col} en la tabla ${d.e1} creando un índice B-Tree y verifica con EXPLAIN ANALYZE que PostgreSQL deje de hacer Seq Scan.`,
      hint: (d) => `Usa CREATE INDEX CONCURRENTLY si es producción o CREATE INDEX idx_${d.e1}_${d.col} ON ${d.e1}(${d.col});`,
      sol: (d) => `CREATE INDEX idx_${d.e1}_${d.col} ON ${d.e1}(${d.col});\nANALYZE ${d.e1};\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT ${d.fk}, ${d.num} FROM ${d.e1} WHERE ${d.col} = 'VALOR_TEST';`,
      steps: (d) => [
        `Paso 1: Crear índice B-Tree sobre la columna de filtrado frecuente (${d.col}).`,
        `Paso 2: Actualizar estadísticas del planificador con ANALYZE.`,
        `Paso 3: Confirmar Index Scan / Bitmap Index Scan en EXPLAIN ANALYZE.`
      ],
      err: (d) => ({
        bad: `Aplicar LOWER(${d.col}) en el WHERE sin crear un índice funcional.`,
        why: `El planificador descartará el índice estándar y recorrerá toda la tabla.`
      })
    },
    {
      topic: "Roles, Transacciones ACID y Backups pg_dump",
      diff: "Avanzado",
      stmt: (d, i) => `[PG-${i}] Configura un rol de aplicación con mínimo privilegio sobre ${d.e1} y ${d.e2} (solo SELECT, INSERT, UPDATE) y escribe el comando pg_dump para respaldar el esquema.`,
      hint: (d) => `Recuerda revocar privilegios públicos innecesarios y otorgar USAGE sobre el esquema public.`,
      sol: (d) => `BEGIN;\nCREATE ROLE app_${d.e1}_rw LOGIN PASSWORD 'CambiarClave2026!';\nGRANT USAGE ON SCHEMA public TO app_${d.e1}_rw;\nGRANT SELECT, INSERT, UPDATE ON ${d.e1}, ${d.e2} TO app_${d.e1}_rw;\nCOMMIT;\n-- Terminal:\n-- pg_dump -U postgres -Fc -t ${d.e1} -t ${d.e2} -f backup_${d.e1}.dump app_db`,
      steps: (d) => [
        `Paso 1: Ejecutar cambios de permisos dentro de una transacción BEGIN/COMMIT.`,
        `Paso 2: Omitir DELETE y DROP para proteger datos críticos.`,
        `Paso 3: Generar respaldo binario comprimido (-Fc) con pg_dump.`
      ],
      err: (d) => ({
        bad: `Dar atributo SUPERUSER al rol usado por la API web.`,
        why: `Rompe el aislamiento de seguridad y expone toda la instancia PostgreSQL.`
      })
    }
  ];

  const PY_TEMPLATES = [
    {
      topic: "Estructuras de Datos y Comprensiones",
      diff: "Básico",
      stmt: (d, i) => `[PY-${i}] Dada una lista de diccionarios representando registros de "${d.e1}" en "${d.name}", filtra en Python aquellos con ${d.num} > 100 y calcula la suma total.`,
      hint: (d) => `Usa una list comprehension o función generadora dentro de sum() con .get('${d.num}', 0).`,
      sol: (d) => `registros = [{'${d.col}': 'A', '${d.num}': 150}, {'${d.col}': 'B', '${d.num}': 80}]\nfiltrados = [r for r in registros if r.get('${d.num}', 0) > 100]\ntotal = sum(r['${d.num}'] for r in filtrados)\nprint(f'Total filtrado: {total}')`,
      steps: (d) => [
        `Paso 1: Acceder de forma segura con .get() para evitar KeyError.`,
        `Paso 2: Filtrar con comprensión de lista legible.`,
        `Paso 3: Agregar con sum() en una sola pasada O(n).`
      ],
      err: (d) => ({
        bad: `Modificar una lista mientras la recorres con un ciclo for tradicional.`,
        why: `Salta elementos al desplazarse los índices internos.`
      })
    },
    {
      topic: "Archivos JSON/CSV y Manejo de Excepciones",
      diff: "Intermedio",
      stmt: (d, i) => `[PY-${i}] Escribe una función Python que exporte los registros válidos de "${d.e1}" a un archivo JSON UTF-8 manejando errores de entrada/salida (OSError).`,
      hint: (d) => `Usa 'with open(ruta, "w", encoding="utf-8") as f:' junto con json.dump(..., indent=2, ensure_ascii=False).`,
      sol: (d) => `import json\n\ndef exportar_${d.e1}(ruta: str, datos: list[dict]) -> bool:\n    try:\n        with open(ruta, 'w', encoding='utf-8') as f:\n            json.dump(datos, f, indent=2, ensure_ascii=False)\n        return True\n    except OSError as err:\n        print(f'Error de archivo: {err}')\n        return False`,
      steps: (d) => [
        `Paso 1: Especificar encoding='utf-8' y ensure_ascii=False para tildes y eñes.`,
        `Paso 2: Encapsular con gestor de contexto 'with'.`,
        `Paso 3: Capturar OSError específico en lugar de un except genérico.`
      ],
      err: (d) => ({
        bad: `Usar 'except:' vacío ocultando cualquier error de programación.`,
        why: `Silencia fallos reales y dificulta depurar problemas de permisos o rutas.`
      })
    },
    {
      topic: "POO y Endpoint REST con Flask",
      diff: "Avanzado",
      stmt: (d, i) => `[PY-${i}] Implementa un endpoint Flask POST /api/${d.e1} que valide los campos obligatorios (${d.col}, ${d.num}) y retorne JSON con código HTTP 201 o 400.`,
      hint: (d) => `Usa request.get_json(silent=True) y valida que ${d.num} sea numérico positivo antes de responder.`,
      sol: (d) => `from flask import Flask, request, jsonify\napp = Flask(__name__)\n\n@app.post('/api/${d.e1}')\ndef crear_${d.e1}():\n    data = request.get_json(silent=True) or {}\n    if not data.get('${d.col}') or data.get('${d.num}', -1) < 0:\n        return jsonify({'error': 'Datos inválidos'}), 400\n    return jsonify({'creado': data}), 201`,
      steps: (d) => [
        `Paso 1: Parsear JSON de forma segura con silent=True.`,
        `Paso 2: Validar reglas de negocio antes de tocar la base de datos.`,
        `Paso 3: Retornar código semántico 400 ante entrada inválida y 201 al crear.`
      ],
      err: (d) => ({
        bad: `Devolver siempre HTTP 200 incluso cuando faltan datos obligatorios.`,
        why: `Confunde al frontend y viola el contrato estándar REST.`
      })
    }
  ];

  const JS_TEMPLATES = [
    {
      topic: "Arrays Modernos (filter, map, reduce)",
      diff: "Básico",
      stmt: (d, i) => `[JS-${i}] Dado un arreglo de objetos "${d.e1}" en "${d.name}", obtén los nombres (${d.col}) en mayúsculas de aquellos con ${d.num} >= 10 usando encadenamiento funcional.`,
      hint: (d) => `Encadena .filter(item => item.${d.num} >= 10).map(item => item.${d.col}.toUpperCase()).`,
      sol: (d) => `const resultado = items\n  .filter(item => Number(item.${d.num}) >= 10)\n  .map(item => String(item.${d.col}).toUpperCase());`,
      steps: (d) => [
        `Paso 1: Filtrar sin mutar el arreglo original usando .filter().`,
        `Paso 2: Transformar cada elemento con .map().`,
        `Paso 3: Convertir explícitamente tipos para evitar fallos con null.`
      ],
      err: (d) => ({
        bad: `Usar .map() cuando se quiere eliminar elementos (dejando valores undefined).`,
        why: `.map() siempre conserva la misma longitud del arreglo original.`
      })
    },
    {
      topic: "Manipulación del DOM y Eventos Seguros",
      diff: "Intermedio",
      stmt: (d, i) => `[JS-${i}] Renderiza una tarjeta segura en el DOM para un registro de "${d.e1}" usando createElement y textContent (sin innerHTML inseguro) y escucha un clic de acción.`,
      hint: (d) => `textContent escapa automáticamente cualquier etiqueta HTML ingresada por el usuario.`,
      sol: (d) => `function crearTarjeta(registro) {\n  const div = document.createElement('div');\n  div.className = 'card';\n  const h4 = document.createElement('h4');\n  h4.textContent = registro.${d.col};\n  div.appendChild(h4);\n  return div;\n}`,
      steps: (d) => [
        `Paso 1: Crear nodos mediante document.createElement.`,
        `Paso 2: Asignar datos externos mediante textContent para prevenir XSS.`,
        `Paso 3: Insertar el nodo armado en el contenedor padre.`
      ],
      err: (d) => ({
        bad: `Inyectar inputs de usuario con container.innerHTML += userInput.`,
        why: `Permite ejecución de scripts maliciosos (XSS) y destruye listeners previos.`
      })
    },
    {
      topic: "Fetch API y Async/Await con Manejo de Errores",
      diff: "Avanzado",
      stmt: (d, i) => `[JS-${i}] Implementa una función asíncrona obtener${d.e1}() que consuma GET /api/${d.e1}, valide response.ok y capture errores de red o HTTP con try/catch.`,
      hint: (d) => `Lanza un Error manual si !response.ok antes de llamar await response.json().`,
      sol: (d) => `async function obtenerRegistros() {\n  try {\n    const res = await fetch('/api/${d.e1}');\n    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);\n    return await res.json();\n  } catch (error) {\n    console.error('Fallo al consultar API:', error.message);\n    return [];\n  }\n}`,
      steps: (d) => [
        `Paso 1: Esperar la respuesta HTTP con await fetch().`,
        `Paso 2: Comprobar res.ok para detectar errores 404 o 500.`,
        `Paso 3: Devolver un fallback controlado ([]) en catch para no romper la UI.`
      ],
      err: (d) => ({
        bad: `Olvidar 'await' delante de res.json().`,
        why: `Devuelve una Promise sin resolver en lugar de los datos JSON.`
      })
    }
  ];

  function generateCategory(category, count, templates) {
    const list = [];
    for (let i = 1; i <= count; i++) {
      const domain = DOMAINS[(i - 1) % DOMAINS.length];
      const tpl = templates[(i - 1) % templates.length];
      list.push({
        id: `${category.toLowerCase().replace(/\s+/g, "-")}-${String(i).padStart(3, "0")}`,
        category,
        topic: tpl.topic,
        difficulty: tpl.diff,
        statement: tpl.stmt(domain, i),
        hint: tpl.hint(domain),
        solution: tpl.sol(domain),
        stepByStep: tpl.steps(domain),
        commonError: tpl.err(domain)
      });
    }
    return list;
  }

  const ALL_EXERCISES = [
    ...generateCategory("Bases de Datos", 100, DB_TEMPLATES),
    ...generateCategory("SQL", 50, SQL_TEMPLATES),
    ...generateCategory("PostgreSQL", 50, PG_TEMPLATES),
    ...generateCategory("Python", 50, PY_TEMPLATES),
    ...generateCategory("JavaScript", 50, JS_TEMPLATES)
  ];

  ns.ExercisesData = {
    ALL_EXERCISES,
    getById(id) {
      return ALL_EXERCISES.find(e => e.id === id);
    }
  };
})(window.LearningOS);
