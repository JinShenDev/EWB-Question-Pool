const state = {
  data: null,
  filters: {
    level: "全部",
    direction: "全部",
    query: "",
  },
  likedIds: new Set(),
  selectedIds: new Set(),
  factories: [],
  activeFactoryId: "",
  comparisonFactoryIds: new Set(),
  activeCareSide: "",
};

const MAX_LIKED_QUESTIONS = 5;
const FACTORY_STORAGE_KEY = "ewb-question-pool-v3-factories";
const levelOrder = ["L4", "L3", "L2", "L1"];
const foundationOrder = ["F-HS", "F-GR", "F-PAY"];
const levelNames = {
  "F-HS": "基柱-健康与安全",
  "F-GR": "基柱-公平与申诉",
  "F-PAY": "基柱-薪酬水平",
  L1: "基础需求",
  L2: "被赋能与支持",
  L3: "归属与尊重",
  L4: "成长与未来感",
};

const palette = {
  "F-HS": { bg: "#EDEAE3", fg: "#44423C" },
  "F-GR": { bg: "#EDEAE3", fg: "#44423C" },
  "F-PAY": { bg: "#EDEAE3", fg: "#44423C" },
  L1: { bg: "#E6F1FB", fg: "#0C447C" },
  L2: { bg: "#E1F5EE", fg: "#0F6E56" },
  L3: { bg: "#FAEEDA", fg: "#854F0B" },
  L4: { bg: "#FBEAF0", fg: "#993556" },
};

const careSides = [
  {
    key: "safety", color: "#0F6E56", bg: "#E1F5EE", icon: "🦺", name: "身体健康与安全",
    tier: "基柱 Foundation — 保健因素底线", badgeEwb: 4, badgeNew: 1,
    preview: [
      { text: "工作场所影响我的身体健康吗", type: "ewb" },
      { text: "主管每天都跟我聊安全问题吗", type: "ewb" },
      { text: "哪些方面影响了我的身体", type: "custom" },
    ],
    items: [
      { qid: "Q7", text: "我很少生病", tag: "EWB7", dot: "#888780" },
      { qid: "Q8", text: "我的工作场所不利于我的身体健康（反向计分）", tag: "EWB7", dot: "#888780" },
      { qid: "Q9", text: "我所在厂区提供方便获取的心理健康资源", tag: "EWB7", dot: "#888780" },
      { qid: "Q11", text: "我每天都能听到主管谈论安全问题", tag: "EWB7", dot: "#888780" },
      { qid: "Q8-追问", text: "您认为工作场所对身体健康的不利影响体现在哪些方面（多选）", tag: "新增", dot: "#378ADD" },
    ],
    why: "这是底线，不是加分项。如果员工每天都要担心身体健康或安全，更高层面的敬业度就无从谈起。",
  },
  {
    key: "clarity", color: "#854F0B", bg: "#FAEEDA", icon: "🧭", name: "我知道做什么吗",
    tier: "L1 基础需求 — EWB7 已有覆盖", badgeEwb: 2, badgeNew: 0,
    preview: [
      { text: "我了解主管对我的期望吗", type: "ewb" },
      { text: "工作压力在我能承受的范围内吗", type: "ewb" },
    ],
    items: [
      { qid: "Q15", text: "我了解主管对我的期望", tag: "EWB7", dot: "#888780" },
      { qid: "Q6", text: "我的工作压力处于可接受范围", tag: "EWB7", dot: "#888780" },
    ],
    why: "员工上线第一件事：今天做什么、做到什么标准、压力是否可以承受。这两题确认最基本的层面是否到位。",
  },
  {
    key: "skill", color: "#185FA5", bg: "#E6F1FB", icon: "🎯", name: "放对位置了吗",
    tier: "L1 基础需求 — EWB7 盲区，本次新增", badgeEwb: 0, badgeNew: 3,
    preview: [
      { text: "工厂安排的工作符合我的能力吗", type: "custom" },
      { text: "我能发挥自己的强项吗", type: "custom" },
      { text: "调岗时给我时间慢慢适应了吗", type: "custom" },
    ],
    items: [
      { qid: "L1-C-1", text: "工厂安排给我的工作符合我的技能和能力", tag: "新增", dot: "#378ADD" },
      { qid: "L1-C-2", text: "在我目前的工作中，我能够发挥自己的强项", tag: "新增", dot: "#378ADD" },
      { qid: "L1-C-3", text: "如果被调到不熟悉的工序，工厂会给我时间慢慢适应", tag: "新增", dot: "#378ADD" },
    ],
    why: "EWB7 知道“主管有没有说清楚期望”，但不知道“这个人有没有被放对位置”。换线频繁的产线上，这是影响日常体验的核心变量。",
  },
  {
    key: "support", color: "#993C1D", bg: "#FAECE7", icon: "🤝", name: "有人在我身边吗",
    tier: "L2 被赋能与支持 — EWB7 已有覆盖", badgeEwb: 3, badgeNew: 0,
    preview: [
      { text: "遇到难题主管会帮我解决吗", type: "ewb" },
      { text: "管理层常常出现在车间里吗", type: "ewb" },
      { text: "我收到过帮我改进的反馈吗", type: "ewb" },
    ],
    items: [
      { qid: "Q4", text: "当我在工作上遇到挑战时，主管会帮助我解决", tag: "EWB7", dot: "#888780" },
      { qid: "Q5", text: "我经常在生产车间看到不同的管理层成员", tag: "EWB7", dot: "#888780" },
      { qid: "Q13", text: "在过去的四周里，我收到了帮助我改进工作的建议", tag: "EWB7", dot: "#888780" },
    ],
    why: "员工有没有人可以求助，管理层有没有真正出现在现场——这是赋能感最直接的来源。",
  },
  {
    key: "supervisor", color: "#534AB7", bg: "#EEEDFE", icon: "👁", name: "主管真的了解我吗",
    tier: "L2 被赋能与支持 — EWB7 盲区，本次新增", badgeEwb: 0, badgeNew: 5,
    preview: [
      { text: "主管知道我擅长什么、不擅长什么吗", type: "custom" },
      { text: "他教我新东西时我能听懂用得上吗", type: "custom" },
      { text: "做好了主管会认可我吗", type: "custom" },
    ],
    items: [
      { qid: "L2-B-1", text: "在工作中，主管知道我擅长什么、不擅长什么", tag: "新增", dot: "#7F77DD" },
      { qid: "L2-B-2", text: "主管教我新东西的时候，我通常听得懂、用得上", tag: "新增", dot: "#7F77DD" },
      { qid: "L2-B-3", text: "当工作上有变化，主管通常会提前告诉我，让我有时间做准备", tag: "新增", dot: "#7F77DD" },
      { qid: "L2-C-1", text: "当我工作做得好时，主管会注意到并给予认可", tag: "新增", dot: "#7F77DD" },
      { qid: "L2-C-2", text: "我付出的努力在这个工厂能够得到认可", tag: "新增", dot: "#7F77DD" },
    ],
    why: "EWB7 能知道“主管有没有帮到我”，但看不到“主管是否以我为个体在互动”。这 5 题补的是这层颗粒度——从工具性支持到真实的人际关注。",
  },
  {
    key: "collab", color: "#D85A30", bg: "#FAECE7", icon: "⚙️", name: "跨部门会卡住我吗",
    tier: "L2 被赋能与支持 — EWB7 盲区，本次新增", badgeEwb: 0, badgeNew: 3,
    preview: [
      { text: "品质、设备等部门能及时响应我吗", type: "custom" },
      { text: "处理完他们会告诉我结果吗", type: "custom" },
      { text: "卡住时我知道该找谁吗", type: "custom" },
    ],
    items: [
      { qid: "L2-A-1", text: "当我需要其他部门的支持时，他们通常能够及时响应", tag: "新增", dot: "#D85A30" },
      { qid: "L2-A-2", text: "当我的工作需要跨部门协作时，我能及时了解处理进度和结果", tag: "新增", dot: "#D85A30" },
      { qid: "L2-A-3", text: "当跨部门问题无法解决时，我知道应该向谁反映", tag: "新增", dot: "#D85A30" },
    ],
    why: "产线上等一个小时等不来支持——那种失控感是蓝领员工的高频日常痛点，EWB7 完全测不到。这 3 题把支持部门的响应体验纳入测量视野。",
  },
  {
    key: "belong", color: "#D4537E", bg: "#FBEAF0", icon: "💬", name: "我在这里有位置吗",
    tier: "L3 归属与尊重 — EWB7 已有覆盖", badgeEwb: 4, badgeNew: 0,
    preview: [
      { text: "我受到公平和尊重的对待吗", type: "ewb" },
      { text: "我的意见和建议会被重视吗", type: "ewb" },
      { text: "我有关系好的工友吗", type: "ewb" },
    ],
    items: [
      { qid: "Q10", text: "我有关系很好的工友", tag: "EWB7", dot: "#888780" },
      { qid: "Q12", text: "我可以无所顾虑地向工厂提出改进建议", tag: "EWB7", dot: "#888780" },
      { qid: "Q14", text: "工作时，我能够感受到公平和尊重", tag: "EWB7", dot: "#888780" },
      { qid: "Q20", text: "我觉得我的意见和建议会被重视", tag: "EWB7", dot: "#888780" },
    ],
    why: "员工不只是一个产量数字。他们是否感觉自己被看见、被听见、被公平对待——这是归属感的核心。",
  },
  {
    key: "team", color: "#1D9E75", bg: "#E1F5EE", icon: "🫂", name: "同事不让我一个人扛",
    tier: "L3 归属与尊重 — EWB7 盲区，本次新增", badgeEwb: 0, badgeNew: 2,
    preview: [
      { text: "遇到困难同事会来关心或帮忙吗", type: "custom" },
      { text: "出了问题大家一起想办法还是互相推责", type: "custom" },
    ],
    items: [
      { qid: "L3-T-1", text: "当我在工作上遇到困难时，同事通常会来关心或帮忙", tag: "新增", dot: "#1D9E75" },
      { qid: "L3-T-3", text: "在这里，出了问题大家会一起想办法，而不是互相推责", tag: "新增", dot: "#1D9E75" },
    ],
    why: "有工友不等于遇到麻烦有人帮。这两题测的是产线上那种真实存在的、日常的互助氛围——EWB7 的 Q10 测关系，这里测行为。",
  },
  {
    key: "value", color: "#3C3489", bg: "#EEEDFE", icon: "✨", name: "这份工作有意义吗",
    tier: "L4 成长与未来感 — EWB7 部分已测，本次新增 2 题", badgeEwb: 2, badgeNew: 2,
    preview: [
      { text: "工厂这一年在变好吗", type: "ewb" },
      { text: "我做的事是有价值的吗", type: "custom" },
      { text: "我愿意把这里推荐给朋友吗", type: "custom" },
    ],
    items: [
      { qid: "Q2", text: "我看到我的工厂在过去一年里变得更好了", tag: "EWB7", dot: "#888780" },
      { qid: "Q3", text: "过去一年中我学到的技能有助于我未来有更好的工作", tag: "EWB7", dot: "#888780" },
      { qid: "L4-V-2", text: "我觉得自己在这里做的事是有价值的", tag: "新增", dot: "#7F77DD" },
      { qid: "L4-V-3", text: "如果身边有朋友在找工作，我愿意推荐他们来这里", tag: "新增", dot: "#7F77DD" },
    ],
    why: "即使是重复的工序，员工也可以感觉到自己的存在有价值。这是敬业度最深的层面——也是最难假装的一个。",
  },
];

