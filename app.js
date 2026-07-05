const state = {
  page: "patient-home",
  assessmentStep: 1,
  gameScore: 92,
  completed: 86,
  stability: 78,
  assessments: 7,
  activeCourse: "finger",
  trainingStep: 0,
  trainingPaused: false,
  activeGame: "trace",
  lastGameResult: {
    key: "trace",
    title: "描线小路",
    score: 92,
    stability: 85,
    progress: 100,
    time: "00:52",
    primaryLabel: "偏离次数",
    primaryValue: "3次",
    tip: "你的手部控制很平稳，明天可以继续完成一次基础描线训练。",
  },
};

const app = document.querySelector("#app");
let activeTimer = null;

const courses = {
  finger: {
    color: "orange",
    icon: "✋",
    title: "手指张合训练",
    subtitle: "提高手指灵活度 · 8分钟 · 基础",
    target: "提升手指灵活度",
    duration: "8分钟",
    level: "基础",
    suitable: "适合初次训练或状态较稳定时完成",
    note: "动作要慢，不需要用力过猛，感到不适可以暂停。",
    steps: [
      ["自然平放手掌", "手掌放在桌面或膝上，保持肩颈放松。"],
      ["缓慢张开手指", "五指尽量自然张开，停留2秒。"],
      ["轻轻握拳", "慢慢收回手指，握成轻松拳头。"],
      ["重复8次", "跟随节奏完成，不追求速度。"],
    ],
  },
  wrist: {
    color: "blue",
    icon: "◎",
    title: "腕部放松训练",
    subtitle: "缓解腕部紧张 · 6分钟 · 基础",
    target: "缓解腕部紧张",
    duration: "6分钟",
    level: "基础",
    suitable: "适合训练前热身或手腕僵硬时完成",
    note: "转动幅度以舒适为准，不要强行压腕。",
    steps: [
      ["手臂自然放松", "手肘靠近身体，手腕悬空或轻放桌边。"],
      ["顺时针转腕", "缓慢转动手腕4圈。"],
      ["逆时针转腕", "换方向缓慢转动4圈。"],
      ["轻轻甩手放松", "自然甩动10秒，结束本组。"],
    ],
  },
  cup: {
    color: "green",
    icon: "杯",
    title: "端杯稳定训练",
    subtitle: "提升稳定保持 · 10分钟 · 进阶",
    target: "提升持物稳定性",
    duration: "10分钟",
    level: "进阶",
    suitable: "适合已完成基础热身后进行",
    note: "可以先用空杯模拟，避免烫水和满杯。",
    steps: [
      ["握住水杯", "用常用手自然握住杯身。"],
      ["抬起保持", "将水杯抬到胸前，保持5秒。"],
      ["缓慢移动", "从身体左侧移动到右侧。"],
      ["平稳放下", "慢慢放回桌面，避免突然松手。"],
    ],
  },
  line: {
    color: "orange",
    icon: "线",
    title: "描线控笔训练",
    subtitle: "提升精细控制 · 12分钟 · 进阶",
    target: "提升精细动作控制",
    duration: "12分钟",
    level: "进阶",
    suitable: "适合想改善书写和控笔能力的训练者",
    note: "线条可以画得慢一点，重点是平稳和连续。",
    steps: [
      ["准备纸笔", "选择粗一点的笔，降低握笔压力。"],
      ["描直线", "沿着直线慢慢描3遍。"],
      ["描曲线", "沿着弯曲线条连续移动。"],
      ["记录感受", "结束后记录手部是否疲劳。"],
    ],
  },
};

const pageTitles = {
  "patient-home": "患者端首页",
  "assessment-intro": "今日评估说明",
  "wear-guide": "佩戴引导",
  "motion-test": "动作检测",
  "assessment-result": "评估结果",
  "course-list": "康复教程",
  "course-detail": "教程详情",
  "training-play": "训练进行",
  "training-done": "训练完成",
  "game-list": "康复小游戏",
  "game-play": "描线小路",
  "trace-play": "描线小路",
  "rhythm-play": "节奏点击",
  "cup-play": "稳稳端杯",
  "writing-play": "写字评分",
  "needle-play": "穿针引线",
  "game-result": "小游戏结果",
  trend: "数据趋势",
  "record-detail": "单次记录",
  "device-status": "设备状态",
  "wear-tutorial": "佩戴教程",
  "device-help": "佩戴问题",
  "family-home": "家属端",
  "family-status": "患者状态",
  "family-alerts": "异常提醒",
  "family-records": "康复记录",
  "family-advice": "照护建议",
  "doctor-list": "患者管理",
  "doctor-workbench": "医护工作台",
  "doctor-detail": "患者详情",
  "doctor-report": "阶段报告",
  "doctor-followup": "随访任务",
};

function go(page) {
  state.page = page;
  render();
}

function appHeader(title, subtitle = "", backTo = "patient-home") {
  return `
    <div class="app-top">
      <button class="back-btn" data-go="${backTo}" type="button">‹</button>
      <div>
        <h2 class="app-title">${title}</h2>
        ${subtitle ? `<p class="app-subtitle">${subtitle}</p>` : ""}
      </div>
      <button class="icon-btn" type="button">···</button>
    </div>
  `;
}

function nav(active = "home") {
  const items = [
    ["home", "⌂", "首页", "patient-home"],
    ["assess", "◉", "评估", "assessment-intro"],
    ["course", "◎", "教程", "course-list"],
    ["game", "✦", "游戏", "game-list"],
    ["data", "▥", "数据", "trend"],
  ];
  return `<nav class="bottom-nav">${items.map(([key, icon, label, target]) => `
    <button class="nav-item ${active === key ? "active" : ""}" data-go="${target}" type="button">
      <span>${icon}</span>${label}
    </button>
  `).join("")}</nav>`;
}

function pageShell(content, active = "home") {
  return `<div class="app-page">${content}${nav(active)}</div>`;
}

function task(color, number, title, desc, target) {
  return `
    <button class="task" data-go="${target}" type="button">
      <span class="badge ${color}">${number}</span>
      <span><b>${title}</b><small>${desc}</small></span>
      <span class="arrow">›</span>
    </button>
  `;
}

function course(key) {
  const item = courses[key];
  return `
    <section class="course ${state.activeCourse === key ? "active" : ""}">
      <span class="course-icon ${item.color}">${item.icon}</span>
      <div><h4>${item.title}</h4><p>${item.subtitle}</p></div>
      <button class="play" data-course="${key}" type="button">▶</button>
    </section>
  `;
}

function patientHome() {
  return pageShell(`
    <div class="app-top">
      <div></div>
      <div>
        <h2 class="app-title">上午好，李明 👋</h2>
        <p class="app-subtitle">今天也要照顾好自己哦！</p>
      </div>
      <button class="icon-btn" type="button">⌕</button>
    </div>
    <section class="card status-card">
      <p class="app-subtitle">今日手部状态</p>
      <div class="status-label">状态良好</div>
      <p>较为稳定，继续保持</p>
      <div class="sun"></div>
      <div class="sparkline"></div>
    </section>
    <p class="mini-title" style="margin-top:18px">今日任务</p>
    <div class="task-list">
      ${task("orange", "01", "开始今日评估", "约1分钟完成", "assessment-intro")}
      ${task("green", "02", "康复教程", "今日推荐2项", "course-list")}
      ${task("purple", "03", "康复小游戏", "轻松训练稳定性", "game-list")}
      ${task("orange", "04", "设备与佩戴", "连接状态与佩戴指导", "device-status")}
    </div>
    <section class="card" style="margin-top:16px">
      <div class="device-row"><b>连续训练</b><strong style="color:var(--orange)">12天</strong></div>
      <p class="app-subtitle">太棒了！坚持就是进步的力量。</p>
    </section>
    <div class="role-switch">
      <button data-go="patient-home" type="button">患者端</button>
      <button data-go="family-home" type="button">家属端</button>
      <button data-go="doctor-workbench" type="button">医护端</button>
    </div>
  `);
}

