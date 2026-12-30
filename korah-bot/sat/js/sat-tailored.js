(function () {
  "use strict";

  const MIN_RANKABLE_ATTEMPTS = 3;
  const MAX_PRIORITIES = 4;
  const RECENT_ATTEMPT_LIMIT = 50;
  const SIMILAR_SET_SIZE = 10;
  const DIFFICULTIES = ["E", "M", "H"];
  // One tone per priority card, in ranked order.
  const RANK_TONES = ["k-red", "k-amber", "k-pink", "k-teal"];

  const state = {
    uid: "",
    initialized: false,
    eventsBound: false,
    normalized: [],
    ranked: [],
    limited: [],
    selected: [],
    allocations: [],
    totalQuestions: 0,
    confirmedSelection: null,
    recentIds: new Set(),
  };

  const byId = (id) => document.getElementById(id);

  function safeNumber(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
  }

  function clampInteger(value, min, max) {
    return Math.min(max, Math.max(min, Math.floor(safeNumber(value))));
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function catalogSkills() {
    const catalog = window.KorahSAT?.OPENSAT_CATALOG;
    const map = new Map();
    for (const section of catalog?.sections || []) {
      for (const domain of section.domains || []) {
        for (const skill of domain.skills || []) {
          map.set(skill.code, {
            skillCd: skill.code,
            skillName: skill.key,
            domain: domain.key,
            domainCode: domain.code,
            section: section.key,
          });
        }
      }
    }
    return map;
  }

  function normalizeDifficulty(raw) {
    const attempts = Math.max(0, Math.floor(safeNumber(raw?.attempts)));
    const correct = clampInteger(raw?.correct, 0, attempts);
    return { attempts, correct, accuracy: attempts ? correct / attempts : null };
  }

  function normalizeStats(records) {
    const catalog = catalogSkills();
    const normalized = [];
    for (const raw of Array.isArray(records) ? records : []) {
      const meta = catalog.get(raw?.skillCd);
      if (!meta || raw?.skillCd === "_unknown") continue;
      const attempts = Math.max(0, Math.floor(safeNumber(raw?.attempts)));
      if (!attempts) continue;
      const correct = clampInteger(raw?.correct, 0, attempts);
      const incorrect = attempts - correct;
      const accuracy = correct / attempts;
      const smoothedMissRate = (incorrect + 2) / (attempts + 4);
      const confidence = Math.min(attempts / 10, 1);
      const priorityScore = 100 * smoothedMissRate * (0.7 + 0.3 * confidence);
      normalized.push({
        ...meta,
        attempts,
        correct,
        incorrect,
        accuracy,
        smoothedMissRate,
        confidence,
        priorityScore,
        byDifficulty: {
          E: normalizeDifficulty(raw?.byDifficulty?.E),
          M: normalizeDifficulty(raw?.byDifficulty?.M),
          H: normalizeDifficulty(raw?.byDifficulty?.H),
        },
      });
    }
    return normalized;
  }

  function rankSkills(records) {
    return records
      .filter((skill) => skill.attempts >= MIN_RANKABLE_ATTEMPTS)
      .sort((a, b) =>
        b.priorityScore - a.priorityScore ||
        b.attempts - a.attempts ||
        a.skillCd.localeCompare(b.skillCd)
      );
  }

  function targetDifficulty(skill) {
    const easy = skill.byDifficulty.E;
    const medium = skill.byDifficulty.M;
    const hard = skill.byDifficulty.H;
    if (easy.attempts >= 3 && easy.accuracy < 0.7) return "E";
    if (medium.attempts >= 3 && medium.accuracy < 0.7) return "M";
    if (hard.attempts >= 3 && hard.accuracy < 0.7) {
      return medium.attempts >= 3 && medium.accuracy >= 0.7 ? "H" : "M";
    }

    const supported = DIFFICULTIES.filter((difficulty) => skill.byDifficulty[difficulty].attempts >= 3);
    if (supported.length) {
      const hardest = supported[supported.length - 1];
      const next = DIFFICULTIES[Math.min(DIFFICULTIES.indexOf(hardest) + 1, DIFFICULTIES.length - 1)];
      if (next === "H" && medium.attempts < 3) return "M";
      return next;
    }
    return skill.accuracy < 0.5 ? "E" : "M";
  }

  function distributeQuestionCounts(skillCount) {
    if (skillCount <= 0) return [];
    if (skillCount === 1) return [10];
    const total = 20;
    const base = Math.floor(total / skillCount);
    const remainder = total % skillCount;
    return Array.from({ length: skillCount }, (_, index) => base + (index < remainder ? 1 : 0));
  }

  function allocateByRatio(total, target) {
    const ratios = target === "E"
      ? { E: 0.6, M: 0.4, H: 0 }
      : target === "H"
        ? { E: 0, M: 0.4, H: 0.6 }
        : { E: 0.2, M: 0.6, H: 0.2 };
    const exact = DIFFICULTIES.map((difficulty) => ({
      difficulty,
      exact: total * ratios[difficulty],
      count: Math.floor(total * ratios[difficulty]),
    }));
    let used = exact.reduce((sum, item) => sum + item.count, 0);
    exact
      .slice()
      .sort((a, b) => (b.exact - b.count) - (a.exact - a.count) || DIFFICULTIES.indexOf(a.difficulty) - DIFFICULTIES.indexOf(b.difficulty))
      .forEach((item) => {
        if (used >= total) return;
        const original = exact.find((entry) => entry.difficulty === item.difficulty);
        original.count += 1;
        used += 1;
      });
    return Object.fromEntries(exact.map((item) => [item.difficulty, item.count]));
  }

  function buildAllocations(selected) {
    const counts = distributeQuestionCounts(selected.length);
    return selected.map((skill, index) => {
      const target = targetDifficulty(skill);
      return { skill, target, count: counts[index], mix: allocateByRatio(counts[index], target) };
    });
  }

  function sectionLabel(section) {
    return section === "math" ? "Math" : "Reading and Writing";
  }

  function renderPriorityCards() {
    byId("tailoredPriorityList").innerHTML = state.selected.map((skill, index) => {
      const allocation = state.allocations.find((item) => item.skill.skillCd === skill.skillCd);
      const accuracy = Math.round(skill.accuracy * 100);
      const menuId = `tailoredSkillMenu${index}`;
      return `
        <li class="tailored-priority-card k-cell ${RANK_TONES[index]}">
          <div class="tailored-card-sub">${sectionLabel(skill.section)}</div>
          <h3>${escapeHtml(skill.skillName)}</h3>
          <div class="tailored-card-sub">${accuracy}% accuracy, ${allocation.count} questions in this set</div>
          <div class="tailored-card-actions">
            <button class="k-chip" type="button" data-menu-toggle="${menuId}" aria-expanded="false" aria-controls="${menuId}">
              Practice only this <i class="tailored-caret" aria-hidden="true"></i>
            </button>
            <div class="tailored-skill-menu" id="${menuId}" role="group" aria-label="Practice options for ${escapeHtml(skill.skillName)}">
              <button class="tailored-skill-option" type="button" data-action="missed" data-skill="${escapeHtml(skill.skillCd)}">Redo questions I missed</button>
              <button class="tailored-skill-option" type="button" data-action="similar" data-skill="${escapeHtml(skill.skillCd)}">Get ${SIMILAR_SET_SIZE} similar questions</button>
              <p class="tailored-skill-note" role="status" hidden></p>
            </div>
          </div>
        </li>`;
    }).join("");
  }

  function renderLimitedSkills() {
    const limited = state.limited
      .slice()
      .sort((a, b) => b.attempts - a.attempts || a.skillCd.localeCompare(b.skillCd));
    byId("tailoredLimited").hidden = !limited.length;
    byId("tailoredLimitedList").innerHTML = limited.map((skill) => `
      <li><span>${escapeHtml(skill.skillName)}</span><span>${skill.correct} of ${skill.attempts} correct</span></li>`).join("");
  }

  function renderSourceLine() {
    const totalAttempts = state.normalized.reduce((sum, skill) => sum + skill.attempts, 0);
    byId("tailoredSetTotal").textContent = state.totalQuestions;
    byId("tailoredSource").textContent = `From your ${state.selected.length === 1 ? "weakest skill" : `${state.selected.length} weakest skills`}, based on ${totalAttempts} answer${totalAttempts === 1 ? "" : "s"}.`;
  }

  function showReady() {
    byId("tailoredLoading").hidden = true;
    byId("tailoredState").hidden = true;
    byId("tailoredReady").hidden = false;
    renderSourceLine();
    renderPriorityCards();
    renderLimitedSkills();
    announce("Your tailored SAT priorities are ready.");
  }

  function showState({ icon, title, text, retry = false }) {
    byId("tailoredLoading").hidden = true;
    byId("tailoredReady").hidden = true;
    byId("tailoredState").hidden = false;
    byId("tailoredStateIcon").textContent = icon;
    byId("tailoredStateTitle").textContent = title;
    byId("tailoredStateText").textContent = text;
    byId("tailoredRetry").hidden = !retry;
    announce(title);
  }

  function announce(message) {
    byId("tailoredLive").textContent = message;
  }

  async function loadData() {
    byId("tailoredLoading").hidden = false;
    byId("tailoredState").hidden = true;
    byId("tailoredReady").hidden = true;
    state.confirmedSelection = null;
    try {
      const analytics = window.KorahSATAnalytics;
      if (!analytics) throw new Error("SAT analytics is not ready");
      const [stats, recentAttempts] = await Promise.all([
        analytics.getAllSkillStats(),
        analytics.getRecentAttempts(RECENT_ATTEMPT_LIMIT),
      ]);
      state.normalized = normalizeStats(stats);
      state.ranked = rankSkills(state.normalized);
      state.limited = state.normalized.filter((skill) => skill.attempts < MIN_RANKABLE_ATTEMPTS);
      state.recentIds = new Set((recentAttempts || []).map((attempt) => attempt.questionId || attempt.detailKey).filter(Boolean));

      if (!state.normalized.length) {
        showState({
          icon: "insights",
          title: "We need a little practice history",
          text: "Answer at least three questions in a skill before Korah ranks it as a practice priority. Start in Question Bank or Practice Rush, then come back here.",
        });
        return;
      }
      if (!state.ranked.length) {
        showState({
          icon: "hourglass_top",
          title: "Korah is still learning about you",
          text: "Keep practicing in Question Bank or Practice Rush, then return here for a tailored recommendation.",
        });
        return;
      }

      state.selected = state.ranked.slice(0, MAX_PRIORITIES);
      state.allocations = buildAllocations(state.selected);
      state.totalQuestions = state.allocations.reduce((sum, allocation) => sum + allocation.count, 0);
      showReady();
    } catch (error) {
      console.error("[Tailored] failed to load analytics", error);
      showState({
        icon: "cloud_off",
        title: "We could not load your SAT activity",
        text: "Check your connection and try again. Korah will not invent recommendations when your real data is unavailable.",
        retry: true,
      });
    }
  }

  function statsFingerprint() {
    return state.selected.map((skill) => {
      const difficulty = DIFFICULTIES.map((key) => `${key}:${skill.byDifficulty[key].correct}/${skill.byDifficulty[key].attempts}`).join("|");
      return `${skill.skillCd}:${skill.correct}/${skill.attempts}:${difficulty}`;
    }).join(";");
  }

  function stableHash(value) {
    let hash = 2166136261;
    for (let index = 0; index < value.length; index += 1) {
      hash ^= value.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function candidateId(question) {
    return question?.detailKey || question?.id || "";
  }

  function sortedCandidates(candidates, seed) {
    return candidates.slice().sort((a, b) => {
      const aId = candidateId(a);
      const bId = candidateId(b);
      const aRecent = state.recentIds.has(aId) ? 1 : 0;
      const bRecent = state.recentIds.has(bId) ? 1 : 0;
      return aRecent - bRecent || stableHash(`${seed}|${aId}`) - stableHash(`${seed}|${bId}`) || aId.localeCompare(bId);
    });
  }

  function fallbackDifficulties(target) {
    if (target === "E") return ["E", "M", "H"];
    if (target === "H") return ["H", "M", "E"];
    return ["M", "E", "H"];
  }

  function selectQuestions(questions, allocations = state.allocations, total = state.totalQuestions) {
    const seed = `${state.uid}|${statsFingerprint()}`;
    const selected = [];
    const selectedIds = new Set();
    const pools = new Map();

    for (const allocation of allocations) {
      for (const difficulty of DIFFICULTIES) {
        const key = `${allocation.skill.skillCd}|${difficulty}`;
        const matching = questions.filter((question) => question.skillCd === allocation.skill.skillCd && question.difficulty === difficulty && candidateId(question));
        pools.set(key, sortedCandidates(matching, seed));
      }
    }

    function take(skillCd, requestedDifficulty) {
      for (const difficulty of fallbackDifficulties(requestedDifficulty)) {
        const pool = pools.get(`${skillCd}|${difficulty}`) || [];
        while (pool.length) {
          const candidate = pool.shift();
          const id = candidateId(candidate);
          if (!selectedIds.has(id)) {
            selectedIds.add(id);
            selected.push(candidate);
            return true;
          }
        }
      }
      return false;
    }

    for (const allocation of allocations) {
      for (const difficulty of DIFFICULTIES) {
        for (let index = 0; index < allocation.mix[difficulty]; index += 1) take(allocation.skill.skillCd, difficulty);
      }
    }

    if (selected.length < total) {
      const remaining = sortedCandidates(
        questions.filter((question) => allocations.some((item) => item.skill.skillCd === question.skillCd) && !selectedIds.has(candidateId(question))),
        seed
      );
      for (const question of remaining) {
        if (selected.length >= total) break;
        const id = candidateId(question);
        if (!id || selectedIds.has(id)) continue;
        selectedIds.add(id);
        selected.push(question);
      }
    }
    return selected.slice(0, total);
  }

  function candidateUrl(skills = state.selected) {
    const params = new URLSearchParams();
    params.set("sections", [...new Set(skills.map((skill) => skill.section))].join(","));
    params.set("domains", [...new Set(skills.map((skill) => skill.domainCode))].join(","));
    params.set("skills", skills.map((skill) => skill.skillCd).join(","));
    params.set("difficulties", DIFFICULTIES.join(","));
    params.set("assessment", "SAT");
    params.set("limit", "none");
    return `/api/sat/q?${params.toString()}`;
  }

  function launchIds(questionIds) {
    const url = window.KorahSAT.buildOpenSatV1QuestionUrl({
      questionIds,
      assessment: "SAT",
      limit: questionIds.length,
      random: false,
      mode: "tailored",
    });
    announce(`Opening ${questionIds.length} tailored questions.`);
    if (window.KorahTransitions) window.KorahTransitions.go(url);
    else window.location.href = url;
  }

  function launchSet(selected) {
    launchIds(selected.map(candidateId));
  }

  function applyActualCounts(selected) {
    for (const allocation of state.allocations) {
      const mix = { E: 0, M: 0, H: 0 };
      let count = 0;
      for (const question of selected) {
        if (question.skillCd !== allocation.skill.skillCd) continue;
        count += 1;
        if (DIFFICULTIES.includes(question.difficulty)) mix[question.difficulty] += 1;
      }
      allocation.count = count;
      allocation.mix = mix;
    }
    state.totalQuestions = selected.length;
  }

  function confirmShortSet(selected) {
    state.confirmedSelection = selected;
    applyActualCounts(selected);
    renderSourceLine();
    renderPriorityCards();
    const notice = byId("tailoredSetShortNotice");
    notice.textContent = `The question bank only has ${selected.length} matching question${selected.length === 1 ? "" : "s"} right now. Select the button again to practice this set.`;
    notice.hidden = false;
    const button = byId("tailoredBuild");
    button.disabled = false;
    button.innerHTML = `<span>Start ${selected.length} question${selected.length === 1 ? "" : "s"}</span>`;
    announce(`Only ${selected.length} matching questions are available right now. Select the button again to start them.`);
  }

  async function buildPracticeSet() {
    const button = byId("tailoredBuild");
    const errorBox = byId("tailoredBuildError");
    if (state.confirmedSelection) {
      launchSet(state.confirmedSelection);
      return;
    }
    errorBox.hidden = true;
    byId("tailoredSetShortNotice").hidden = true;
    button.disabled = true;
    button.innerHTML = '<span class="tailored-inline-spinner"></span><span>Choosing your questions...</span>';
    announce("Choosing your tailored questions.");
    try {
      const response = await fetch(candidateUrl(), { headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(`Question request failed with status ${response.status}`);
      const payload = await response.json();
      const selected = selectQuestions(Array.isArray(payload?.questions) ? payload.questions : []);
      if (selected.length < 5) throw new Error("Not enough matching questions are available right now.");
      if (selected.length < state.totalQuestions) {
        confirmShortSet(selected);
        return;
      }
      launchSet(selected);
    } catch (error) {
      console.error("[Tailored] failed to build set", error);
      state.confirmedSelection = null;
      errorBox.textContent = error.message || "We could not build your set. Try again.";
      errorBox.hidden = false;
      button.disabled = false;
      button.innerHTML = '<span class="material-icons-round">refresh</span><span>Try building again</span>';
      announce("The practice set could not be built.");
    }
  }

  /* ── Per-skill practice menu ─────────────────────────────────────────── */

  function closeSkillMenus(except) {
    document.querySelectorAll(".tailored-skill-menu.is-open").forEach((menu) => {
      if (menu === except) return;
      menu.classList.remove("is-open");
      document.querySelector(`[data-menu-toggle="${menu.id}"]`)?.setAttribute("aria-expanded", "false");
    });
  }

  function toggleSkillMenu(button) {
    const menu = byId(button.dataset.menuToggle);
    if (!menu) return;
    const open = !menu.classList.contains("is-open");
    closeSkillMenus(menu);
    menu.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", String(open));
  }

  function setSkillNote(card, message, isError) {
    const note = card.querySelector(".tailored-skill-note");
    note.textContent = message || "";
    note.classList.toggle("is-error", Boolean(isError));
    note.hidden = !message;
    if (message) announce(message);
  }

  function cardOf(element) {
    return element.closest(".tailored-priority-card");
  }

  function setOptionBusy(button, busy) {
    const card = cardOf(button);
    card.querySelectorAll(".tailored-skill-option").forEach((option) => { option.disabled = busy; });
    if (busy) setSkillNote(card, "Choosing your questions...");
  }

  async function practiceMissedQuestions(skill) {
    const analytics = window.KorahSATAnalytics;
    if (!analytics?.getAllAttempts) throw new Error("Your attempt history is not available right now.");
    const attempts = await analytics.getAllAttempts();
    const latest = new Map();
    // getAllAttempts is newest-first, so the first row per id is the latest one.
    for (const attempt of attempts || []) {
      const id = attempt?.detailKey || attempt?.questionId;
      if (!id || latest.has(id)) continue;
      latest.set(id, attempt);
    }
    const missed = [...latest.entries()]
      .filter(([, attempt]) => attempt.skillCd === skill.skillCd && !attempt.correct)
      .map(([id]) => id);
    if (!missed.length) throw new Error("You have not missed any questions in this skill yet.");
    launchIds(missed);
  }

  async function practiceSimilarQuestions(skill) {
    const response = await fetch(candidateUrl([skill]), { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Question request failed with status ${response.status}`);
    const payload = await response.json();
    const target = targetDifficulty(skill);
    const allocation = { skill, target, count: SIMILAR_SET_SIZE, mix: allocateByRatio(SIMILAR_SET_SIZE, target) };
    const selected = selectQuestions(
      Array.isArray(payload?.questions) ? payload.questions : [],
      [allocation],
      SIMILAR_SET_SIZE
    );
    if (!selected.length) throw new Error("No questions are available for this skill right now.");
    launchSet(selected);
  }

  async function runSkillAction(button) {
    const card = cardOf(button);
    const skill = state.selected.find((item) => item.skillCd === button.dataset.skill);
    if (!skill) return;
    setOptionBusy(button, true);
    try {
      if (button.dataset.action === "missed") await practiceMissedQuestions(skill);
      else await practiceSimilarQuestions(skill);
    } catch (error) {
      console.error("[Tailored] skill action failed", error);
      setSkillNote(card, error.message || "That did not work. Try again.", true);
    } finally {
      setOptionBusy(button, false);
    }
  }

  function bindEvents() {
    if (state.eventsBound) return;
    state.eventsBound = true;
    byId("tailoredBuild").addEventListener("click", buildPracticeSet);
    byId("tailoredRetry").addEventListener("click", loadData);

    byId("tailoredPriorityList").addEventListener("click", (event) => {
      const toggle = event.target.closest("[data-menu-toggle]");
      if (toggle) {
        toggleSkillMenu(toggle);
        return;
      }
      const option = event.target.closest(".tailored-skill-option");
      if (option && !option.disabled) runSkillAction(option);
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest(".tailored-card-actions")) closeSkillMenus();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeSkillMenus();
    });
  }

  function showInitializationError() {
    showState({
      icon: "cloud_off",
      title: "Korah could not start Tailored Practice",
      text: "Refresh the page to try again. Your existing SAT data has not been changed.",
      retry: true,
    });
  }

  function init(detail) {
    if (state.initialized) return;
    state.initialized = true;
    state.uid = detail?.uid || "student";
    loadData();
  }

  window.KorahTailored = {
    normalizeStats,
    rankSkills,
    targetDifficulty,
    distributeQuestionCounts,
    allocateByRatio,
  };

  bindEvents();
  window.addEventListener("korahReady", (event) => init(event.detail), { once: true });
  window.addEventListener("korahReadyError", showInitializationError, { once: true });
  if (window._korahReadyFired) init(window._korahReadyFired);
  else if (window._korahReadyError) showInitializationError();
})();
