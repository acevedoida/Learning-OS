/* ==========================================================================
   LEARNING OS — CONTROLADOR PRINCIPAL DE INTERFAZ Y ESTADO REACTIVO
   ========================================================================== */
(function () {
  const { StorageRepo, CurriculumData, ExercisesData, ProjectsData, Engines } = window.LearningOS;

  let state = StorageRepo.loadState();
  let activeView = "dashboard";
  let selectedRouteId = "git-github";
  let selectedTopicId = "git-01";
  let selectedQuarterId = "qp-1";

  // Pila de historial para Deshacer Global (Ctrl+Z / Botón / Toast)
  const MAX_UNDO = 20;
  let undoStack = [];
  let lastActionWasPlanner = false;

  // Estado Calendario
  const now = new Date();
  let calYear = now.getFullYear();
  let calMonth = now.getMonth();
  let selectedDayISO = StorageRepo.todayISO(0);
  let calFilter = "ALL";

  // Estado Pomodoro
  let pomoWorkMins = 25;
  let pomoBreakMins = 5;
  let pomoSecondsLeft = 25 * 60;
  let pomoIsBreak = false;
  let pomoTimerId = null;

  function cloneState(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function pushUndo(label, isPlanner = false) {
    undoStack.push({
      label,
      snapshot: cloneState(state),
      isPlanner
    });
    if (undoStack.length > MAX_UNDO) undoStack.shift();
    lastActionWasPlanner = isPlanner;
    updateUndoButtons();
  }

  function updateUndoButtons() {
    const globalBtn = document.getElementById("globalUndoBtn");
    const plannerBtn = document.getElementById("undoPlannerBtn");
    const hasUndo = undoStack.length > 0;
    const lastEntry = hasUndo ? undoStack[undoStack.length - 1] : null;

    if (globalBtn) {
      globalBtn.disabled = !hasUndo;
      globalBtn.title = hasUndo
        ? `Deshacer: ${lastEntry.label} (Ctrl + Z)`
        : "No hay acciones recientes para deshacer";
    }
    if (plannerBtn) {
      plannerBtn.disabled = !hasUndo || !lastActionWasPlanner;
    }
  }

  function performUndo() {
    if (undoStack.length === 0) return;
    const entry = undoStack.pop();
    state = entry.snapshot;
    lastActionWasPlanner = undoStack.length > 0 ? undoStack[undoStack.length - 1].isPlanner : false;
    StorageRepo.saveState(state);
    updateUndoButtons();
    renderAll();
    showToast(`↩ Acción revertida: ${entry.label}`, false);
  }

  function showToast(message, allowUndo = true) {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = "toast";

    const msgSpan = document.createElement("span");
    msgSpan.textContent = message;
    toast.appendChild(msgSpan);

    const actions = document.createElement("div");
    actions.className = "toast-actions";

    if (allowUndo && undoStack.length > 0) {
      const undoBtn = document.createElement("button");
      undoBtn.className = "btn btn-sm btn-primary";
      undoBtn.textContent = "↩ Deshacer";
      undoBtn.onclick = () => {
        toast.remove();
        performUndo();
      };
      actions.appendChild(undoBtn);
    }

    const closeBtn = document.createElement("button");
    closeBtn.className = "btn btn-sm btn-ghost";
    closeBtn.textContent = "✕";
    closeBtn.onclick = () => toast.remove();
    actions.appendChild(closeBtn);

    toast.appendChild(actions);
    container.appendChild(toast);

    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 5500);
  }

  function persistAndRender(toastMsg = null, allowUndo = true) {
    StorageRepo.saveState(state);
    updateUndoButtons();
    renderAll();
    if (toastMsg) showToast(toastMsg, allowUndo);
  }

  function escapeHTML(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // NAVEGACIÓN SPA
  const VIEW_META = {
    dashboard: ["Dashboard Principal", "Etapa inicial: Git & GitHub → Bases de Datos & SQL"],
    routes: ["Rutas de Aprendizaje & Modo Aprendiz", "Teoría, recursos oficiales, ejercicios con pistas, paso a paso, quiz y mini-proyecto"],
    exercises: ["Banco de 300 Ejercicios Prácticos", "100 Bases de Datos • 50 SQL • 50 PostgreSQL • 50 Python • 50 JavaScript"],
    planner: ["Planificador Adaptativo & Metas", "Reorganización inteligente automática ante retrasos"],
    calendar: ["Calendario Interactivo", "Gestión de tareas diarias, vencidas, completadas y reprogramación"],
    quarterly: ["Proyectos Trimestrales (4)", "Requisitos, entregables, rúbrica, checklist, arquitectura y casos de prueba"],
    portfolio: ["Portafolio Profesional GitHub", "Proyectos documentados listos para entrevistas técnicas"],
    pomodoro: ["Pomodoro & Seguimiento de Enfoque", "Sesiones 25/5, 50/10 o personalizadas vinculadas a tus rutas"],
    achievements: ["Sistema de Logros & Recursos Oficiales", "Insignias desbloqueables y fuentes gratuitas verificadas"]
  };

  function switchView(viewName) {
    activeView = viewName;
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    document.getElementById(`view-${viewName}`)?.classList.add("active");

    document.querySelectorAll(".nav-item").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    const [title, sub] = VIEW_META[viewName] || ["Learning OS", ""];
    document.getElementById("viewTitle").textContent = title;
    document.getElementById("viewSubtitle").textContent = sub;
    document.getElementById("sidebar").classList.remove("open");
    renderAll();
  }

  // RENDER 1: DASHBOARD PRINCIPAL
  function renderDashboard() {
    const allTopics = CurriculumData.getAllTopics();
    const completedCount = (state.completedTopics || []).length;
    const generalPct = allTopics.length ? Math.round((completedCount / allTopics.length) * 100) : 0;

    const chartMode = state.profile?.chartSyncMode || "pomodoro";
    const syncSelect = document.getElementById("chartSyncMode");
    if (syncSelect) syncSelect.value = chartMode;

    const pomoMinutes = (state.pomodoroHistory || []).reduce((acc, s) => acc + Number(s.minutes || 0), 0);
    const topicMinutes = (state.completedTopics || []).reduce((acc, tid) => {
      const t = CurriculumData.getTopicById(tid);
      return acc + (t ? Number(t.duration || 0) : 0);
    }, 0);
    const displayMinutes = chartMode === "combined" ? (pomoMinutes + topicMinutes) : pomoMinutes;
    const totalHours = (displayMinutes / 60).toFixed(1);

    const completedQuarterly = ProjectsData.QUARTERLY_PROJECTS.filter(qp => {
      const done = state.quarterlyChecklist?.[qp.id] || [];
      return done.length === qp.checklist.length;
    }).length;
    const totalProjectsDone = completedQuarterly + (state.portfolio || []).length;
    const streakDays = Engines.GamificationEngine.computeStreakDays(state);
    const overdueTasks = Engines.AdaptivePlannerEngine.detectOverdueTasks(state);

    document.getElementById("sidebarStreak").textContent = `🔥 ${streakDays} días de racha`;
    const delayBadge = document.getElementById("delayAlertBadge");
    if (overdueTasks.length > 0) {
      delayBadge.textContent = `⚠️ ${overdueTasks.length} tarea(s) vencida(s)`;
      delayBadge.classList.remove("hidden");
    } else {
      delayBadge.classList.add("hidden");
    }

    const rec = Engines.RecommendationEngine.getNextRecommendation(state);
    const recBanner = document.getElementById("recommendationBanner");
    if (rec) {
      const pillsHTML = rec.recentCompleted.length
        ? rec.recentCompleted.map(t => `<span class="badge badge-success">✅ ${escapeHTML(t.title)}</span>`).join("")
        : `<span class="badge badge-info">🚀 Etapa inicial recomendada</span>`;

      recBanner.innerHTML = `
        <div>
          <div class="rec-completed-pills">${pillsHTML}</div>
          <div class="rec-title">▶ Próxima tarea recomendada: ${escapeHTML(rec.topic.title)} <span class="badge badge-primary">${escapeHTML(rec.routeTitle)}</span></div>
          <div class="rec-meta">⏱️ Duración: <strong>${rec.duration} minutos</strong> • 💡 Motivo: ${escapeHTML(rec.reason)}</div>
        </div>
        <button class="btn btn-primary" id="startRecommendedBtn" title="Abre directamente este tema en el Modo Aprendiz">Estudiar Ahora en Modo Aprendiz →</button>
      `;
      document.getElementById("startRecommendedBtn").onclick = () => {
        selectedRouteId = rec.topic.routeId;
        selectedTopicId = rec.topic.id;
        switchView("routes");
      };
    } else {
      recBanner.innerHTML = `<div><div class="rec-title">🎉 ¡Felicitaciones Nicolás! Has completado los ${allTopics.length} temas de todas las rutas.</div></div>`;
    }

    document.getElementById("dashboardKpis").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Progreso General</div>
        <div class="kpi-value">${generalPct}%</div>
        <div class="kpi-sub">${completedCount} de ${allTopics.length} temas completados</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Horas Estudiadas</div>
        <div class="kpi-value">${totalHours}h</div>
        <div class="kpi-sub">${chartMode === "combined" ? `${pomoMinutes}m Pomodoro + ${topicMinutes}m temas` : `${pomoMinutes} min en Pomodoro`}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Proyectos Completados</div>
        <div class="kpi-value">${totalProjectsDone}</div>
        <div class="kpi-sub">${(state.portfolio || []).length} en Portafolio GitHub</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Certificados Obtenidos</div>
        <div class="kpi-value">${state.profile.certificates || 0}</div>
        <div class="kpi-sub">SENA / CS50 / freeCodeCamp</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Días de Racha</div>
        <div class="kpi-value">🔥 ${streakDays}</div>
        <div class="kpi-sub">Consistencia diaria activa</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Ejercicios Resueltos</div>
        <div class="kpi-value">${(state.solvedExercises || []).length}/300</div>
        <div class="kpi-sub">${overdueTasks.length} retrasos activos</div>
      </div>
    `;

    const weekly = Engines.AnalyticsEngine.getWeeklySeries(state);
    const monthly = Engines.AnalyticsEngine.getMonthlySeries(state);
    document.getElementById("weeklyHoursTotal").textContent = `${weekly.values.reduce((a, b) => a + b, 0).toFixed(1)}h`;
    document.getElementById("monthlyHoursTotal").textContent = `${monthly.values.reduce((a, b) => a + b, 0).toFixed(1)}h`;

    if (activeView === "dashboard") {
      requestAnimationFrame(() => {
        Engines.AnalyticsEngine.drawBarChart("weeklyChart", weekly.labels, weekly.values, "#3b82f6");
        Engines.AnalyticsEngine.drawBarChart("monthlyChart", monthly.labels, monthly.values, "#10b981");
      });
    }

    const completedSet = new Set(state.completedTopics || []);
    document.getElementById("routeProgressBars").innerHTML = CurriculumData.ROUTES.map(route => {
      const done = route.topics.filter(t => completedSet.has(t.id)).length;
      const total = route.topics.length;
      const pct = Math.round((done / total) * 100);
      return `
        <div class="route-bar-item">
          <div class="route-bar-top">
            <span>${escapeHTML(route.title)}</span>
            <span>${done}/${total} (${pct}%)</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>
      `;
    }).join("");
  }

  // RENDER 2: RUTAS & MODO APRENDIZ
  function renderRoutesAndApprentice() {
    const routes = CurriculumData.ROUTES;
    const completedSet = new Set(state.completedTopics || []);

    document.getElementById("routesTabs").innerHTML = routes.map(r => `
      <button class="route-tab ${r.id === selectedRouteId ? "active" : ""}" data-route="${r.id}" title="Ver temas de ${escapeHTML(r.title)}">
        ${escapeHTML(r.title)}
      </button>
    `).join("");

    document.querySelectorAll(".route-tab").forEach(btn => {
      btn.onclick = () => {
        selectedRouteId = btn.dataset.route;
        const routeObj = routes.find(r => r.id === selectedRouteId);
        selectedTopicId = routeObj.topics[0].id;
        renderRoutesAndApprentice();
      };
    });

    const currentRoute = routes.find(r => r.id === selectedRouteId) || routes[0];
    if (!currentRoute.topics.some(t => t.id === selectedTopicId)) {
      selectedTopicId = currentRoute.topics[0].id;
    }

    const doneInRoute = currentRoute.topics.filter(t => completedSet.has(t.id)).length;
    document.getElementById("selectedRouteTitle").textContent = currentRoute.title;
    document.getElementById("selectedRouteCounter").textContent = `${doneInRoute}/${currentRoute.topics.length}`;

    document.getElementById("topicList").innerHTML = currentRoute.topics.map(t => {
      const isDone = completedSet.has(t.id);
      return `
        <button class="topic-item ${t.id === selectedTopicId ? "active" : ""} ${isDone ? "done" : ""}" data-topic="${t.id}" title="Abrir lección: ${escapeHTML(t.title)}">
          <span>${t.order}. ${escapeHTML(t.title)}</span>
          <span>${isDone ? "✅" : `${t.duration}m`}</span>
        </button>
      `;
    }).join("");

    document.querySelectorAll(".topic-item").forEach(btn => {
      btn.onclick = () => {
        selectedTopicId = btn.dataset.topic;
        renderRoutesAndApprentice();
      };
    });

    const topic = currentRoute.topics.find(t => t.id === selectedTopicId);
    const isTopicCompleted = completedSet.has(topic.id);

    const workspace = document.getElementById("apprenticeWorkspace");
    workspace.innerHTML = `
      <div class="card-header">
        <div>
          <span class="badge badge-info">Modo Aprendiz • ${escapeHTML(currentRoute.title)} #${topic.order}</span>
          <h3 style="margin-top:6px">${escapeHTML(topic.title)}</h3>
          <p class="text-muted">⏱️ Duración estimada: ${topic.duration} min • 🎯 ${escapeHTML(topic.rationale)}</p>
        </div>
        <button class="btn ${isTopicCompleted ? "btn-secondary" : "btn-primary"}" id="toggleTopicCompleteBtn" title="Marca o desmarca este tema en tu progreso general">
          ${isTopicCompleted ? "✅ Tema Completado (Desmarcar)" : "✓ Marcar Tema como Completado"}
        </button>
      </div>

      <div class="apprentice-section">
        <h4>1. 📖 Teoría Resumida</h4>
        <p>${escapeHTML(topic.theory)}</p>
      </div>

      <div class="apprentice-section">
        <h4>2. 🔗 Recursos Oficiales y Gratuitos</h4>
        <ul style="padding-left:18px">
          ${topic.resources.map(r => `
            <li style="margin-bottom:5px">
              <strong>[${escapeHTML(r.type)}]</strong>
              <a href="${escapeHTML(r.url)}" target="_blank" rel="noopener" style="color:#60a5fa">${escapeHTML(r.title)} ↗</a>
            </li>
          `).join("")}
        </ul>
      </div>

      <div class="apprentice-section">
        <h4>3. 💻 Ejercicios Graduados (Pistas Ocultas + Solución Paso a Paso)</h4>
        ${topic.exercises.map((ex, idx) => `
          <div class="q-box mb-12">
            <div class="card-header">
              <span class="badge ${ex.level === "Básico" ? "badge-success" : ex.level === "Intermedio" ? "badge-warning" : "badge-danger"}">Nivel ${escapeHTML(ex.level)}</span>
            </div>
            <p>${escapeHTML(ex.prompt)}</p>
            <div class="task-actions">
              <button class="btn btn-sm btn-ghost toggle-reveal" data-target="hint-${topic.id}-${idx}" title="Muestra u oculta una guía sin revelar la respuesta">💡 Ver / Ocultar Pista</button>
              <button class="btn btn-sm btn-primary toggle-reveal" data-target="sol-${topic.id}-${idx}" title="Despliega el razonamiento y código completo">🪜 Ver / Ocultar Solución Paso a Paso</button>
            </div>
            <div class="hint-box hidden" id="hint-${topic.id}-${idx}">
              <strong>Pista:</strong> ${escapeHTML(ex.hint)}
            </div>
            <div class="hidden mt-12" id="sol-${topic.id}-${idx}">
              ${ex.steps.map(st => `<div class="step-item"><pre style="white-space:pre-wrap;font-family:inherit">${escapeHTML(st)}</pre></div>`).join("")}
            </div>
          </div>
        `).join("")}
      </div>

      <div class="apprentice-section">
        <h4>4. ⚠️ Errores Comunes a Evitar</h4>
        <div class="error-box">
          <strong>Ejemplo Incorrecto:</strong>
          <pre class="code-block">${escapeHTML(topic.commonError.wrongExample)}</pre>
          <p><strong>Explicación del error:</strong> ${escapeHTML(topic.commonError.explanation)}</p>
        </div>
      </div>

      <div class="apprentice-section">
        <div class="card-header" style="margin-bottom:8px">
          <h4 style="margin-bottom:0">5. 📝 Autoevaluación Rápida (Quiz)</h4>
          <button class="btn btn-sm btn-ghost" id="resetQuizBtn" title="Limpia la respuesta seleccionada para volver a intentarlo">↺ Reiniciar Quiz</button>
        </div>
        <p><strong>${escapeHTML(topic.quiz.question)}</strong></p>
        <div id="quizOptionsBox">
          ${topic.quiz.options.map((opt, idx) => `
            <button class="quiz-option" data-qidx="${idx}">${idx + 1}. ${escapeHTML(opt)}</button>
          `).join("")}
        </div>
        <p id="quizFeedback" class="mt-12 text-muted"></p>
      </div>

      <div class="apprentice-section">
        <h4>6. 🛠️ Mini Proyecto Práctico</h4>
        <div class="q-box">
          <p>${escapeHTML(topic.miniProject)}</p>
        </div>
      </div>
    `;

    document.getElementById("toggleTopicCompleteBtn").onclick = () => {
      pushUndo(`Tema "${topic.title}"`);
      const set = new Set(state.completedTopics || []);
      state.topicCompletionDates = state.topicCompletionDates || {};
      let msg = "";
      if (set.has(topic.id)) {
        set.delete(topic.id);
        delete state.topicCompletionDates[topic.id];
        msg = `Tema desmarcado: ${topic.title}`;
      } else {
        set.add(topic.id);
        state.topicCompletionDates[topic.id] = StorageRepo.todayISO(0);
        msg = `✅ Tema completado: ${topic.title}`;
      }
      state.completedTopics = Array.from(set);
      persistAndRender(msg);
    };

    workspace.querySelectorAll(".toggle-reveal").forEach(btn => {
      btn.onclick = () => {
        document.getElementById(btn.dataset.target)?.classList.toggle("hidden");
      };
    });

    document.getElementById("resetQuizBtn").onclick = () => {
      workspace.querySelectorAll(".quiz-option").forEach(b => b.classList.remove("correct", "wrong"));
      document.getElementById("quizFeedback").textContent = "";
    };

    workspace.querySelectorAll(".quiz-option").forEach(btn => {
      btn.onclick = () => {
        const chosen = Number(btn.dataset.qidx);
        const correct = topic.quiz.correctIndex;
        workspace.querySelectorAll(".quiz-option").forEach((b, i) => {
          b.classList.remove("correct", "wrong");
          if (i === correct) b.classList.add("correct");
          else if (i === chosen) b.classList.add("wrong");
        });
        const fb = document.getElementById("quizFeedback");
        if (chosen === correct) {
          fb.innerHTML = `<span class="badge badge-success">✅ ¡Correcto! Dominas el concepto clave de ${escapeHTML(topic.title)}.</span>`;
          state.quizScores[topic.id] = 100;
          StorageRepo.saveState(state);
        } else {
          fb.innerHTML = `<span class="badge badge-danger">❌ Revisa la opción resaltada en verde o pulsa "Reiniciar Quiz".</span>`;
        }
      };
    });
  }

  // RENDER 3: BANCO DE 300 EJERCICIOS
  function renderExercisesBank() {
    const cat = document.getElementById("exCategoryFilter").value;
    const diff = document.getElementById("exDifficultyFilter").value;
    const status = document.getElementById("exStatusFilter").value;
    const query = document.getElementById("exSearchInput").value.trim().toLowerCase();
    const solvedSet = new Set(state.solvedExercises || []);

    const filtered = ExercisesData.ALL_EXERCISES.filter(ex => {
      if (cat !== "ALL" && ex.category !== cat) return false;
      if (diff !== "ALL" && ex.difficulty !== diff) return false;
      const isSolved = solvedSet.has(ex.id);
      if (status === "solved" && !isSolved) return false;
      if (status === "pending" && isSolved) return false;
      if (query && !ex.statement.toLowerCase().includes(query) && !ex.topic.toLowerCase().includes(query)) return false;
      return true;
    });

    document.getElementById("exerciseStatsStrip").innerHTML = `
      <span>Mostrando <strong>${filtered.length}</strong> de <strong>${ExercisesData.ALL_EXERCISES.length}</strong> ejercicios</span>
      <span>•</span>
      <span>Resueltos totales: <strong>${solvedSet.size}</strong></span>
    `;

    const visibleSlice = filtered.slice(0, 40);
    document.getElementById("exercisesContainer").innerHTML = visibleSlice.map(ex => {
      const isSolved = solvedSet.has(ex.id);
      return `
        <div class="exercise-card ${isSolved ? "solved" : ""}">
          <div class="card-header">
            <div>
              <span class="badge badge-primary">${escapeHTML(ex.category)}</span>
              <span class="badge ${ex.difficulty === "Básico" ? "badge-success" : ex.difficulty === "Intermedio" ? "badge-warning" : "badge-danger"}">${escapeHTML(ex.difficulty)}</span>
              <span class="text-muted"> • ${escapeHTML(ex.topic)}</span>
            </div>
            <button class="btn btn-sm ${isSolved ? "btn-secondary" : "btn-ghost"} toggle-ex-solved" data-exid="${ex.id}" title="Alterna el estado resuelto de este ejercicio">
              ${isSolved ? "✅ Resuelto" : "Marcar Resuelto"}
            </button>
          </div>
          <p>${escapeHTML(ex.statement)}</p>
          <div class="task-actions">
            <button class="btn btn-sm btn-ghost ex-toggle" data-target="ex-hint-${ex.id}" title="Muestra una pista clave">💡 Pista</button>
            <button class="btn btn-sm btn-ghost ex-toggle" data-target="ex-steps-${ex.id}" title="Muestra el paso a paso">🪜 Solución Paso a Paso</button>
            <button class="btn btn-sm btn-primary ex-toggle" data-target="ex-sol-${ex.id}" title="Muestra el código final">💻 Solución Final</button>
            <button class="btn btn-sm btn-danger ex-toggle" data-target="ex-err-${ex.id}" title="Muestra un antipatrón frecuente">⚠️ Error Común</button>
          </div>
          <div class="hint-box hidden" id="ex-hint-${ex.id}">${escapeHTML(ex.hint)}</div>
          <div class="hidden mt-12" id="ex-steps-${ex.id}">
            ${ex.stepByStep.map(s => `<div class="step-item">${escapeHTML(s)}</div>`).join("")}
          </div>
          <div class="hidden mt-12" id="ex-sol-${ex.id}">
            <pre class="code-block">${escapeHTML(ex.solution)}</pre>
          </div>
          <div class="error-box hidden" id="ex-err-${ex.id}">
            <strong>Ejemplo incorrecto:</strong> <code>${escapeHTML(ex.commonError.bad)}</code><br/>
            <span>${escapeHTML(ex.commonError.why)}</span>
          </div>
        </div>
      `;
    }).join("") + (filtered.length > 40 ? `<p class="text-center text-muted mt-12">Mostrando los primeros 40 resultados. Usa los filtros o el buscador para acotar los ${filtered.length} ejercicios.</p>` : "");

    document.querySelectorAll(".ex-toggle").forEach(btn => {
      btn.onclick = () => document.getElementById(btn.dataset.target)?.classList.toggle("hidden");
    });

    document.querySelectorAll(".toggle-ex-solved").forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.exid;
        pushUndo(`Ejercicio ${id}`);
        const set = new Set(state.solvedExercises || []);
        let msg = "";
        if (set.has(id)) {
          set.delete(id);
          msg = `Ejercicio marcado como pendiente (${id})`;
        } else {
          set.add(id);
          msg = `✅ Ejercicio resuelto (${id})`;
        }
        state.solvedExercises = Array.from(set);
        persistAndRender(msg);
      };
    });
  }

  // RENDER 4: PLANIFICADOR ADAPTATIVO Y METAS
  function renderPlanner() {
    const overdue = Engines.AdaptivePlannerEngine.detectOverdueTasks(state);
    const reportBox = document.getElementById("delayReportBox");
    const lastReport = (state.delayLog || [])[0];
    reportBox.innerHTML = `
      <div>Tareas actualmente vencidas: <strong>${overdue.length}</strong></div>
      ${lastReport ? `<div class="mt-12">Última reorganización: ${escapeHTML(lastReport.message)}</div>` : ""}
    `;
    updateUndoButtons();

    const scopes = [
      ["daily", "📅 Metas Diarias"],
      ["weekly", "📆 Metas Semanales"],
      ["monthly", "🗓️ Metas Mensuales"],
      ["quarterly", "🚀 Metas Trimestrales"]
    ];

    document.getElementById("goalsGrid").innerHTML = scopes.map(([key, label]) => {
      const items = state.goals?.[key] || [];
      return `
        <div class="card">
          <div class="card-header">
            <h4>${label}</h4>
            <button class="btn btn-sm btn-ghost add-goal-btn" data-scope="${key}" title="Agrega una nueva meta en esta categoría">+ Meta</button>
          </div>
          <div>
            ${items.map(g => `
              <div class="goal-item">
                <label style="display:flex;align-items:center;gap:8px;cursor:pointer;flex:1">
                  <input type="checkbox" class="toggle-goal-chk" data-scope="${key}" data-gid="${g.id}" ${g.done ? "checked" : ""} />
                  <span style="${g.done ? "text-decoration:line-through;opacity:0.65" : ""}">${escapeHTML(g.text)}</span>
                </label>
                <button class="btn btn-sm btn-ghost del-goal-btn" data-scope="${key}" data-gid="${g.id}" title="Eliminar meta">✕</button>
              </div>
            `).join("")}
          </div>
        </div>
      `;
    }).join("");

    document.querySelectorAll(".toggle-goal-chk").forEach(chk => {
      chk.onchange = () => {
        pushUndo("Cambio en meta");
        const list = state.goals[chk.dataset.scope];
        const target = list.find(x => x.id === chk.dataset.gid);
        if (target) target.done = chk.checked;
        persistAndRender(chk.checked ? "✅ Meta cumplida" : "Meta reabierta");
      };
    });

    document.querySelectorAll(".del-goal-btn").forEach(btn => {
      btn.onclick = () => {
        pushUndo("Eliminar meta");
        state.goals[btn.dataset.scope] = state.goals[btn.dataset.scope].filter(x => x.id !== btn.dataset.gid);
        persistAndRender("Meta eliminada");
      };
    });

    document.querySelectorAll(".add-goal-btn").forEach(btn => {
      btn.onclick = () => {
        const text = prompt("Escribe tu nueva meta:");
        if (text && text.trim()) {
          pushUndo("Agregar meta");
          state.goals[btn.dataset.scope].push({ id: `g-${Date.now()}`, text: text.trim(), done: false });
          persistAndRender("Meta agregada");
        }
      };
    });
  }

  // RENDER 5: CALENDARIO INTERACTIVO
  function renderCalendar() {
    const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    document.getElementById("calendarMonthLabel").textContent = `${monthNames[calMonth]} ${calYear}`;

    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const today = StorageRepo.todayISO(0);

    let cellsHTML = "";
    for (let i = 0; i < firstDay; i++) {
      cellsHTML += `<div class="cal-day empty"></div>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const dayTasks = (state.tasks || []).filter(t => t.date === iso);
      const dots = dayTasks.map(t => {
        const cls = t.status === "completed" ? "done" : (t.date < today ? "overdue" : "");
        return `<span class="cal-dot ${cls}" title="${escapeHTML(t.title)}"></span>`;
      }).join("");

      cellsHTML += `
        <div class="cal-day ${iso === selectedDayISO ? "selected" : ""} ${iso === today ? "today" : ""}" data-date="${iso}">
          <span class="cal-day-num">${day}</span>
          <div class="cal-dots">${dots}</div>
        </div>
      `;
    }

    document.getElementById("calendarGrid").innerHTML = cellsHTML;
    document.querySelectorAll(".cal-day[data-date]").forEach(cell => {
      cell.onclick = () => {
        selectedDayISO = cell.dataset.date;
        renderCalendar();
      };
    });

    let tasksToShow = [];
    if (calFilter === "OVERDUE") {
      document.getElementById("selectedDayTitle").textContent = "⚠️ Todas las Tareas Vencidas";
      tasksToShow = (state.tasks || []).filter(t => t.status !== "completed" && t.date < today);
    } else if (calFilter === "COMPLETED") {
      document.getElementById("selectedDayTitle").textContent = "✅ Tareas Completadas";
      tasksToShow = (state.tasks || []).filter(t => t.status === "completed");
    } else {
      document.getElementById("selectedDayTitle").textContent = `Tareas del ${selectedDayISO}`;
      tasksToShow = (state.tasks || []).filter(t => t.date === selectedDayISO);
    }

    document.getElementById("dayTasksList").innerHTML = tasksToShow.length
      ? tasksToShow.map(t => {
          const isOverdue = t.status !== "completed" && t.date < today;
          return `
            <div class="task-card ${t.status === "completed" ? "completed" : ""} ${isOverdue ? "overdue" : ""}">
              <div class="card-header" style="margin-bottom:4px">
                <strong>${escapeHTML(t.title)}</strong>
                <span class="badge ${isOverdue ? "badge-danger" : "badge-primary"}">${escapeHTML(t.route)} • ${t.duration}m</span>
              </div>
              <div class="text-muted">📅 ${t.date} • Prioridad: ${escapeHTML(t.priority)} ${t.notes ? `• ${escapeHTML(t.notes)}` : ""}</div>
              <div class="task-actions">
                <button class="btn btn-sm btn-secondary tsk-toggle" data-id="${t.id}" title="Marca como completada o reabre la tarea">${t.status === "completed" ? "↺ Reabrir" : "✓ Completar"}</button>
                <button class="btn btn-sm btn-ghost tsk-postpone" data-id="${t.id}" title="Mueve esta tarea para el día siguiente">⏭️ Posponer +1d</button>
                <button class="btn btn-sm btn-ghost tsk-edit" data-id="${t.id}" title="Modifica título, fecha o duración">✏️ Editar</button>
                <button class="btn btn-sm btn-danger tsk-del" data-id="${t.id}" title="Elimina esta tarea del calendario">🗑️ Eliminar</button>
              </div>
            </div>
          `;
        }).join("")
      : `<p class="text-muted">No hay tareas en esta vista. Haz clic en "+ Nueva Tarea" para programar.</p>`;

    document.querySelectorAll(".tsk-toggle").forEach(btn => {
      btn.onclick = () => {
        const t = state.tasks.find(x => x.id === btn.dataset.id);
        if (!t) return;
        pushUndo(`Tarea "${t.title}"`);
        t.status = t.status === "completed" ? "pending" : "completed";
        persistAndRender(t.status === "completed" ? "✅ Tarea completada" : "Tarea reabierta");
      };
    });

    document.querySelectorAll(".tsk-postpone").forEach(btn => {
      btn.onclick = () => {
        const t = state.tasks.find(x => x.id === btn.dataset.id);
        if (!t) return;
        pushUndo(`Posponer "${t.title}"`);
        t.date = Engines.addDaysISO(t.date, 1);
        persistAndRender(`⏭️ Tarea movida al ${t.date}`);
      };
    });

    document.querySelectorAll(".tsk-edit").forEach(btn => {
      btn.onclick = () => openTaskModal(state.tasks.find(x => x.id === btn.dataset.id));
    });

    document.querySelectorAll(".tsk-del").forEach(btn => {
      btn.onclick = () => {
        const t = state.tasks.find(x => x.id === btn.dataset.id);
        pushUndo(`Eliminar "${t?.title || "tarea"}"`);
        state.tasks = state.tasks.filter(x => x.id !== btn.dataset.id);
        persistAndRender("🗑️ Tarea eliminada");
      };
    });
  }

  // RENDER 6: PROYECTOS TRIMESTRALES
  function renderQuarterlyProjects() {
    const projects = ProjectsData.QUARTERLY_PROJECTS;
    document.getElementById("quarterlyTabs").innerHTML = projects.map(p => `
      <button class="route-tab ${p.id === selectedQuarterId ? "active" : ""}" data-qid="${p.id}">
        ${escapeHTML(p.quarter)} — ${escapeHTML(p.title.replace(/^Proyecto \d:\s*/, ""))}
      </button>
    `).join("");

    document.querySelectorAll("#quarterlyTabs .route-tab").forEach(btn => {
      btn.onclick = () => {
        selectedQuarterId = btn.dataset.qid;
        renderQuarterlyProjects();
      };
    });

    const qp = projects.find(p => p.id === selectedQuarterId) || projects[0];
    const checkedIndices = new Set(state.quarterlyChecklist?.[qp.id] || []);
    const pct = Math.round((checkedIndices.size / qp.checklist.length) * 100);

    document.getElementById("quarterlyDetail").innerHTML = `
      <div class="card-header">
        <div>
          <span class="badge badge-info">${escapeHTML(qp.quarter)}</span>
          <h3 style="margin-top:6px">${escapeHTML(qp.title)}</h3>
          <p class="text-muted">${escapeHTML(qp.summary)}</p>
        </div>
        <span class="badge badge-success">Avance Checklist: ${pct}%</span>
      </div>
      <div class="tech-tags">${qp.stack.map(s => `<span class="badge badge-primary">${escapeHTML(s)}</span>`).join("")}</div>

      <div class="q-grid">
        <div class="q-box">
          <h4>📋 Requisitos Funcionales</h4>
          <ul>${qp.requirements.map(r => `<li>${escapeHTML(r)}</li>`).join("")}</ul>
        </div>
        <div class="q-box">
          <h4>📦 Entregables Obligatorios</h4>
          <ul>${qp.deliverables.map(d => `<li>${escapeHTML(d)}</li>`).join("")}</ul>
        </div>
        <div class="q-box">
          <h4>📊 Rúbrica de Evaluación</h4>
          <ul>${qp.rubric.map(rb => `<li><strong>${rb.weight}:</strong> ${escapeHTML(rb.criterion)}</li>`).join("")}</ul>
        </div>
        <div class="q-box">
          <h4>✅ Checklist de Ejecución</h4>
          ${qp.checklist.map((item, idx) => `
            <label class="checklist-item">
              <input type="checkbox" class="qp-check" data-idx="${idx}" ${checkedIndices.has(idx) ? "checked" : ""} />
              <span>${escapeHTML(item)}</span>
            </label>
          `).join("")}
        </div>
        <div class="q-box">
          <h4>🏗️ Documentación Técnica Base</h4>
          <p class="text-muted">${escapeHTML(qp.documentation)}</p>
        </div>
        <div class="q-box">
          <h4>🧪 Casos de Prueba</h4>
          <ul>${qp.testCases.map(tc => `<li>${escapeHTML(tc)}</li>`).join("")}</ul>
        </div>
      </div>
    `;

    document.querySelectorAll(".qp-check").forEach(chk => {
      chk.onchange = () => {
        pushUndo(`Checklist ${qp.title}`);
        const idx = Number(chk.dataset.idx);
        const set = new Set(state.quarterlyChecklist?.[qp.id] || []);
        if (chk.checked) set.add(idx);
        else set.delete(idx);
        state.quarterlyChecklist[qp.id] = Array.from(set);
        persistAndRender("Checklist actualizado");
      };
    });
  }

  // RENDER 7: PORTAFOLIO GITHUB
  function renderPortfolio() {
    const items = state.portfolio || [];
    document.getElementById("portfolioGrid").innerHTML = items.length
      ? items.map(p => `
        <div class="card">
          ${p.screenshot ? `<img src="${escapeHTML(p.screenshot)}" alt="${escapeHTML(p.title)}" class="portfolio-img" />` : ""}
          <h3>${escapeHTML(p.title)}</h3>
          <p class="text-muted mt-12">${escapeHTML(p.description)}</p>
          <div class="tech-tags">
            ${(p.technologies || []).map(t => `<span class="badge badge-primary">${escapeHTML(t)}</span>`).join("")}
          </div>
          <p class="mt-12" style="font-size:0.86rem"><strong>💡 Aprendizajes:</strong> ${escapeHTML(p.learnings)}</p>
          <div class="task-actions mt-16">
            ${p.repoUrl ? `<a href="${escapeHTML(p.repoUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-primary" title="Abrir repositorio en GitHub">GitHub Repo ↗</a>` : ""}
            ${p.videoUrl ? `<a href="${escapeHTML(p.videoUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-secondary" title="Ver demostración en video">Video Demo ↗</a>` : ""}
            <button class="btn btn-sm btn-ghost copy-readme-btn" data-id="${p.id}" title="Copia una plantilla Markdown lista para tu README.md">📄 Copiar README.md</button>
            <button class="btn btn-sm btn-danger del-port-btn" data-id="${p.id}" title="Elimina este proyecto del portafolio">Eliminar</button>
          </div>
        </div>
      `).join("")
      : `<div class="card"><p class="text-muted">Aún no has registrado proyectos en tu portafolio. Haz clic en <strong>"+ Agregar Proyecto"</strong> cuando subas tu primer repositorio a GitHub.</p></div>`;

    document.querySelectorAll(".copy-readme-btn").forEach(btn => {
      btn.onclick = () => {
        const p = state.portfolio.find(x => x.id === btn.dataset.id);
        if (!p) return;
        const md = `# ${p.title}\n\n## Descripción\n${p.description}\n\n## Tecnologías Utilizadas\n${p.technologies.map(t => `- ${t}`).join("\n")}\n\n## Aprendizajes Técnicos Clave\n${p.learnings}\n\n## Enlaces\n- Repositorio: ${p.repoUrl || "N/A"}\n- Demo: ${p.videoUrl || "N/A"}\n`;
        navigator.clipboard?.writeText(md);
        showToast("📄 Plantilla README.md copiada al portapapeles", false);
      };
    });

    document.querySelectorAll(".del-port-btn").forEach(btn => {
      btn.onclick = () => {
        const p = state.portfolio.find(x => x.id === btn.dataset.id);
        pushUndo(`Eliminar proyecto "${p?.title || ""}"`);
        state.portfolio = state.portfolio.filter(x => x.id !== btn.dataset.id);
        persistAndRender("🗑️ Proyecto eliminado del portafolio");
      };
    });
  }

  // RENDER 8: POMODORO
  function updateClockDisplay() {
    const mins = String(Math.floor(pomoSecondsLeft / 60)).padStart(2, "0");
    const secs = String(pomoSecondsLeft % 60).padStart(2, "0");
    document.getElementById("pomoClockDisplay").textContent = `${mins}:${secs}`;
    document.getElementById("pomoPhaseLabel").textContent = pomoIsBreak ? "DESCANSO ACTIVO" : "SESIÓN DE ESTUDIO";
  }

  function populateTopicSelect(selectEl) {
    if (!selectEl || selectEl.options.length > 0) return;
    CurriculumData.getAllTopics().forEach(t => {
      const opt = document.createElement("option");
      opt.value = t.id;
      opt.textContent = `[${t.routeTitle}] ${t.order}. ${t.title}`;
      selectEl.appendChild(opt);
    });
  }

  function renderPomodoro() {
    populateTopicSelect(document.getElementById("pomoTopicSelect"));
    updateClockDisplay();

    const history = state.pomodoroHistory || [];
    const totalMins = history.reduce((acc, h) => acc + Number(h.minutes || 0), 0);
    document.getElementById("pomoTotalMinutesBadge").textContent = `${totalMins} min (${(totalMins / 60).toFixed(1)}h)`;

    document.getElementById("pomoHistoryList").innerHTML = history.length
      ? history.slice().reverse().map(h => `
        <div class="history-item">
          <div>
            <strong>${escapeHTML(h.topicTitle)}</strong>
            <div class="text-muted">${escapeHTML(h.route)} • ${h.date}</div>
          </div>
          <div class="history-item-actions">
            <span class="badge badge-success">+${h.minutes} min</span>
            <button class="btn btn-sm btn-ghost edit-pomo-btn" data-id="${h.id}" title="Editar fecha, tema o minutos de esta sesión">✏️</button>
            <button class="btn btn-sm btn-danger del-pomo-btn" data-id="${h.id}" title="Eliminar esta sesión del historial">🗑️</button>
          </div>
        </div>
      `).join("")
      : `<p class="text-muted">No hay sesiones registradas todavía. Inicia el temporizador o usa "+ Manual".</p>`;

    document.querySelectorAll(".edit-pomo-btn").forEach(btn => {
      btn.onclick = () => {
        const item = state.pomodoroHistory.find(x => x.id === btn.dataset.id);
        if (item) openManualPomoModal(item);
      };
    });

    document.querySelectorAll(".del-pomo-btn").forEach(btn => {
      btn.onclick = () => {
        const item = state.pomodoroHistory.find(x => x.id === btn.dataset.id);
        pushUndo(`Eliminar sesión (${item?.minutes || 0}m)`);
        state.pomodoroHistory = state.pomodoroHistory.filter(x => x.id !== btn.dataset.id);
        persistAndRender("🗑️ Sesión Pomodoro eliminada");
      };
    });
  }

  function recordPomodoroSession(minutes) {
    const topicId = document.getElementById("pomoTopicSelect").value;
    const topic = CurriculumData.getTopicById(topicId) || { title: "Estudio General", routeTitle: "Git & GitHub" };
    pushUndo(`Sesión Pomodoro (+${minutes}m)`);
    state.pomodoroHistory.push({
      id: `pom-${Date.now()}`,
      topicId: topic.id || "",
      date: StorageRepo.todayISO(0),
      topicTitle: topic.title,
      route: topic.routeTitle,
      minutes: Number(minutes)
    });
    persistAndRender(`⏱️ Sesión registrada: +${minutes} min`);
  }

  function openManualPomoModal(session = null) {
    const topicSelect = document.getElementById("manualPomoTopicInput");
    populateTopicSelect(topicSelect);
    document.getElementById("manualPomoModalTitle").textContent = session ? "Editar Sesión de Estudio" : "Registrar Sesión Manual";
    document.getElementById("manualPomoIdInput").value = session ? session.id : "";
    if (session?.topicId) topicSelect.value = session.topicId;
    document.getElementById("manualPomoDateInput").value = session ? session.date : StorageRepo.todayISO(0);
    document.getElementById("manualPomoMinutesInput").value = session ? session.minutes : 45;
    document.getElementById("manualPomoModal").classList.remove("hidden");
  }

  // RENDER 9: LOGROS Y RECURSOS
  function renderAchievementsAndResources() {
    document.getElementById("certificatesInput").value = state.profile.certificates || 0;
    const badges = Engines.GamificationEngine.evaluateBadges(state);

    document.getElementById("badgesGrid").innerHTML = badges.map(b => `
      <div class="badge-card ${b.unlocked ? "unlocked" : ""}">
        <div class="badge-icon">${b.icon}</div>
        <h4>${escapeHTML(b.title)}</h4>
        <p class="text-muted mt-12">${escapeHTML(b.description)}</p>
        <div class="mt-12">
          <span class="badge ${b.unlocked ? "badge-warning" : "badge-info"}">${b.unlocked ? "DESBLOQUEADA" : "BLOQUEADA"}</span>
        </div>
      </div>
    `).join("");

    document.getElementById("globalResourcesGrid").innerHTML = ProjectsData.FREE_RESOURCES_CATALOG.map(r => `
      <div class="resource-card">
        <span class="badge badge-info">${escapeHTML(r.org)}</span>
        <h4 class="mt-12">${escapeHTML(r.title)}</h4>
        <p class="text-muted mt-12">${escapeHTML(r.desc)}</p>
        <a href="${escapeHTML(r.url)}" target="_blank" rel="noopener" class="btn btn-sm btn-primary mt-12">Abrir Recurso Oficial ↗</a>
      </div>
    `).join("");
  }

  // RENDER GUÍA DE BOTONES Y MÓDULOS (❓ GUÍA)
  const HELP_CATALOG = [
    {
      group: "Barra Superior y Control Global",
      items: [
        ["↩ Deshacer (Ctrl + Z)", "Revierte hasta las últimas 20 acciones (temas, ejercicios, tareas, metas, sesiones o cambios del planificador). También aparece en los avisos flotantes inferiores."],
        ["▶ Iniciar Pomodoro", "Acceso directo desde cualquier pantalla hacia el temporizador de enfoque."],
        ["⚠️ Retraso detectado", "Indicador automático que aparece si tienes tareas pendientes con fecha anterior a hoy."]
      ]
    },
    {
      group: "Barra Lateral — Herramientas de Sistema",
      items: [
        ["🌓 Tema", "Alterna instantáneamente entre el modo oscuro (Deep Focus) y el modo claro."],
        ["💾 Backup", "Descarga un archivo .json con todo tu progreso, historial Pomodoro, tareas y portafolio."],
        ["📂 Restaurar", "Carga un archivo .json previamente exportado y reemplaza el estado local."],
        ["🛠️ Datos", "Permite eliminar registros ficticios de demostración heredados, sincronizar métricas o reiniciar de fábrica."],
        ["❓ Guía", "Abre este manual de referencia rápida de todos los módulos y botones."]
      ]
    },
    {
      group: "Dashboard & Rutas (Modo Aprendiz)",
      items: [
        ["Sincronización de Gráficas", "Alterna las barras semanales y mensuales entre 'Solo Sesiones Pomodoro' o 'Pomodoro + Temas Completados'."],
        ["Estudiar Ahora en Modo Aprendiz →", "Te lleva directamente al siguiente tema recomendado según el orden de prioridad (Git & GitHub → Bases de Datos → Python → JS → React → Docker)."],
        ["✓ Marcar Tema como Completado", "Registra el tema como finalizado, actualiza el porcentaje de la ruta y guarda la fecha local."],
        ["💡 Pista / 🪜 Solución Paso a Paso", "Despliega ayudas progresivas en cada ejercicio sin bloquear tu aprendizaje."],
        ["↺ Reiniciar Quiz", "Limpia las opciones marcadas en la autoevaluación para volver a intentarla."]
      ]
    },
    {
      group: "Planificador Adaptativo & Calendario",
      items: [
        ["⚡ Reorganizar por Atraso (N días)", "Desplaza tus tareas pendientes N días hacia adelante distribuyendo la carga para no saturar un mismo día."],
        ["🔄 Reprogramar Vencidas Hoy", "Toma únicamente las tareas vencidas y las reparte una por día empezando desde hoy."],
        ["↩ Deshacer Cambio", "Revierte la última reorganización ejecutada en el planificador."],
        ["+ Nueva Tarea / ⏭️ Posponer +1d", "Crea tareas programadas en el calendario o mueve una tarea puntual al día siguiente."]
      ]
    },
    {
      group: "Pomodoro & Portafolio GitHub",
      items: [
        ["25/5, 50/10, ⚙️ Personalizado", "Configura la duración de estudio y descanso del temporizador."],
        ["✓ Registrar Sesión / + Manual", "Guarda inmediatamente una sesión completada o registra minutos estudiados fuera del reloj."],
        ["✏️ / 🗑️ en Historial Pomodoro", "Edita los minutos, fecha o tema de una sesión ya guardada, o elimínala si fue un error."],
        ["📄 Copiar README.md", "Genera y copia al portapapeles una plantilla Markdown estructurada lista para pegar en tu repositorio GitHub."]
      ]
    }
  ];

  function renderHelpModal(filterText = "") {
    const q = filterText.trim().toLowerCase();
    const container = document.getElementById("helpSectionsContainer");
    if (!container) return;

    const filteredGroups = HELP_CATALOG.map(g => ({
      group: g.group,
      items: g.items.filter(([btn, desc]) =>
        !q || g.group.toLowerCase().includes(q) || btn.toLowerCase().includes(q) || desc.toLowerCase().includes(q)
      )
    })).filter(g => g.items.length > 0);

    container.innerHTML = filteredGroups.length
      ? filteredGroups.map(g => `
        <div class="help-group">
          <h4>${escapeHTML(g.group)}</h4>
          ${g.items.map(([btn, desc]) => `
            <div class="help-item">
              <span class="help-btn-tag">${escapeHTML(btn)}</span>
              <span style="flex:1">${escapeHTML(desc)}</span>
            </div>
          `).join("")}
        </div>
      `).join("")
      : `<p class="text-muted">No se encontraron botones o módulos que coincidan con "${escapeHTML(filterText)}".</p>`;
  }

  function applyHelpTooltips() {
    document.querySelectorAll("[data-help]").forEach(el => {
      if (!el.getAttribute("title")) {
        el.setAttribute("title", el.getAttribute("data-help"));
      }
    });
  }

  function renderAll() {
    renderDashboard();
    if (activeView === "routes") renderRoutesAndApprentice();
    if (activeView === "exercises") renderExercisesBank();
    if (activeView === "planner") renderPlanner();
    if (activeView === "calendar") renderCalendar();
    if (activeView === "quarterly") renderQuarterlyProjects();
    if (activeView === "portfolio") renderPortfolio();
    if (activeView === "pomodoro") renderPomodoro();
    if (activeView === "achievements") renderAchievementsAndResources();
    applyHelpTooltips();
  }

  // MODALES Y EVENTOS GLOBALES
  function openTaskModal(task = null) {
    document.getElementById("taskModalTitle").textContent = task ? "Editar Tarea" : "Nueva Tarea";
    document.getElementById("taskIdInput").value = task ? task.id : "";
    document.getElementById("taskTitleInput").value = task ? task.title : "";
    document.getElementById("taskRouteInput").value = task ? task.route : "Git & GitHub";
    document.getElementById("taskDateInput").value = task ? task.date : selectedDayISO;
    document.getElementById("taskDurationInput").value = task ? task.duration : 60;
    document.getElementById("taskPriorityInput").value = task ? task.priority : "Alta";
    document.getElementById("taskNotesInput").value = task ? (task.notes || "") : "";
    document.getElementById("taskModal").classList.remove("hidden");
  }

  function bindEvents() {
    document.querySelectorAll(".nav-item").forEach(btn => {
      btn.onclick = () => switchView(btn.dataset.view);
    });

    document.getElementById("mobileMenuBtn").onclick = () => {
      document.getElementById("sidebar").classList.toggle("open");
    };

    // Deshacer Global y atajo Ctrl+Z
    document.getElementById("globalUndoBtn").onclick = performUndo;
    document.getElementById("undoPlannerBtn").onclick = performUndo;

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        const tag = (document.activeElement?.tagName || "").toLowerCase();
        const isEditable = tag === "input" || tag === "textarea" || tag === "select" || document.activeElement?.isContentEditable;
        if (!isEditable && undoStack.length > 0) {
          e.preventDefault();
          performUndo();
        }
      }
    });

    document.getElementById("toggleThemeBtn").onclick = () => {
      state.profile.theme = state.profile.theme === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", state.profile.theme);
      StorageRepo.saveState(state);
      showToast(`Tema cambiado a modo ${state.profile.theme === "dark" ? "oscuro" : "claro"}`, false);
    };

    document.getElementById("exportBackupBtn").onclick = () => {
      StorageRepo.exportJSON(state);
      showToast("💾 Respaldo JSON descargado", false);
    };

    document.getElementById("importBackupInput").onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      StorageRepo.importJSON(file, (err, loaded) => {
        if (err) return showToast(`❌ ${err.message}`, false);
        pushUndo("Importar respaldo JSON");
        state = loaded;
        document.documentElement.setAttribute("data-theme", state.profile.theme || "dark");
        renderAll();
        showToast("📂 Respaldo restaurado exitosamente");
      });
    };

    // Modal Gestión de Datos (🛠️ Datos)
    document.getElementById("openDataModalBtn").onclick = () => {
      document.getElementById("dataManagerModal").classList.remove("hidden");
    };
    document.getElementById("closeDataModalBtn").onclick = () => {
      document.getElementById("dataManagerModal").classList.add("hidden");
    };

    document.getElementById("cleanMockDataBtn").onclick = () => {
      pushUndo("Limpiar datos ficticios heredados");
      const removed = StorageRepo.cleanLegacyMockData(state);
      document.getElementById("dataManagerModal").classList.add("hidden");
      if (removed > 0) {
        persistAndRender(`🧹 Se eliminaron ${removed} registro(s) de prueba`);
      } else {
        undoStack.pop();
        updateUndoButtons();
        showToast("✓ No se encontraron datos ficticios pendientes", false);
      }
    };

    document.getElementById("recalcMetricsBtn").onclick = () => {
      StorageRepo.saveState(state);
      renderAll();
      document.getElementById("dataManagerModal").classList.add("hidden");
      showToast("🔄 Métricas y almacenamiento sincronizados", false);
    };

    document.getElementById("factoryResetBtn").onclick = () => {
      if (!confirm("¿Seguro que deseas borrar todo tu progreso local y reiniciar Learning OS desde cero?")) return;
      pushUndo("Reinicio completo de fábrica");
      state = StorageRepo.createDefaultState();
      document.getElementById("dataManagerModal").classList.add("hidden");
      persistAndRender("⚠️ Estado reiniciado desde cero");
    };

    // Modal Guía de Botones (❓ Guía)
    document.getElementById("openHelpModalBtn").onclick = () => {
      document.getElementById("helpSearchInput").value = "";
      renderHelpModal("");
      document.getElementById("helpModal").classList.remove("hidden");
    };
    document.getElementById("closeHelpModalBtn").onclick = () => {
      document.getElementById("helpModal").classList.add("hidden");
    };
    document.getElementById("helpSearchInput").oninput = (e) => {
      renderHelpModal(e.target.value);
    };

    document.getElementById("quickPomodoroBtn").onclick = () => switchView("pomodoro");

    // Selector sincronización gráficas Dashboard
    document.getElementById("chartSyncMode").onchange = (e) => {
      state.profile.chartSyncMode = e.target.value;
      persistAndRender("Vista de gráficas actualizada", false);
    };

    // Filtros Banco de Ejercicios
    ["exCategoryFilter", "exDifficultyFilter", "exStatusFilter"].forEach(id => {
      document.getElementById(id).onchange = renderExercisesBank;
    });
    document.getElementById("exSearchInput").oninput = renderExercisesBank;

    // Planificador Adaptativo
    document.getElementById("simulateDelayBtn").onclick = () => {
      const days = document.getElementById("delayDaysInput").value;
      pushUndo(`Reorganizar atraso (${days}d)`, true);
      const report = Engines.AdaptivePlannerEngine.reorganizeByDelay(state, days);
      persistAndRender(`⚡ ${report.movedCount} tareas reorganizadas`);
    };

    document.getElementById("autoFixOverdueBtn").onclick = () => {
      pushUndo("Reprogramar tareas vencidas", true);
      const moved = Engines.AdaptivePlannerEngine.rescheduleOverdueFromToday(state);
      persistAndRender(`🔄 ${moved} tarea(s) vencida(s) reprogramada(s)`);
    };

    // Calendario
    document.getElementById("prevMonthBtn").onclick = () => {
      calMonth--;
      if (calMonth < 0) { calMonth = 11; calYear--; }
      renderCalendar();
    };
    document.getElementById("nextMonthBtn").onclick = () => {
      calMonth++;
      if (calMonth > 11) { calMonth = 0; calYear++; }
      renderCalendar();
    };
    document.querySelectorAll(".cal-filter").forEach(btn => {
      btn.onclick = () => {
        calFilter = btn.dataset.calfilter;
        document.querySelectorAll(".cal-filter").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderCalendar();
      };
    });

    document.getElementById("openTaskModalBtn").onclick = () => openTaskModal(null);
    document.getElementById("closeTaskModalBtn").onclick = () => document.getElementById("taskModal").classList.add("hidden");
    document.getElementById("cancelTaskBtn").onclick = () => document.getElementById("taskModal").classList.add("hidden");

    document.getElementById("taskForm").onsubmit = (e) => {
      e.preventDefault();
      const id = document.getElementById("taskIdInput").value;
      pushUndo(id ? "Editar tarea" : "Crear tarea");
      const payload = {
        id: id || `tsk-${Date.now()}`,
        title: document.getElementById("taskTitleInput").value.trim(),
        route: document.getElementById("taskRouteInput").value,
        date: document.getElementById("taskDateInput").value,
        duration: Number(document.getElementById("taskDurationInput").value) || 60,
        priority: document.getElementById("taskPriorityInput").value,
        notes: document.getElementById("taskNotesInput").value.trim(),
        status: "pending"
      };
      if (id) {
        const idx = state.tasks.findIndex(t => t.id === id);
        if (idx >= 0) {
          payload.status = state.tasks[idx].status;
          state.tasks[idx] = payload;
        }
      } else {
        state.tasks.push(payload);
      }
      document.getElementById("taskModal").classList.add("hidden");
      persistAndRender(id ? "✏️ Tarea actualizada" : "✅ Tarea creada");
    };

    // Portafolio Modal
    document.getElementById("openPortfolioModalBtn").onclick = () => {
      document.getElementById("portfolioForm").reset();
      document.getElementById("portIdInput").value = "";
      document.getElementById("portfolioModal").classList.remove("hidden");
    };
    document.getElementById("closePortfolioModalBtn").onclick = () => document.getElementById("portfolioModal").classList.add("hidden");
    document.getElementById("cancelPortfolioBtn").onclick = () => document.getElementById("portfolioModal").classList.add("hidden");

    document.getElementById("portImgFileInput").onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => { document.getElementById("portImgInput").value = ev.target.result; };
      reader.readAsDataURL(file);
    };

    document.getElementById("portfolioForm").onsubmit = (e) => {
      e.preventDefault();
      const title = document.getElementById("portTitleInput").value.trim();
      pushUndo(`Agregar proyecto "${title}"`);
      state.portfolio.push({
        id: `port-${Date.now()}`,
        title,
        description: document.getElementById("portDescInput").value.trim(),
        technologies: document.getElementById("portTechInput").value.split(",").map(s => s.trim()).filter(Boolean),
        repoUrl: document.getElementById("portRepoInput").value.trim(),
        videoUrl: document.getElementById("portVideoInput").value.trim(),
        screenshot: document.getElementById("portImgInput").value.trim(),
        learnings: document.getElementById("portLearningsInput").value.trim()
      });
      document.getElementById("portfolioModal").classList.add("hidden");
      persistAndRender("💼 Proyecto agregado al portafolio");
    };

    // Pomodoro Controls
    document.querySelectorAll(".pomo-mode").forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll(".pomo-mode").forEach(b => b.classList.remove("active", "btn-primary"));
        btn.classList.add("active", "btn-primary");
        if (btn.dataset.work === "custom") {
          document.getElementById("customPomoBox").classList.remove("hidden");
        } else {
          document.getElementById("customPomoBox").classList.add("hidden");
          pomoWorkMins = Number(btn.dataset.work);
          pomoBreakMins = Number(btn.dataset.break);
          pomoIsBreak = false;
          pomoSecondsLeft = pomoWorkMins * 60;
          updateClockDisplay();
        }
      };
    });

    document.getElementById("applyCustomPomoBtn").onclick = () => {
      pomoWorkMins = Math.max(5, Number(document.getElementById("customWorkInput").value) || 40);
      pomoBreakMins = Math.max(1, Number(document.getElementById("customBreakInput").value) || 8);
      pomoIsBreak = false;
      pomoSecondsLeft = pomoWorkMins * 60;
      updateClockDisplay();
    };

    document.getElementById("pomoStartBtn").onclick = () => {
      if (pomoTimerId) return;
      pomoTimerId = setInterval(() => {
        if (pomoSecondsLeft > 0) {
          pomoSecondsLeft--;
          updateClockDisplay();
        } else {
          clearInterval(pomoTimerId);
          pomoTimerId = null;
          if (!pomoIsBreak) {
            recordPomodoroSession(pomoWorkMins);
            pomoIsBreak = true;
            pomoSecondsLeft = pomoBreakMins * 60;
          } else {
            pomoIsBreak = false;
            pomoSecondsLeft = pomoWorkMins * 60;
            showToast("⏰ Descanso terminado. Listo para la siguiente sesión.", false);
          }
          updateClockDisplay();
        }
      }, 1000);
    };

    document.getElementById("pomoPauseBtn").onclick = () => {
      clearInterval(pomoTimerId);
      pomoTimerId = null;
    };

    document.getElementById("pomoResetBtn").onclick = () => {
      clearInterval(pomoTimerId);
      pomoTimerId = null;
      pomoIsBreak = false;
      pomoSecondsLeft = pomoWorkMins * 60;
      updateClockDisplay();
    };

    document.getElementById("pomoCompleteNowBtn").onclick = () => {
      recordPomodoroSession(pomoWorkMins);
    };

    // Registro y edición manual Pomodoro
    document.getElementById("openManualPomoBtn").onclick = () => openManualPomoModal(null);
    document.getElementById("closeManualPomoBtn").onclick = () => document.getElementById("manualPomoModal").classList.add("hidden");
    document.getElementById("cancelManualPomoBtn").onclick = () => document.getElementById("manualPomoModal").classList.add("hidden");

    document.getElementById("manualPomoForm").onsubmit = (e) => {
      e.preventDefault();
      const editId = document.getElementById("manualPomoIdInput").value;
      const topicId = document.getElementById("manualPomoTopicInput").value;
      const topic = CurriculumData.getTopicById(topicId) || { title: "Estudio General", routeTitle: "Git & GitHub" };
      const date = document.getElementById("manualPomoDateInput").value;
      const minutes = Math.max(1, Number(document.getElementById("manualPomoMinutesInput").value) || 45);

      pushUndo(editId ? "Editar sesión Pomodoro" : `Registrar sesión manual (+${minutes}m)`);

      if (editId) {
        const idx = state.pomodoroHistory.findIndex(x => x.id === editId);
        if (idx >= 0) {
          state.pomodoroHistory[idx] = {
            ...state.pomodoroHistory[idx],
            topicId: topic.id || "",
            topicTitle: topic.title,
            route: topic.routeTitle,
            date,
            minutes
          };
        }
      } else {
        state.pomodoroHistory.push({
          id: `pom-${Date.now()}`,
          topicId: topic.id || "",
          date,
          topicTitle: topic.title,
          route: topic.routeTitle,
          minutes
        });
      }

      document.getElementById("manualPomoModal").classList.add("hidden");
      persistAndRender(editId ? "✏️ Sesión actualizada" : `✅ Sesión manual registrada (+${minutes}m)`);
    };

    // Certificados
    document.getElementById("saveCertBtn").onclick = () => {
      pushUndo("Actualizar certificados");
      state.profile.certificates = Math.max(0, Number(document.getElementById("certificatesInput").value) || 0);
      persistAndRender("🎓 Certificados actualizados");
    };
  }

  // INICIALIZACIÓN
  document.addEventListener("DOMContentLoaded", () => {
    document.documentElement.setAttribute("data-theme", state.profile.theme || "dark");
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
    bindEvents();
    updateUndoButtons();
    renderAll();
  });
})();