function assessmentIntro() {
  const steps = [
    ["01", "戴好设备", "正确佩戴智能康复手套"],
    ["02", "完成5个标准动作", "按提示完成动作检测"],
    ["03", "查看今日建议", "获取个性化康复建议"],
  ];
  return pageShell(`
    ${appHeader("今日手部评估", "约1分钟完成，了解您的手部状态")}
    <div class="steps">
      ${steps.map(([num, title, desc]) => `
        <section class="card step-card">
          <span class="step-num">${num}</span>
          <div><b>${title}</b><p class="app-subtitle">${desc}</p></div>
        </section>
      `).join("")}
    </div>
    <section class="card" style="margin-top:16px">
      <div class="mini-title">温馨提示</div>
      <p class="app-subtitle">评估结果仅供康复训练参考，如有不适请及时联系医生。</p>
    </section>
    <button class="primary-btn" data-go="wear-guide" type="button" style="width:100%;margin-top:18px">开始评估</button>
  `, "assess");
}

function wearGuide() {
  const steps = [
    ["1", "戴上手套", "将手指自然伸入手套"],
    ["2", "固定手背传感器", "贴合手背，固定好绑带"],
    ["3", "调整松紧", "保持舒适，不影响血液循环"],
    ["4", "确认连接", "设备连接后即可开始使用"],
  ];
  return pageShell(`
    ${appHeader("佩戴智能康复手套", "请按步骤完成佩戴")}
    <div class="steps">
      ${steps.map(([num, title, desc]) => `
        <section class="card step-card">
          <span class="step-num">${num}</span>
          <div><b>${title}</b><p class="app-subtitle">${desc}</p></div>
        </section>
      `).join("")}
    </div>
    <section class="card" style="margin-top:14px">
      <div class="device-row"><span>设备连接状态</span><b style="color:var(--green)">已连接</b></div>
      <div class="device-row" style="margin-top:8px"><span>电量</span><div class="battery"><span></span></div><b>82%</b></div>
    </section>
    <button class="primary-btn" data-go="motion-test" type="button" style="width:100%;margin-top:18px">我已戴好</button>
  `, "assess");
}

function motionTest() {
  const actions = ["手指张合", "手腕旋转", "握拳保持", "指尖轻点", "手掌稳定"];
  const action = actions[state.assessmentStep - 1];
  return pageShell(`
    ${appHeader("动作检测", `动作 ${state.assessmentStep}/5`)}
    <div class="progress"><span style="--value:${state.assessmentStep * 20}%"></span></div>
    <section class="hand-visual">
      <div class="hand"><span class="pulse-ring"></span></div>
    </section>
    <section class="card">
      <h3 style="margin:0 0 8px;text-align:center">${action}</h3>
      <p class="app-subtitle" style="text-align:center">请自然完成动作，保持呼吸平稳</p>
      <div class="device-row" style="margin-top:14px">
        <button class="secondary-btn" type="button">语音提示</button>
        <strong style="color:var(--orange)">60秒</strong>
      </div>
    </section>
    <button id="nextMotion" class="primary-btn" type="button" style="width:100%;margin-top:18px">
      ${state.assessmentStep < 5 ? "完成本动作" : "查看结果"}
    </button>
  `, "assess");
}

function assessmentResult() {
  return pageShell(`
    ${appHeader("今日评估完成", "佩戴很好，继续保持！")}
    <section class="card">
      <div class="status-label" style="font-size:20px">今日手部状态：良好</div>
      <div style="margin-top:14px;display:grid;gap:12px">
        <div><div class="device-row"><span>震颤稳定性</span><b style="color:var(--green)">稳定</b></div><div class="progress"><span style="--value:78%"></span></div></div>
        <div><div class="device-row"><span>动作完成度</span><b style="color:var(--orange)">85%</b></div><div class="progress"><span style="--value:85%"></span></div></div>
        <div class="device-row"><span>与上次相比</span><b style="color:var(--green)">↑ 8%</b></div>
      </div>
    </section>
    <section class="course" style="margin-top:16px">
      <span class="course-icon blue">✋</span>
      <div><h4>推荐训练：手指灵活基础训练</h4><p>15分钟 · 基础</p></div>
      <button class="play" data-go="course-detail" type="button">›</button>
    </section>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px">
      <button class="secondary-btn" data-go="trend" type="button">查看详情</button>
      <button class="primary-btn" data-go="course-detail" type="button">去训练</button>
    </div>
  `, "assess");
}

function courseList() {
  return pageShell(`
    ${appHeader("康复教程", "按训练目标选择今日内容", "patient-home")}
    <div class="segmented">
      <button class="segment active" type="button">基础活动</button>
      <button class="segment" type="button">稳定控制</button>
      <button class="segment" type="button">精细动作</button>
    </div>
    <div class="course-list">
      ${Object.keys(courses).map((key) => course(key)).join("")}
    </div>
    <section class="card" style="margin-top:12px">
      <div class="mini-title">设计说明</div>
      <p class="app-subtitle">教程按“基础活动、稳定控制、精细动作”组织，后续可以继续扩展课程库。</p>
    </section>
  `, "course");
}

function courseDetail() {
  const item = courses[state.activeCourse] || courses.finger;
  return pageShell(`
    ${appHeader(item.title, "康复教程详情", "course-list")}
    <section class="training-hero">
      <div class="training-figure ${item.color}">${item.icon}</div>
      <div>
        <b>${item.target}</b>
        <p>${item.suitable}</p>
      </div>
    </section>
    <section class="card">
      <div class="device-row"><b>训练目标</b><span>${item.target}</span></div>
      <div class="device-row"><b>预计时长</b><span>${item.duration}</span></div>
      <div class="device-row"><b>难度等级</b><span style="color:var(--orange)">${item.level}</span></div>
    </section>
    <p class="mini-title" style="margin-top:16px">动作步骤</p>
    <div class="steps">
      ${item.steps.map(([title, desc], index) => `
        <section class="card step-card">
          <span class="step-num">${index + 1}</span>
          <div><b>${title}</b><p class="app-subtitle">${desc}</p></div>
        </section>
      `).join("")}
    </div>
    <section class="card" style="margin-top:12px"><p class="app-subtitle">${item.note}</p></section>
    <button id="startTraining" class="primary-btn" type="button" style="width:100%;margin-top:18px">开始训练</button>
  `, "course");
}

function trainingPlay() {
  const item = courses[state.activeCourse] || courses.finger;
  const stepIndex = clamp(state.trainingStep, 0, item.steps.length - 1);
  const [stepTitle, stepDesc] = item.steps[stepIndex];
  const progress = Math.round(((stepIndex + 1) / item.steps.length) * 100);
  return pageShell(`
    ${appHeader(item.title, `第${stepIndex + 1}/${item.steps.length}步 · ${state.trainingPaused ? "已暂停" : "训练中"}`, "course-detail")}
    <section class="video-card training-demo ${state.trainingPaused ? "paused" : ""}">
      <div class="training-motion ${item.color}"><span>${item.icon}</span></div>
    </section>
    <section class="card" style="margin-top:14px">
      <div class="mini-title">当前步骤</div>
      <h3 style="margin:0 0 8px">${stepTitle}</h3>
      <p class="app-subtitle">${stepDesc}</p>
      <div class="progress" style="margin-top:12px"><span style="--value:${progress}%"></span></div>
    </section>
    <div class="training-controls">
      <button id="prevTraining" class="secondary-btn" type="button">上一步</button>
      <button id="toggleTraining" class="secondary-btn" type="button">${state.trainingPaused ? "继续" : "暂停"}</button>
      <button id="nextTraining" class="primary-btn" type="button">${stepIndex >= item.steps.length - 1 ? "完成" : "下一步"}</button>
    </div>
  `, "course");
}

