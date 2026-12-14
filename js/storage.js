/* ==========================================================================
   LEARNING OS — HYBRID PERSISTENCE LAYER (LocalStorage + IndexedDB Snapshot)
   Diseñado bajo Repository Pattern para migrar fácilmente a Flask + PostgreSQL
   ========================================================================== */
window.LearningOS = window.LearningOS || {};

(function (ns) {
  const STORAGE_KEY = "learning_os_nicolas_v1";
  const IDB_NAME = "LearningOS_DB";
  const IDB_STORE = "state_snapshots";

  // Fecha local YYYY-MM-DD (evita desfase UTC-5 después de las 7:00 p. m. en Colombia)
  function todayISO(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + Number(offsetDays || 0));
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function createDefaultState() {
    return {
      profile: {
        name: "Nicolás",
        program: "Implementación y Gestión de Bases de Datos (SENA)",
        certificates: 0,
        theme: "dark",
        dailyTargetMinutes: 90,
        chartSyncMode: "pomodoro"
      },
      completedTopics: [],
      topicCompletionDates: {},
      solvedExercises: [],
      quizScores: {},
      quarterlyChecklist: {},
      tasks: [
        {
          id: "tsk-1",
          title: "Git & GitHub: Configuración inicial, primer repositorio y commits",
          route: "Git & GitHub",
          date: todayISO(0),
          duration: 45,
          priority: "Alta",
          status: "pending",
          notes: "Completar flujo init, add, commit y subir proyecto a GitHub."
        },
        {
          id: "tsk-2",
          title: "Fundamentos: ¿Qué es una base de datos? y Datos vs Información",
          route: "Bases de Datos",
          date: todayISO(1),
          duration: 60,
          priority: "Alta",
          status: "pending",
          notes: "Completar teoría, 3 ejercicios y quiz en Modo Aprendiz."
        },
        {
          id: "tsk-3",
          title: "SGBD y Arquitectura Relacional",
          route: "Bases de Datos",
          date: todayISO(2),
          duration: 60,
          priority: "Alta",
          status: "pending",
          notes: "Comparar PostgreSQL vs MySQL y resolver mini-proyecto."
        }
      ],
      goals: {
        daily: [
          { id: "g-d1", text: "Completar 1 sesión Pomodoro de 25/5 en mi ruta activa", done: false },
          { id: "g-d2", text: "Resolver al menos 2 ejercicios prácticos en SQL/BD", done: false }
        ],
        weekly: [
          { id: "g-w1", text: "Dominar flujo Git & GitHub y avanzar 3 temas de Bases de Datos", done: false },
          { id: "g-w2", text: "Subir avances y ejercicios resueltos a GitHub", done: false }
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
      pomodoroHistory: [],
      portfolio: [],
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
    createDefaultState,
    loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          const initial = createDefaultState();
          this.saveState(initial);
          return initial;
        }
        const parsed = JSON.parse(raw);
        const base = createDefaultState();
        return {
          ...base,
          ...parsed,
          profile: { ...base.profile, ...(parsed.profile || {}) },
          topicCompletionDates: parsed.topicCompletionDates || {}
        };
      } catch (e) {
        console.error("Error leyendo estado local, restaurando por defecto:", e);
        return createDefaultState();
      }
    },
    saveState(state) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      syncToIndexedDB(state);
    },
    cleanLegacyMockData(state) {
      const mockPomIds = new Set(["pom-init-1", "pom-init-2"]);
      const mockPortIds = new Set(["port-seed-1"]);
      const beforePom = (state.pomodoroHistory || []).length;
      const beforePort = (state.portfolio || []).length;

      state.pomodoroHistory = (state.pomodoroHistory || []).filter(p => !mockPomIds.has(p.id));
      state.portfolio = (state.portfolio || []).filter(p => !mockPortIds.has(p.id));

      return (beforePom - state.pomodoroHistory.length) + (beforePort - state.portfolio.length);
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
          const base = createDefaultState();
          const merged = {
            ...base,
            ...data,
            profile: { ...base.profile, ...(data.profile || {}) },
            topicCompletionDates: data.topicCompletionDates || {}
          };
          StorageRepo.saveState(merged);
          callback(null, merged);
        } catch (err) {
          callback(err, null);
        }
      };
      reader.readAsText(file);
    }
  };

  ns.StorageRepo = StorageRepo;
})(window.LearningOS);