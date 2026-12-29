/* AeroField — Shared Interactive Script
 * Powers mobile navigation, image fallback resilience, interactive drone diagram,
 * use-case filters & expandable insights, agriculture-vs-delivery comparison,
 * animated drone range estimator, and student learning quiz.
 */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Mobile Navigation Drawer */
  function initMobileNav() {
    const toggleBtn = document.querySelector("[data-mobile-menu-toggle]");
    const drawer = document.querySelector("[data-mobile-nav]");
    if (!toggleBtn || !drawer) return;

    toggleBtn.addEventListener("click", () => {
      const isOpen = drawer.classList.toggle("open");
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
      toggleBtn.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.classList.remove("open");
        toggleBtn.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drawer.classList.contains("open")) {
        drawer.classList.remove("open");
        toggleBtn.setAttribute("aria-expanded", "false");
        toggleBtn.focus();
      }
    });
  }

  /* 2. Resilient Image Fallback (Zero-Broken-Image Policy) */
  function initImageFallbacks() {
    document.querySelectorAll(".media-frame img").forEach((img) => {
      const frame = img.closest(".media-frame");
      if (!frame) return;
      const markBroken = () => frame.classList.add("is-broken");
      img.addEventListener("error", markBroken);
      if (img.complete && img.naturalWidth === 0) {
        markBroken();
      }
    });
  }

  /* 3. Home Page — Interactive Labelled Drone Diagram */
  const DRONE_PARTS = {
    propellers: {
      index: "01",
      title: "Propellers & Brushless Motors",
      summary:
        "Four or six spinning blades push air downward. Because two spin clockwise and two spin counter-clockwise, the drone lifts smoothly without spinning out of control.",
      science:
        "Physics link (Newton's Third Law): Blades push air down (action), and air pushes the drone up (reaction). Changing individual motor speeds tilts the drone forward, backward, or sideways."
    },
    controller: {
      index: "02",
      title: "Flight Controller",
      summary:
        "The drone's compact onboard computer reads sensor measurements hundreds of times per second and sends instant speed commands to every motor.",
      science:
        "How it stays level: A gyroscope detects tiny tilts while an accelerometer measures movement. The controller corrects unwanted tilt automatically, even during gentle wind gusts."
    },
    gps: {
      index: "03",
      title: "GPS & Navigation Module",
      summary:
        "Receives signals from satellites orbiting Earth to pinpoint latitude, longitude, and height so the drone can follow pre-planned farm or delivery waypoints.",
      science:
        "Real-world precision: Delivery drones combine GPS with obstacle sensors so they can fly along safe sky corridors and return home automatically if battery power gets low."
    },
    sensors: {
      index: "04",
      title: "Cameras & Field Sensors",
      summary:
        "Depending on its job, a drone carries regular RGB cameras, multispectral crop cameras, thermal sensors, or short-range LiDAR scanners to read its surroundings.",
      science:
        "Why farmers care: Healthy leaves reflect different light wavelengths than stressed leaves. Drones spot nutrient shortages days before human eyes notice yellowing."
    },
    battery: {
      index: "05",
      title: "LiPo Battery Pack",
      summary:
        "Rechargeable Lithium-Polymer (LiPo) batteries store high energy while remaining light enough for flight. Capacity is measured in milliampere-hours (mAh).",
      science:
        "Key trade-off: Larger batteries carry more energy, yet extra weight makes motors draw more current. Engineers balance battery size carefully against flight time."
    },
    payload: {
      index: "06",
      title: "Frame & Payload Mount",
      summary:
        "Built from lightweight carbon fibre or strong composites, the frame holds every part rigid and carries a spray tank, soil camera, or insulated delivery parcel below.",
      science:
        "Centre of mass: Keeping the spray tank or medical box centred right beneath the frame ensures equal lift effort across all motors during flight."
    }
  };

  function initDroneDiagram() {
    const diagramRoot = document.querySelector("[data-drone-diagram]");
    if (!diagramRoot) return;

    const hotspots = diagramRoot.querySelectorAll("[data-part]");
    const buttons = diagramRoot.querySelectorAll("[data-part-btn]");
    const titleEl = diagramRoot.querySelector("[data-part-title]");
    const indexEl = diagramRoot.querySelector("[data-part-index]");
    const summaryEl = diagramRoot.querySelector("[data-part-summary]");
    const scienceEl = diagramRoot.querySelector("[data-part-science]");

    function selectPart(partKey) {
      const data = DRONE_PARTS[partKey];
      if (!data) return;

      hotspots.forEach((node) => {
        const active = node.getAttribute("data-part") === partKey;
        node.classList.toggle("active", active);
        node.setAttribute("aria-pressed", String(active));
      });

      buttons.forEach((btn) => {
        const active = btn.getAttribute("data-part-btn") === partKey;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      if (indexEl) indexEl.textContent = "Component " + data.index + " of 06";
      if (titleEl) titleEl.textContent = data.title;
      if (summaryEl) summaryEl.textContent = data.summary;
      if (scienceEl) scienceEl.textContent = data.science;
    }

    hotspots.forEach((node) => {
      node.addEventListener("click", () => selectPart(node.getAttribute("data-part")));
      node.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectPart(node.getAttribute("data-part"));
        }
      });
    });

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => selectPart(btn.getAttribute("data-part-btn")));
    });

    selectPart("controller");
  }

  /* 4. Use Cases Page — Interactive Filters, Expandable Cards & Comparison */
  function initUseCasesPage() {
    const filterButtons = document.querySelectorAll("[data-uc-filter]");
    const sections = document.querySelectorAll("[data-uc-section]");
    const toggleButtons = document.querySelectorAll("[data-uc-toggle]");

    if (filterButtons.length > 0 && sections.length > 0) {
      filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.getAttribute("data-uc-filter");
          filterButtons.forEach((b) => {
            const active = b === btn;
            b.classList.toggle("active", active);
            b.setAttribute("aria-pressed", String(active));
          });

          sections.forEach((section) => {
            const type = section.getAttribute("data-uc-section");
            const show = target === "all" || type === target;
            section.style.display = show ? "" : "none";
          });
        });
      });
    }

    toggleButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".use-case-card");
        if (!card) return;
        const expanded = card.classList.toggle("is-expanded");
        btn.setAttribute("aria-expanded", String(expanded));
        btn.textContent = expanded ? "Hide field science note" : "Read field science note";
      });
    });

    /* Interactive Agriculture vs Delivery Comparison Switcher */
    const compareTabs = document.querySelectorAll("[data-compare-tab]");
    const compareBody = document.querySelector("[data-compare-body]");
    const compareBars = document.querySelector("[data-compare-bars]");

    const COMPARE_DATA = {
      overview: [
        ["Primary goal", "Boost crop yield while cutting water, fertiliser, and pesticide waste.", "Move time-critical medicines, parcels, and aid swiftly over obstacles."],
        ["Typical payload", "Multispectral camera, thermal sensor, or 10–30 L liquid spray tank.", "Compact medical cooler, blood pack, documents, or lightweight parcel."],
        ["Main beneficiaries", "Farmers, agronomists, rural food growers, and local ecosystems.", "Patients, remote clinics, disaster relief teams, and rural households."],
        ["Flight style", "Slow, grid-based lawnmower sweeps close to crop rows (2–80 m).", "Direct point-to-point routes along mapped sky corridors (30–120 m)."]
      ],
      design: [
        ["Airframe choice", "Heavy-lift hexacopters or octocopters for carrying liquid tanks stably.", "Aerodynamic fixed-wing hybrids or compact quadcopters built for speed."],
        ["Key onboard tools", "Spray nozzles, flow metres, soil/crop light-spectrum cameras.", "Insulated cargo bay, parachute or winch tether, obstacle radar."],
        ["Weather resilience", "Often sealed against dust, humidity, and fine spray droplets.", "Designed to handle crosswinds, rain, and longer temperature swings."],
        ["Battery priority", "High torque and lifting strength for heavy payloads over short fields.", "Efficient cruising speed to cover maximum distance on a single charge."]
      ],
      limits: [
        ["Biggest challenge", "Upfront equipment cost, calibration skill, and spray drift in strong wind.", "Limited parcel weight, airspace rules, and strict urban safety clearance."],
        ["Battery constraint", "Spraying tanks drain packs quickly, requiring rapid battery swaps.", "Two-way trips halve one-way delivery radius unless recharged at destination."],
        ["Human role", "Farmers review crop maps and approve where spraying happens.", "Dispatchers verify weather, clearance zones, and safe drop points."],
        ["Safety focus", "Safe chemical handling, wind checks, and protecting nearby pollinators.", "Keeping safe height above people, clear landing pads, and reserve battery."]
      ]
    };

    const BAR_SETS = {
      overview: [
        { label: "Field Precision & Mapping Detail", agri: 92, delivery: 48 },
        { label: "Point-to-Point Route Speed", agri: 38, delivery: 90 },
        { label: "Low-Altitude Hover Stability", agri: 88, delivery: 64 },
        { label: "Long-Distance Reach Priority", agri: 46, delivery: 92 }
      ],
      design: [
        { label: "Heavy Lift Capacity", agri: 86, delivery: 54 },
        { label: "Aerodynamic Cruising Efficiency", agri: 40, delivery: 88 },
        { label: "Camera & Sensor Complexity", agri: 94, delivery: 62 },
        { label: "Drop Mechanism Precision", agri: 60, delivery: 90 }
      ],
      limits: [
        { label: "Sensitivity to Spray/Wind Drift", agri: 88, delivery: 60 },
        { label: "Airspace Regulation Complexity", agri: 50, delivery: 92 },
        { label: "Battery Energy Demand per km", agri: 84, delivery: 68 },
        { label: "Rural Infrastructure Savings", agri: 78, delivery: 90 }
      ]
    };

    function renderComparison(mode) {
      const rows = COMPARE_DATA[mode];
      const bars = BAR_SETS[mode];
      if (!rows || !compareBody) return;

      compareBody.innerHTML = rows
        .map(
          ([label, agri, delivery]) =>
            `<tr>
              <td class="label-col">${label}</td>
              <td>${agri}</td>
              <td>${delivery}</td>
            </tr>`
        )
        .join("");

      if (bars && compareBars) {
        compareBars.innerHTML = bars
          .map(
            (item) =>
              `<div class="bar-group">
                <div class="bar-group-title">${item.label}</div>
                <div class="bar-track-row">
                  <span>Agriculture</span>
                  <div class="bar-track"><div class="bar-fill agri" style="width:${item.agri}%"></div></div>
                  <span class="mono-num">${item.agri}%</span>
                </div>
                <div class="bar-track-row">
                  <span>Delivery</span>
                  <div class="bar-track"><div class="bar-fill delivery" style="width:${item.delivery}%"></div></div>
                  <span class="mono-num">${item.delivery}%</span>
                </div>
              </div>`
          )
          .join("");
      }
    }

    if (compareTabs.length > 0 && compareBody) {
      compareTabs.forEach((tab) => {
        tab.addEventListener("click", () => {
          const mode = tab.getAttribute("data-compare-tab");
          compareTabs.forEach((t) => {
            const active = t === tab;
            t.classList.toggle("active", active);
            t.setAttribute("aria-pressed", String(active));
          });
          renderComparison(mode);
        });
      });
      renderComparison("overview");
    }
  }

  /* 5. Calculator Page — Interactive Drone Range Estimator */
  function initCalculator() {
    const form = document.querySelector("[data-calc-form]");
    if (!form) return;

    const inputs = {
      capacity: form.querySelector("#capacity-num"),
      capacityRange: form.querySelector("#capacity-range"),
      current: form.querySelector("#current-num"),
      currentRange: form.querySelector("#current-range"),
      speed: form.querySelector("#speed-num"),
      speedRange: form.querySelector("#speed-range"),
      reserve: form.querySelector("#reserve-num"),
      reserveRange: form.querySelector("#reserve-range")
    };

    const readouts = {
      capacity: document.querySelector("[data-readout='capacity']"),
      current: document.querySelector("[data-readout='current']"),
      speed: document.querySelector("[data-readout='speed']"),
      reserve: document.querySelector("[data-readout='reserve']")
    };

    const outputs = {
      time: document.querySelector("[data-result='time']"),
      timeSub: document.querySelector("[data-result='time-sub']"),
      distance: document.querySelector("[data-result='distance']"),
      distanceSub: document.querySelector("[data-result='distance-sub']"),
      reserve: document.querySelector("[data-result='reserve']"),
      reserveSub: document.querySelector("[data-result='reserve-sub']"),
      usableBar: document.querySelector("[data-bar='usable']"),
      reserveBar: document.querySelector("[data-bar='reserve']"),
      legendUsable: document.querySelector("[data-legend='usable']"),
      legendReserve: document.querySelector("[data-legend='reserve']"),
      formula1: document.querySelector("[data-formula='1']"),
      formula2: document.querySelector("[data-formula='2']"),
      formula3: document.querySelector("[data-formula='3']"),
      vizDistance: document.querySelector("[data-viz-distance]"),
      vizDrone: document.querySelector("[data-viz-drone]"),
      vizLine: document.querySelector("[data-viz-line]"),
      vizEndDot: document.querySelector("[data-viz-end-dot]")
    };

    const errorEl = form.querySelector("[data-calc-error]");
    const resetBtn = form.querySelector("[data-calc-reset]");
    const presetButtons = document.querySelectorAll("[data-preset]");
    const resultCards = document.querySelectorAll(".result-card");

    const DEFAULTS = { capacity: 12000, current: 24000, speed: 36, reserve: 20 };

    const PRESETS = {
      mapping: { capacity: 6000, current: 15000, speed: 32, reserve: 20 },
      sprayer: { capacity: 22000, current: 55000, speed: 22, reserve: 25 },
      medical: { capacity: 16000, current: 20000, speed: 58, reserve: 20 }
    };

    let activeValues = { ...DEFAULTS };
    let animFrameId = null;

    function animateValue(el, from, to, suffix, decimals, duration) {
      if (!el) return;
      if (prefersReducedMotion) {
        el.textContent = to.toFixed(decimals) + suffix;
        return;
      }
      const start = performance.now();
      function step(now) {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = from + (to - from) * eased;
        el.textContent = current.toFixed(decimals) + suffix;
        if (t < 1) {
          animFrameId = requestAnimationFrame(step);
        }
      }
      requestAnimationFrame(step);
    }

    function syncReadouts() {
      if (readouts.capacity) readouts.capacity.textContent = `${Number(inputs.capacity.value || 0).toLocaleString()} mAh`;
      if (readouts.current) readouts.current.textContent = `${Number(inputs.current.value || 0).toLocaleString()} mA`;
      if (readouts.speed) readouts.speed.textContent = `${Number(inputs.speed.value || 0)} km/h`;
      if (readouts.reserve) readouts.reserve.textContent = `${Number(inputs.reserve.value || 0)}%`;
    }

    function validate() {
      const cap = parseFloat(inputs.capacity.value);
      const cur = parseFloat(inputs.current.value);
      const spd = parseFloat(inputs.speed.value);
      const res = parseFloat(inputs.reserve.value);

      let message = "";
      if (isNaN(cap) || cap <= 0) message = "Enter a battery capacity greater than 0 mAh.";
      else if (isNaN(cur) || cur <= 0) message = "Enter an average current consumption greater than 0 mA.";
      else if (isNaN(spd) || spd <= 0) message = "Enter a drone cruising speed greater than 0 km/h.";
      else if (isNaN(res) || res < 0 || res >= 95) message = "Safety reserve must be between 0% and 94%.";

      if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.toggle("visible", Boolean(message));
      }
      return message ? null : { cap, cur, spd, res };
    }

    function runCalculation(animate) {
      const valid = validate();
      if (!valid) return;

      const { cap, cur, spd, res } = valid;

      /* Exact Formulas Requested by Project Brief */
      const totalFlightHours = cap / cur;
      const usableFlightHours = totalFlightHours * (1 - res / 100);
      const usableMinutes = usableFlightHours * 60;
      const totalMinutes = totalFlightHours * 60;
      const estimatedDistanceKm = spd * usableFlightHours;
      const remainingBatteryMah = cap * (res / 100);

      const prevHours = activeValues.capacity / activeValues.current;
      const prevUsableHours = prevHours * (1 - activeValues.reserve / 100);
      const prevMinutes = prevUsableHours * 60;
      const prevDistance = activeValues.speed * prevUsableHours;
      const prevReserveMah = activeValues.capacity * (activeValues.reserve / 100);

      activeValues = { capacity: cap, current: cur, speed: spd, reserve: res };

      if (animFrameId) cancelAnimationFrame(animFrameId);

      if (animate) {
        animateValue(outputs.time, prevMinutes, usableMinutes, " min", 1, 480);
        animateValue(outputs.distance, prevDistance, estimatedDistanceKm, " km", 2, 520);
        animateValue(outputs.reserve, prevReserveMah, remainingBatteryMah, " mAh", 0, 480);
        resultCards.forEach((card) => {
          card.classList.remove("pulse");
          void card.offsetWidth;
          card.classList.add("pulse");
          setTimeout(() => card.classList.remove("pulse"), 560);
        });
      } else {
        if (outputs.time) outputs.time.textContent = usableMinutes.toFixed(1) + " min";
        if (outputs.distance) outputs.distance.textContent = estimatedDistanceKm.toFixed(2) + " km";
        if (outputs.reserve) outputs.reserve.textContent = Math.round(remainingBatteryMah).toLocaleString() + " mAh";
      }

      if (outputs.timeSub) {
        outputs.timeSub.textContent = `Out of ${totalMinutes.toFixed(1)} min total theoretical time`;
      }
      if (outputs.distanceSub) {
        outputs.distanceSub.textContent = `Approx. ${(estimatedDistanceKm / 2).toFixed(2)} km one-way safe radius`;
      }
      if (outputs.reserveSub) {
        outputs.reserveSub.textContent = `${res.toFixed(0)}% kept aside for safe landing`;
      }

      /* Battery Allocation Progress Bar */
      const usablePct = Math.max(0, 100 - res);
      if (outputs.usableBar) outputs.usableBar.style.width = `${usablePct}%`;
      if (outputs.reserveBar) outputs.reserveBar.style.width = `${res}%`;
      if (outputs.legendUsable) outputs.legendUsable.textContent = `Usable mission energy: ${usablePct.toFixed(0)}% (${usableMinutes.toFixed(1)} min)`;
      if (outputs.legendReserve) outputs.legendReserve.textContent = `Safety reserve: ${res.toFixed(0)}% (${Math.round(remainingBatteryMah).toLocaleString()} mAh)`;

      /* Live Formula Breakdown */
      if (outputs.formula1) {
        outputs.formula1.textContent = `${cap.toLocaleString()} mAh / ${cur.toLocaleString()} mA = ${totalFlightHours.toFixed(3)} hours (${totalMinutes.toFixed(1)} min)`;
      }
      if (outputs.formula2) {
        outputs.formula2.textContent = `${totalFlightHours.toFixed(3)} h × (1 − ${res}/100) = ${usableFlightHours.toFixed(3)} hours (${usableMinutes.toFixed(1)} min)`;
      }
      if (outputs.formula3) {
        outputs.formula3.textContent = `${spd} km/h × ${usableFlightHours.toFixed(3)} h = ${estimatedDistanceKm.toFixed(2)} km`;
      }

      /* Animated SVG Flight-Path Indicator */
      if (outputs.vizDistance) {
        outputs.vizDistance.textContent = `${estimatedDistanceKm.toFixed(2)} km max usable path`;
      }

      const maxScaleKm = Math.max(60, Math.ceil(estimatedDistanceKm / 10) * 10);
      const ratio = Math.max(0.08, Math.min(0.92, estimatedDistanceKm / maxScaleKm));
      const startX = 68;
      const endX = startX + ratio * (690 - startX);
      const midX = (startX + endX) / 2;
      const arcY = 44;

      const d = `M ${startX} 138 Q ${midX} ${arcY} ${endX} 138`;
      if (outputs.vizLine) {
        outputs.vizLine.setAttribute("d", d);
      }
      if (outputs.vizEndDot) {
        outputs.vizEndDot.setAttribute("cx", String(endX));
        outputs.vizEndDot.setAttribute("cy", "138");
      }
      if (outputs.vizDrone) {
        const apexY = (138 + arcY) / 2;
        if (animate && !prefersReducedMotion) {
          outputs.vizDrone.style.transition = "transform 700ms cubic-bezier(0.16, 1, 0.3, 1)";
        } else {
          outputs.vizDrone.style.transition = "none";
        }
        outputs.vizDrone.style.transform = `translate(${midX}px, ${apexY - 8}px)`;
      }
    }

    /* Wire range <-> number sync */
    function bindPair(numEl, rangeEl) {
      if (!numEl || !rangeEl) return;
      rangeEl.addEventListener("input", () => {
        numEl.value = rangeEl.value;
        syncReadouts();
        presetButtons.forEach((b) => b.classList.remove("active"));
      });
      numEl.addEventListener("input", () => {
        const v = parseFloat(numEl.value);
        if (!isNaN(v)) {
          const clamped = Math.min(Number(rangeEl.max), Math.max(Number(rangeEl.min), v));
          rangeEl.value = String(clamped);
        }
        syncReadouts();
        presetButtons.forEach((b) => b.classList.remove("active"));
      });
    }

    bindPair(inputs.capacity, inputs.capacityRange);
    bindPair(inputs.current, inputs.currentRange);
    bindPair(inputs.speed, inputs.speedRange);
    bindPair(inputs.reserve, inputs.reserveRange);

    presetButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-preset");
        const p = PRESETS[key];
        if (!p) return;
        presetButtons.forEach((b) => b.classList.toggle("active", b === btn));
        inputs.capacity.value = inputs.capacityRange.value = String(p.capacity);
        inputs.current.value = inputs.currentRange.value = String(p.current);
        inputs.speed.value = inputs.speedRange.value = String(p.speed);
        inputs.reserve.value = inputs.reserveRange.value = String(p.reserve);
        syncReadouts();
        runCalculation(true);
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      runCalculation(true);
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        inputs.capacity.value = inputs.capacityRange.value = String(DEFAULTS.capacity);
        inputs.current.value = inputs.currentRange.value = String(DEFAULTS.current);
        inputs.speed.value = inputs.speedRange.value = String(DEFAULTS.speed);
        inputs.reserve.value = inputs.reserveRange.value = String(DEFAULTS.reserve);
        presetButtons.forEach((b) => b.classList.remove("active"));
        syncReadouts();
        runCalculation(true);
      });
    }

    syncReadouts();
    runCalculation(false);
  }

  /* 6. About Page — Student Learning Quiz */
  function initQuiz() {
    const quizWrap = document.querySelector("[data-quiz-wrap]");
    if (!quizWrap) return;

    const cards = quizWrap.querySelectorAll("[data-quiz-card]");
    const scoreEl = quizWrap.querySelector("[data-quiz-score]");
    const resetBtn = quizWrap.querySelector("[data-quiz-reset]");

    let answered = 0;
    let score = 0;

    function updateScore() {
      if (scoreEl) {
        scoreEl.textContent = `${score} / ${cards.length} correct (${answered} answered)`;
      }
    }

    cards.forEach((card) => {
      const correctIdx = Number(card.getAttribute("data-correct"));
      const explanation = card.getAttribute("data-explanation") || "";
      const options = card.querySelectorAll("[data-quiz-option]");
      const feedback = card.querySelector("[data-quiz-feedback]");

      options.forEach((opt, idx) => {
        opt.addEventListener("click", () => {
          if (card.getAttribute("data-done") === "true") return;
          card.setAttribute("data-done", "true");
          answered += 1;

          const isRight = idx === correctIdx;
          if (isRight) score += 1;

          options.forEach((btn, i) => {
            btn.disabled = true;
            if (i === correctIdx) btn.classList.add("correct");
            else if (i === idx && !isRight) btn.classList.add("incorrect");
          });

          if (feedback) {
            feedback.textContent = (isRight ? "Correct. " : "Not quite. ") + explanation;
            feedback.classList.add("visible");
          }
          updateScore();
        });
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        answered = 0;
        score = 0;
        cards.forEach((card) => {
          card.removeAttribute("data-done");
          card.querySelectorAll("[data-quiz-option]").forEach((btn) => {
            btn.disabled = false;
            btn.classList.remove("correct", "incorrect");
          });
          const fb = card.querySelector("[data-quiz-feedback]");
          if (fb) {
            fb.textContent = "";
            fb.classList.remove("visible");
          }
        });
        updateScore();
      });
    }

    updateScore();
  }

  /* Boot on DOM Ready */
  document.addEventListener("DOMContentLoaded", () => {
    initMobileNav();
    initImageFallbacks();
    initDroneDiagram();
    initUseCasesPage();
    initCalculator();
    initQuiz();
  });
})();