function trainingDone() {
  const item = courses[state.activeCourse] || courses.finger;
  return pageShell(`
    ${appHeader("训练完成", "今天又前进一步", "course-list")}
    <section class="card" style="text-align:center">
      <div style="font-size:54px">⭐</div>
      <h3 style="margin:4px 0">今日训练完成啦</h3>
      <p class="app-subtitle">${item.title} · ${item.duration} · 完成度100%</p>
    </section>
    <div class="metric-grid" style="margin-top:12px">
      <div class="metric"><small>训练时长</small><b>${parseInt(item.duration, 10)}</b><small>分钟</small></div>
      <div class="metric"><small>连续训练</small><b>12</b><small>天</small></div>
      <div class="metric"><small>完成度</small><b>100%</b><small>很好</small></div>
    </div>
    <section class="card" style="margin-top:12px"><p class="app-subtitle">本次训练已记录。建议再完成一个轻松小游戏，把动作练习转化成稳定性巩固。</p></section>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px">
      <button class="secondary-btn" data-go="course-list" type="button">继续教程</button>
      <button class="primary-btn" data-go="game-list" type="button">去玩小游戏</button>
    </div>
  `, "course");
}

function gameList() {
  const games = [
    ["blue", "描线小路", "提升手部稳定性 · 约1分钟 · 主玩法", "trace-play"],
    ["purple", "节奏点击", "训练节奏与手眼协调 · 基础", "rhythm-play"],
    ["green", "稳稳端杯", "生活场景稳定保持 · 基础", "cup-play"],
    ["orange", "写字评分", "精细动作与控笔能力 · 基础", "writing-play"],
    ["purple", "穿针引线", "精细动作与手眼协调 · 进阶", "needle-play"],
  ];
  return pageShell(`
    ${appHeader("康复小游戏", "轻松任务训练手部稳定性", "patient-home")}
    <section class="card game-recommend">
      <div>
        <div class="mini-title">今日推荐</div>
        <b>先完成“描线小路”</b>
        <p class="app-subtitle">用手指或鼠标沿暖橙路径慢慢移动，系统会记录完成度、偏离和稳定性。</p>
      </div>
      <button class="primary-btn" data-go="trace-play" type="button">开始</button>
    </section>
    <div class="course-list">
      ${games.map(([color, title, desc, target], index) => `
        <section class="game">
          <span class="game-icon ${color}">${index + 1}</span>
          <div><h4>${title}</h4><p>${desc}</p></div>
          <button class="play" data-go="${target}" type="button">▶</button>
        </section>
      `).join("")}
    </div>
  `, "game");
}

function gamePlay() {
  return tracePlay();
}

function tracePlay() {
  state.activeGame = "trace";
  return pageShell(`
    ${appHeader("描线小路", "沿着路径慢慢移动", "game-list")}
    <div class="progress"><span id="traceProgress" style="--value:0%"></span></div>
    <div id="traceGame" class="game-area trace-game">
      <svg class="trace-svg" viewBox="0 0 280 360" aria-hidden="true">
        <path class="trace-wide" d="M46 28 C236 52 226 132 106 154 C4 174 48 240 188 230 C268 224 240 318 68 334"></path>
        <path class="trace-path" d="M46 28 C236 52 226 132 106 154 C4 174 48 240 188 230 C268 224 240 318 68 334"></path>
      </svg>
      <div class="trace-start">起</div>
      <div class="trace-end">终</div>
      <div id="traceDot" class="game-dot trace-dot"></div>
      <div id="traceHint" class="game-hint">按住圆点，从起点慢慢描到终点</div>
    </div>
    <section class="card game-live">
      <div><small>完成度</small><b id="tracePercent">0%</b></div>
      <div><small>稳定度</small><b id="traceStable">100%</b></div>
      <div><small>用时</small><b id="traceTime">00:00</b></div>
    </section>
    <button id="finishTraceGame" class="primary-btn" type="button" style="width:100%;margin-top:14px">完成并查看结果</button>
  `, "game");
}

function rhythmPlay() {
  state.activeGame = "rhythm";
  return pageShell(`
    ${appHeader("节奏点击", "看到目标亮起时轻点", "game-list")}
    <section class="card rhythm-summary">
      <div class="device-row"><span>节奏</span><b style="color:var(--orange)">慢速友好</b></div>
      <p class="app-subtitle">目标会慢慢亮起，不追求快，尽量跟上节奏即可。</p>
    </section>
    <div id="rhythmGame" class="game-area rhythm-game">
      <button id="rhythmTarget" class="rhythm-target" type="button">点我</button>
      <div id="rhythmHint" class="game-hint">点击“开始节奏”后，目标亮起时轻点</div>
    </div>
    <section class="card game-live">
      <div><small>命中</small><b id="rhythmHits">0/8</b></div>
      <div><small>准确率</small><b id="rhythmAccuracy">0%</b></div>
      <div><small>反应</small><b id="rhythmReact">--</b></div>
    </section>
    <button id="startRhythmGame" class="primary-btn" type="button" style="width:100%;margin-top:14px">开始节奏</button>
  `, "game");
}

function cupPlay() {
  state.activeGame = "cup";
  return pageShell(`
    ${appHeader("稳稳端杯", "让水杯保持在稳定区", "game-list")}
    <div id="cupGame" class="game-area cup-game">
      <div class="cup-zone"></div>
      <div id="cupObject" class="cup-object">
        <div id="waterLine" class="water-line"></div>
      </div>
      <div id="cupHint" class="game-hint">按住水杯，尽量让它停在中间稳定区</div>
    </div>
    <section class="card game-live">
      <div><small>稳定保持</small><b id="cupStableTime">0秒</b></div>
      <div><small>晃动幅度</small><b id="cupShake">0</b></div>
      <div><small>稳定度</small><b id="cupStable">100%</b></div>
    </section>
    <button id="finishCupGame" class="primary-btn" type="button" style="width:100%;margin-top:14px">完成端杯训练</button>
  `, "game");
}

function writingPlay() {
  state.activeGame = "writing";
  return pageShell(`
    ${appHeader("写字评分", "沿虚线慢慢描写", "game-list")}
    <div id="writingGame" class="game-area writing-game">
      <svg class="writing-template" viewBox="0 0 280 360" aria-hidden="true">
        <path class="writing-guide wide" d="M62 82 L218 82 M140 82 L140 282 M76 178 L204 178 M34 282 L246 282"></path>
        <path class="writing-guide dash" d="M62 82 L218 82 M140 82 L140 282 M76 178 L204 178 M34 282 L246 282"></path>
        <g class="writing-order">
          <text x="50" y="76">1</text>
          <text x="148" y="118">2</text>
          <text x="64" y="172">3</text>
          <text x="24" y="276">4</text>
        </g>
        <g id="writingInkLayer"></g>
      </svg>
      <div class="writing-label">描写“王”字 · 按 1-4 顺序</div>
      <div id="writingHint" class="game-hint">从数字1开始，沿虚线慢慢描写</div>
    </div>
    <section class="card game-live">
      <div><small>覆盖度</small><b id="writingCover">0%</b></div>
      <div><small>平稳度</small><b id="writingStable">100%</b></div>
      <div><small>用时</small><b id="writingTime">00:00</b></div>
    </section>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px">
      <button id="resetWritingGame" class="secondary-btn" type="button">重新描写</button>
      <button id="finishWritingGame" class="primary-btn" type="button">完成训练</button>
    </div>
  `, "game");
}

