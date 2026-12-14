/* ==========================================================================
   LEARNING OS — CONTROLADOR PRINCIPAL DE INTERFAZ Y ESTADO REACTIVO
   ========================================================================== */
(function () {
  const { StorageRepo, CurriculumData, ExercisesData, ProjectsData, Engines } = window.LearningOS;

  let state = StorageRepo.loadState();
  let activeView = "dashboard";
  let selectedRouteId = "databases";
  let selectedTopicId = "db-01";
  let selectedQuarterId = "qp-1";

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

  function persistAndRender() {
    StorageRepo.saveState(state);
    renderAll();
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
    dashboard: ["Dashboard Principal", "Prioridad actual: Fundamentos de Bases de Datos & SQL"],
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

    const totalMinutes = (state.pomodoroHistory || []).reduce((acc, s) => acc + Number(s.minutes || 0), 0);
    const totalHours = (totalMinutes / 60).toFixed(1);

    const completedQuarterly = ProjectsData.QUARTERLY_PROJECTS.filter(qp => {
      const done = state.quarterlyChecklist?.[qp.id] || [];
      return done.length === qp.checklist.length;
    }).length;
    const totalProjectsDone = completedQuarterly + (state.portfolio || []).length;
    const streakDays = Engines.GamificationEngine.computeStreakDays(state);
    const overdueTasks = Engines.AdaptivePlannerEngine.detectOverdueTasks(state);

    // Alerta de retraso en topbar y sidebar streak
    document.getElementById("sidebarStreak").textContent = `🔥 ${streakDays} días de racha`;
    const delayBadge = document.getElementById("delayAlertBadge");
    if (overdueTasks.length > 0) {
      delayBadge.textContent = `⚠️ ${overdueTasks.length} tarea(s) vencida(s)`;
      delayBadge.classList.remove("hidden");
    } else {
      delayBadge.classList.add("hidden");
    }

    // Banner Recomendación Siguiente Tarea
    const rec = Engines.RecommendationEngine.getNextRecommendation(state);
    const recBanner = document.getElementById("recommendationBanner");
    if (rec) {
      const pillsHTML = rec.recentCompleted.length
        ? rec.recentCompleted.map(t => `<span class="badge badge-success">✅ ${escapeHTML(t.title)}</span>`).join("")
        : `<span class="badge badge-info">🚀 Inicio recomendado de ruta</span>`;

      recBanner.innerHTML = `
        <div>
          <div class="rec-completed-pills">${pillsHTML}</div>
          <div class="rec-title">▶ Próxima tarea recomendada: ${escapeHTML(rec.topic.title)} <span class="badge badge-primary">${escapeHTML(rec.routeTitle)}</span></div>
          <div class="rec-meta">⏱️ Duración: <strong>${rec.duration} minutos</strong> • 💡 Motivo: ${escapeHTML(rec.reason)}</div>
        </div>
        <button class="btn btn-primary" id="startRecommendedBtn">Estudiar Ahora en Modo Aprendiz →</button>
      `;
      document.getElementById("startRecommendedBtn").onclick = () => {
        selectedRouteId = rec.topic.routeId;
        selectedTopicId = rec.topic.id;
        switchView("routes");
      };
    } else {
      recBanner.innerHTML = `<div><div class="rec-title">🎉 ¡Felicitaciones Nicolás! Has completado los 59 temas de todas las rutas.</div></div>`;
    }

    // KPIs
    document.getElementById("dashboardKpis").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Progreso General</div>
        <div class="kpi-value">${generalPct}%</div>
        <div class="kpi-sub">${completedCount} de ${allTopics.length} temas completados</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Horas Estudiadas</div>
        <div class="kpi-value">${totalHours}h</div>
        <div class="kpi-sub">${totalMinutes} min registrados en Pomodoro</div>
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

    // Gráficas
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

    // Avance por Ruta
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
      <button class="route-tab ${r.id === selectedRouteId ? "active" : ""}" data-route="${r.id}">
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
        <button class="topic-item ${t.id === selectedTopicId ? "active" : ""} ${isDone ? "done" : ""}" data-topic="${t.id}">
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
        <button class="btn ${isTopicCompleted ? "btn-secondary" : "btn-primary"}" id="toggleTopicCompleteBtn">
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
              <button class="btn btn-sm btn-ghost toggle-reveal" data-target="hint-${topic.id}-${idx}">💡 Ver / Ocultar Pista</button>
              <button class="btn btn-sm btn-primary toggle-reveal" data-target="sol-${topic.id}-${idx}">🪜 Ver / Ocultar Solución Paso a Paso</button>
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
        <h4>5. 📝 Autoevaluación Rápida (Quiz)</h4>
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
      const set = new Set(state.completedTopics || []);
      if (set.has(topic.id)) set.delete(topic.id);
      else set.add(topic.id);
      state.completedTopics = Array.from(set);
      persistAndRender();
    };

    workspace.querySelectorAll(".toggle-reveal").forEach(btn => {
      btn.onclick = () => {
        document.getElementById(btn.dataset.target)?.classList.toggle("hidden");
      };
    });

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
          fb.innerHTML = `<span class="badge badge-danger">❌ Revisa la opción resaltada en verde y vuelve a leer la teoría arriba.</span>`;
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

    // Renderizar primeros 40 filtrados para rendimiento instantáneo y fluidez 60fps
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
            <button class="btn btn-sm ${isSolved ? "btn-secondary" : "btn-ghost"} toggle-ex-solved" data-exid="${ex.id}">
              ${isSolved ? "✅ Resuelto" : "Marcar Resuelto"}
            </button>
          </div>
          <p>${escapeHTML(ex.statement)}</p>
          <div class="task-actions">
            <button class="btn btn-sm btn-ghost ex-toggle" data-target="ex-hint-${ex.id}">💡 Pista</button>
            <button class="btn btn-sm btn-ghost ex-toggle" data-target="ex-steps-${ex.id}">🪜 Solución Paso a Paso</button>
            <button class="btn btn-sm btn-primary ex-toggle" data-target="ex-sol-${ex.id}">💻 Solución Final</button>
            <button class="btn btn-sm btn-danger ex-toggle" data-target="ex-err-${ex.id}">⚠️ Error Común</button>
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
        const set = new Set(state.solvedExercises || []);
        const id = btn.dataset.exid;
        if (set.has(id)) set.delete(id);
        else set.add(id);
        state.solvedExercises = Array.from(set);
        persistAndRender();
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
            <button class="btn btn-sm btn-ghost add-goal-btn" data-scope="${key}">+ Meta</button>
          </div>
          <div>
            ${items.map(g => `
              <div class="goal-item">
                <label style="display:flex;align-items:center;gap:8px;cursor:pointer;flex:1">
                  <input type="checkbox" class="toggle-goal-chk" data-scope="${key}" data-gid="${g.id}" ${g.done ? "checked" : ""} />
                  <span style="${g.done ? "text-decoration:line-through;opacity:0.65" : ""}">${escapeHTML(g.text)}</span>
                </label>
                <button class="btn btn-sm btn-ghost del-goal-btn" data-scope="${key}" data-gid="${g.id}">✕</button>
              </div>
            `).join("")}
          </div>
        </div>
      `;
    }).join("");

    document.querySelectorAll(".toggle-goal-chk").forEach(chk => {
      chk.onchange = () => {
        const list = state.goals[chk.dataset.scope];
        const target = list.find(x => x.id === chk.dataset.gid);
        if (target) target.done = chk.checked;
        persistAndRender();
      };
    });

    document.querySelectorAll(".del-goal-btn").forEach(btn => {
      btn.onclick = () => {
        state.goals[btn.dataset.scope] = state.goals[btn.dataset.scope].filter(x => x.id !== btn.dataset.gid);
        persistAndRender();
      };
    });

    document.querySelectorAll(".add-goal-btn").forEach(btn => {
      btn.onclick = () => {
        const text = prompt("Escribe tu nueva meta:");
        if (text && text.trim()) {
          state.goals[btn.dataset.scope].push({ id: `g-${Date.now()}`, text: text.trim(), done: false });
          persistAndRender();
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

    // Lista lateral según filtro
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
                <button class="btn btn-sm btn-secondary tsk-toggle" data-id="${t.id}">${t.status === "completed" ? "↺ Reabrir" : "✓ Completar"}</button>
                <button class="btn btn-sm btn-ghost tsk-postpone" data-id="${t.id}">⏭️ Posponer +1d</button>
                <button class="btn btn-sm btn-ghost tsk-edit" data-id="${t.id}">✏️ Editar</button>
                <button class="btn btn-sm btn-danger tsk-del" data-id="${t.id}">🗑️ Eliminar</button>
              </div>
            </div>
          `;
        }).join("")
      : `<p class="text-muted">No hay tareas en esta vista. Haz clic en "+ Nueva Tarea" para programar.</p>`;

    document.querySelectorAll(".tsk-toggle").forEach(btn => {
      btn.onclick = () => {
        const t = state.tasks.find(x => x.id === btn.dataset.id);
        if (t) t.status = t.status === "completed" ? "pending" : "completed";
        persistAndRender();
      };
    });

    document.querySelectorAll(".tsk-postpone").forEach(btn => {
      btn.onclick = () => {
        const t = state.tasks.find(x => x.id === btn.dataset.id);
        if (t) t.date = Engines.addDaysISO(t.date, 1);
        persistAndRender();
      };
    });

    document.querySelectorAll(".tsk-edit").forEach(btn => {
      btn.onclick = () => openTaskModal(state.tasks.find(x => x.id === btn.dataset.id));
    });

    document.querySelectorAll(".tsk-del").forEach(btn => {
      btn.onclick = () => {
        state.tasks = state.tasks.filter(x => x.id !== btn.dataset.id);
        persistAndRender();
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
        const idx = Number(chk.dataset.idx);
        const set = new Set(state.quarterlyChecklist?.[qp.id] || []);
        if (chk.checked) set.add(idx);
        else set.delete(idx);
        state.quarterlyChecklist[qp.id] = Array.from(set);
        persistAndRender();
      };
    });
  }

  // RENDER 7: PORTAFOLIO GITHUB
  function renderPortfolio() {
    const items = state.portfolio || [];
    document.getElementById("portfolioGrid").innerHTML = items.map(p => `
      <div class="card">
        ${p.screenshot ? `<img src="${escapeHTML(p.screenshot)}" alt="${escapeHTML(p.title)}" class="portfolio-img" />` : ""}
        <h3>${escapeHTML(p.title)}</h3>
        <p class="text-muted mt-12">${escapeHTML(p.description)}</p>
        <div class="tech-tags">
          ${(p.technologies || []).map(t => `<span class="badge badge-primary">${escapeHTML(t)}</span>`).join("")}
        </div>
        <p class="mt-12" style="font-size:0.86rem"><strong>💡 Aprendizajes:</strong> ${escapeHTML(p.learnings)}</p>
        <div class="task-actions mt-16">
          ${p.repoUrl ? `<a href="${escapeHTML(p.repoUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-primary">GitHub Repo ↗</a>` : ""}
          ${p.videoUrl ? `<a href="${escapeHTML(p.videoUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-secondary">Video Demo ↗</a>` : ""}
          <button class="btn btn-sm btn-ghost copy-readme-btn" data-id="${p.id}">📄 Copiar README.md</button>
          <button class="btn btn-sm btn-danger del-port-btn" data-id="${p.id}">Eliminar</button>
        </div>
      </div>
    `).join("");

    document.querySelectorAll(".copy-readme-btn").forEach(btn => {
      btn.onclick = () => {
        const p = state.portfolio.find(x => x.id === btn.dataset.id);
        if (!p) return;
        const md = `# ${p.title}\n\n## Descripción\n${p.description}\n\n## Tecnologías Utilizadas\n${p.technologies.map(t => `- ${t}`).join("\n")}\n\n## Aprendizajes Técnicos Clave\n${p.learnings}\n\n## Enlaces\n- Repositorio: ${p.repoUrl || "N/A"}\n- Demo: ${p.videoUrl || "N/A"}\n`;
        navigator.clipboard?.writeText(md);
        alert("Plantilla README.md copiada al portapapeles para tu repositorio GitHub.");
      };
    });

    document.querySelectorAll(".del-port-btn").forEach(btn => {
      btn.onclick = () => {
        state.portfolio = state.portfolio.filter(x => x.id !== btn.dataset.id);
        persistAndRender();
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

  function renderPomodoro() {
    const select = document.getElementById("pomoTopicSelect");
    if (select.options.length === 0) {
      CurriculumData.getAllTopics().forEach(t => {
        const opt = document.createElement("option");
        opt.value = t.id;
        opt.textContent = `[${t.routeTitle}] ${t.order}. ${t.title}`;
        select.appendChild(opt);
      });
    }
    updateClockDisplay();

    const history = state.pomodoroHistory || [];
    const totalMins = history.reduce((acc, h) => acc + Number(h.minutes || 0), 0);
    document.getElementById("pomoTotalMinutesBadge").textContent = `${totalMins} min (${(totalMins / 60).toFixed(1)}h)`;

    document.getElementById("pomoHistoryList").innerHTML = history.slice().reverse().map(h => `
      <div class="history-item">
        <div>
          <strong>${escapeHTML(h.topicTitle)}</strong>
          <div class="text-muted">${escapeHTML(h.route)} • ${h.date}</div>
        </div>
        <span class="badge badge-success">+${h.minutes} min</span>
      </div>
    `).join("");
  }

  function recordPomodoroSession(minutes) {
    const topicId = document.getElementById("pomoTopicSelect").value;
    const topic = CurriculumData.getTopicById(topicId) || { title: "Estudio General", routeTitle: "Bases de Datos" };
    state.pomodoroHistory.push({
      id: `pom-${Date.now()}`,
      date: StorageRepo.todayISO(0),
      topicTitle: topic.title,
      route: topic.routeTitle,
      minutes: Number(minutes)
    });
    persistAndRender();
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
  }

  // MODALES Y EVENTOS GLOBALES
  function openTaskModal(task = null) {
    document.getElementById("taskModalTitle").textContent = task ? "Editar Tarea" : "Nueva Tarea";
    document.getElementById("taskIdInput").value = task ? task.id : "";
    document.getElementById("taskTitleInput").value = task ? task.title : "";
    document.getElementById("taskRouteInput").value = task ? task.route : "Bases de Datos";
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

    document.getElementById("toggleThemeBtn").onclick = () => {
      state.profile.theme = state.profile.theme === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", state.profile.theme);
      StorageRepo.saveState(state);
    };

    document.getElementById("exportBackupBtn").onclick = () => StorageRepo.exportJSON(state);
    document.getElementById("importBackupInput").onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      StorageRepo.importJSON(file, (err, loaded) => {
        if (err) return alert(err.message);
        state = loaded;
        renderAll();
        alert("Respaldo restaurado exitosamente.");
      });
    };

    document.getElementById("quickPomodoroBtn").onclick = () => switchView("pomodoro");

    // Filtros Banco de Ejercicios
    ["exCategoryFilter", "exDifficultyFilter", "exStatusFilter"].forEach(id => {
      document.getElementById(id).onchange = renderExercisesBank;
    });
    document.getElementById("exSearchInput").oninput = renderExercisesBank;

    // Planificador Adaptativo
    document.getElementById("simulateDelayBtn").onclick = () => {
      const days = document.getElementById("delayDaysInput").value;
      const report = Engines.AdaptivePlannerEngine.reorganizeByDelay(state, days);
      persistAndRender();
      alert(report.message);
    };

    document.getElementById("autoFixOverdueBtn").onclick = () => {
      const moved = Engines.AdaptivePlannerEngine.rescheduleOverdueFromToday(state);
      persistAndRender();
      alert(`Se reprogramaron ${moved} tareas vencidas distribuyéndolas desde hoy.`);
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
        if (idx >= 0) payload.status = state.tasks[idx].status;
        state.tasks[idx] = payload;
      } else {
        state.tasks.push(payload);
      }
      document.getElementById("taskModal").classList.add("hidden");
      persistAndRender();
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
      state.portfolio.push({
        id: `port-${Date.now()}`,
        title: document.getElementById("portTitleInput").value.trim(),
        description: document.getElementById("portDescInput").value.trim(),
        technologies: document.getElementById("portTechInput").value.split(",").map(s => s.trim()).filter(Boolean),
        repoUrl: document.getElementById("portRepoInput").value.trim(),
        videoUrl: document.getElementById("portVideoInput").value.trim(),
        screenshot: document.getElementById("portImgInput").value.trim(),
        learnings: document.getElementById("portLearningsInput").value.trim()
      });
      document.getElementById("portfolioModal").classList.add("hidden");
      persistAndRender();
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
            alert("¡Sesión Pomodoro completada y registrada! Inicia tu descanso.");
          } else {
            pomoIsBreak = false;
            pomoSecondsLeft = pomoWorkMins * 60;
            alert("Descanso terminado. Listo para la siguiente sesión.");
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
      alert(`Se registraron ${pomoWorkMins} minutos de estudio en tu historial.`);
    };

    // Certificados
    document.getElementById("saveCertBtn").onclick = () => {
      state.profile.certificates = Math.max(0, Number(document.getElementById("certificatesInput").value) || 0);
      persistAndRender();
    };
  }

  // INICIALIZACIÓN
  document.addEventListener("DOMContentLoaded", () => {
    document.documentElement.setAttribute("data-theme", state.profile.theme || "dark");
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
    bindEvents();
    renderAll();
  });
})();
