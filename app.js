(() => {
  const CARBON_RATES = {
    streamingGramsPerHour: 36,
    daysPerYear: 365,
    emailGramsPerMessage: 4,
    cloudGramsPerGbYear: 200,
    pineKgPerYear: 6.6,
  };

  const DEFAULT_VALUES = {
    streaming: 2.5,
    email: 1500,
    cloud: 25,
  };

  const PRESETS = {
    light: { streaming: 1, email: 200, cloud: 5 },
    average: { streaming: 2.5, email: 1500, cloud: 25 },
    heavy: { streaming: 6, email: 5500, cloud: 120 },
  };

  function calculateCarbonFootprint({ streamingHours, unreadEmails, cloudGb }) {
    const safeHours = Math.max(0, Number(streamingHours) || 0);
    const safeEmails = Math.max(0, Number(unreadEmails) || 0);
    const safeCloud = Math.max(0, Number(cloudGb) || 0);

    const streamingGrams = safeHours * CARBON_RATES.streamingGramsPerHour * CARBON_RATES.daysPerYear;
    const emailGrams = safeEmails * CARBON_RATES.emailGramsPerMessage;
    const cloudGrams = safeCloud * CARBON_RATES.cloudGramsPerGbYear;

    const totalGrams = streamingGrams + emailGrams + cloudGrams;
    const totalKg = totalGrams / 1000;
    const pineTrees = totalKg / CARBON_RATES.pineKgPerYear;

    let tier = {
      key: "good",
      className: "tier-good",
      label: "양호",
      description: "디지털 탄소 배출이 비교적 잘 관리되고 있어요. 지금의 친환경 습관을 이어가 보세요!",
    };

    if (totalKg >= 50) {
      tier = {
        key: "danger",
        className: "tier-danger",
        label: "디지털 탄소 과다",
        description: "보이지 않는 데이터 탄소 배출량이 높습니다. 스트리밍 화질 조절과 대청소가 꼭 필요해요.",
      };
    } else if (totalKg >= 20) {
      tier = {
        key: "warn",
        className: "tier-warn",
        label: "주의",
        description: "데이터 다이어트를 시작하면 연간 탄소 발자국을 크게 줄일 수 있는 단계입니다.",
      };
    }

    return {
      streamingGrams,
      emailGrams,
      cloudGrams,
      totalGrams,
      totalKg,
      pineTrees,
      tier,
    };
  }

  // Expose pure calculator function for verification or external inspection
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { calculateCarbonFootprint, CARBON_RATES };
  }

  if (typeof document === "undefined") {
    return;
  }

  const els = {
    streamingInput: document.getElementById("streamingInput"),
    streamingSlider: document.getElementById("streamingSlider"),
    streamingSubcalc: document.getElementById("streamingSubcalc"),

    emailInput: document.getElementById("emailInput"),
    emailSlider: document.getElementById("emailSlider"),
    emailSubcalc: document.getElementById("emailSubcalc"),

    cloudInput: document.getElementById("cloudInput"),
    cloudSlider: document.getElementById("cloudSlider"),
    cloudSubcalc: document.getElementById("cloudSubcalc"),

    totalKgDisplay: document.getElementById("totalKgDisplay"),
    totalGramsHint: document.getElementById("totalGramsHint"),
    severityBadge: document.getElementById("severityBadge"),
    severityDescription: document.getElementById("severityDescription"),

    pineCountDisplay: document.getElementById("pineCountDisplay"),
    pineVisualGrid: document.getElementById("pineVisualGrid"),

    barStream: document.getElementById("barStream"),
    barEmail: document.getElementById("barEmail"),
    barCloud: document.getElementById("barCloud"),
    pctStream: document.getElementById("pctStream"),
    pctEmail: document.getElementById("pctEmail"),
    pctCloud: document.getElementById("pctCloud"),

    presetChips: document.querySelectorAll(".preset-chip"),
    resetBtn: document.getElementById("resetBtn"),

    checklistInputs: document.querySelectorAll(".diet-checkbox"),
    savedGramsDisplay: document.getElementById("savedGramsDisplay"),
    savedPercentBadge: document.getElementById("savedPercentBadge"),
    savedGaugeTrack: document.getElementById("savedGaugeTrack"),
    savedGaugeFill: document.getElementById("savedGaugeFill"),
    checkedCountLabel: document.getElementById("checkedCountLabel"),
    maxSavingsLabel: document.getElementById("maxSavingsLabel"),
    congratsBanner: document.getElementById("congratsBanner"),
    congratsMessage: document.getElementById("congratsMessage"),
    clearChecklistBtn: document.getElementById("clearChecklistBtn"),
  };

  function updateRangeProgress(slider) {
    const min = Number(slider.min) || 0;
    const max = Number(slider.max) || 100;
    const val = Math.min(max, Math.max(min, Number(slider.value) || 0));
    const percent = ((val - min) / (max - min)) * 100;
    slider.style.setProperty("--range-progress", `${percent}%`);
  }

  function createPineSvg() {
    return `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17Z" />
        <path d="M12 19v3" />
      </svg>
    `;
  }

  function renderPineIcons(pineTrees) {
    els.pineVisualGrid.innerHTML = "";

    if (pineTrees <= 0.05) {
      const msg = document.createElement("span");
      msg.className = "pine-zero-msg";
      msg.textContent = "추가로 심어야 할 소나무가 거의 없어요!";
      els.pineVisualGrid.appendChild(msg);
      return;
    }

    const maxVisible = 18;
    const wholeTrees = Math.floor(pineTrees);
    const hasPartial = pineTrees - wholeTrees >= 0.15;
    const totalIconsNeeded = wholeTrees + (hasPartial ? 1 : 0);
    const iconsToRender = Math.min(maxVisible, Math.max(1, totalIconsNeeded));

    for (let i = 0; i < iconsToRender; i++) {
      const item = document.createElement("span");
      const isPartialSlot = hasPartial && i === iconsToRender - 1 && totalIconsNeeded <= maxVisible;
      item.className = isPartialSlot ? "pine-icon-item is-partial" : "pine-icon-item";
      item.innerHTML = createPineSvg();
      item.title = `소나무 ${i + 1}그루`;
      els.pineVisualGrid.appendChild(item);
    }

    if (totalIconsNeeded > maxVisible) {
      const extra = document.createElement("span");
      extra.className = "pine-overflow-pill";
      extra.textContent = `+${(pineTrees - maxVisible).toFixed(1)}그루 더 필요`;
      els.pineVisualGrid.appendChild(extra);
    }
  }

  function renderDashboard() {
    const streamingHours = Number(els.streamingInput.value) || 0;
    const unreadEmails = Number(els.emailInput.value) || 0;
    const cloudGb = Number(els.cloudInput.value) || 0;

    const result = calculateCarbonFootprint({
      streamingHours,
      unreadEmails,
      cloudGb,
    });

    els.streamingSubcalc.textContent = `연간 ${(result.streamingGrams / 1000).toFixed(2)} kg CO₂`;
    els.emailSubcalc.textContent = `총 ${(result.emailGrams / 1000).toFixed(2)} kg CO₂`;
    els.cloudSubcalc.textContent = `연간 ${(result.cloudGrams / 1000).toFixed(2)} kg CO₂`;

    els.totalKgDisplay.textContent = result.totalKg.toFixed(2);
    els.totalGramsHint.textContent = `총 ${Math.round(result.totalGrams).toLocaleString("ko-KR")}g CO₂`;

    els.severityBadge.className = `severity-badge ${result.tier.className}`;
    els.severityBadge.textContent = result.tier.label;
    els.severityDescription.textContent = result.tier.description;

    els.pineCountDisplay.textContent = result.pineTrees.toFixed(1);
    renderPineIcons(result.pineTrees);

    if (result.totalGrams > 0) {
      const sPct = (result.streamingGrams / result.totalGrams) * 100;
      const ePct = (result.emailGrams / result.totalGrams) * 100;
      const cPct = (result.cloudGrams / result.totalGrams) * 100;

      els.barStream.style.width = `${sPct}%`;
      els.barEmail.style.width = `${ePct}%`;
      els.barCloud.style.width = `${cPct}%`;

      els.pctStream.textContent = `${sPct.toFixed(1)}%`;
      els.pctEmail.textContent = `${ePct.toFixed(1)}%`;
      els.pctCloud.textContent = `${cPct.toFixed(1)}%`;
    } else {
      els.barStream.style.width = "0%";
      els.barEmail.style.width = "0%";
      els.barCloud.style.width = "0%";
      els.pctStream.textContent = "0.0%";
      els.pctEmail.textContent = "0.0%";
      els.pctCloud.textContent = "0.0%";
    }
  }

  function clearActivePreset() {
    els.presetChips.forEach((chip) => chip.classList.remove("active"));
  }

  function bindPairedControl(numberInput, sliderInput, maxNumber) {
    sliderInput.addEventListener("input", () => {
      numberInput.value = sliderInput.value;
      updateRangeProgress(sliderInput);
      clearActivePreset();
      renderDashboard();
    });

    numberInput.addEventListener("input", () => {
      let val = Number(numberInput.value);
      if (Number.isNaN(val) || val < 0) {
        val = 0;
      }
      if (val > maxNumber) {
        val = maxNumber;
        numberInput.value = String(maxNumber);
      }
      const sliderMax = Number(sliderInput.max);
      sliderInput.value = String(Math.min(val, sliderMax));
      updateRangeProgress(sliderInput);
      clearActivePreset();
      renderDashboard();
    });

    numberInput.addEventListener("blur", () => {
      if (numberInput.value === "") {
        numberInput.value = "0";
        sliderInput.value = "0";
        updateRangeProgress(sliderInput);
        renderDashboard();
      }
    });
  }

  function applyValues(values) {
    els.streamingInput.value = String(values.streaming);
    els.streamingSlider.value = String(Math.min(values.streaming, Number(els.streamingSlider.max)));

    els.emailInput.value = String(values.email);
    els.emailSlider.value = String(Math.min(values.email, Number(els.emailSlider.max)));

    els.cloudInput.value = String(values.cloud);
    els.cloudSlider.value = String(Math.min(values.cloud, Number(els.cloudSlider.max)));

    updateRangeProgress(els.streamingSlider);
    updateRangeProgress(els.emailSlider);
    updateRangeProgress(els.cloudSlider);
    renderDashboard();
  }

  // Checklist & Gauge Logic
  const maxSavingsGrams = Array.from(els.checklistInputs).reduce(
    (sum, input) => sum + (Number(input.dataset.grams) || 0),
    0
  );
  els.maxSavingsLabel.textContent = `${maxSavingsGrams}g`;
  els.savedGaugeTrack.setAttribute("aria-valuemax", String(maxSavingsGrams));

  function updateChecklistGauge(lastCheckedLabel = "") {
    let savedGrams = 0;
    let checkedCount = 0;
    const totalItems = els.checklistInputs.length;

    els.checklistInputs.forEach((checkbox) => {
      const parentCard = checkbox.closest(".diet-item");
      if (checkbox.checked) {
        savedGrams += Number(checkbox.dataset.grams) || 0;
        checkedCount += 1;
        parentCard.classList.add("is-checked");
      } else {
        parentCard.classList.remove("is-checked");
      }
    });

    const pct = maxSavingsGrams > 0 ? Math.round((savedGrams / maxSavingsGrams) * 100) : 0;

    els.savedGramsDisplay.textContent = savedGrams.toLocaleString("ko-KR");
    els.savedPercentBadge.textContent = `${pct}% 달성`;
    els.savedGaugeFill.style.width = `${pct}%`;
    els.savedGaugeTrack.setAttribute("aria-valuenow", String(savedGrams));
    els.checkedCountLabel.textContent = `${checkedCount} / ${totalItems} 실천 완료`;

    const iconEl = els.congratsBanner.querySelector(".congrats-icon");
    if (checkedCount === 0) {
      els.congratsBanner.className = "congrats-banner is-idle";
      iconEl.textContent = "🌱";
      els.congratsMessage.textContent =
        "아래 실천 항목을 하나씩 클릭해 지구를 위한 첫 1분을 시작해보세요!";
    } else if (checkedCount === totalItems) {
      els.congratsBanner.className = "congrats-banner is-complete";
      iconEl.textContent = "🎉";
      els.congratsMessage.textContent =
        `축하합니다! 모든 디지털 다이어트를 완료해 오늘 무려 ${savedGrams}g의 탄소 배출을 줄였어요!`;
    } else {
      els.congratsBanner.className = "congrats-banner is-active";
      iconEl.textContent = "✨";
      const actionNote = lastCheckedLabel ? `'${lastCheckedLabel}' 실천 완료! ` : "";
      els.congratsMessage.textContent =
        `축하합니다! ${actionNote}오늘 총 ${savedGrams}g의 디지털 탄소를 줄여 지구가 한결 가벼워졌어요.`;
    }
  }

  // Event bindings
  bindPairedControl(els.streamingInput, els.streamingSlider, 16);
  bindPairedControl(els.emailInput, els.emailSlider, 20000);
  bindPairedControl(els.cloudInput, els.cloudSlider, 1000);

  els.presetChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const presetKey = chip.dataset.preset;
      const preset = PRESETS[presetKey];
      if (!preset) return;
      clearActivePreset();
      chip.classList.add("active");
      applyValues(preset);
    });
  });

  els.resetBtn.addEventListener("click", () => {
    clearActivePreset();
    const avgChip = document.querySelector('.preset-chip[data-preset="average"]');
    if (avgChip) avgChip.classList.add("active");
    applyValues(DEFAULT_VALUES);
  });

  els.checklistInputs.forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const label = checkbox.checked ? checkbox.dataset.label || "" : "";
      updateChecklistGauge(label);
    });
  });

  els.clearChecklistBtn.addEventListener("click", () => {
    els.checklistInputs.forEach((checkbox) => {
      checkbox.checked = false;
    });
    updateChecklistGauge("");
  });

  // Initialize UI
  applyValues(DEFAULT_VALUES);
  updateChecklistGauge("");
})();