function needlePlay() {
  state.activeGame = "needle";
  return pageShell(`
    ${appHeader("穿针引线", "拖动线头穿过圆环", "game-list")}
    <div id="needleGame" class="game-area needle-game">
      <svg class="needle-svg" viewBox="0 0 280 360" aria-hidden="true">
        <path id="needleThread" class="needle-thread" d="M42 318"></path>
        <g class="needle-rings">
          <circle cx="76" cy="280" r="24"></circle>
          <circle cx="190" cy="236" r="24"></circle>
          <circle cx="92" cy="178" r="24"></circle>
          <circle cx="202" cy="122" r="24"></circle>
          <circle cx="122" cy="68" r="24"></circle>
        </g>
      </svg>
      <div id="needleTip" class="needle-tip"></div>
      <div id="needleHint" class="game-hint">按住线头，依次穿过圆环中心</div>
    </div>
    <section class="card game-live">
      <div><small>穿过环数</small><b id="needlePassed">0/5</b></div>
      <div><small>平稳度</small><b id="needleStable">100%</b></div>
      <div><small>用时</small><b id="needleTime">00:00</b></div>
    </section>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px">
      <button id="resetNeedleGame" class="secondary-btn" type="button">重新开始</button>
      <button id="finishNeedleGame" class="primary-btn" type="button">完成训练</button>
    </div>
  `, "game");
}

function gameResult() {
  const result = state.lastGameResult;
  const replayTarget = `${result.key}-play`;
  return pageShell(`
    ${appHeader(`${result.title}完成`, "太棒了，稳稳地完成了挑战！", "game-list")}
    <section class="card" style="text-align:center">
      <div style="font-size:52px">🏆</div>
      <p class="app-subtitle">本次得分</p>
      <div style="font-size:44px;font-weight:900;color:var(--ink)">${result.score}<span style="font-size:18px">分</span></div>
    </section>
    <div class="result-grid" style="margin-top:12px">
      <div class="metric"><small>稳定度</small><b>${result.stability}%</b><small>保持不错</small></div>
      <div class="metric"><small>完成时间</small><b>${result.time}</b><small>节奏平稳</small></div>
      <div class="metric"><small>${result.primaryLabel}</small><b>${result.primaryValue}</b><small>${result.progress}%</small></div>
    </div>
    <section class="card" style="margin-top:12px"><p class="app-subtitle">${result.tip}</p></section>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px">
      <button class="secondary-btn" data-go="${replayTarget}" type="button">再玩一次</button>
      <button class="primary-btn" data-go="trend" type="button">查看趋势</button>
    </div>
  `, "game");
}

function trend() {
  return pageShell(`
    ${appHeader("我的康复趋势", "近7天", "patient-home")}
    <section class="card"><div class="mini-title">手部状态趋势</div><div class="chart"></div></section>
    <div class="metric-grid" style="margin-top:12px">
      <div class="metric"><small>训练完成率</small><b>${state.completed}%</b><small>↑12%</small></div>
      <div class="metric"><small>手部稳定性</small><b>${state.stability}%</b><small>↑6%</small></div>
      <div class="metric"><small>评估次数</small><b>${state.assessments}次</b><small>本周</small></div>
    </div>
    <section class="card" style="margin-top:12px"><div class="mini-title">本周总结</div><p class="app-subtitle">整体状态稳步提升，继续保持规律训练。</p></section>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px">
      <button class="secondary-btn" data-go="record-detail" type="button">单次记录</button>
      <button class="primary-btn" data-go="family-home" type="button">同步给家属</button>
    </div>
  `, "data");
}

function recordDetail() {
  const actions = ["手指张合", "手腕旋转", "握拳保持", "指尖轻点", "手掌稳定"];
  return pageShell(`
    ${appHeader("7月5日评估记录", "已同步给家属", "trend")}
    <div class="checklist">
      ${actions.map((item, index) => `<section class="check-item"><span class="check">✓</span><div><b>${item}</b><p class="app-subtitle">完成良好 · ${82 + index}%</p></div></section>`).join("")}
    </div>
    <section class="card" style="margin-top:12px">
      <div class="mini-title">系统建议</div>
      <p class="app-subtitle">今日状态稳定，建议完成基础手指训练，并进行一次描线小游戏。</p>
    </section>
  `, "data");
}

function deviceStatus() {
  return pageShell(`
    ${appHeader("设备状态", "智能康复手套", "patient-home")}
    <section class="device-hero"><div class="glove"></div></section>
    <section class="card">
      <div class="device-row"><span>连接状态</span><b style="color:var(--green)">已连接</b></div>
      <div class="device-row"><span>电量</span><b style="color:var(--orange)">82%</b></div>
      <div class="device-row"><span>佩戴状态</span><b style="color:var(--green)">正常</b></div>
    </section>
    <div class="task-list" style="margin-top:12px">
      ${task("orange", "1", "查看佩戴教程", "图文步骤与语音指导", "wear-tutorial")}
      ${task("green", "2", "重新检测连接", "确认传感器和电量", "device-status")}
      ${task("purple", "3", "常见佩戴问题", "松动、同步、是否日常佩戴", "device-help")}
    </div>
  `);
}

function wearTutorial() {
  const steps = ["戴上手套", "固定手背传感器", "调整松紧", "检查连接", "开始评估"];
  return pageShell(`
    ${appHeader("佩戴教程", "家属也可以协助查看", "device-status")}
    <section class="device-hero"><div class="glove"></div></section>
    <div class="checklist">
      ${steps.map((item, index) => `<section class="check-item"><span class="step-num">${index + 1}</span><div><b>${item}</b><p class="app-subtitle">按提示慢慢完成，不需要日常一直佩戴。</p></div></section>`).join("")}
    </div>
    <button class="primary-btn" data-go="assessment-intro" type="button" style="width:100%;margin-top:14px">去评估</button>
  `);
}

function deviceHelp() {
  const questions = ["戴不上怎么办？", "传感器松动怎么办？", "数据没有同步怎么办？", "是否需要日常一直佩戴？"];
  return pageShell(`
    ${appHeader("佩戴问题", "常见问题", "device-status")}
    <div class="task-list">
      ${questions.map((item, index) => `<section class="task"><span class="badge ${index % 2 ? "green" : "orange"}">?</span><span><b>${item}</b><small>查看解决方法</small></span><span class="arrow">›</span></section>`).join("")}
    </div>
    <section class="card" style="margin-top:12px"><p class="app-subtitle">提示：设备主要用于阶段性评估和关键任务测量，不需要全天佩戴。</p></section>
  `);
}

function familyHome() {
  return pageShell(`
    ${appHeader("您好，家属 👋", "李明 · 已绑定", "patient-home")}
    <section class="card">
      <div class="device-row"><span>今日状态</span><b style="color:var(--green)">良好</b></div>
      <div class="device-row"><span>最近评估</span><b>今天 09:30</b></div>
      <div class="device-row"><span>训练完成</span><b style="color:var(--orange)">${state.completed}%</b></div>
      <div class="progress"><span style="--value:86%"></span></div>
    </section>
    <div class="task-list" style="margin-top:14px">
      ${task("orange", "!", "查看异常提醒", "1条需关注", "family-alerts")}
      ${task("green", "状", "患者状态详情", "趋势、评估与训练情况", "family-status")}
      ${task("green", "✓", "查看康复记录", "近7天训练情况", "family-records")}
      ${task("purple", "♡", "照护建议", "今日推荐3条", "family-advice")}
      ${task("orange", "医", "医护端演示", "查看患者列表与报告", "doctor-list")}
    </div>
  `, "care");
}

function familyStatus() {
  return pageShell(`
    ${appHeader("患者状态", "近7天", "family-home")}
    <section class="card"><div class="mini-title">状态趋势</div><div class="chart"></div></section>
    <div class="metric-grid" style="margin-top:12px">
      <div class="metric"><small>训练完成</small><b>${state.completed}%</b><small>本周</small></div>
      <div class="metric"><small>稳定性</small><b>${state.stability}%</b><small>↑6%</small></div>
      <div class="metric"><small>最近评估</small><b>09:30</b><small>今日</small></div>
    </div>
    <div class="task-list" style="margin-top:12px">
      ${task("orange", "提", "提醒完成晚间训练", "发送温和提醒", "family-home")}
      ${task("purple", "医", "查看医护建议", "本周继续基础训练", "doctor-report")}
    </div>
  `, "care");
}

