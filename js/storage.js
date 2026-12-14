/* ==========================================================================
   LEARNING OS — HYBRID PERSISTENCE LAYER (LocalStorage + IndexedDB Snapshot)
   Diseñado bajo Repository Pattern para migrar fácilmente a Flask + PostgreSQL
   ========================================================================== */
window.LearningOS = window.LearningOS || {};

(function (ns) {
  const STORAGE_KEY = "learning_os_nicolas_v1";
  const IDB_NAME = "LearningOS_DB";
  const IDB_STORE = "state_snapshots";

  function todayISO(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().split("T")[0];
  }

  function createDefaultState() {
    return {
      profile: {
        name: "Nicolás",
        program: "Implementación y Gestión de Bases de Datos (SENA)",
        certificates: 0,
        theme: "dark",
        dailyTargetMinutes: 90
      },
      completedTopics: [],
      solvedExercises: [],
      quizScores: {},
      quarterlyChecklist: {},
      tasks: [
        {
          id: "tsk-1",
          title: "Fundamentos: ¿Qué es una base de datos? y Datos vs Información",
          route: "Bases de Datos",
          date: todayISO(0),
          duration: 60,
          priority: "Alta",
          status: "pending",
          notes: "Completar teoría, 3 ejercicios y quiz en Modo Aprendiz."
        },
        {
          id: "tsk-2",
          title: "SGBD y Arquitectura Relacional",
          route: "Bases de Datos",
          date: todayISO(1),
          duration: 60,
          priority: "Alta",
          status: "pending",
          notes: "Comparar PostgreSQL vs MySQL y resolver mini-proyecto."
        },
        {
          id: "tsk-3",
          title: "Modelado Conceptual: Entidades, Atributos y Relaciones",
          route: "Bases de Datos",
          date: todayISO(2),
          duration: 90,
          priority: "Alta",
          status: "pending",
          notes: "Diseñar diagrama ER inicial de Biblioteca Digital."
        },
        {
          id: "tsk-4",
          title: "Cardinalidad (1:1, 1:N, N:M) y Modelo ER",
          route: "Bases de Datos",
          date: todayISO(4),
          duration: 75,
          priority: "Alta",
          status: "pending",
          notes: "Resolver tablas puente para relaciones muchos a muchos."
        }
      ],
      goals: {
        daily: [
          { id: "g-d1", text: "Completar 1 sesión Pomodoro de 25/5 en Bases de Datos", done: false },
          { id: "g-d2", text: "Resolver al menos 2 ejercicios prácticos en SQL/BD", done: false }
        ],
        weekly: [
          { id: "g-w1", text: "Avanzar 3 temas de la Ruta Principal (Bases de Datos)", done: false },
          { id: "g-w2", text: "Subir ejercicios resueltos a repositorio GitHub", done: false }
        ],
        monthly: [
          { id: "g-m1", text: "Dominar Modelo ER y Normalización hasta 3FN", done: false },
          { id: "g-m2", text: "Completar 40 ejercicios del Banco de Datos y SQL", done: false }
        ],
        quarterly: [
          { id: "g-q1", text: "Entregar Proyecto Trimestral 1: Biblioteca Digital", done: false },
          { id: "g-q2", text: "Publicar primer proyecto documentado en Portafolio GitHub", done: false }
        ]
      },
      pomodoroHistory: [
        {
          id: "pom-init-1",
          date: todayISO(-2),
          topicTitle: "¿Qué es una base de datos?",
          route: "Bases de Datos",
          minutes: 50
        },
        {
          id: "pom-init-2",
          date: todayISO(-1),
          topicTitle: "Datos vs información",
          route: "Bases de Datos",
          minutes: 75
        }
      ],
      portfolio: [
        {
          id: "port-seed-1",
          title: "Biblioteca Digital — Modelo Relacional & PostgreSQL",
          description: "Sistema de gestión bibliotecaria normalizado en 3FN con control de préstamos, multas, reservas y consultas analíticas SQL.",
          technologies: ["Bases de Datos", "SQL", "PostgreSQL", "Git", "GitHub"],
          screenshot: "",
          videoUrl: "",
          repoUrl: "https://github.com/acevedoida/biblioteca-digital-sql",
          learnings: "Diseño de llaves foráneas con integridad referencial ON DELETE RESTRICT, índices B-Tree en búsquedas por ISBN y consultas JOIN."
        }
      ],
      delayLog: []
    };
  }

  function syncToIndexedDB(state) {
    if (!("indexedDB" in window)) return;
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = function (e) {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: "id" });
        }
      };
      req.onsuccess = function (e) {
        const db = e.target.result;
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).put({
          id: "latest",
          updatedAt: new Date().toISOString(),
          payload: state
        });
      };
    } catch (err) {
      console.warn("IndexedDB snapshot skipped:", err);
    }
  }

  const StorageRepo = {
    todayISO,
    loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          const initial = createDefaultState();
          this.saveState(initial);
          return initial;
        }
        const parsed = JSON.parse(raw);
        return Object.assign(createDefaultState(), parsed);
      } catch (e) {
        console.error("Error leyendo estado local, restaurando por defecto:", e);
        return createDefaultState();
      }
    },
    saveState(state) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      syncToIndexedDB(state);
    },
    exportJSON(state) {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `learning-os-backup-${todayISO(0)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    },
    importJSON(file, callback) {
      const reader = new FileReader();
      reader.onload = function (e) {
        try {
          const data = JSON.parse(e.target.result);
          if (!data.profile || !Array.isArray(data.tasks)) {
            throw new Error("Archivo JSON inválido para Learning OS.");
          }
          StorageRepo.saveState(data);
          callback(null, data);
        } catch (err) {
          callback(err, null);
        }
      };
      reader.readAsText(file);
    }
  };

  ns.StorageRepo = StorageRepo;
})(window.LearningOS);
