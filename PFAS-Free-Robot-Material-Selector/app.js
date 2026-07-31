const criteria = {
  friction: "저마찰",
  wear: "내마모성",
  heat: "내열성",
  insulation: "절연성",
  flexibility: "유연성",
  chemical: "내화학성",
  environment: "환경성",
  cost: "경제성"
};

const parts = [
  {
    id: "bushing", icon: "⚙️", name: "관절 부싱",
    desc: "마찰·마모 감소",
    weights: { friction: 95, wear: 90, heat: 55, insulation: 10, flexibility: 5, chemical: 45, environment: 65, cost: 45 }
  },
  {
    id: "cable", icon: "🔌", name: "케이블 외피",
    desc: "절연·유연성",
    weights: { friction: 20, wear: 60, heat: 70, insulation: 100, flexibility: 95, chemical: 45, environment: 65, cost: 55 }
  },
  {
    id: "seal", icon: "💧", name: "실링·O-ring",
    desc: "밀봉·내화학",
    weights: { friction: 20, wear: 55, heat: 70, insulation: 20, flexibility: 90, chemical: 90, environment: 65, cost: 50 }
  },
  {
    id: "cover", icon: "🤖", name: "외장·보호커버",
    desc: "충격·오염 보호",
    weights: { friction: 15, wear: 75, heat: 50, insulation: 45, flexibility: 45, chemical: 40, environment: 80, cost: 70 }
  }
];

// 1~5 정성 점수. 탐구용 예시 데이터이며 실제 설계에서는 제조사 데이터시트가 필요함.
const materials = [
  {
    name: "POM",
    type: "엔지니어링 플라스틱",
    scores: { friction: 4.5, wear: 4.4, heat: 3.3, insulation: 4.0, flexibility: 1.8, chemical: 3.8, environment: 3.1, cost: 4.0 },
    pros: "낮은 마찰, 높은 치수 안정성, 가공 용이",
    limits: "고온 한계가 PEEK보다 낮고 강산·강염기 조건은 별도 검토"
  },
  {
    name: "UHMWPE",
    type: "초고분자량 폴리에틸렌",
    scores: { friction: 4.8, wear: 4.8, heat: 2.2, insulation: 4.1, flexibility: 2.5, chemical: 4.3, environment: 3.4, cost: 4.4 },
    pros: "매우 낮은 마찰, 우수한 내마모성, 비교적 낮은 비용",
    limits: "고온용 부품에는 부적합할 수 있고 강성이 낮음"
  },
  {
    name: "PEEK",
    type: "고성능 엔지니어링 플라스틱",
    scores: { friction: 3.8, wear: 4.3, heat: 5.0, insulation: 4.5, flexibility: 1.7, chemical: 4.8, environment: 2.8, cost: 1.5 },
    pros: "높은 내열성, 우수한 기계적 강도와 내화학성",
    limits: "가격이 높고 가공 조건이 까다로움"
  },
  {
    name: "TPU",
    type: "열가소성 폴리우레탄",
    scores: { friction: 2.3, wear: 4.1, heat: 2.8, insulation: 4.0, flexibility: 5.0, chemical: 3.0, environment: 3.3, cost: 4.0 },
    pros: "높은 유연성, 충격 흡수, 외피와 보호커버에 적합",
    limits: "저마찰 부싱이나 고온 환경에는 적합성이 낮음"
  },
  {
    name: "Silicone",
    type: "실리콘 고무",
    scores: { friction: 2.0, wear: 2.7, heat: 4.7, insulation: 5.0, flexibility: 5.0, chemical: 3.7, environment: 3.2, cost: 3.2 },
    pros: "우수한 절연성, 유연성, 넓은 온도 범위",
    limits: "마모와 찢김 성능이 용도에 따라 부족할 수 있음"
  },
  {
    name: "EPDM",
    type: "합성 고무",
    scores: { friction: 2.0, wear: 3.3, heat: 3.7, insulation: 4.3, flexibility: 4.7, chemical: 4.0, environment: 3.5, cost: 4.3 },
    pros: "실링에 유리한 탄성, 물·오존·날씨에 대한 내구성",
    limits: "오일·연료 계열 환경에서는 부적합할 수 있음"
  }
];

let selectedPart = parts[0];
let currentWeights = { ...selectedPart.weights };

const partGrid = document.getElementById("partGrid");
const weightsEl = document.getElementById("weights");
const resultTable = document.getElementById("resultTable");
const topPick = document.getElementById("topPick");
const resetBtn = document.getElementById("resetBtn");

function renderParts() {
  partGrid.innerHTML = "";
  parts.forEach(part => {
    const btn = document.createElement("button");
    btn.className = `part-card ${selectedPart.id === part.id ? "active" : ""}`;
    btn.innerHTML = `
      <span class="icon">${part.icon}</span>
      <strong>${part.name}</strong>
      <small>${part.desc}</small>
    `;
    btn.addEventListener("click", () => {
      selectedPart = part;
      currentWeights = { ...part.weights };
      renderAll();
    });
    partGrid.appendChild(btn);
  });
}

function renderWeights() {
  weightsEl.innerHTML = "";
  Object.entries(criteria).forEach(([key, label]) => {
    const item = document.createElement("div");
    item.className = "weight-item";
    item.innerHTML = `
      <label for="${key}">${label}</label>
      <input id="${key}" type="range" min="0" max="100" step="5" value="${currentWeights[key]}" />
      <span class="weight-value">${currentWeights[key]}</span>
    `;
    const range = item.querySelector("input");
    const value = item.querySelector(".weight-value");
    range.addEventListener("input", e => {
      currentWeights[key] = Number(e.target.value);
      value.textContent = currentWeights[key];
      renderResults();
    });
    weightsEl.appendChild(item);
  });
}

function calculateScore(material) {
  let weighted = 0;
  let totalWeight = 0;
  for (const key of Object.keys(criteria)) {
    const w = currentWeights[key];
    weighted += material.scores[key] * w;
    totalWeight += w;
  }
  if (totalWeight === 0) return 0;
  return (weighted / totalWeight) / 5 * 100;
}

function renderResults() {
  const ranked = materials
    .map(m => ({ ...m, total: calculateScore(m) }))
    .sort((a, b) => b.total - a.total);

  const best = ranked[0];
  topPick.innerHTML = `
    <span class="label">${selectedPart.name} 기준 1위</span>
    <h3>${best.name} <small>· ${best.type}</small></h3>
    <div class="score">${best.total.toFixed(1)}점</div>
    <p><strong>추천 이유:</strong> ${best.pros}</p>
    <p><strong>확인할 한계:</strong> ${best.limits}</p>
  `;

  resultTable.innerHTML = "";
  ranked.forEach((m, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td><strong>${m.name}</strong><br><small>${m.type}</small></td>
      <td>
        ${m.total.toFixed(1)}
        <div class="score-bar"><span style="width:${m.total}%"></span></div>
      </td>
      <td>${m.pros}</td>
      <td>${m.limits}</td>
    `;
    resultTable.appendChild(tr);
  });
}

function renderAll() {
  renderParts();
  renderWeights();
  renderResults();
}

resetBtn.addEventListener("click", () => {
  currentWeights = { ...selectedPart.weights };
  renderWeights();
  renderResults();
});

renderAll();