const els = {
  statQuestionCount: document.querySelector("#statQuestionCount"),
  statDirectionCount: document.querySelector("#statDirectionCount"),
  searchInput: document.querySelector("#searchInput"),
  resetFilters: document.querySelector("#resetFilters"),
  levelFilters: document.querySelector("#levelFilters"),
  directionFilters: document.querySelector("#directionFilters"),
  directionGroups: document.querySelector("#directionGroups"),
  activeSummary: document.querySelector("#activeSummary"),
  cardsView: document.querySelector("#cardsView"),
  pyramidView: document.querySelector("#pyramidView"),
  foundationBand: document.querySelector("#foundationBand"),
  pyramidLevels: document.querySelector("#pyramidLevels"),
  questionTray: document.querySelector("#questionTray"),
  factorySelector: document.querySelector("#factorySelector"),
  coverageNarrative: document.querySelector("#coverageNarrative"),
  careMap: document.querySelector("#careMap"),
  clearSelection: document.querySelector("#clearSelection"),
  dialog: document.querySelector("#questionDialog"),
  dialogContent: document.querySelector("#dialogContent"),
  closeDialog: document.querySelector("#closeDialog"),
};

init();

async function init() {
  state.data = window.EWB_DATA;
  if (!state.data) {
    els.directionGroups.innerHTML = `<div class="empty-state">数据文件未加载，请确认 data/ewb-data.js 与 index.html 位于同一项目文件夹。</div>`;
    return;
  }
  restoreFactories();
  bindEvents();
  renderAll();
}

function bindEvents() {
  els.searchInput.addEventListener("input", (event) => {
    state.filters.query = event.target.value.trim();
    renderCards();
    renderActiveSummary();
  });

  els.resetFilters.addEventListener("click", () => {
    state.filters = { level: "全部", direction: "全部", query: "" };
    els.searchInput.value = "";
    renderFilters();
    renderCards();
    renderActiveSummary();
  });

  els.clearSelection.addEventListener("click", () => {
    state.likedIds.clear();
    state.selectedIds.clear();
    renderCards();
    renderPyramid();
  });

  els.closeDialog.addEventListener("click", () => els.dialog.close());
  els.dialog.addEventListener("click", (event) => {
    if (event.target === els.dialog) els.dialog.close();
  });

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((item) => item.classList.remove("is-active"));
      tab.classList.add("is-active");
      const view = tab.dataset.view;
      els.cardsView.classList.toggle("is-active", view === "cards");
      els.pyramidView.classList.toggle("is-active", view === "pyramid");
    });
  });
}

function renderAll() {
  const confirmedAndCandidate = state.data.customQuestions.length;
  const directionCount = state.data.directions.length;
  els.statQuestionCount.textContent = confirmedAndCandidate;
  els.statDirectionCount.textContent = directionCount;
  renderFilters();
  renderCards();
  renderActiveSummary();
  renderPyramid();
}

function renderFilters() {
  const levels = ["全部", ...foundationOrder, "L1", "L2", "L3", "L4"];
  els.levelFilters.innerHTML = levels
    .map((level) => {
      const active = state.filters.level === level ? " is-active" : "";
      const label = level.startsWith("F-") ? level.replace("F-", "F·") : level;
      return `<button class="chip${active}" type="button" data-level="${escapeHtml(level)}">${escapeHtml(label)}</button>`;
    })
    .join("");

  els.levelFilters.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.filters.level = button.dataset.level;
      renderFilters();
      renderCards();
      renderActiveSummary();
    });
  });

  const directions = ["全部", ...state.data.directions.map((item) => item["方向名称"])];
  els.directionFilters.innerHTML = directions
    .map((directionName) => {
      const direction = state.data.directions.find((item) => item["方向名称"] === directionName);
      const active = state.filters.direction === directionName ? " is-active" : "";
      const count = direction ? `${direction["题目数量"]}题` : `${state.data.customQuestions.length}题`;
      const vote = direction ? direction["NIKE LC调研投票占比"] : "全部方向";
      return `
        <button class="direction-filter${active}" type="button" data-direction="${escapeAttr(directionName)}">
          <strong>${escapeHtml(directionName)}</strong>
          <small>${escapeHtml(count)}</small>
          <span>${escapeHtml(vote)}</span>
        </button>
      `;
    })
    .join("");

  els.directionFilters.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.filters.direction = button.dataset.direction;
      renderFilters();
      renderCards();
      renderActiveSummary();
    });
  });
}

