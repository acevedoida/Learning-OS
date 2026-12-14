/* ==========================================================================
   LEARNING OS — MOTORES DE DOMINIO (Recomendación, Adaptación, Analítica, Logros)
   Lógica pura desacoplada de la UI para reutilización directa en React V2
   ========================================================================== */
window.LearningOS = window.LearningOS || {};

(function (ns) {
  function addDaysISO(dateISO, days) {
    const [y, m, d] = dateISO.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + Number(days));
    const yy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, "0");
    const dd = String(dt.getDate()).padStart(2, "0");
    return `${yy}-${mm}-${dd}`;
  }

  // 1. MOTOR DE RECOMENDACIÓN INTELIGENTE (Prioriza Git & GitHub -> Bases de Datos -> FullStack)
  const RecommendationEngine = {
    getNextRecommendation(state) {
      const completedSet = new Set(state.completedTopics || []);
      const routes = ns.CurriculumData.ROUTES.slice().sort((a, b) => a.priority - b.priority);

      for (const route of routes) {
        const nextTopic = route.topics.find(t => !completedSet.has(t.id));
        if (nextTopic) {
          const prevCompleted = route.topics
            .filter(t => t.order < nextTopic.order && completedSet.has(t.id))
            .slice(-3);

          return {
            topic: nextTopic,
            routeTitle: route.title,
            recentCompleted: prevCompleted,
            duration: nextTopic.duration,
            reason: nextTopic.rationale
          };
        }
      }

      return null;
    }
  };

  // 2. MOTOR DE PLANIFICACIÓN ADAPTATIVA ANTE RETRASOS
  const AdaptivePlannerEngine = {
    detectOverdueTasks(state) {
      const today = ns.StorageRepo.todayISO(0);
      return (state.tasks || []).filter(t => t.status !== "completed" && t.date < today);
    },

    reorganizeByDelay(state, delayDays = 5) {
      const days = Math.max(1, Number(delayDays) || 5);
      const today = ns.StorageRepo.todayISO(0);
      const dailyCapMinutes = state.profile?.dailyTargetMinutes || 90;
      const dailyLoad = {};

      (state.tasks || []).forEach(t => {
        if (t.status !== "completed" && t.date >= today) {
          dailyLoad[t.date] = (dailyLoad[t.date] || 0) + (t.duration || 60);
        }
      });

      let movedCount = 0;
      state.tasks = (state.tasks || []).map(task => {
        if (task.status === "completed") return task;

        let candidateDate = task.date < today
          ? addDaysISO(today, 1)
          : addDaysISO(task.date, days);

        while ((dailyLoad[candidateDate] || 0) + (task.duration || 60) > dailyCapMinutes * 2) {
          candidateDate = addDaysISO(candidateDate, 1);
        }

        dailyLoad[candidateDate] = (dailyLoad[candidateDate] || 0) + (task.duration || 60);
        movedCount++;

        return {
          ...task,
          date: candidateDate,
          rescheduleCount: (task.rescheduleCount || 0) + 1
        };
      });

      const report = {
        timestamp: new Date().toISOString(),
        delayDays: days,
        movedCount,
        message: `Plan reorganizado por atraso de ${days} día(s): ${movedCount} tareas pendientes redistribuidas sin sobrecargar tu jornada.`
      };
      state.delayLog = [report, ...(state.delayLog || [])].slice(0, 10);
      return report;
    },

    rescheduleOverdueFromToday(state) {
      const today = ns.StorageRepo.todayISO(0);
      let cursorOffset = 0;
      let count = 0;

      state.tasks = (state.tasks || []).map(task => {
        if (task.status !== "completed" && task.date < today) {
          const newDate = addDaysISO(today, cursorOffset);
          cursorOffset += 1;
          count++;
          return { ...task, date: newDate, rescheduleCount: (task.rescheduleCount || 0) + 1 };
        }
        return task;
      });

      return count;
    }
  };

  // 3. MOTOR DE LOGROS Y RACHAS
  const GamificationEngine = {
    computeStreakDays(state) {
      const activeDates = new Set();
      (state.pomodoroHistory || []).forEach(p => { if (p.date) activeDates.add(p.date); });
      (state.tasks || []).forEach(t => { if (t.status === "completed" && t.date) activeDates.add(t.date); });
      Object.values(state.topicCompletionDates || {}).forEach(d => { if (d) activeDates.add(d); });

      if (activeDates.size === 0) return 0;

      let streak = 0;
      let offset = 0;
      const today = ns.StorageRepo.todayISO(0);
      const yesterday = ns.StorageRepo.todayISO(-1);

      if (!activeDates.has(today) && !activeDates.has(yesterday)) {
        return 0;
      }
      if (!activeDates.has(today) && activeDates.has(yesterday)) {
        offset = -1;
      }

      while (activeDates.has(ns.StorageRepo.todayISO(offset))) {
        streak++;
        offset--;
      }
      return streak;
    },

    evaluateBadges(state) {
      const completed = new Set(state.completedTopics || []);
      const solved = state.solvedExercises || [];
      const streak = this.computeStreakDays(state);
      const dbRoute = ns.CurriculumData.ROUTES.find(r => r.id === "databases");
      const first11DbDone = dbRoute ? dbRoute.topics.slice(0, 11).every(t => completed.has(t.id)) : false;

      const quarterlyDone = ns.ProjectsData.QUARTERLY_PROJECTS.some(qp => {
        const checks = state.quarterlyChecklist?.[qp.id] || [];
        return checks.length === qp.checklist.length && qp.checklist.length > 0;
      });

      const allBadges = [
        {
          id: "badge-first-git",
          icon: "🐙",
          title: "Primer Repositorio GitHub",
          description: "Domina la sincronización remota en GitHub completando el tema 4 de Git & GitHub."
        },
        ...ns.ProjectsData.BADGES
      ];

      const unlockedMap = {
        "badge-first-git": completed.has("git-04"),
        "badge-first-sql": completed.has("db-12") || solved.some(id => id.startsWith("sql-")),
        "badge-first-join": completed.has("db-19"),
        "badge-first-db": first11DbDone,
        "badge-first-project": quarterlyDone || (state.portfolio || []).length >= 1,
        "badge-streak-7": streak >= 7,
        "badge-streak-30": streak >= 30,
        "badge-first-cert": Number(state.profile?.certificates || 0) >= 1
      };

      return allBadges.map(b => ({
        ...b,
        unlocked: Boolean(unlockedMap[b.id])
      }));
    }
  };

  // 4. MOTOR DE ANALÍTICA Y GRÁFICAS CANVAS NATIVAS
  const AnalyticsEngine = {
    getTopicMinutesByDate(state) {
      const map = {};
      const dates = state.topicCompletionDates || {};
      (state.completedTopics || []).forEach(tid => {
        const date = dates[tid];
        if (!date) return;
        const topic = ns.CurriculumData.getTopicById(tid);
        if (topic) {
          map[date] = (map[date] || 0) + Number(topic.duration || 0);
        }
      });
      return map;
    },

    getWeeklySeries(state) {
      const mode = state.profile?.chartSyncMode || "pomodoro";
      const topicMinsMap = mode === "combined" ? this.getTopicMinutesByDate(state) : {};
      const labels = [];
      const values = [];

      for (let i = 6; i >= 0; i--) {
        const iso = ns.StorageRepo.todayISO(-i);
        labels.push(iso.slice(5));
        const pomoMins = (state.pomodoroHistory || [])
          .filter(p => p.date === iso)
          .reduce((acc, p) => acc + Number(p.minutes || 0), 0);
        const extraMins = topicMinsMap[iso] || 0;
        values.push(Number(((pomoMins + extraMins) / 60).toFixed(2)));
      }
      return { labels, values };
    },

    getMonthlySeries(state) {
      const mode = state.profile?.chartSyncMode || "pomodoro";
      const topicMinsMap = mode === "combined" ? this.getTopicMinutesByDate(state) : {};
      const now = new Date();
      const labels = [];
      const values = [];
      const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        labels.push(`${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`);

        const pomoMins = (state.pomodoroHistory || [])
          .filter(p => (p.date || "").startsWith(ym))
          .reduce((acc, p) => acc + Number(p.minutes || 0), 0);

        const extraMins = Object.entries(topicMinsMap)
          .filter(([date]) => date.startsWith(ym))
          .reduce((acc, [, mins]) => acc + mins, 0);

        values.push(Number(((pomoMins + extraMins) / 60).toFixed(1)));
      }
      return { labels, values };
    },

    drawBarChart(canvasId, labels, values, accentColor = "#3b82f6") {
      const canvas = document.getElementById(canvasId);
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(300, rect.width || 420);
      const height = 210;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      const ctx = canvas.getContext("2d");
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const pad = { top: 24, right: 16, bottom: 32, left: 38 };
      const plotW = width - pad.left - pad.right;
      const plotH = height - pad.top - pad.bottom;
      const maxVal = Math.max(2, ...values) * 1.15;

      ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
      ctx.fillStyle = "#94a3b8";
      ctx.font = "11px sans-serif";
      ctx.textAlign = "right";

      for (let step = 0; step <= 4; step++) {
        const y = pad.top + (plotH * step) / 4;
        const val = ((maxVal * (4 - step)) / 4).toFixed(1);
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(width - pad.right, y);
        ctx.stroke();
        ctx.fillText(`${val}h`, pad.left - 6, y + 4);
      }

      const slotW = plotW / labels.length;
      const barW = Math.min(36, slotW * 0.56);

      labels.forEach((lbl, idx) => {
        const val = values[idx] || 0;
        const barH = (val / maxVal) * plotH;
        const x = pad.left + idx * slotW + (slotW - barW) / 2;
        const y = pad.top + plotH - barH;

        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(x, y, barW, barH, [5, 5, 0, 0]) : ctx.rect(x, y, barW, barH);
        ctx.fill();

        ctx.fillStyle = "#94a3b8";
        ctx.textAlign = "center";
        ctx.fillText(lbl, x + barW / 2, height - 10);

        if (val > 0) {
          ctx.fillStyle = "#e2e8f0";
          ctx.fillText(`${val}h`, x + barW / 2, y - 6);
        }
      });
    }
  };

  ns.Engines = {
    addDaysISO,
    RecommendationEngine,
    AdaptivePlannerEngine,
    GamificationEngine,
    AnalyticsEngine
  };
})(window.LearningOS);