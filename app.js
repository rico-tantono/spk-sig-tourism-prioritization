// Aplikasi SPK-SIG Terintegrasi Berbasis Esri ArcGIS & AHP
// Mata Kuliah: Decision Support and Geography Information Systems - FTI Untar

let map;
let baseMaps = {};
let activeBasemapKey = "topographic";
let overlayMaps = {};
let markersGroup;
let buffersGroup;
let corridorsGroup;
let activeMarkerCode = null;
let currentFilter = "all";
let dashboardInitialized = false;
let isTransitioning = false;

const TUTORIAL_STORAGE_KEY = "spk_sig_tutorial_done";
let tutorialStep = 0;
const TUTORIAL_STEPS = [
  {
    title: "Filter Prioritas",
    desc: "Gunakan tombol filter di pojok kiri atas peta untuk menyaring destinasi berdasarkan kategori Prioritas I, II, atau III. Peta dan tabel peringkat akan tersinkronisasi otomatis."
  },
  {
    title: "Peta GIS & Layer",
    desc: "Klik penanda destinasi untuk melihat info spasial, atau buka Layer Peta di pojok kanan atas untuk mengganti peta dasar Esri ArcGIS serta layer buffer dan koridor."
  },
  {
    title: "Perankingan AHP",
    desc: "Tabel peringkat dan panel rincian menampilkan skor akhir serta evaluasi kriteria 4A hasil pembobotan AHP. Klik Detail Matriks AHP di header untuk melihat perhitungan lengkap."
  }
];

document.addEventListener("DOMContentLoaded", function () {
  setupNavigationListeners();
});

// ==================== NAVIGASI LANDING <-> DASHBOARD ====================
function setupNavigationListeners() {
  const enterBtn = document.getElementById("enter-dashboard-btn");
  const backBtn = document.getElementById("back-to-landing-btn");

  if (enterBtn) {
    enterBtn.addEventListener("click", enterDashboard);
  }
  if (backBtn) {
    backBtn.addEventListener("click", returnToLanding);
  }
}

function enterDashboard() {
  if (isTransitioning) return;
  isTransitioning = true;

  const landingView = document.getElementById("landing-view");
  const dashboardView = document.getElementById("dashboard-view");

  landingView.classList.add("is-fading-out");

  setTimeout(() => {
    landingView.classList.add("is-hidden");
    landingView.setAttribute("aria-hidden", "true");

    dashboardView.classList.remove("hidden");
    dashboardView.setAttribute("aria-hidden", "false");

    if (!dashboardInitialized) {
      initDashboard();
      dashboardInitialized = true;
    }

    requestAnimationFrame(() => {
      dashboardView.classList.add("is-visible");
    });

    setTimeout(() => {
      if (map) {
        map.invalidateSize();
      }
      isTransitioning = false;
      maybeShowOnboardingTutorial();
    }, 420);
  }, 360);
}

function returnToLanding() {
  if (isTransitioning) return;
  isTransitioning = true;

  const landingView = document.getElementById("landing-view");
  const dashboardView = document.getElementById("dashboard-view");

  dashboardView.classList.remove("is-visible");

  setTimeout(() => {
    dashboardView.classList.add("hidden");
    dashboardView.setAttribute("aria-hidden", "true");

    landingView.classList.remove("is-hidden");
    landingView.setAttribute("aria-hidden", "false");

    requestAnimationFrame(() => {
      landingView.classList.remove("is-fading-out");
    });

    setTimeout(() => {
      isTransitioning = false;
    }, 400);
  }, 360);
}

// ==================== INISIALISASI DASHBOARD ====================
function initDashboard() {
  initMap();
  renderSummaryCards();
  renderRankingTable();
  renderCriteriaTable();
  setupEventListeners();

  // Set default active card ke peringkat 1
  selectDestination(TOURISM_DESTINATIONS[0].code, false);

  // Collapse legend by default on narrow mobile screens
  if (window.innerWidth < 640) {
    toggleLegend(false);
  }
}

