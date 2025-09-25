// All-in-one configuration and app logic (no frameworks, no CDNs).

const DIMENSIONS = [
  {
    key: "exploring",
    title: "Exploring (Research & Enquiry)",
    lo: ["LO1", "LO2", "LO3"],
    where: "Process Book; Critical Report; Outcomes",
    descriptors: {
      0: "No meaningful research; no enquiry or testing.",
      1: "Limited / descriptive research; minimal testing.",
      2: "Relevant sources with some analysis; early testing not systematic.",
      3: "Purposeful research & selective application; reflection uneven.",
      4: "Systematic, critically analysed research; iterative testing; feedback integrated.",
      5: "Comprehensive, sharply focused enquiry; sources, testing & feedback fully integrated; contributes to wider debates.",
    },
  },
  {
    key: "making",
    title: "Making (Development & Realisation)",
    lo: ["LO2", "LO3", "LO4"],
    where: "Process Book; Outcomes; Critical Report; Milestones",
    descriptors: {
      0: "Little evidence of development; incomplete outcomes; weak control.",
      1: "Some work recorded; unfocused testing; limited refinement.",
      2: "Development documented; iteration limited; outcomes competent but uneven.",
      3: "Iterative testing & reflection evident; outcomes aligned & controlled.",
      4: "Systematic experimentation & evaluation; coherent, refined outcomes; technically confident.",
      5: "Extensive, critically evaluated experimentation; outcomes precise, resolved, and integrate conceptual + technical decisions.",
    },
  },
  {
    key: "connecting",
    title: "Connecting (Communication & Audience)",
    lo: ["LO4"],
    where: "Process Book; Critical Report; Outcomes; Milestones",
    descriptors: {
      0: "Incoherent communication; no awareness of audience/context.",
      1: "Some clarity; little adaptation to audience; basic intent only.",
      2: "Competent but uneven; limited audience adjustment.",
      3: "Clear, persuasive direction; some feedback-led adaptation.",
      4: "Consistently professional; effective across contexts; confident use of feedback.",
      5: "Fluent & professional; adapted for multiple contexts; engagement shapes reception.",
    },
  },
  {
    key: "situating",
    title: "Situating (Contextual Awareness)",
    lo: ["LO1", "LO2", "LO3"],
    where: "Process Book; Critical Report; Outcomes",
    descriptors: {
      0: "No evidence of contextual awareness.",
      1: "Descriptive mention of context; not connected to decisions.",
      2: "Acknowledges contexts/debates; links underexplored.",
      3: "Positions project within relevant contexts; uneven analysis.",
      4: "Consistent positioning across rationale/report/process; clear critical reflection.",
      5: "Sophisticated integration of multiple contexts; contributes to/critiques debates.",
    },
  },
  {
    key: "synthesising",
    title: "Synthesising (Integration & Reflection)",
    lo: ["LO1", "LO2", "LO3", "LO4"],
    where: "Proposal; Process Book; Critical Report; Outcomes",
    descriptors: {
      0: "Fragmented work; no integration; reflection missing.",
      1: "Some links across components; reflection minimal/descriptive.",
      2: "Connections evident; limited analysis of impact.",
      3: "Integrated components; reflection connects research, feedback & outcomes (uneven).",
      4: "Strong integration; analytical reflection; acknowledges limitations/alternatives.",
      5: "Fully cohesive body of work; critical reflection traces decisions; positions work in wider debates.",
    },
  },
];

const BANDS = [
  { label: "Fail", value: 0 },
  { label: "Pass", value: 1 },
  { label: "Good", value: 2 },
  { label: "Very Good", value: 3 },
  { label: "Excellent", value: 4 },
  { label: "Outstanding", value: 5 },
];

function gradeFromScore(avg){
  if (avg >= 4.5) return { label: "Outstanding (90–100%)", colour: "ok-strong" };
  if (avg >= 3.7) return { label: "Excellent (70–89%)", colour: "ok" };
  if (avg >= 3.0) return { label: "Very Good (60–69%)", colour: "ok-soft" };
  if (avg >= 2.0) return { label: "Good (50–59%)", colour: "warn" };
  if (avg >= 1.0) return { label: "Pass (40–49%)", colour: "warn-soft" };
  return { label: "Below Pass (0–39%)", colour: "bad" };
}