function doctorWorkbench() {
  return pageShell(`
    ${appHeader("社区工作台", "今日需关注", "family-home")}
    <div class="metric-grid">
      <div class="metric"><small>需关注</small><b>12</b><small>人</small></div>
      <div class="metric"><small>高风险</small><b>3</b><small>人</small></div>
      <div class="metric"><small>待随访</small><b>8</b><small>项</small></div>
    </div>
    <section class="card" style="margin-top:12px"><div class="mini-title">本周人群趋势</div><div class="chart"></div></section>
    <div class="task-list" style="margin-top:12px">
      ${task("orange", "患", "进入患者列表", "按风险排序查看", "doctor-list")}
      ${task("green", "访", "查看随访任务", "今日到期3项", "doctor-followup")}
    </div>
  `, "care");
}

function familyAlerts() {
  const alerts = [
    ["连续2天未完成训练", "建议：提醒患者按计划训练", "提醒训练"],
    ["今日手部状态波动", "较上次评估下降15%", "电话确认"],
    ["设备未连接", "设备离线超过12小时", "协助检查"],
  ];
  return pageShell(`
    ${appHeader("异常提醒", "", "family-home")}
    <div class="alert-list">
      ${alerts.map(([title, desc, action]) => `
        <section class="alert">
          <span class="game-icon orange">!</span>
          <div><h4>${title}</h4><p>${desc}</p></div>
          <button class="secondary-btn" type="button" style="min-height:34px;padding:0 12px">${action}</button>
        </section>
      `).join("")}
    </div>
  `, "care");
}

function familyRecords() {
  return pageShell(`
    ${appHeader("康复记录", "近一周", "family-home")}
    <section class="card"><div class="chart"></div></section>
    <div class="metric-grid" style="margin-top:12px">
      <div class="metric"><small>训练次数</small><b>5次</b><small>本周</small></div>
      <div class="metric"><small>平均得分</small><b>85</b><small>分</small></div>
      <div class="metric"><small>异常</small><b>2条</b><small>已处理1条</small></div>
    </div>
    <section class="card" style="margin-top:12px"><div class="mini-title">家庭鼓励</div><p class="app-subtitle">今天可以给患者一句鼓励，帮助他坚持训练。</p></section>
  `, "care");
}

function familyAdvice() {
  const items = ["如何鼓励患者坚持训练", "如何协助佩戴设备", "状态明显波动时怎么办", "什么时候建议联系医生"];
  return pageShell(`
    ${appHeader("照护建议", "", "family-home")}
    <div class="task-list">
      ${items.map((item, index) => `
        <section class="task">
          <span class="badge ${index % 2 ? "green" : "orange"}">${index + 1}</span>
          <span><b>${item}</b><small>3分钟阅读</small></span>
          <span class="arrow">›</span>
        </section>
      `).join("")}
    </div>
  `, "care");
}

function doctorList() {
  const rows = [
    ["李明", "低", "86%", "low"],
    ["张建国", "中", "65%", "mid"],
    ["王丽华", "高", "40%", "high"],
    ["赵志强", "低", "90%", "low"],
    ["陈秀英", "中", "55%", "mid"],
  ];
  return pageShell(`
    ${appHeader("患者管理", "医护/社区端", "family-home")}
    <section class="card">
      <input aria-label="搜索患者" placeholder="搜索患者姓名或ID" style="width:100%;height:42px;border:1px solid rgba(244,123,32,.25);border-radius:14px;padding:0 12px;background:#fff">
    </section>
    <div class="doctor-table" style="margin-top:12px">
      ${rows.map(([name, risk, done, cls]) => `
        <button class="doctor-row" data-go="doctor-detail" type="button">
          <div><b>${name}</b><p class="app-subtitle">最近评估：今天</p></div>
          <span class="risk ${cls}">${risk}</span>
          <b style="color:var(--orange)">${done}</b>
        </button>
      `).join("")}
    </div>
  `, "care");
}

function doctorDetail() {
  return pageShell(`
    ${appHeader("李明 · 患者详情", "ID: 1001", "doctor-list")}
    <section class="card">
      <div class="device-row"><span>最近评估</span><b>今天 09:30</b></div>
      <div class="device-row"><span>风险等级</span><b style="color:var(--green)">低风险</b></div>
      <div class="device-row"><span>训练完成率</span><b style="color:var(--orange)">${state.completed}%</b></div>
    </section>
    <section class="card" style="margin-top:12px"><div class="mini-title">近30天趋势</div><div class="chart"></div></section>
    <div class="task-list" style="margin-top:12px">
      ${task("orange", "报", "生成阶段报告", "汇总评估与游戏表现", "doctor-report")}
      ${task("green", "访", "创建随访任务", "记录跟进建议", "doctor-followup")}
    </div>
  `, "care");
}

function doctorReport() {
  return pageShell(`
    ${appHeader("阶段康复报告", "2024.05.01 - 2024.05.14", "doctor-list")}
    <div class="metric-grid">
      <div class="metric"><small>评估次数</small><b>14</b><small>次</small></div>
      <div class="metric"><small>训练完成率</small><b>${state.completed}%</b><small></small></div>
      <div class="metric"><small>平均稳定性</small><b>76</b><small>分</small></div>
    </div>
    <section class="card" style="margin-top:12px"><div class="mini-title">手部稳定性趋势</div><div class="chart"></div></section>
    <section class="card" style="margin-top:12px"><div class="mini-title">康复建议</div><p class="app-subtitle">继续加强手指精细动作和描线训练，保持规律评估。</p></section>
    <button class="primary-btn" data-go="doctor-followup" type="button" style="width:100%;margin-top:16px">创建随访任务</button>
  `, "care");
}

function doctorFollowup() {
  const tasks = [
    ["李明", "训练波动", "今天18:00前"],
    ["王丽华", "高风险复核", "明天10:00前"],
    ["张建国", "设备异常", "本周五前"],
  ];
  return pageShell(`
    ${appHeader("随访任务", "", "doctor-report")}
    <div class="alert-list">
      ${tasks.map(([name, reason, time]) => `
        <section class="alert">
          <span class="game-icon orange">↗</span>
          <div><h4>${name} · ${reason}</h4><p>建议电话随访 · ${time}</p></div>
          <button class="secondary-btn" type="button" style="min-height:34px;padding:0 12px">记录</button>
        </section>
      `).join("")}
    </div>
  `, "care");
}

const templates = {
  "patient-home": patientHome,
  "assessment-intro": assessmentIntro,
  "wear-guide": wearGuide,
  "motion-test": motionTest,
  "assessment-result": assessmentResult,
  "course-list": courseList,
  "course-detail": courseDetail,
  "training-play": trainingPlay,
  "training-done": trainingDone,
  "game-list": gameList,
  "game-play": gamePlay,
  "trace-play": tracePlay,
  "rhythm-play": rhythmPlay,
  "cup-play": cupPlay,
  "writing-play": writingPlay,
  "needle-play": needlePlay,
  "game-result": gameResult,
  trend,
  "record-detail": recordDetail,
  "device-status": deviceStatus,
  "wear-tutorial": wearTutorial,
  "device-help": deviceHelp,
  "family-home": familyHome,
  "family-status": familyStatus,
  "family-alerts": familyAlerts,
  "family-records": familyRecords,
  "family-advice": familyAdvice,
  "doctor-workbench": doctorWorkbench,
  "doctor-list": doctorList,
  "doctor-detail": doctorDetail,
  "doctor-report": doctorReport,
  "doctor-followup": doctorFollowup,
};

function stopActiveTimer() {
  if (activeTimer) {
    window.clearInterval(activeTimer);
    activeTimer = null;
  }
}