function renderCards() {
  const filtered = getFilteredQuestions();
  const grouped = groupByDirection(filtered);

  if (!filtered.length) {
    const selectedDirection = state.data.directions.find((item) => item["方向名称"] === state.filters.direction);
    if (selectedDirection) {
      els.directionGroups.innerHTML = renderDirectionGroup(selectedDirection["方向名称"], []);
      return;
    }
    els.directionGroups.innerHTML = `<div class="empty-state">没有匹配的题目。可以放宽筛选条件再看。</div>`;
    return;
  }

  els.directionGroups.innerHTML = grouped
    .map(([directionName, questions]) => renderDirectionGroup(directionName, questions))
    .join("");

  els.directionGroups.querySelectorAll("[data-open-question]").forEach((button) => {
    button.addEventListener("click", () => openQuestion(button.dataset.openQuestion));
  });

  els.directionGroups.querySelectorAll("[data-toggle-like]").forEach((button) => {
    button.addEventListener("click", () => toggleLike(button.dataset.toggleLike));
  });
}

function renderDirectionGroup(directionName, questions) {
  const direction = state.data.directions.find((item) => item["方向名称"] === directionName);
  const level = direction?.["所属层级"] || questions[0]?.["层级"] || "";
  const color = palette[level] || { bg: "#eef2f5", fg: "#344054" };
  const vote = String(direction?.["NIKE LC调研投票占比"] || "");
  const percent = parseInt(vote, 10);
  const meter = Number.isFinite(percent)
    ? `<div class="meter-track"><div class="meter-fill" style="width:${percent}%"></div></div>`
    : `<div class="meter-track"><div class="meter-fill" style="width:0"></div></div>`;

  return `
    <article class="direction-group">
      <div class="direction-head" style="border-left-color:${color.fg}">
        <div>
          <div class="meta-row">
            <span class="badge ${level.toLowerCase()}">${escapeHtml(getLevelLabel(level, direction))}</span>
            <span class="meta-pill">${escapeHtml(direction?.["题目数量"] ?? questions.length)}题</span>
          </div>
          <h2>${escapeHtml(directionName)}</h2>
          <p>${escapeHtml(direction?.["方向定位说明"] || "暂无方向说明")}</p>
        </div>
        <div class="vote-meter">
          <span>NIKE LC 调研投票：${escapeHtml(vote || "暂无")}</span>
          ${meter}
        </div>
      </div>
      <div class="question-grid">
        ${
          questions.length
            ? questions.map(renderQuestionCard).join("")
            : `<div class="empty-state">${escapeHtml(direction?.["包含题号"] || "（待设计）")}：该方向暂无已录入题目，按原始数据保留待定状态。</div>`
        }
      </div>
    </article>
  `;
}

function renderQuestionCard(question) {
  const level = question["层级"];
  const relation = question["与EWB7关系类型"] || "待补充";
  const status = question["设计状态"] || "待定";
  const candidate = status === "候选" ? " is-candidate" : "";
  const liked = state.likedIds.has(question["题目编号"]);
  const likeLimitReached = state.likedIds.size >= MAX_LIKED_QUESTIONS && !liked;
  const likeClass = liked ? " is-liked" : "";
  const disabled = likeLimitReached ? " disabled" : "";
  const title = liked ? "取消喜欢" : likeLimitReached ? "最多只能点亮 5 道题" : "点亮喜欢";
  return `
    <article class="question-card${candidate}">
      <div class="card-top">
        <span class="badge ${level.toLowerCase()}">${escapeHtml(question["题目编号"])}</span>
        <button class="heart-button${likeClass}" type="button" data-toggle-like="${escapeAttr(question["题目编号"])}" aria-pressed="${liked}" title="${escapeAttr(title)}"${disabled}>
          <span aria-hidden="true">❤️</span>
        </button>
      </div>
      <blockquote>${escapeHtml(question["题目内容"])}</blockquote>
      <p class="intent-line">${escapeHtml(question["问题意图"] || "问题意图待补充")}</p>
      <div class="meta-row">
        <span class="meta-pill">${escapeHtml(question["题型"])}</span>
        <span class="meta-pill">${escapeHtml(relation)}</span>
        <span class="meta-pill ${question["适用被调对象"] === "仅Team Member" ? "audience-limited" : ""}">${escapeHtml(question["适用被调对象"] || "适用对象待补充")}</span>
        ${question["关联EWB7题号"] ? `<span class="meta-pill">关联 ${escapeHtml(question["关联EWB7题号"])}</span>` : ""}
      </div>
      <p>${escapeHtml(question["出题场景"])}</p>
      <button class="card-action" type="button" data-open-question="${escapeAttr(question["题目编号"])}">查看诊断逻辑</button>
    </article>
  `;
}

function toggleLike(id) {
  if (state.likedIds.has(id)) {
    state.likedIds.delete(id);
    state.selectedIds.delete(id);
  } else if (state.likedIds.size < MAX_LIKED_QUESTIONS) {
    state.likedIds.add(id);
  }
  renderCards();
  renderPyramid();
}

function renderActiveSummary() {
  const count = getFilteredQuestions().length;
  const level = state.filters.level === "全部" ? "全部层级" : getLevelLabel(state.filters.level);
  const direction = state.filters.direction === "全部" ? "全部方向" : state.filters.direction;
  els.activeSummary.innerHTML = `
    <strong>${count} 道题</strong>
    <span>${escapeHtml(level)} · ${escapeHtml(direction)}</span>
  `;
}

function openQuestion(id) {
  const question = getQuestion(id);
  if (!question) return;

  const relatedQuestions = question["同方向关联题号列表"].map(getQuestion).filter(Boolean);
  const ewbQuestions = question["关联EWB7题号列表"].map((qid) => state.data.ewb7QuestionMap[qid]).filter(Boolean);
  const isMulti = question["题型"].includes("多选");
  const color = palette[question["层级"]] || { bg: "#eef2f5", fg: "#344054" };

  els.dialogContent.innerHTML = `
    <div class="dialog-hero" style="background:${color.fg}">
      <div class="meta-row">
        <span class="badge" style="background:${color.bg};color:${color.fg}">${escapeHtml(question["题目编号"])}</span>
        <span class="badge" style="background:rgba(255,255,255,.18);color:#fff">${escapeHtml(getLevelLabel(question["层级"], question))}</span>
        <span class="badge" style="background:rgba(255,255,255,.18);color:#fff">${escapeHtml(question["题型"])}</span>
        <span class="badge" style="background:rgba(255,255,255,.18);color:#fff">${escapeHtml(question["适用被调对象"] || "适用对象待补充")}</span>
        <span class="badge" style="background:rgba(255,255,255,.18);color:#fff">${escapeHtml(question["方向名称"])}</span>
      </div>
      <h2>${escapeHtml(question["题目内容"])}</h2>
    </div>
    <div class="dialog-body">
      <div class="detail-grid">
        <section class="detail-block">
          <h3>问题意图</h3>
          <p>${escapeHtml(question["问题意图"] || "问题意图待补充")}</p>
        </section>
        <section class="detail-block ${question["适用被调对象"] === "仅Team Member" ? "audience-warning" : ""}">
          <h3>适用被调对象</h3>
          <p>${escapeHtml(question["适用被调对象"] || "适用对象待补充")}</p>
        </section>
        <section class="detail-block">
          <h3>出题场景</h3>
          <p>${escapeHtml(question["出题场景"])}</p>
        </section>
        <section class="detail-block">
          <h3>低分归因维度</h3>
          <p>${formatPipes(question["低分归因维度"])}</p>
        </section>
        <section class="detail-block full">
          <h3>低分时指向的可管理行为</h3>
          <p>${escapeHtml(question["低分行动建议"])}</p>
        </section>
        <section class="detail-block full">
          <h3>与 EWB7 的关联关系</h3>
          ${renderEwbRelation(question, ewbQuestions)}
        </section>
        ${isMulti ? renderMultiSelectOptions(question["题目编号"]) : ""}
        <section class="detail-block full">
          <h3>同方向关联</h3>
          ${renderRelated(relatedQuestions)}
        </section>
        ${question["备注"] ? `<section class="detail-block full"><h3>备注</h3><p>${escapeHtml(question["备注"])}</p></section>` : ""}
      </div>
      <p class="source-note">数据来自 EWB_Custom_Question_Pool.xlsx 与 ewb7_original_23_questions.json。当前“已确认”表示结构/构念逻辑确认，文字仍可替换。</p>
    </div>
  `;

  els.dialog.showModal();
}