function wellbeingTips({ stress, hours, avg }){
  const tips = [];
  if (stress === "high") {
    tips.push("Try the 3–2–1 reset: 3 slow breaths, 2 tension releases (shoulders/jaw), 1 minute away from screen.");
    tips.push("Book a 10–15 min tutorial check‑in for scope/priority triage.");
  } else if (stress === "medium") {
    tips.push("Use a 50/10 focus rhythm with a clear stop time; log wins, not only tasks.");
  } else {
    tips.push("Great—maintain boundaries; schedule at least one non‑work activity this week.");
  }
  if (Number(hours) > 30) tips.push("Workload looks heavy: reduce scope or timebox experiments to 2×90‑min sprints.");
  if (avg < 2.0) tips.push("Start small: complete one ‘good enough’ prototype before refining.");
  return tips;
}

function $(sel){ return document.querySelector(sel); }
function el(tag, attrs={}, children=[]){
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k,v]) => {
    if (k === "class") e.className = v;
    else if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.substring(2).toLowerCase(), v);
    else if (k === "html") e.innerHTML = v;
    else e.setAttribute(k, v);
  });
  (Array.isArray(children)?children:[children]).forEach(c => {
    if (c == null) return;
    if (typeof c === "string") e.appendChild(document.createTextNode(c));
    else e.appendChild(c);
  });
  return e;
}

const state = {
  scores: {}, notes: "", stress: "medium", hours: 16,
};

function render(){
  // Completed count & average
  const filled = DIMENSIONS.filter(d => Number.isInteger(state.scores[d.key]));
  const vals = filled.map(d => state.scores[d.key]);
  const avg = vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : 0;
  const grade = gradeFromScore(avg);

  // Update header stats
  $("#gradeBadge").textContent = grade.label;
  $("#gradeBadge").className = "badge " + grade.colour;
  $("#completedText").textContent = `(${filled.length}/${DIMENSIONS.length} dimensions completed)`;

  // Tips
  const tips = wellbeingTips({ stress: state.stress, hours: state.hours, avg });
  const tipsList = $("#tipsList");
  tipsList.innerHTML = "";
  tips.forEach(t => tipsList.appendChild(el("li",{},t)));

  // Weakest focus areas
  const focus = (() => {
    if (!filled.length) return [];
    const min = Math.min(...filled.map(f => f.score ?? state.scores[f.key]));
    return DIMENSIONS
      .filter(d => Number.isInteger(state.scores[d.key]) && state.scores[d.key] === min)
      .map(d => ({ key:d.key, title:d.title, lo:d.lo }));
  })();

  const focusList = $("#focusList");
  focusList.innerHTML = "";
  if (!focus.length){
    focusList.appendChild(el("div",{class:"muted"}, "Select bands above to generate a focus list."));
  } else {
    focus.forEach((f,i) => {
      const ul = el("ul",{class:"list"});
      if (f.key === "exploring"){
        ul.appendChild(el("li",{}, "Create an annotated source list (5 items) → 90 minutes → extract 3 insights to test."));
        ul.appendChild(el("li",{}, "Run one micro‑test (sketch/prototype) that evidences an insight → log result in Process Book."));
      } else if (f.key === "making"){
        ul.appendChild(el("li",{}, "Plan 2×90‑min sprints: prototype → quick critique → iterate once. Photograph and caption."));
        ul.appendChild(el("li",{}, "Define ‘good enough’ exit criteria to prevent perfectionism."));
      } else if (f.key === "connecting"){
        ul.appendChild(el("li",{}, "Test with 3 target viewers: ask “What is this for?” Capture quotes → adapt layout/copy."));
        ul.appendChild(el("li",{}, "Write a 100‑word audience statement and place it at the start of your Process Book section."));
      } else if (f.key === "situating"){
        ul.appendChild(el("li",{}, "Write a 150‑word paragraph positioning your project within one debate (e.g., sustainability/design labour/AI bias)."));
        ul.appendChild(el("li",{}, "Map 3 references → how each influences a design decision."));
      } else if (f.key === "synthesising"){
        ul.appendChild(el("li",{}, "Create a one‑page ‘thread’ diagram linking proposal → tests → decisions → outcomes."));
        ul.appendChild(el("li",{}, "Draft a reflective paragraph acknowledging one limitation and one alternative you chose not to pursue."));
      }
      const card = el("div",{class:"panel soft"}, [
        el("div",{class:"label strong"}, `Focus ${i+1}: ${f.title}`),
        el("div",{class:"muted"}, `Related LOs: ${f.lo.join(", ")}`),
        ul
      ]);
      focusList.appendChild(card);
    });
  }
}