function formatTime(seconds) {
  const value = Math.max(0, Math.round(seconds));
  return `00:${String(value).padStart(2, "0")}`;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function saveGameResult(result) {
  state.lastGameResult = result;
  state.gameScore = result.score;
  state.completed = Math.min(98, state.completed + 2);
  state.stability = Math.round((state.stability * 2 + result.stability) / 3);
  go("game-result");
}

function bindTraceGame() {
  const area = app.querySelector("#traceGame");
  const dot = app.querySelector("#traceDot");
  if (!area || !dot) return;

  const progressEl = app.querySelector("#traceProgress");
  const percentEl = app.querySelector("#tracePercent");
  const stableEl = app.querySelector("#traceStable");
  const timeEl = app.querySelector("#traceTime");
  const hintEl = app.querySelector("#traceHint");
  const finishBtn = app.querySelector("#finishTraceGame");
  const pathPoints = [
    [46, 28], [120, 42], [214, 72], [196, 124], [106, 154],
    [30, 178], [54, 232], [188, 230], [232, 258], [188, 314], [68, 334],
  ];
  let drawing = false;
  let startedAt = 0;
  let samples = 0;
  let totalDeviation = 0;
  let maxDeviation = 0;
  let offTrackCount = 0;
  let bestIndex = 0;

  function toGamePoint(event) {
    const rect = area.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 280,
      y: ((event.clientY - rect.top) / rect.height) * 360,
      px: event.clientX - rect.left,
      py: event.clientY - rect.top,
    };
  }

  function nearestPoint(point) {
    let bestDistance = Infinity;
    let index = 0;
    pathPoints.forEach(([x, y], currentIndex) => {
      const distance = Math.hypot(point.x - x, point.y - y);
      if (distance < bestDistance) {
        bestDistance = distance;
        index = currentIndex;
      }
    });
    return { distance: bestDistance, index };
  }

  function updateStats(point) {
    const nearest = nearestPoint(point);
    samples += 1;
    totalDeviation += nearest.distance;
    maxDeviation = Math.max(maxDeviation, nearest.distance);
    if (nearest.distance > 34) offTrackCount += 1;
    bestIndex = Math.max(bestIndex, nearest.index);

    const progress = Math.round((bestIndex / (pathPoints.length - 1)) * 100);
    const averageDeviation = totalDeviation / samples;
    const stability = clamp(Math.round(100 - averageDeviation * 1.45), 45, 100);
    dot.style.left = `${point.px - 14}px`;
    dot.style.top = `${point.py - 14}px`;
    progressEl.style.setProperty("--value", `${progress}%`);
    percentEl.textContent = `${progress}%`;
    stableEl.textContent = `${stability}%`;
    hintEl.textContent = nearest.distance > 34 ? "稍微靠近路径一点，慢慢来" : "很好，继续保持稳定";
    if (progress >= 100) finishTrace();
  }

  function finishTrace() {
    stopActiveTimer();
    const elapsed = startedAt ? (Date.now() - startedAt) / 1000 : 0;
    const progress = Math.round((bestIndex / (pathPoints.length - 1)) * 100);
    const averageDeviation = samples ? totalDeviation / samples : 28;
    const stability = clamp(Math.round(100 - averageDeviation * 1.45), 45, 100);
    const timeScore = elapsed <= 75 ? 100 : clamp(120 - elapsed, 60, 100);
    const score = clamp(Math.round(progress * 0.5 + stability * 0.3 + timeScore * 0.2), 55, 99);
    saveGameResult({
      key: "trace",
      title: "描线小路",
      score,
      stability,
      progress,
      time: formatTime(elapsed || 45),
      primaryLabel: "偏离次数",
      primaryValue: `${offTrackCount}次`,
      tip: progress >= 90 ? "路径完成度很高，手部控制已经比较平稳，明天可以继续基础描线训练。" : "今天已经完成了有效练习，下次可以放慢一点，让圆点更贴近路径。",
    });
  }

  function start(event) {
    drawing = true;
    startedAt = startedAt || Date.now();
    area.setPointerCapture?.(event.pointerId);
    hintEl.textContent = "很好，跟着路径慢慢走";
    updateStats(toGamePoint(event));
    activeTimer = activeTimer || window.setInterval(() => {
      const elapsed = (Date.now() - startedAt) / 1000;
      timeEl.textContent = formatTime(elapsed);
    }, 300);
  }

  area.addEventListener("pointerdown", start);
  area.addEventListener("pointermove", (event) => {
    if (!drawing) return;
    updateStats(toGamePoint(event));
  });
  area.addEventListener("pointerup", () => {
    drawing = false;
    hintEl.textContent = "可以继续按住圆点完成剩余路径";
  });
  finishBtn?.addEventListener("click", finishTrace);
}

function bindRhythmGame() {
  const area = app.querySelector("#rhythmGame");
  const target = app.querySelector("#rhythmTarget");
  const startBtn = app.querySelector("#startRhythmGame");
  if (!area || !target || !startBtn) return;

  const hitsEl = app.querySelector("#rhythmHits");
  const accuracyEl = app.querySelector("#rhythmAccuracy");
  const reactEl = app.querySelector("#rhythmReact");
  const hintEl = app.querySelector("#rhythmHint");
  let round = 0;
  let hits = 0;
  let misses = 0;
  let reactionTotal = 0;
  let litAt = 0;
  const totalRounds = 8;
  const positions = [[28, 34], [58, 22], [66, 56], [24, 62], [47, 42], [70, 32], [35, 24], [54, 64]];

  function update() {
    hitsEl.textContent = `${hits}/${totalRounds}`;
    const accuracy = round ? Math.round((hits / round) * 100) : 0;
    accuracyEl.textContent = `${accuracy}%`;
    reactEl.textContent = hits ? `${Math.round(reactionTotal / hits)}ms` : "--";
  }

  function finish() {
    stopActiveTimer();
    target.classList.remove("active");
    const accuracy = Math.round((hits / totalRounds) * 100);
    const avgReact = hits ? Math.round(reactionTotal / hits) : 1200;
    const stability = clamp(Math.round(accuracy - Math.max(0, avgReact - 700) / 25 + 12), 45, 98);
    const score = clamp(Math.round(accuracy * 0.6 + stability * 0.4), 50, 98);
    saveGameResult({
      key: "rhythm",
      title: "节奏点击",
      score,
      stability,
      progress: accuracy,
      time: "00:24",
      primaryLabel: "命中次数",
      primaryValue: `${hits}/${totalRounds}`,
      tip: "节奏控制完成得不错，后续可以把它作为每日热身小游戏。",
    });
  }

  function nextRound() {
    if (round >= totalRounds) {
      finish();
      return;
    }
    const [left, top] = positions[round];
    target.style.left = `${left}%`;
    target.style.top = `${top}%`;
    target.classList.add("active");
    litAt = Date.now();
    round += 1;
    hintEl.textContent = "目标亮起了，轻轻点一下";
    update();
  }

  startBtn.addEventListener("click", () => {
    startBtn.disabled = true;
    startBtn.textContent = "训练进行中";
    hintEl.textContent = "准备开始";
    nextRound();
    activeTimer = window.setInterval(() => {
      if (target.classList.contains("active")) misses += 1;
      target.classList.remove("active");
      nextRound();
    }, 1900);
  });

  target.addEventListener("click", () => {
    if (!target.classList.contains("active")) return;
    hits += 1;
    reactionTotal += Date.now() - litAt;
    target.classList.remove("active");
    hintEl.textContent = "点到了，保持这个节奏";
    update();
  });
}

