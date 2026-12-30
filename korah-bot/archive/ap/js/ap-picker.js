(function () {
  "use strict";
  const list = document.getElementById("exam-list");

  // One accent per course, matching the FRQ picker on ./index.html.
  const COURSE_TONES = { "ap-calculus-ab": "tone-blue", "ap-us-history": "tone-pink" };

  async function init() {
    try {
      const response = await fetch("./data/manifest.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`manifest returned ${response.status}`);
      const manifest = await response.json();
      list.innerHTML = manifest.exams.map((exam) => `
        <a class="ap-exam-row k-cell ${COURSE_TONES[exam.course] || "tone-blue"}" href="${window.KorahAP.examUrl(exam.id)}">
          <span class="ap-exam-text">
            <strong>${exam.courseTitle} ${exam.title.toLowerCase()}</strong>
            <span>${exam.questionCount} questions, ${window.KorahAP.formatDuration(exam.durationSec)}</span>
          </span>
          <span class="k-chip">Open exam</span>
        </a>`).join("");
    } catch (error) {
      console.error("[AP picker]", error);
      list.innerHTML = `<div class="ap-error"><strong>Exams could not be loaded.</strong><span>Open this page through Live Server instead of a file:// URL.</span></div>`;
    }
  }
  init();
})();