function buildRubric(){
  const section = document.getElementById("rubricSection");
  section.innerHTML = "";
  DIMENSIONS.forEach(dim => {
    const table = el("table");
    const thead = el("thead");
    const headRow = el("tr");
    headRow.appendChild(el("th",{class:"cell"}, "Select band"));
    BANDS.forEach(b => headRow.appendChild(el("th",{class:"cell"}, b.label)));
    thead.appendChild(headRow);

    const tbody = el("tbody");
    const row = el("tr");
    row.appendChild(el("td",{class:"cell"}, [
      el("div",{class:"dimTitle"}, dim.title),
      el("div",{class:"dimMeta"}, `Aligned LOs: ${dim.lo.join(", ")} · Where evidenced: ${dim.where}`),
      el("div",{class:"label"}, "Tick one band:")
    ]));
    BANDS.forEach(b => {
      const id = `r-${dim.key}-${b.value}`;
      const cell = el("td",{class:"cell"});
      const input = el("input",{type:"radio", id, name:`group-${dim.key}`});
      input.checked = state.scores[dim.key] === b.value;
      input.addEventListener("change", () => {
        state.scores[dim.key] = b.value;
        save();
        render();
      });
      const label = el("label",{for:id,class:"radioRow"},[input, el("span",{class:"bandDesc"},dim.descriptors[b.value])]);
      cell.appendChild(label);
      row.appendChild(cell);
    });
    tbody.appendChild(row);
    table.appendChild(thead);
    table.appendChild(tbody);

    const card = el("section",{class:"panel"}, table);
    section.appendChild(card);
  });
}

function save(){
  const payload = {
    scores: state.scores,
    notes: state.notes,
    stress: state.stress,
    hours: state.hours,
  };
  try { localStorage.setItem("fmp-self-assessment", JSON.stringify(payload)); } catch {}
}
function load(){
  try {
    const raw = localStorage.getItem("fmp-self-assessment");
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data && typeof data === "object"){
      state.scores = data.scores || {};
      state.notes = data.notes || "";
      state.stress = data.stress || "medium";
      state.hours = Number.isFinite(data.hours) ? data.hours : 16;
    }
  } catch {}
}

function downloadPlan(){
  const filled = DIMENSIONS.filter(d => Number.isInteger(state.scores[d.key]));
  const vals = filled.map(d => state.scores[d.key]);
  const avg = vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : 0;
  const grade = gradeFromScore(avg);
  const weakestScore = filled.length ? Math.min(...filled.map(f => state.scores[f.key])) : null;
  const focus = DIMENSIONS.filter(d => Number.isInteger(state.scores[d.key]) && state.scores[d.key] === weakestScore)
    .map(d => ({ title: d.title, lo: d.lo }));

  const data = {
    timestamp: new Date().toISOString(),
    scores: state.scores,
    avg,
    grade: grade.label,
    stress: state.stress,
    hours: state.hours,
    notes: state.notes,
    focus,
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], {type:"application/json"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "FMP_self_assessment_plan.json";
  a.click();
  URL.revokeObjectURL(url);
}

function resetAll(){
  state.scores = {};
  state.notes = "";
  state.stress = "medium";
  state.hours = 16;
  try { localStorage.removeItem("fmp-self-assessment"); } catch {}
  document.getElementById("notesArea").value = "";
  document.getElementById("stressSelect").value = "medium";
  document.getElementById("hoursInput").value = 16;
  buildRubric();
  render();
}

function init(){
  load();
  buildRubric();
  render();
  document.getElementById("downloadBtn").addEventListener("click", downloadPlan);
  document.getElementById("resetBtn").addEventListener("click", resetAll);
  const notes = document.getElementById("notesArea");
  notes.value = state.notes;
  notes.addEventListener("input", () => { state.notes = notes.value; save(); });

  const stress = document.getElementById("stressSelect");
  stress.value = state.stress;
  stress.addEventListener("change", () => { state.stress = stress.value; save(); render(); });

  const hours = document.getElementById("hoursInput");
  hours.value = state.hours;
  hours.addEventListener("input", () => { state.hours = Number(hours.value||0); save(); render(); });
}

// Accessibility: allow Space to activate focused radio
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && document.activeElement && document.activeElement.type === "radio"){
    document.activeElement.click();
    e.preventDefault();
  }
});

window.addEventListener("DOMContentLoaded", init);