function bindCupGame() {
  const area = app.querySelector("#cupGame");
  const cup = app.querySelector("#cupObject");
  if (!area || !cup) return;

  const stableTimeEl = app.querySelector("#cupStableTime");
  const shakeEl = app.querySelector("#cupShake");
  const stableEl = app.querySelector("#cupStable");
  const finishBtn = app.querySelector("#finishCupGame");
  const hintEl = app.querySelector("#cupHint");
  let holding = false;
  let stableTicks = 0;
  let shakeTotal = 0;
  let samples = 0;
  let exceeded = 0;
  let startedAt = Date.now();

  function updateFromPointer(event) {
    const rect = area.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    const tilt = clamp(x * 18 + y * 8, -24, 24);
    const shake = Math.round(Math.abs(tilt));
    samples += 1;
    shakeTotal += shake;
    if (shake <= 8) stableTicks += 1;
    if (shake > 16) exceeded += 1;
    cup.style.transform = `translate(-50%, -50%) rotate(${tilt}deg)`;
    shakeEl.textContent = `${shake}`;
    const stability = clamp(Math.round(100 - (shakeTotal / samples) * 3), 45, 100);
    stableEl.textContent = `${stability}%`;
    stableTimeEl.textContent = `${Math.round(stableTicks / 6)}秒`;
    hintEl.textContent = shake <= 8 ? "很好，水面很稳" : "轻一点，慢慢回到中间";
  }

  function finishCup() {
    stopActiveTimer();
    const elapsed = (Date.now() - startedAt) / 1000;
    const avgShake = samples ? shakeTotal / samples : 6;
    const stability = clamp(Math.round(100 - avgShake * 3), 45, 100);
    const holdScore = clamp(Math.round((stableTicks / Math.max(samples, 1)) * 100), 40, 100);
    const score = clamp(Math.round(stability * 0.65 + holdScore * 0.35), 50, 98);
    saveGameResult({
      key: "cup",
      title: "稳稳端杯",
      score,
      stability,
      progress: holdScore,
      time: formatTime(elapsed),
      primaryLabel: "超出次数",
      primaryValue: `${exceeded}次`,
      tip: "端杯稳定保持完成了，生活场景训练可以和手指灵活训练交替进行。",
    });
  }

  area.addEventListener("pointerdown", (event) => {
    holding = true;
    area.setPointerCapture?.(event.pointerId);
    updateFromPointer(event);
  });
  area.addEventListener("pointermove", (event) => {
    if (!holding) return;
    updateFromPointer(event);
  });
  area.addEventListener("pointerup", () => {
    holding = false;
    hintEl.textContent = "可以继续按住水杯保持稳定";
  });
  activeTimer = window.setInterval(() => {
    if (!holding) return;
    stableTimeEl.textContent = `${Math.round(stableTicks / 6)}秒`;
  }, 300);
  finishBtn?.addEventListener("click", finishCup);
}

function bindWritingGame() {
  const area = app.querySelector("#writingGame");
  const inkLayer = app.querySelector("#writingInkLayer");
  const template = app.querySelector(".writing-template");
  if (!area || !inkLayer || !template) return;

  const coverEl = app.querySelector("#writingCover");
  const stableEl = app.querySelector("#writingStable");
  const timeEl = app.querySelector("#writingTime");
  const hintEl = app.querySelector("#writingHint");
  const finishBtn = app.querySelector("#finishWritingGame");
  const resetBtn = app.querySelector("#resetWritingGame");
  const targetPoints = [
    [62, 82], [101, 82], [140, 82], [179, 82], [218, 82],
    [140, 116], [140, 150], [140, 184], [140, 218], [140, 250], [140, 282],
    [76, 178], [108, 178], [140, 178], [172, 178], [204, 178],
    [34, 282], [87, 282], [140, 282], [193, 282], [246, 282],
  ];
  const guideSegments = [
    [[62, 82], [218, 82]],
    [[140, 82], [140, 282]],
    [[76, 178], [204, 178]],
    [[34, 282], [246, 282]],
  ];
  const visited = new Set();
  let drawing = false;
  let startedAt = 0;
  let samples = 0;
  let jitterTotal = 0;
  let offGuideSamples = 0;
  let lastPoint = null;
  let currentPath = null;

  function distanceToSegment(point, start, end) {
    const dx = end[0] - start[0];
    const dy = end[1] - start[1];
    const lengthSquared = dx * dx + dy * dy || 1;
    const t = clamp(((point.x - start[0]) * dx + (point.y - start[1]) * dy) / lengthSquared, 0, 1);
    const x = start[0] + t * dx;
    const y = start[1] + t * dy;
    return Math.hypot(point.x - x, point.y - y);
  }

  function nearestGuideDistance(point) {
    return Math.min(...guideSegments.map(([start, end]) => distanceToSegment(point, start, end)));
  }

  function toGamePoint(event) {
    const rect = template.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 280,
      y: ((event.clientY - rect.top) / rect.height) * 360,
    };
  }

  function update(point) {
    if (point.x < 0 || point.x > 280 || point.y < 0 || point.y > 360) return;
    samples += 1;
    const guideDistance = nearestGuideDistance(point);
    if (guideDistance > 30) offGuideSamples += 1;

    targetPoints.forEach(([x, y], index) => {
      if (Math.hypot(point.x - x, point.y - y) <= 32) visited.add(index);
    });

    if (lastPoint) {
      const movement = Math.hypot(point.x - lastPoint.x, point.y - lastPoint.y);
      jitterTotal += Math.max(0, Math.abs(movement - 7) - 2);
      currentPath.setAttribute("d", `${currentPath.getAttribute("d")} L ${point.x.toFixed(1)} ${point.y.toFixed(1)}`);
    } else {
      currentPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
      currentPath.setAttribute("class", "writing-ink");
      currentPath.setAttribute("d", `M ${point.x.toFixed(1)} ${point.y.toFixed(1)}`);
      inkLayer.appendChild(currentPath);
    }
    lastPoint = point;

    const coverage = Math.round((visited.size / targetPoints.length) * 100);
    const jitter = samples ? jitterTotal / samples : 0;
    const guidePenalty = samples ? (offGuideSamples / samples) * 28 : 0;
    const stability = clamp(Math.round(100 - jitter * 5 - guidePenalty), 45, 100);
    coverEl.textContent = `${coverage}%`;
    stableEl.textContent = `${stability}%`;
    hintEl.textContent = guideDistance > 30 ? "稍微靠近虚线一点，慢慢来" : (coverage >= 80 ? "字形已经比较完整，可以完成训练" : "很好，继续沿虚线慢慢描");
  }

  function finishWriting() {
    if (samples < 8) {
      hintEl.textContent = "请先描写几笔，再查看训练结果";
      return;
    }
    stopActiveTimer();
    const elapsed = startedAt ? (Date.now() - startedAt) / 1000 : 0;
    const coverage = Math.round((visited.size / targetPoints.length) * 100);
    const jitter = samples ? jitterTotal / samples : 8;
    const guidePenalty = samples ? (offGuideSamples / samples) * 28 : 0;
    const stability = clamp(Math.round(100 - jitter * 5 - guidePenalty), 45, 100);
    const score = clamp(Math.round(coverage * 0.55 + stability * 0.35 + Math.min(10, samples / 3)), 45, 99);
    saveGameResult({
      key: "writing",
      title: "写字评分",
      score,
      stability,
      progress: coverage,
      time: formatTime(elapsed || 36),
      primaryLabel: "字形覆盖",
      primaryValue: `${coverage}%`,
      tip: coverage >= 80 ? "字形完成度不错，适合作为精细动作和书写能力训练。" : "今天已经完成描写练习，下次可以先慢一点，尽量覆盖每一段虚线。",
    });
  }

  function resetWriting() {
    stopActiveTimer();
    inkLayer.innerHTML = "";
    visited.clear();
    drawing = false;
    startedAt = 0;
    samples = 0;
    jitterTotal = 0;
    offGuideSamples = 0;
    lastPoint = null;
    currentPath = null;
    coverEl.textContent = "0%";
    stableEl.textContent = "100%";
    timeEl.textContent = "00:00";
    hintEl.textContent = "从数字1开始，沿虚线慢慢描写";
  }

  area.addEventListener("pointerdown", (event) => {
    drawing = true;
    startedAt = startedAt || Date.now();
    area.setPointerCapture?.(event.pointerId);
    update(toGamePoint(event));
    activeTimer = activeTimer || window.setInterval(() => {
      timeEl.textContent = formatTime((Date.now() - startedAt) / 1000);
    }, 300);
  });
  area.addEventListener("pointermove", (event) => {
    if (!drawing) return;
    update(toGamePoint(event));
  });
  area.addEventListener("pointerup", () => {
    drawing = false;
    lastPoint = null;
    hintEl.textContent = "可以继续按住屏幕补完整字形";
  });
  finishBtn?.addEventListener("click", finishWriting);
  resetBtn?.addEventListener("click", resetWriting);
}