// 1. Inisialisasi Peta & Layer ArcGIS (Esri Leaflet)
function initMap() {
  const BOGOR_CENTER = [-6.665, 106.820];
  const DEFAULT_ZOOM = 11;

  map = L.map("map", {
    center: BOGOR_CENTER,
    zoom: DEFAULT_ZOOM,
    zoomControl: false
  });

  L.control.zoom({ position: "bottomleft" }).addTo(map);

  // === BASEMAPS RESMI ESRI ARCGIS ===
  const arcgisTopographic = L.esri.basemapLayer("Topographic");
  const arcgisStreets = L.esri.basemapLayer("Streets");

  const arcgisImagery = L.layerGroup([
    L.esri.basemapLayer("Imagery"),
    L.esri.basemapLayer("ImageryLabels")
  ]);

  const arcgisDarkGray = L.layerGroup([
    L.esri.basemapLayer("DarkGray"),
    L.esri.basemapLayer("DarkGrayLabels")
  ]);

  arcgisTopographic.addTo(map);

  baseMaps = {
    topographic: arcgisTopographic,
    imagery: arcgisImagery,
    streets: arcgisStreets,
    darkgray: arcgisDarkGray
  };

  // === OVERLAY LAYERS (FITUR SPASIAL ARCGIS) ===
  markersGroup = L.layerGroup().addTo(map);
  buffersGroup = L.layerGroup().addTo(map);
  corridorsGroup = L.layerGroup().addTo(map);

  overlayMaps = {
    markers: markersGroup,
    buffers: buffersGroup,
    corridors: corridorsGroup
  };

  renderMarkers();
  renderSpatialBuffers();
  renderCorridors();

  L.control.scale({ imperial: false, position: "bottomleft" }).addTo(map);

  window.addEventListener("resize", () => {
    if (map && dashboardInitialized) {
      map.invalidateSize();
    }
  });
}