function renderEwbRelation(question, ewbQuestions) {
  const relationText = `<p><strong>${escapeHtml(question["与EWB7关系类型"])}</strong>：${escapeHtml(question["关联说明"] || "暂无关联说明")}</p>`;
  if (!question["关联EWB7题号列表"].length) {
    return `${relationText}<p class="source-note">该题未填写具体关联题号，按原始数据呈现。</p>`;
  }
  const list = ewbQuestions.length
    ? `<div class="ewb-list">${ewbQuestions
        .map(
          (item) => `
            <div class="ewb-item">
              <strong>${escapeHtml(item["题号"])} · ${escapeHtml(item["层级归属"])}</strong>
              <p><b>问题意图：</b>${escapeHtml(item["问题意图"] || "未提供")}</p>
              <p>${escapeHtml(item["题目"])}</p>
              <small>一线主管影响度：${escapeHtml(item["一线主管影响度"])}</small>
            </div>
          `,
        )
        .join("")}</div>`
    : `<p class="source-note">关联题号未在 EWB7 原题 JSON 中找到，按缺失状态呈现。</p>`;
  return `${relationText}${list}`;
}

function renderMultiSelectOptions(questionId) {
  const options = state.data.multiSelectOptions.filter((option) => option["题目编号"] === questionId);
  const grouped = groupBy(options, (option) => option["所属维度"]);
  return `
    <section class="detail-block full">
      <h3>多选项分类与责任方</h3>
      <div class="option-groups">
        ${Array.from(grouped.entries())
          .map(([dimension, items]) => {
            const owner = items[0]?.["维度责任方"] || "";
            return `
              <div class="option-group">
                <strong>${escapeHtml(dimension)} · ${escapeHtml(owner)}</strong>
                <div class="option-grid">
                  ${items
                    .map(
                      (item) => `
                        <div class="option-item">
                          <strong>${escapeHtml(item["选项编号"])}</strong>
                          <span>${escapeHtml(item["选项内容"])}</span>
                        </div>
                      `,
                    )
                    .join("")}
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    </section>
  `;
}

function renderRelated(relatedQuestions) {
  if (!relatedQuestions.length) {
    return `<p>无同方向关联题，按原始数据呈现。</p>`;
  }
  return `
    <div class="related-list">
      ${relatedQuestions
        .map(
          (item) => `
            <button class="related-item" type="button" onclick="window.__openQuestion('${escapeAttr(item["题目编号"])}')">
              <strong>${escapeHtml(item["题目编号"])} · ${escapeHtml(item["方向名称"])}</strong>
              <p>${escapeHtml(item["题目内容"])}</p>
            </button>
          `,
        )
        .join("")}
    </div>
  `;
}

window.__openQuestion = (id) => {
  els.dialog.close();
  requestAnimationFrame(() => openQuestion(id));
};

function renderPyramid() {
  renderFoundation();
  renderPyramidLevels();
  renderQuestionTray();
  renderFactorySelector();
  renderNarrative();
  renderCareMap();
}

function renderFoundation() {
  const foundation = state.data.ewb7["金字塔模型"]["基柱 Foundation"];
  const foundationRows = foundationOrder.map((level) => state.data.pyramidLevels.find((item) => item["层级代码"] === level)).filter(Boolean);
  els.foundationBand.innerHTML = `
    <h3>
      <span>基柱 Foundation</span>
      <small>${foundation["包含题号"].length} 道 EWB7 原题</small>
    </h3>
    <p>${escapeHtml(foundation["定位"])}</p>
    <div class="foundation-grid">
      ${foundationRows
        .map((row) => {
          const level = row["层级代码"];
          const selected = getSelectedQuestions().filter((item) => item["层级"] === level);
          const ewbTags = getEwbMeasuredTags(level);
          const customDirections = getLevelDirections(level);
          return `
            <section class="foundation-item" data-drop-level="${escapeAttr(level)}">
              <div>
                <strong>${escapeHtml(level)}</strong>
                <span>${escapeHtml(row["层级名称"])}</span>
              </div>
              <p>${escapeHtml(row["层级定义"])}</p>
              <small>EWB7 已测</small>
              <div class="mini-tags">${ewbTags.map((item) => `<span class="mini-tag">${escapeHtml(item)}</span>`).join("")}</div>
              <small>定制题补充</small>
              <div class="mini-tags">${customDirections.map((item) => `<span class="mini-tag">${escapeHtml(item)}</span>`).join("") || `<span class="mini-tag">暂无</span>`}</div>
              <div class="drop-zone foundation-drop" data-zone-level="${escapeAttr(level)}">
                ${selected.map(renderSelectedPill).join("")}
              </div>
            </section>
          `;
        })
        .join("")}
    </div>
  `;
  attachDropHandlers(els.foundationBand);
  attachRemoveHandlers(els.foundationBand);
}

function renderPyramidLevels() {
  const model = state.data.ewb7["金字塔模型"];
  els.pyramidLevels.innerHTML = levelOrder
    .map((level) => {
      const customLevel = state.data.pyramidLevels.find((item) => item["层级代码"] === level);
      const modelLevel = model[`Level ${level.slice(1)}`];
      const selected = getSelectedQuestions().filter((item) => item["层级"] === level);
      const color = palette[level];
      return `
        <section class="pyramid-level" data-drop-level="${level}" style="background:${color.bg}">
          <div class="level-name">
            <strong style="color:${color.fg}">${level}</strong>
            <span>${escapeHtml(customLevel?.["层级名称"] || levelNames[level])}</span>
          </div>
          <div class="coverage-list">
            <p class="level-def">${escapeHtml(customLevel?.["层级定义"] || modelLevel?.["定义"] || "")}</p>
            <div>
              <small>EWB7 已测</small>
              <div class="mini-tags">${getEwbMeasuredTags(level).map((item) => `<span class="mini-tag">${escapeHtml(item)}</span>`).join("")}</div>
            </div>
            <div>
              <small>定制题补充</small>
              <div class="mini-tags">${getLevelDirections(level)
                .map((item) => `<span class="mini-tag">${escapeHtml(item)}</span>`)
                .join("")}</div>
            </div>
          </div>
          <div class="drop-zone" data-zone-level="${level}">
            ${selected.map(renderSelectedPill).join("")}
          </div>
        </section>
      `;
    })
    .join("");

  attachDropHandlers(els.pyramidLevels);
  attachRemoveHandlers(els.pyramidLevels);
}

function attachDropHandlers(root) {
  root.querySelectorAll("[data-drop-level], [data-zone-level]").forEach((zone) => {
    zone.addEventListener("dragover", (event) => {
      event.preventDefault();
      zone.classList.add("is-over");
    });
    zone.addEventListener("dragleave", () => zone.classList.remove("is-over"));
    zone.addEventListener("drop", (event) => {
      event.preventDefault();
      zone.classList.remove("is-over");
      const id = event.dataTransfer.getData("text/plain");
      const question = getQuestion(id);
      const targetLevel = zone.dataset.dropLevel || zone.dataset.zoneLevel;
      if (question?.["层级"] === targetLevel) {
        state.selectedIds.add(id);
        renderPyramid();
      }
    });
  });
}

function attachRemoveHandlers(root) {
  root.querySelectorAll("[data-remove-selected]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedIds.delete(button.dataset.removeSelected);
      renderPyramid();
    });
  });
}

function renderSelectedPill(question) {
  return `
    <button class="selected-pill" type="button" data-remove-selected="${escapeAttr(question["题目编号"])}" title="点击移除">
      <strong>${escapeHtml(question["题目编号"])}</strong>
      <span>${escapeHtml(question["方向名称"])}</span>
    </button>
  `;
}

function renderQuestionTray() {
  const likedQuestions = getLikedQuestions();
  if (!likedQuestions.length) {
    els.questionTray.innerHTML = `
      <div class="empty-liked">
        <strong>还没有点亮题目</strong>
        <p>在单题卡片中点击 ❤️ 后，题目会出现在这里。</p>
      </div>
    `;
    return;
  }

  els.questionTray.innerHTML = likedQuestions
    .map((question) => {
      const selected = state.selectedIds.has(question["题目编号"]) ? " is-selected" : "";
      return `
        <button class="tray-item${selected}" type="button" draggable="true" data-tray-id="${escapeAttr(question["题目编号"])}">
          <strong>${escapeHtml(question["题目编号"])} · ${escapeHtml(getLevelLabel(question["层级"], question))}</strong>
          <span>${escapeHtml(question["题目内容"])}</span>
          <small>${escapeHtml(question["方向名称"])}</small>
        </button>
      `;
    })
    .join("");

  els.questionTray.querySelectorAll(".tray-item").forEach((item) => {
    item.addEventListener("dragstart", (event) => {
      event.dataTransfer.setData("text/plain", item.dataset.trayId);
    });
    item.addEventListener("click", () => {
      const id = item.dataset.trayId;
      if (state.selectedIds.has(id)) state.selectedIds.delete(id);
      else state.selectedIds.add(id);
      renderPyramid();
    });
  });
}

function renderFactorySelector() {
  const questions = getEwb7Questions();
  const activeFactory = getActiveFactory();
  const comparedFactories = getComparedFactories();
  els.factorySelector.innerHTML = `
    <div class="factory-panel">
      <div class="factory-head">
        <strong>输入B：FY26 EWB7 23题得分</strong>
        <span>${comparedFactories.length ? `${comparedFactories.length} 个工厂参与检验` : "尚未选择工厂"}</span>
      </div>
      <p>新增并命名工厂后，逐题手动录入0-100分。勾选多个工厂时，系统按题号计算简单平均值，不按参与人数加权。</p>
      <form class="factory-create" data-factory-form>
        <input type="text" maxlength="24" placeholder="输入工厂名称，如 XC" aria-label="工厂名称" data-factory-name />
        <button class="factory-add" type="submit">＋ 新增工厂</button>
      </form>
      ${renderFactoryList()}
      ${
        activeFactory
          ? `
            <div class="score-editor-head">
              <div>
                <strong>正在录入：${escapeHtml(activeFactory.name)}</strong>
                <small data-active-progress>${getCompletedScoreCount(activeFactory)}/23 已完成</small>
              </div>
              <button class="factory-clear" type="button" data-clear-active>清空分数</button>
            </div>
            <div class="score-grid">
              ${questions
                .map((question) => {
                  const value = activeFactory.scores[question.qid] ?? "";
                  return `
                    <label class="score-input">
                      <span><b>${escapeHtml(question.qid)}</b> ${escapeHtml(question.intent)}</span>
                      <input type="number" min="0" max="100" step="0.1" value="${escapeAttr(value)}" data-score-qid="${escapeAttr(question.qid)}" />
                    </label>
                  `;
                })
                .join("")}
            </div>
          `
          : `<div class="factory-empty"><strong>还没有工厂</strong><p>先输入工厂名称，再录入该工厂的23题得分。</p></div>`
      }
    </div>
  `;

  const form = els.factorySelector.querySelector("[data-factory-form]");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = form.querySelector("[data-factory-name]");
    addFactory(input.value);
  });

  els.factorySelector.querySelectorAll("[data-edit-factory]").forEach((button) => {
    button.addEventListener("click", () => {
      state.activeFactoryId = button.dataset.editFactory;
      saveFactories();
      renderPyramid();
    });
  });

  els.factorySelector.querySelectorAll("[data-compare-factory]").forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) state.comparisonFactoryIds.add(input.dataset.compareFactory);
      else state.comparisonFactoryIds.delete(input.dataset.compareFactory);
      saveFactories();
      renderPyramid();
    });
  });

  els.factorySelector.querySelectorAll("[data-delete-factory]").forEach((button) => {
    button.addEventListener("click", () => deleteFactory(button.dataset.deleteFactory));
  });

  els.factorySelector.querySelector("[data-clear-active]")?.addEventListener("click", () => {
    const factory = getActiveFactory();
    if (!factory) return;
    factory.scores = {};
    saveFactories();
    renderPyramid();
  });

  els.factorySelector.querySelectorAll("[data-score-qid]").forEach((input) => {
    input.addEventListener("input", () => {
      const factory = getActiveFactory();
      if (!factory) return;
      const value = input.value === "" ? "" : Number(input.value);
      if (value === "" || !Number.isFinite(value)) delete factory.scores[input.dataset.scoreQid];
      else factory.scores[input.dataset.scoreQid] = Math.max(0, Math.min(100, value));
      saveFactories();
      renderNarrative();
      const progress = els.factorySelector.querySelector("[data-active-progress]");
      if (progress) progress.textContent = `${getCompletedScoreCount(factory)}/23 已完成`;
    });
  });
}

function renderFactoryList() {
  if (!state.factories.length) return "";
  return `
    <div class="factory-list">
      ${state.factories
        .map((factory) => {
          const active = factory.id === state.activeFactoryId ? " is-active" : "";
          const checked = state.comparisonFactoryIds.has(factory.id) ? " checked" : "";
          return `
            <div class="factory-row${active}">
              <label class="factory-compare" title="纳入匹配检验">
                <input type="checkbox" data-compare-factory="${escapeAttr(factory.id)}"${checked} />
                <span>比较</span>
              </label>
              <button class="factory-edit" type="button" data-edit-factory="${escapeAttr(factory.id)}">
                <strong>${escapeHtml(factory.name)}</strong>
                <small>${getCompletedScoreCount(factory)}/23</small>
              </button>
              <button class="factory-delete" type="button" data-delete-factory="${escapeAttr(factory.id)}" aria-label="删除 ${escapeAttr(factory.name)}" title="删除工厂">×</button>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderNarrative() {
  const selected = getSelectedQuestions();
  const directionNames = new Set(selected.map((item) => item["方向名称"]));
  const focus = getFocusAssessment(selected);

  const cards = [
    renderNarrativeCard(
      `输入A：已选 ${selected.length} 道定制题`,
      directionNames.size
        ? `<p>覆盖 ${escapeHtml(String(directionNames.size))} 个方向：${escapeHtml(Array.from(directionNames).join("、"))}。</p>`
        : "<p>从右侧喜欢清单选择题目后，这里会显示匹配检验。</p>",
    ),
    renderNarrativeCard(`聚焦度评估：${focus.title}`, `<p>${escapeHtml(focus.body)}</p>`),
  ];

  if (!hasCompleteFy26Scores()) {
    const compared = getComparedFactories();
    const incompleteNames = compared.filter((factory) => getCompletedScoreCount(factory) < 23).map((factory) => factory.name);
    const prompt = !compared.length
      ? "请先新增工厂、完整录入FY26 EWB7 23题得分，并勾选参与检验的工厂，以获得匹配检验结果。"
      : `请先完整输入${incompleteNames.length ? `工厂“${incompleteNames.join("、")}”的` : "所选工厂的"}FY26 EWB7 23题得分，以获得匹配检验结果。`;
    cards.push(
      renderNarrativeCard(
        "匹配检验",
        `<p>${escapeHtml(prompt)}聚焦度评估可独立于FY26得分展示。</p>`,
      ),
    );
    els.coverageNarrative.innerHTML = cards.join("");
    return;
  }

  const weakness = getWeaknessAssessment();
  const associations = getSelectedAssociations(selected);
  const match = getCrossMatch(weakness.weakItems, associations);
  const conclusions = getDirectionConclusions(selected, associations, weakness.weakItems);

  cards.push(
    renderNarrativeCard(
      "第一步：FY26弱项清单",
      `<p>${escapeHtml(getComparisonDescription())}</p><p>${escapeHtml(weakness.note)}</p>${renderScoreList(weakness.items)}`,
    ),
    renderNarrativeCard(
      "第二步：已选题关联EWB7题号",
      `${renderAssociationList(associations)}${renderBlindSpotList(selected)}`,
    ),
    renderNarrativeCard("第三步：交叉匹配", renderMatchList(match)),
    renderNarrativeCard("第四步：匹配结论", renderConclusionList(conclusions)),
  );

  els.coverageNarrative.innerHTML = cards.join("");
}

function renderCareMap() {
  const selected = getSelectedQuestions();
  const visible = selected.length > 0;
  els.careMap.hidden = !visible;
  if (!visible) {
    els.careMap.innerHTML = "";
    state.activeCareSide = "";
    return;
  }

  const activeSide = careSides.find((side) => side.key === state.activeCareSide);
  els.careMap.innerHTML = `
    <div class="care-map-heading">
      <p>Worker Care Map</p>
      <h2>你正在从这些角度关注员工</h2>
    </div>
    <div class="care-map-canvas">
      <div class="care-orbit care-orbit-inner" aria-hidden="true"></div>
      <div class="care-orbit care-orbit-outer" aria-hidden="true"></div>
      <div class="worker-anchor" aria-label="蓝领员工插画">
        ${renderWorkerIllustration()}
        <span>一位真实的员工</span>
      </div>
      ${careSides.map(renderCareBubble).join("")}
    </div>
    <div class="care-map-detail-wrap">
      ${activeSide ? renderCareDetail(activeSide) : renderCareDetailEmpty()}
    </div>
  `;

  els.careMap.querySelectorAll("[data-care-side]").forEach((button) => {
    button.addEventListener("click", () => {
      state.activeCareSide = button.dataset.careSide;
      renderCareMap();
    });
  });
}

function renderCareBubble(side) {
  const active = side.key === state.activeCareSide ? " is-active" : "";
  const badge = side.badgeEwb && side.badgeNew
    ? `EWB7 已测 +${side.badgeNew} 新增`
    : side.badgeEwb
      ? `${side.badgeEwb} 道 EWB7 已测`
      : `${side.badgeNew} 新增测量`;
  return `
    <button
      class="care-bubble care-bubble-${escapeAttr(side.key)}${active}"
      type="button"
      data-care-side="${escapeAttr(side.key)}"
      aria-pressed="${side.key === state.activeCareSide}"
      style="--side-color:${escapeAttr(side.color)};--side-bg:${escapeAttr(side.bg)}"
    >
      <strong><span class="care-name-dot"></span>${escapeHtml(side.name)}</strong>
      <span class="care-preview-list">
        ${side.preview
          .map((item) => `<span><i class="${item.type === "custom" ? "is-custom" : ""}"></i>${escapeHtml(item.text)}</span>`)
          .join("")}
      </span>
      <small>${escapeHtml(badge)}</small>
    </button>
  `;
}

function renderCareDetail(side) {
  return `
    <article class="care-detail" style="--side-color:${escapeAttr(side.color)};--side-bg:${escapeAttr(side.bg)}">
      <header>
        <span class="care-detail-icon" aria-hidden="true">${side.icon}</span>
        <div>
          <h3>${escapeHtml(side.name)}</h3>
          <p>${escapeHtml(side.tier)}</p>
        </div>
      </header>
      <div class="care-detail-items">
        ${side.items
          .map(
            (item) => `
              <div class="care-detail-row">
                <span class="care-item-dot" style="background:${escapeAttr(item.dot)}"></span>
                <strong>${escapeHtml(item.qid)}</strong>
                <p>${escapeHtml(item.text)}</p>
                <em class="${item.tag === "新增" ? "is-new" : ""}">${escapeHtml(item.tag)}</em>
              </div>
            `,
          )
          .join("")}
      </div>
      <div class="care-why">
        <strong>为什么测这个</strong>
        <p>${escapeHtml(side.why)}</p>
      </div>
    </article>
  `;
}

function renderCareDetailEmpty() {
  return `
    <div class="care-detail-empty">
      <span aria-hidden="true">↟</span>
      <p>点击上方任意一个关注点，查看具体测量内容与设计意图</p>
    </div>
  `;
}

function renderWorkerIllustration() {
  return `
    <svg class="worker-illustration" viewBox="0 0 104 164" role="img" aria-label="佩戴头盔和安全背心的工厂员工">
      <g fill="none" stroke="#24364B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path fill="#F4D2B8" d="M36 41c0-12 7-21 16-21s16 9 16 21v9c0 11-7 19-16 19s-16-8-16-19z"/>
        <path fill="#24364B" d="M36 43c2-12 8-18 17-18 8 0 13 5 15 14-6-1-10-4-13-8-4 6-10 10-19 12z"/>
        <path fill="#F4F0E5" d="M31 31c1-15 9-24 21-24s20 9 21 24z"/>
        <path fill="#D77A32" d="M28 31h48v8H28z"/>
        <path d="M43 48h.1M61 48h.1"/>
        <path d="M47 58c3 2 7 2 10 0"/>
        <path fill="#F4D2B8" d="M44 67h16v13H44z"/>
        <path fill="#24364B" d="M30 80c5-5 12-8 22-8s17 3 22 8l-4 50H34z"/>
        <path fill="#D77A32" d="M38 76l14 15 14-15 10 8-8 46H36l-8-46z"/>
        <path fill="#F4F0E5" d="M47 84h10v46H47z"/>
        <path fill="#F4D2B8" d="M27 84c-5 8-8 21-8 34l10 2 7-34zM77 84c5 8 8 21 8 34l-10 2-7-34z"/>
        <path fill="#F4F0E5" d="M17 116h14v12H17zM73 116h14v12H73z"/>
        <path fill="#24364B" d="M37 130h13v28H33zM54 130h13l4 28H54z"/>
        <path fill="#D77A32" d="M30 157h21v5H27zM53 157h21l3 5H53z"/>
        <path stroke="#F4F0E5" d="M39 99h26M38 111h28"/>
      </g>
    </svg>
  `;
}

function renderNarrativeCard(title, bodyHtml) {
  return `
    <div class="narrative-card">
      <strong>${escapeHtml(title)}</strong>
      ${bodyHtml}
    </div>
  `;
}

function renderScoreList(items) {
  if (!items.length) return `<p class="chain-empty">无低于75分的题目。</p>`;
  return `
    <ul class="chain-list">
      ${items
        .map(
          (item) => `
            <li>
              <span>${escapeHtml(item.qid)} · ${escapeHtml(item.intent)}</span>
              <b>${formatScore(item.score)}</b>
              <em>${escapeHtml(item.band)}</em>
            </li>
          `,
        )
        .join("")}
    </ul>
  `;
}

function renderAssociationList(associations) {
  if (!associations.length) return `<p class="chain-empty">已选题目没有可用于匹配检验的关联EWB7题号。</p>`;
  return `
    <ul class="chain-list">
      ${associations
        .map(
          (item) => `
            <li>
              <span>${escapeHtml(item.qid)} · ${escapeHtml(item.intent)}<br /><small>来自：${escapeHtml(item.sources.join("、"))}</small></span>
              <em>${escapeHtml(item.relationTypes.join(" / "))}</em>
            </li>
          `,
        )
        .join("")}
    </ul>
  `;
}

function renderBlindSpotList(selected) {
  const blindSpots = selected.filter((question) => !question["关联EWB7题号列表"].length && question["与EWB7关系类型"] === "未覆盖");
  if (!blindSpots.length) return "";
  return `
    <p class="chain-note">以下题目对应EWB7没有测量的盲区，无法用FY26单题分数做匹配检验：</p>
    <ul class="chain-list">
      ${blindSpots
        .map(
          (question) => `
            <li>
              <span>${escapeHtml(question["题目编号"])} · ${escapeHtml(question["问题意图"] || question["题目内容"])}</span>
              <em>未覆盖盲区</em>
            </li>
          `,
        )
        .join("")}
    </ul>
  `;
}

function renderMatchList(matches) {
  if (!matches.length) return `<p class="chain-empty">没有关联题号可交叉匹配。</p>`;
  return `
    <ul class="chain-list">
      ${matches
        .map((item) => {
          const status = getAssociationStatus(item);
          return `
            <li>
              <span>${escapeHtml(item.qid)} · ${escapeHtml(item.intent)}<br /><small>来自：${escapeHtml(item.sources.join("、"))}</small></span>
              <b>${formatScore(item.score)}</b>
              <em>${escapeHtml(status)}</em>
            </li>
          `;
        })
        .join("")}
    </ul>
  `;
}

function renderConclusionList(conclusions) {
  if (!conclusions.length) return `<p class="chain-empty">请先从喜欢清单中加入定制题。</p>`;
  return `
    <div class="conclusion-list">
      ${conclusions
        .map((direction) => {
          const associatedText = direction.associated
            .map((item) => {
              const status = item.status === "命中弱项" ? "命中弱项" : item.relationTypes.includes("未覆盖") ? "属于未覆盖盲区" : "基础健康";
              const suggestion =
                item.status === "命中弱项"
                  ? "客户的选择精准对应了工厂已知的真实痛点。"
                  : item.relationTypes.includes("未覆盖")
                    ? "FY26数据无法验证这个问题是否存在，这个方向提供的是开拓性价值。"
                    : "关联题得分处于良好及以上，这个方向的定制题结果更可能反映该体验本身。";
              return `${item.qid}（${formatScore(item.score)}，${status}），因此${suggestion}`;
            })
            .join(" ");
          const blindText = direction.blindSpots.length
            ? ` 其中${direction.blindSpots.map((question) => question["题目编号"]).join("、")}是EWB7完全没有测量的盲区，FY26数据测不出问题是否存在，这部分体现开拓性价值。`
            : "";
          const body = associatedText
            ? `这个方向关联到${associatedText}${blindText}`
            : `这个方向没有关联EWB7题号，无法做验证性匹配。${blindText}`;
          return `
            <section class="conclusion-item">
              <h4>${escapeHtml(direction.directionName)}</h4>
              <p>${escapeHtml(body)}</p>
            </section>
          `;
        })
        .join("")}
    </div>
  `;
}

function formatScore(score) {
  return Number.isFinite(score) ? `${score.toFixed(1)}分` : "无分数";
}

function getAssociationStatus(item) {
  if (item.status === "命中弱项") return "命中弱项";
  if (item.relationTypes?.includes("未覆盖")) return "未覆盖盲区";
  return "基础健康";
}

function getFilteredQuestions() {
  const query = state.filters.query.toLowerCase();
  return state.data.customQuestions.filter((question) => {
    const levelMatch = state.filters.level === "全部" || question["层级"] === state.filters.level;
    const directionMatch = state.filters.direction === "全部" || question["方向名称"] === state.filters.direction;
    const haystack = Object.values(question).join(" ").toLowerCase();
    const queryMatch = !query || haystack.includes(query);
    return levelMatch && directionMatch && queryMatch;
  });
}

function getSelectedQuestions() {
  return Array.from(state.selectedIds).map(getQuestion).filter(Boolean);
}

function getLikedQuestions() {
  return Array.from(state.likedIds).map(getQuestion).filter(Boolean);
}

function getFocusAssessment(selected) {
  if (!selected.length) {
    return {
      title: "待选择",
      body: "点亮并加入题目后，这里会根据题目集中在几个方向来评估聚焦度。",
    };
  }
  const directionCount = new Set(selected.map((item) => item["方向名称"])).size;
  if (directionCount <= 1) {
    return {
      title: "精准聚焦",
      body: "选择集中在1个方向，符合“优先选1个最痛方向，把该方向题目整组拿走”的方法论。",
    };
  }
  if (directionCount === 2) {
    return {
      title: "相对聚焦",
      body: "选择集中在2个方向，适合作为主方向之外的补充。建议优先保留每个方向中价值最高、尤其是“未覆盖”类型的题目。",
    };
  }
  return {
    title: "较为分散",
    body: "当前选择分散在多个方向。选题方法论建议：精准比全覆盖更有价值，不建议为了凑满5题而跨3-4个方向各选1题。",
  };
}

function addFactory(rawName) {
  const name = String(rawName || "").trim();
  if (!name) {
    window.alert("请先输入工厂名称。");
    return;
  }
  if (state.factories.some((factory) => factory.name.toLowerCase() === name.toLowerCase())) {
    window.alert("该工厂名称已存在，请换一个名称。");
    return;
  }
  const id = `factory-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  state.factories.push({ id, name, scores: {} });
  state.activeFactoryId = id;
  state.comparisonFactoryIds.add(id);
  saveFactories();
  renderPyramid();
}

function deleteFactory(id) {
  const factory = state.factories.find((item) => item.id === id);
  if (!factory || !window.confirm(`确认删除工厂“${factory.name}”及其已录入分数吗？`)) return;
  state.factories = state.factories.filter((item) => item.id !== id);
  state.comparisonFactoryIds.delete(id);
  if (state.activeFactoryId === id) state.activeFactoryId = state.factories[0]?.id || "";
  saveFactories();
  renderPyramid();
}

function getActiveFactory() {
  return state.factories.find((factory) => factory.id === state.activeFactoryId) || null;
}

function getComparedFactories() {
  return state.factories.filter((factory) => state.comparisonFactoryIds.has(factory.id));
}

function getComparisonScores() {
  const factories = getComparedFactories();
  if (!factories.length) return {};
  return Object.fromEntries(
    getEwb7Questions().map((question) => {
      const values = factories.map((factory) => Number(factory.scores[question.qid])).filter(Number.isFinite);
      const score = values.length === factories.length ? values.reduce((sum, value) => sum + value, 0) / values.length : NaN;
      return [question.qid, score];
    }),
  );
}

function getComparisonDescription() {
  const factories = getComparedFactories();
  if (factories.length === 1) return `当前结果基于工厂“${factories[0].name}”的原始单题分数。`;
  return `当前结果横向比较${factories.map((factory) => `“${factory.name}”`).join("、")}，每道题取所选工厂的简单平均值。`;
}

function restoreFactories() {
  try {
    const saved = JSON.parse(localStorage.getItem(FACTORY_STORAGE_KEY) || "null");
    if (!saved || !Array.isArray(saved.factories)) return;
    state.factories = saved.factories
      .filter((factory) => factory && typeof factory.id === "string" && typeof factory.name === "string")
      .map((factory) => ({ id: factory.id, name: factory.name, scores: factory.scores || {} }));
    state.activeFactoryId = state.factories.some((factory) => factory.id === saved.activeFactoryId)
      ? saved.activeFactoryId
      : state.factories[0]?.id || "";
    const availableIds = new Set(state.factories.map((factory) => factory.id));
    state.comparisonFactoryIds = new Set((saved.comparisonFactoryIds || []).filter((id) => availableIds.has(id)));
  } catch (error) {
    state.factories = [];
    state.activeFactoryId = "";
    state.comparisonFactoryIds = new Set();
  }
}

function saveFactories() {
  try {
    localStorage.setItem(
      FACTORY_STORAGE_KEY,
      JSON.stringify({
        factories: state.factories,
        activeFactoryId: state.activeFactoryId,
        comparisonFactoryIds: Array.from(state.comparisonFactoryIds),
      }),
    );
  } catch (error) {
    // The app remains usable when browser storage is unavailable.
  }
}

function getEwb7Questions() {
  const guideRows = state.data.factoryScores?.rows || [];
  return guideRows
    .filter((row) => /^Q\d+$/.test(row["题号"]))
    .map((row) => ({ qid: row["题号"], intent: row["问题意图"] || "" }));
}

function getCompletedScoreCount(factory = getActiveFactory()) {
  if (!factory) return 0;
  return getEwb7Questions().filter((question) => Number.isFinite(Number(factory.scores[question.qid]))).length;
}

function hasCompleteFy26Scores() {
  const factories = getComparedFactories();
  return factories.length > 0 && factories.every((factory) => getCompletedScoreCount(factory) === 23);
}

function getScoreLevel(score) {
  if (score < 75) return "未达良好";
  if (score < 83.3) return "良好";
  if (score <= 92) return "好";
  return "非常好";
}

function getScoreItems() {
  const scores = getComparisonScores();
  return getEwb7Questions()
    .map((question) => ({
      qid: question.qid,
      intent: question.intent,
      score: Number(scores[question.qid]),
      band: getScoreLevel(Number(scores[question.qid])),
    }))
    .filter((item) => Number.isFinite(item.score));
}

function getWeaknessAssessment() {
  const items = getScoreItems().sort((a, b) => a.score - b.score);
  const weak = items.filter((item) => item.score < 75);
  const high = items.filter((item) => item.score > 83.3);
  if (weak.length > 15) {
    return {
      note: "23题中多数低于75分。为避免信息过载，这里展示相对最低的5道题。",
      items: items.slice(0, 5),
      weakItems: weak,
    };
  }
  if (high.length > 15) {
    return {
      note: "23题中多数高于83.3分。为避免信息过载，这里展示相对最低的5道题。",
      items: items.slice(0, 5),
      weakItems: weak,
    };
  }
  return {
    note: weak.length ? "低于75分的FY26弱项如下。" : "没有低于75分的FY26弱项。",
    items: weak,
    weakItems: weak,
  };
}

function getSelectedAssociations(selected) {
  const associationMap = new Map();
  selected.forEach((question) => {
    question["关联EWB7题号列表"].forEach((qid) => {
      if (!associationMap.has(qid)) {
        associationMap.set(qid, {
          qid,
          intent: state.data.ewb7QuestionMap[qid]?.["问题意图"] || "",
          sources: [],
          relationTypes: new Set(),
        });
      }
      const entry = associationMap.get(qid);
      entry.sources.push(question["题目编号"]);
      entry.relationTypes.add(question["与EWB7关系类型"]);
    });
  });
  return Array.from(associationMap.values()).map((item) => ({
    ...item,
    relationTypes: Array.from(item.relationTypes),
  }));
}

function getCrossMatch(weakItems, associations) {
  const weakMap = new Map(weakItems.map((item) => [item.qid, item]));
  const scores = getComparisonScores();
  return associations.map((item) => {
    const score = Number(scores[item.qid]);
    const weak = weakMap.get(item.qid);
    return {
      ...item,
      score,
      status: weak ? "命中弱项" : item.relationTypes.includes("未覆盖") ? "未覆盖盲区" : "关联题基础健康",
      band: Number.isFinite(score) ? getScoreLevel(score) : "无分数",
    };
  });
}

function getDirectionConclusions(selected, associations, weakItems) {
  const weakMap = new Map(weakItems.map((item) => [item.qid, item]));
  const scores = getComparisonScores();
  const associationBySource = new Map();
  associations.forEach((association) => {
    association.sources.forEach((source) => {
      if (!associationBySource.has(source)) associationBySource.set(source, []);
      associationBySource.get(source).push(association);
    });
  });
  const byDirection = groupBy(selected, (question) => question["方向名称"]);
  return Array.from(byDirection.entries()).map(([directionName, questions]) => {
    const associated = questions.flatMap((question) => associationBySource.get(question["题目编号"]) || []);
    const uniqueAssociated = Array.from(new Map(associated.map((item) => [item.qid, item])).values());
    const blindSpots = questions.filter((question) => !question["关联EWB7题号列表"].length || question["与EWB7关系类型"] === "未覆盖");
    return {
      directionName,
      associated: uniqueAssociated.map((item) => {
        const score = Number(scores[item.qid]);
        return {
          ...item,
          score,
          status: weakMap.has(item.qid) ? "命中弱项" : "基础健康",
        };
      }),
      blindSpots,
    };
  });
}

function getQuestion(id) {
  return state.data.customQuestions.find((question) => question["题目编号"] === id);
}

function getLevelDirections(level) {
  const names = state.data.directions
    .filter((direction) => direction["所属层级"] === level)
    .map((direction) => {
      const count = Number(direction["题目数量"]);
      const suffix = count === 0 ? "（待设计）" : "";
      return `${direction["方向名称"]}${suffix}`;
    });
  return names;
}

function getLevelLabel(level, item = {}) {
  if (level === "F-HS") return "F-HS 健康与安全";
  if (level === "F-GR") return "F-GR 公平与申诉";
  if (level === "F-PAY") return "F-PAY 薪酬水平";
  return `${level} ${levelNames[level] || ""}`.trim();
}

function getEwbMeasuredTags(level) {
  const map = {
    "F-HS": ["Q7", "Q8", "Q9", "Q11"],
    "F-GR": ["Q16", "Q17", "Q18", "Q19"],
    "F-PAY": ["Q21", "Q22", "Q23"],
    L1: ["Q6", "Q15"],
    L2: ["Q4", "Q5", "Q13"],
    L3: ["Q10", "Q12", "Q14", "Q20"],
    L4: ["Q2", "Q3"],
  };
  return (map[level] || []).map((qid) => `${qid} ${state.data.ewb7QuestionMap[qid]?.["问题意图"] || ""}`.trim());
}

function groupByDirection(questions) {
  const grouped = groupBy(questions, (question) => question["方向名称"]);
  const order = state.data.directions.map((direction) => direction["方向名称"]);
  return Array.from(grouped.entries()).sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
}

function groupBy(items, getKey) {
  const map = new Map();
  items.forEach((item) => {
    const key = getKey(item) || "未分组";
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  });
  return map;
}

function formatPipes(text) {
  return escapeHtml(text || "").replaceAll("｜", "<br />");
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll("`", "&#096;");
}