function bindNeedleGame() {
  const area = app.querySelector("#needleGame");
  const tip = app.querySelector("#needleTip");
  const thread = app.querySelector("#needleThread");
  if (!area || !tip || !thread) return;

  const passedEl = app.querySelector("#needlePassed");
  const stableEl = app.querySelector("#needleStable");
  const timeEl = app.querySelector("#needleTime");
  const hintEl = app.querySelector("#needleHint");
  const finishBtn = app.querySelector("#finishNeedleGame");
  const resetBtn = app.querySelector("#resetNeedleGame");
  const ringEls = Array.from(app.querySelectorAll(".needle-rings circle"));
  const rings = [
    [76, 280], [190, 236], [92, 178], [202, 122], [122, 68],
  ];
  let dragging = false;
  let startedAt = 0;
  let path = "M42 318";
  let currentIndex = 0;
  let samples = 0;
  let jitterTotal = 0;
  let lastPoint = null;
  let offTargetSamples = 0;

  function toGamePoint(event) {
    const rect = area.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 280,
      y: ((event.clientY - rect.top) / rect.height) * 360,
      px: event.clientX - rect.left,
      py: event.clientY - rect.top,
    };
  }

  function updateVisual(point) {
    tip.style.left = `${point.px - 13}px`;
    tip.style.top = `${point.py - 13}px`;
    path += ` L ${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
    thread.setAttribute("d", path);
  }

  function updateStats(point) {
    samples += 1;
    const target = rings[currentIndex];
    if (target) {
      const distance = Math.hypot(point.x - target[0], point.y - target[1]);
      if (distance <= 26) {
        ringEls[currentIndex]?.classList.add("passed");
        currentIndex += 1;
        area.style.setProperty("--needle-progress", currentIndex);
        hintEl.textContent = currentIndex >= rings.length ? "已经穿过所有圆环，可以完成训练" : "很好，继续穿过下一个圆环";
      } else if (distance > 58) {
        offTargetSamples += 1;
        hintEl.textContent = "慢慢靠近下一个圆环中心";
      }
    }
    if (lastPoint) {
      const movement = Math.hypot(point.x - lastPoint.x, point.y - lastPoint.y);
      jitterTotal += Math.max(0, Math.abs(movement - 6) - 2);
    }
    lastPoint = point;
    const stability = clamp(Math.round(100 - (samples ? jitterTotal / samples : 0) * 5 - (offTargetSamples / samples) * 20), 45, 100);
    passedEl.textContent = `${currentIndex}/${rings.length}`;
    stableEl.textContent = `${stability}%`;
  }

  function finishNeedle() {
    if (samples < 8) {
      hintEl.textContent = "请先拖动线头穿过圆环，再查看训练结果";
      return;
    }
    stopActiveTimer();
    const elapsed = startedAt ? (Date.now() - startedAt) / 1000 : 0;
    const progress = Math.round((currentIndex / rings.length) * 100);
    const stability = clamp(Math.round(100 - (samples ? jitterTotal / samples : 0) * 5 - (offTargetSamples / samples) * 20), 45, 100);
    const score = clamp(Math.round(progress * 0.55 + stability * 0.35 + Math.min(10, samples / 4)), 45, 99);
    saveGameResult({
      key: "needle",
      title: "穿针引线",
      score,
      stability,
      progress,
      time: formatTime(elapsed || 40),
      primaryLabel: "穿过环数",
      primaryValue: `${currentIndex}/${rings.length}`,
      tip: currentIndex >= rings.length ? "你完成了连续精细控制训练，手眼协调表现不错。" : "今天已经完成有效练习，下次可以放慢一点，优先穿过每个圆环中心。",
    });
  }

  function resetNeedle() {
    stopActiveTimer();
    dragging = false;
    startedAt = 0;
    path = "M42 318";
    currentIndex = 0;
    samples = 0;
    jitterTotal = 0;
    lastPoint = null;
    offTargetSamples = 0;
    thread.setAttribute("d", path);
    tip.style.left = "29px";
    tip.style.top = "305px";
    passedEl.textContent = "0/5";
    stableEl.textContent = "100%";
    timeEl.textContent = "00:00";
    hintEl.textContent = "按住线头，依次穿过圆环中心";
    area.style.setProperty("--needle-progress", 0);
    ringEls.forEach((ring) => ring.classList.remove("passed"));
  }

  area.addEventListener("pointerdown", (event) => {
    dragging = true;
    startedAt = startedAt || Date.now();
    area.setPointerCapture?.(event.pointerId);
    const point = toGamePoint(event);
    updateVisual(point);
    updateStats(point);
    activeTimer = activeTimer || window.setInterval(() => {
      timeEl.textContent = formatTime((Date.now() - startedAt) / 1000);
    }, 300);
  });
  area.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const point = toGamePoint(event);
    updateVisual(point);
    updateStats(point);
  });
  area.addEventListener("pointerup", () => {
    dragging = false;
    lastPoint = null;
    hintEl.textContent = currentIndex >= rings.length ? "已经穿过所有圆环，可以完成训练" : "可以继续按住线头穿下一个圆环";
  });
  finishBtn?.addEventListener("click", finishNeedle);
  resetBtn?.addEventListener("click", resetNeedle);
  resetNeedle();
}

function bindActions() {
  stopActiveTimer();

  app.querySelectorAll("[data-go]").forEach((button) => {
    button.addEventListener("click", () => go(button.dataset.go));
  });

  app.querySelectorAll("[data-course]").forEach((button) => {
    button.addEventListener("click", () => {
      state.activeCourse = button.dataset.course;
      state.trainingStep = 0;
      state.trainingPaused = false;
      go("course-detail");
    });
  });

  const nextMotion = app.querySelector("#nextMotion");
  if (nextMotion) {
    nextMotion.addEventListener("click", () => {
      if (state.assessmentStep < 5) {
        state.assessmentStep += 1;
        render();
      } else {
        state.assessmentStep = 1;
        state.assessments += 1;
        state.stability = Math.min(91, state.stability + 2);
        go("assessment-result");
      }
    });
  }

  const startTraining = app.querySelector("#startTraining");
  if (startTraining) {
    startTraining.addEventListener("click", () => {
      state.trainingStep = 0;
      state.trainingPaused = false;
      go("training-play");
    });
  }

  const prevTraining = app.querySelector("#prevTraining");
  if (prevTraining) {
    prevTraining.addEventListener("click", () => {
      state.trainingStep = Math.max(0, state.trainingStep - 1);
      render();
    });
  }

  const toggleTraining = app.querySelector("#toggleTraining");
  if (toggleTraining) {
    toggleTraining.addEventListener("click", () => {
      state.trainingPaused = !state.trainingPaused;
      render();
    });
  }

  const nextTraining = app.querySelector("#nextTraining");
  if (nextTraining) {
    nextTraining.addEventListener("click", () => {
      const item = courses[state.activeCourse] || courses.finger;
      if (state.trainingStep >= item.steps.length - 1) {
        state.completed = Math.min(98, state.completed + 2);
        state.trainingStep = 0;
        state.trainingPaused = false;
        go("training-done");
      } else {
        state.trainingStep += 1;
        state.trainingPaused = false;
        render();
      }
    });
  }

  bindTraceGame();
  bindRhythmGame();
  bindCupGame();
  bindWritingGame();
  bindNeedleGame();
}

function render() {
  const template = templates[state.page] || templates["patient-home"];
  app.innerHTML = template();
  bindActions();
}

render();