// 2. Render Markers Destinasi dengan Custom Icon
function renderMarkers() {
  markersGroup.clearLayers();

  TOURISM_DESTINATIONS.forEach((item) => {
    if (currentFilter !== "all" && item.category !== currentFilter) {
      return;
    }

    const pinClass = item.category === "Prioritas I"
      ? "pin-p1"
      : item.category === "Prioritas II"
      ? "pin-p2"
      : "pin-p3";

    const customIcon = L.divIcon({
      className: "custom-marker-wrapper",
      html: `<div class="custom-pin ${pinClass}" title="${item.name}">${item.rank}</div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
      popupAnchor: [0, -20]
    });

    const marker = L.marker([item.lat, item.lng], { icon: customIcon });

    const popupContent = `
      <div class="arcgis-popup-header">
        <div class="flex items-center justify-between text-xs gap-2">
          <span class="font-semibold text-slate-300">#${item.rank} • ${item.code}</span>
          <span class="px-2 py-0.5 rounded text-[11px] font-bold ${
            item.category === "Prioritas I" ? "bg-emerald-600 text-white" : item.category === "Prioritas II" ? "bg-amber-600 text-white" : "bg-rose-600 text-white"
          }">${item.category}</span>
        </div>
        <h4 class="font-heading font-bold text-sm text-white mt-1 leading-snug">${item.name}</h4>
      </div>
      <div class="arcgis-popup-body">
        <p class="text-xs text-slate-500 mb-2"><i class="fas fa-map-marker-alt text-[#FF4FA3] mr-1"></i>${item.district}</p>
        <div class="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2 rounded border border-slate-200 mb-2">
          <div><span class="text-slate-500">Skor AHP:</span> <b class="text-[#10182D]">${item.score}</b></div>
          <div><span class="text-slate-500">Elevasi:</span> <b class="text-slate-700">${item.elevation}</b></div>
          <div><span class="text-slate-500">Daya Tarik:</span> <b>${item.scores.K1}/5</b></div>
          <div><span class="text-slate-500">Akses:</span> <b>${item.scores.K2}/5</b></div>
        </div>
        <p class="text-xs text-slate-700 line-clamp-2 mb-3">${item.description}</p>
        <button type="button" onclick="selectDestination('${item.code}', true)" class="w-full text-center text-xs bg-[#192440] hover:bg-[#10182D] text-white font-medium py-1.5 px-3 rounded shadow-sm transition">
          <i class="fas fa-info-circle mr-1"></i> Tampilkan Rincian Lengkap
        </button>
      </div>
    `;

    marker.bindPopup(popupContent, { minWidth: 260 });
    marker.on("click", function () {
      selectDestination(item.code, false);
    });

    marker._destinationCode = item.code;
    markersGroup.addLayer(marker);
  });
}

// 3. Render Buffer Spasial Jangkauan (ArcGIS Spatial Proximity Analysis)
function renderSpatialBuffers() {
  buffersGroup.clearLayers();

  TOURISM_DESTINATIONS.forEach((item) => {
    L.circle([item.lat, item.lng], {
      radius: 3000,
      color: item.category === "Prioritas I" ? "#10b981" : item.category === "Prioritas II" ? "#f59e0b" : "#ef4444",
      weight: 1.5,
      dashArray: "4, 4",
      fillColor: item.category === "Prioritas I" ? "#10b981" : item.category === "Prioritas II" ? "#f59e0b" : "#ef4444",
      fillOpacity: 0.08
    }).bindTooltip(`Buffer Primer 3 km: ${item.name}`, { sticky: true }).addTo(buffersGroup);

    L.circle([item.lat, item.lng], {
      radius: 5000,
      color: "#94a3b8",
      weight: 1,
      dashArray: "6, 6",
      fillColor: "#cbd5e1",
      fillOpacity: 0.04
    }).bindTooltip(`Buffer Sekunder 5 km: ${item.name}`, { sticky: true }).addTo(buffersGroup);
  });
}

// 4. Render Poligon Koridor Spasial Kewilayahan Kabupaten Bogor
function renderCorridors() {
  corridorsGroup.clearLayers();

  SPATIAL_ZONES.forEach((zone) => {
    const polygon = L.polygon(zone.bounds, {
      color: zone.color,
      weight: 2,
      dashArray: "3, 3",
      fillColor: zone.color,
      fillOpacity: 0.12
    });

    polygon.bindTooltip(`<b>${zone.name}</b><br><span style="font-size:11px;">${zone.info}</span>`, {
      sticky: true,
      className: "shadow-md rounded text-xs"
    });

    corridorsGroup.addLayer(polygon);
  });
}

// 5. Render Kartu Statistik Ringkasan
function renderSummaryCards() {
  const total = TOURISM_DESTINATIONS.length;
  const p1 = TOURISM_DESTINATIONS.filter(d => d.category === "Prioritas I").length;
  const p2 = TOURISM_DESTINATIONS.filter(d => d.category === "Prioritas II").length;
  const p3 = TOURISM_DESTINATIONS.filter(d => d.category === "Prioritas III").length;

  document.getElementById("stat-total").innerText = total;
  document.getElementById("stat-p1").innerText = p1;
  document.getElementById("stat-p2").innerText = p2;
  document.getElementById("stat-p3").innerText = p3;
  document.getElementById("stat-cr").innerText = AHP_CONSISTENCY.CR + " (Valid)";
}

// 6. Render Tabel Peringkat AHP
function renderRankingTable() {
  const tbody = document.getElementById("ranking-table-body");
  tbody.innerHTML = "";

  TOURISM_DESTINATIONS.forEach((item) => {
    if (currentFilter !== "all" && item.category !== currentFilter) {
      return;
    }

    const tr = document.createElement("tr");
    tr.id = `row-${item.code}`;
    tr.className = "hover:bg-slate-50 cursor-pointer transition border-b border-slate-100 text-xs";
    if (item.code === activeMarkerCode) {
      tr.classList.add("tr-active");
    }
    tr.onclick = () => selectDestination(item.code, true);

    const badgeClass = item.category === "Prioritas I"
      ? "badge-p1"
      : item.category === "Prioritas II"
      ? "badge-p2"
      : "badge-p3";

    tr.innerHTML = `
      <td class="py-2.5 px-3 font-bold text-center text-slate-700">${item.rank}</td>
      <td class="py-2.5 px-3">
        <div class="font-semibold text-slate-900">${item.name}</div>
        <div class="text-[11px] text-slate-500">${item.district}</div>
      </td>
      <td class="py-2.5 px-3 text-center">
        <span class="px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${badgeClass}">${item.category}</span>
      </td>
      <td class="py-2.5 px-3 text-right font-mono font-bold text-[#10182D]">${item.score.toFixed(4)}</td>
      <td class="py-2.5 px-2 text-center">
        <button type="button" class="text-slate-400 hover:text-[#192440] transition" title="Lihat di Peta" aria-label="Sorot ${item.name} di peta">
          <i class="fas fa-crosshairs"></i>
        </button>
      </td>
    `;

    tbody.appendChild(tr);
  });
}

// 7. Render Tabel Bobot Kriteria AHP di Panel
function renderCriteriaTable() {
  const container = document.getElementById("criteria-weights-container");
  if (!container) return;

  let html = "";
  AHP_CRITERIA.forEach(c => {
    html += `
      <div class="bg-white p-2.5 rounded-lg border border-slate-200 text-xs">
        <div class="flex justify-between items-center mb-1.5">
          <span class="font-semibold text-slate-700">${c.name}</span>
          <span class="font-mono font-bold text-[#10182D] bg-slate-100 px-1.5 py-0.5 rounded">${c.percentage}</span>
        </div>
        <div class="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
          <div class="bg-[#192440] h-1.5 rounded-full" style="width: ${c.percentage}"></div>
        </div>
      </div>
    `;
  });
  container.innerHTML = html;
}

// 8. Pilih Destinasi & Sinkronisasi Tampilan
function selectDestination(code, panToMap = true) {
  const item = TOURISM_DESTINATIONS.find(d => d.code === code);
  if (!item) return;

  activeMarkerCode = code;

  document.querySelectorAll("#ranking-table-body tr").forEach(tr => {
    tr.classList.remove("tr-active");
  });
  const targetRow = document.getElementById(`row-${code}`);
  if (targetRow) {
    targetRow.classList.add("tr-active");
  }

  document.getElementById("detail-card-name").innerText = item.name;
  document.getElementById("detail-card-rank").innerText = `Peringkat #${item.rank} (${item.code})`;
  document.getElementById("detail-card-district").innerText = item.district;
  document.getElementById("detail-card-score").innerText = item.score.toFixed(4);
  document.getElementById("detail-card-corridor").innerText = item.corridor;
  document.getElementById("detail-card-elevation").innerText = item.elevation;
  document.getElementById("detail-card-desc").innerText = item.description;
  document.getElementById("detail-card-recommendation").innerText = item.recommendation;
  document.getElementById("detail-card-img").src = item.thumbnail;

  const badgeElem = document.getElementById("detail-card-badge");
  badgeElem.innerText = item.category;
  badgeElem.className = `px-2.5 py-0.5 rounded text-xs font-bold ${
    item.category === "Prioritas I" ? "badge-p1" : item.category === "Prioritas II" ? "badge-p2" : "badge-p3"
  }`;

  document.getElementById("score-k1").innerText = `${item.scores.K1} / 5`;
  document.getElementById("bar-k1").style.width = `${(item.scores.K1 / 5) * 100}%`;

  document.getElementById("score-k2").innerText = `${item.scores.K2} / 5`;
  document.getElementById("bar-k2").style.width = `${(item.scores.K2 / 5) * 100}%`;

  document.getElementById("score-k3").innerText = `${item.scores.K3} / 5`;
  document.getElementById("bar-k3").style.width = `${(item.scores.K3 / 5) * 100}%`;

  document.getElementById("score-k4").innerText = `${item.scores.K4} / 5`;
  document.getElementById("bar-k4").style.width = `${(item.scores.K4 / 5) * 100}%`;

  if (panToMap && map) {
    map.flyTo([item.lat, item.lng], 13, { duration: 1.0 });

    markersGroup.eachLayer(layer => {
      if (layer._destinationCode === code) {
        layer.openPopup();
      }
    });
  }
}

// 9. Filter Berdasarkan Kategori Prioritas + Sinkronisasi Peta & Detail
function filterPriority(category) {
  currentFilter = category;

  document.querySelectorAll(".btn-filter").forEach(btn => {
    btn.classList.remove("is-active");
  });
  const activeBtn = document.getElementById(`filter-btn-${category}`);
  if (activeBtn) {
    activeBtn.classList.add("is-active");
  }

  const matching = TOURISM_DESTINATIONS.filter(
    item => category === "all" || item.category === category
  );

  renderMarkers();

  // Preserve active selection if still visible; otherwise sync to first matching item
  const stillVisible = matching.some(item => item.code === activeMarkerCode);
  if (!stillVisible && matching.length > 0) {
    selectDestination(matching[0].code, false);
  }

  renderRankingTable();

  // Fly/zoom map to relevant destination markers
  if (map && matching.length > 0) {
    if (category === "all") {
      const bounds = L.latLngBounds(matching.map(d => [d.lat, d.lng]));
      map.flyToBounds(bounds, { padding: [50, 50], maxZoom: 11, duration: 0.9 });
    } else if (matching.length === 1) {
      map.flyTo([matching[0].lat, matching[0].lng], 13, { duration: 0.9 });
    } else {
      const bounds = L.latLngBounds(matching.map(d => [d.lat, d.lng]));
      map.flyToBounds(bounds, { padding: [60, 60], maxZoom: 13, duration: 0.9 });
    }
  }
}

// 10. Reset Zoom Peta ke Kabupaten Bogor
function resetMapView() {
  if (map) {
    map.flyTo([-6.665, 106.820], 11, { duration: 0.9 });
  }
}

// 11. Modal Manajemen AHP & Penjelasan Matematis
function openAHPModal() {
  document.getElementById("ahp-modal").classList.remove("hidden");
}

function closeAHPModal() {
  document.getElementById("ahp-modal").classList.add("hidden");
}

// 12. Pengaturan Layer Peta & Legenda
function toggleLayerPopover(forceState) {
  const btn = document.getElementById("layer-settings-btn");
  const popover = document.getElementById("layer-settings-popover");
  if (!btn || !popover) return;

  const isOpen = typeof forceState === "boolean" ? forceState : popover.classList.contains("is-closed");
  popover.classList.toggle("is-open", isOpen);
  popover.classList.toggle("is-closed", !isOpen);
  btn.setAttribute("aria-expanded", String(isOpen));
}

function toggleLegend(forceOpen) {
  const body = document.getElementById("legend-body");
  const chevron = document.getElementById("legend-chevron");
  if (!body || !chevron) return;

  const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : body.classList.contains("hidden");
  body.classList.toggle("hidden", !shouldOpen);
  chevron.style.transform = shouldOpen ? "rotate(0deg)" : "rotate(180deg)";
}

// 13. Popover Kredit Tim
function setCreditsPopover(open) {
  const trigger = document.getElementById("team-credits-trigger");
  const popover = document.getElementById("team-credits-popover");
  if (!trigger || !popover) return;

  popover.classList.toggle("is-open", open);
  popover.classList.toggle("is-closed", !open);
  trigger.setAttribute("aria-expanded", String(open));
}

// 14. Onboarding Tutorial (3 Langkah)
function maybeShowOnboardingTutorial() {
  try {
    if (localStorage.getItem(TUTORIAL_STORAGE_KEY) === "1") return;
  } catch (_) {
    // Ignore storage access errors
  }
  openOnboardingTutorial(0);
}

function openOnboardingTutorial(startStep = 0) {
  tutorialStep = startStep;
  const el = document.getElementById("onboarding-tutorial");
  if (!el) return;

  renderTutorialStep();
  el.classList.remove("hidden");

  const card = el.querySelector(".tutorial-card");
  if (card) {
    card.classList.remove("tutorial-animate-in");
    void card.offsetWidth;
    card.classList.add("tutorial-animate-in");
  }
}

function closeOnboardingTutorial(markCompleted = true) {
  const el = document.getElementById("onboarding-tutorial");
  if (el) {
    el.classList.add("hidden");
  }
  if (markCompleted) {
    try {
      localStorage.setItem(TUTORIAL_STORAGE_KEY, "1");
    } catch (_) {
      // Ignore storage access errors
    }
  }
}

function renderTutorialStep() {
  const stepData = TUTORIAL_STEPS[tutorialStep];
  if (!stepData) return;

  document.getElementById("tutorial-step-label").innerText = `Langkah ${tutorialStep + 1} dari ${TUTORIAL_STEPS.length}`;
  document.getElementById("tutorial-title").innerText = stepData.title;
  document.getElementById("tutorial-desc").innerText = stepData.desc;

  const prevBtn = document.getElementById("tutorial-prev-btn");
  const nextBtn = document.getElementById("tutorial-next-btn");

  prevBtn.classList.toggle("hidden", tutorialStep === 0);
  nextBtn.innerText = tutorialStep === TUTORIAL_STEPS.length - 1 ? "Selesai" : "Berikutnya";

  const dots = document.querySelectorAll("#tutorial-dots span");
  dots.forEach((dot, idx) => {
    if (idx === tutorialStep) {
      dot.className = "w-4 h-1.5 rounded-full bg-[#FF4FA3] transition-all";
    } else {
      dot.className = "w-1.5 h-1.5 rounded-full bg-white/25 transition-all";
    }
  });
}

// 15. Setup Event Listeners
function setupEventListeners() {
  // AHP Modal backdrop
  const modal = document.getElementById("ahp-modal");
  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) {
        closeAHPModal();
      }
    });
  }

  // Layer Settings Popover
  const layerBtn = document.getElementById("layer-settings-btn");
  const layerClose = document.getElementById("layer-settings-close");
  const layerPopover = document.getElementById("layer-settings-popover");

  if (layerBtn) {
    layerBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleLayerPopover();
    });
  }
  if (layerClose) {
    layerClose.addEventListener("click", () => toggleLayerPopover(false));
  }

  // Basemap radio switching
  document.querySelectorAll('input[name="basemap"]').forEach(radio => {
    radio.addEventListener("change", (e) => {
      const nextKey = e.target.value;
      if (!map || !baseMaps[nextKey] || nextKey === activeBasemapKey) return;
      if (baseMaps[activeBasemapKey] && map.hasLayer(baseMaps[activeBasemapKey])) {
        map.removeLayer(baseMaps[activeBasemapKey]);
      }
      baseMaps[nextKey].addTo(map);
      activeBasemapKey = nextKey;
    });
  });

  // Overlay checkbox toggling
  document.querySelectorAll('input[data-overlay]').forEach(checkbox => {
    checkbox.addEventListener("change", (e) => {
      const key = e.target.dataset.overlay;
      const layer = overlayMaps[key];
      if (!map || !layer) return;
      if (e.target.checked) {
        if (!map.hasLayer(layer)) map.addLayer(layer);
      } else {
        if (map.hasLayer(layer)) map.removeLayer(layer);
      }
    });
  });

  // Legend toggle
  const legendBtn = document.getElementById("legend-toggle-btn");
  if (legendBtn) {
    legendBtn.addEventListener("click", () => toggleLegend());
  }

  // Team Credits Popover (hover + click + keyboard)
  const creditsWrapper = document.getElementById("team-credits-wrapper");
  const creditsTrigger = document.getElementById("team-credits-trigger");
  let creditsPinned = false;
  if (creditsWrapper && creditsTrigger) {
    creditsWrapper.addEventListener("mouseenter", () => {
      setCreditsPopover(true);
    });
    creditsWrapper.addEventListener("mouseleave", () => {
      if (!creditsPinned) {
        setCreditsPopover(false);
      }
    });
    creditsTrigger.addEventListener("click", (e) => {
      e.stopPropagation();
      creditsPinned = !creditsPinned;
      setCreditsPopover(creditsPinned);
    });
  }

  // Tutorial buttons
  const openTutBtn = document.getElementById("open-tutorial-btn");
  const skipTutBtn = document.getElementById("tutorial-skip-btn");
  const prevTutBtn = document.getElementById("tutorial-prev-btn");
  const nextTutBtn = document.getElementById("tutorial-next-btn");

  if (openTutBtn) openTutBtn.addEventListener("click", () => openOnboardingTutorial(0));
  if (skipTutBtn) skipTutBtn.addEventListener("click", () => closeOnboardingTutorial(true));
  if (prevTutBtn) {
    prevTutBtn.addEventListener("click", () => {
      if (tutorialStep > 0) {
        tutorialStep--;
        renderTutorialStep();
      }
    });
  }
  if (nextTutBtn) {
    nextTutBtn.addEventListener("click", () => {
      if (tutorialStep < TUTORIAL_STEPS.length - 1) {
        tutorialStep++;
        renderTutorialStep();
      } else {
        closeOnboardingTutorial(true);
      }
    });
  }

  // Close popovers / modals on outside click & Escape
  document.addEventListener("click", (e) => {
    if (layerPopover && layerBtn && !layerPopover.contains(e.target) && !layerBtn.contains(e.target)) {
      toggleLayerPopover(false);
    }
    if (creditsWrapper && !creditsWrapper.contains(e.target)) {
      creditsPinned = false;
      setCreditsPopover(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      toggleLayerPopover(false);
      creditsPinned = false;
      setCreditsPopover(false);
      closeAHPModal();
    }
  });
}
