/* ============================================================================
   ServTV — Cinema 8K UHD Module (Badge + Home Rail + Quick Filters)
   يضيف شارة 8K UHD الذهبية المميزة + صف «سينما 8K الحصرية» في الرئيسية
   + فلتر 8K في التصنيفات والبحث — بدون تعديل الكود الأساسي لـ index.html.
   ============================================================================ */
(function () {
  if (window._serv8kModuleLoaded) return;
  window._serv8kModuleLoaded = true;

  /* 1. حقن تنسيقات شارة 8K UHD الملكية وصف سينما 8K */
  if (!document.getElementById("serv-8k-styles")) {
    const st = document.createElement("style");
    st.id = "serv-8k-styles";
    st.textContent = `
      .q-8k {
        background: linear-gradient(135deg, #fff3c4 0%, #f5c84c 42%, #10b981 100%) !important;
        color: #07130d !important;
        border: 1px solid rgba(255, 243, 196, 0.85) !important;
        box-shadow: 0 4px 14px rgba(245, 200, 76, 0.45), 0 0 10px rgba(16, 185, 129, 0.35) !important;
        font-weight: 900 !important;
        letter-spacing: 0.4px;
      }
      .badge-8k-hero {
        background: linear-gradient(135deg, #fff3c4 0%, #f5c84c 45%, #10b981 100%) !important;
        color: #06140d !important;
        box-shadow: 0 4px 16px rgba(245, 200, 76, 0.5) !important;
      }
      #cinema8kSection .rail-title::before {
        background: linear-gradient(to bottom, #fff3c4, #f5c84c, #10b981) !important;
        box-shadow: 0 0 12px rgba(245, 200, 76, 0.55) !important;
      }
      .q-tab-8k {
        background: linear-gradient(135deg, rgba(245, 200, 76, 0.2), rgba(16, 185, 129, 0.18)) !important;
        border-color: rgba(245, 200, 76, 0.55) !important;
        color: #fde68a !important;
      }
      .q-tab-8k.active {
        background: linear-gradient(135deg, #d97706, #f5c84c) !important;
        color: #161002 !important;
        border-color: #fff3c4 !important;
      }
      html[data-theme="light"] .q-tab-8k {
        background: #fef3c7 !important;
        color: #92400e !important;
        border-color: #d97706 !important;
      }
      html[data-theme="light"] .q-tab-8k.active {
        background: linear-gradient(135deg, #b45309, #d97706) !important;
        color: #ffffff !important;
      }
    `;
    document.head.appendChild(st);
  }

  /* 2. دالة التحقق من وجود جودة 8K في العنوان أو التصنيف */
  function is8KText(str) {
    const t = String(str || "").toUpperCase();
    return /\b8K\b|8K\s*UHD|4320P?|8K\s*HDR|\[8K\]|\(8K\)|٨ك|8ك/i.test(t) || t.includes("8K");
  }

  function is8KItem(item) {
    if (!item) return false;
    return Boolean(item._is8k || is8KText(item.title) || is8KText(item.category_name));
  }

  /* 3. ترقية detectQualityInfo لتمييز 8K UHD قبل 4K UHD */
  const _origDetectQuality = window.detectQualityInfo;
  if (typeof _origDetectQuality === "function") {
    window.detectQualityInfo = function (item) {
      const base = _origDetectQuality(item) || { qual: "", cls: "q-fhd", lang: "" };
      if (is8KItem(item)) {
        return { qual: "8K UHD", cls: "q-8k", lang: base.lang };
      }
      return base;
    };
  }

  /* 4. حالة مكتبة 8K مع الجلب التلقائي من تصنيفات السيرفر */
  if (window.xtState) {
    window.xtState.movies8k = window.xtState.movies8k || [];
    window.xtState.loaded8k = Boolean(window.xtState.loaded8k);
    window.xtState.loading8k = false;
  }

  const SNAP_8K_KEY = "servtv_8k_snap_v1";

  function restore8kSnap() {
    try {
      const snap = JSON.parse(localStorage.getItem(SNAP_8K_KEY) || "null");
      if (!snap || !snap.ts || Date.now() - snap.ts > 6 * 60 * 60 * 1000) return false;
      if (Array.isArray(snap.items) && snap.items.length && window.xtState) {
        window.xtState.movies8k = snap.items.map(x => ({ ...x, _is8k: true }));
        window.xtState.loaded8k = true;
        return true;
      }
    } catch (_) {}
    return false;
  }

  function save8kSnap(items) {
    try {
      localStorage.setItem(SNAP_8K_KEY, JSON.stringify({
        ts: Date.now(),
        items: (items || []).slice(0, 40)
      }));
    } catch (_) {}
  }

  function collectLocal8kItems() {
    const xt = window.xtState || {};
    const fc = window._fullCatalog || {};
    const st = window.store || {};
    const pool = [
      ...(xt.movies8k || []),
      ...(xt.sampleMovies || []),
      ...(xt.sampleSeries || []),
      ...(fc.loaded ? (fc.movies || []) : []),
      ...(fc.loaded ? (fc.series || []) : []),
      ...(st.featured || [])
    ];
    const out = [];
    const seen = new Set();
    for (let i = 0; i < pool.length; i++) {
      const it = pool[i];
      if (!it || !it.title || it.type === "بث مباشر") continue;
      if (!is8KItem(it)) continue;
      const key = `${it.type || ""}|${it.title}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(it._is8k ? it : { ...it, _is8k: true });
    }
    return out;
  }

  async function ensure8kLibraryLoaded(force) {
    const xt = window.xtState;
    const pr = window.prefs;
    if (!xt || !pr || !pr.xtream || !pr.xtream.url) return;
    if (xt.loading8k) return;
    if (!force && xt.loaded8k && xt.movies8k.length) return;
    if (!force && restore8kSnap()) {
      renderCinema8kRail();
      return;
    }

    xt.loading8k = true;
    try {
      if (typeof window.xtreamFetch !== "function") return;
      if (!xt.vodCats.length) {
        const vc = await window.xtreamFetch("get_vod_categories").catch(() => []);
        if (Array.isArray(vc) && vc.length) xt.vodCats = vc;
      }

      const cats8k = (xt.vodCats || []).filter(c => is8KText(c.category_name || c.name || "")).slice(0, 3);
      const serCats8k = (xt.seriesCats || []).filter(c => is8KText(c.category_name || c.name || "")).slice(0, 2);

      let found = [];
      if (cats8k.length) {
        const groups = await Promise.all(
          cats8k.map(c => window.xtreamFetch("get_vod_streams", `&category_id=${encodeURIComponent(c.category_id)}`).catch(() => []))
        );
        groups.forEach(arr => {
          if (!Array.isArray(arr)) return;
          arr.slice(0, 40).forEach(raw => {
            const mapped = typeof window.mapXtreamVod === "function" ? window.mapXtreamVod(raw) : null;
            if (mapped && mapped.title) {
              mapped._is8k = true;
              found.push(mapped);
            }
          });
        });
      }

      if (serCats8k.length) {
        const sGroups = await Promise.all(
          serCats8k.map(c => window.xtreamFetch("get_series", `&category_id=${encodeURIComponent(c.category_id)}`).catch(() => []))
        );
        sGroups.forEach(arr => {
          if (!Array.isArray(arr)) return;
          arr.slice(0, 20).forEach(raw => {
            const mapped = typeof window.mapXtreamSeries === "function" ? window.mapXtreamSeries(raw) : null;
            if (mapped && mapped.title) {
              mapped._is8k = true;
              found.push(mapped);
            }
          });
        });
      }

      // إذا لم يوجد تصنيف باسم 8K، يفحص أول قائمة أفلام السيرفر بحثاً عن كلمة 8K في العناوين
      if (!found.length) {
        const allVod = await window.xtreamFetch("get_vod_streams").catch(() => []);
        if (Array.isArray(allVod)) {
          for (let i = 0; i < allVod.length; i++) {
            if (is8KText(allVod[i]?.name)) {
              const mapped = typeof window.mapXtreamVod === "function" ? window.mapXtreamVod(allVod[i]) : null;
              if (mapped) {
                mapped._is8k = true;
                found.push(mapped);
                if (found.length >= 36) break;
              }
            }
          }
        }
      }

      const seen = new Set();
      xt.movies8k = found.filter(it => {
        if (!it || !it.title || seen.has(it.title)) return false;
        seen.add(it.title);
        return true;
      });
      xt.loaded8k = true;
      if (xt.movies8k.length) save8kSnap(xt.movies8k);
    } catch (_) {
    } finally {
      xt.loading8k = false;
      renderCinema8kRail();
    }
  }

  /* 5. عرض صف «سينما 8K الحصرية» في الرئيسية + زر فتح كل أعمال 8K */
  window.openAll8kCatalog = async function () {
    if (typeof window.triggerHaptic === "function") window.triggerHaptic("light");
    if (!window.prefs || !window.prefs.xtream) {
      if (typeof window.openActivationPrompt === "function") window.openActivationPrompt();
      return;
    }
    if (typeof window.openCategorySheetShell === "function") {
      window.openCategorySheetShell("✨ سينما 8K UHD الحصرية", "جاري جلب أفلام 8K...");
    }
    await ensure8kLibraryLoaded(false);
    const items = collectLocal8kItems();
    if (typeof window.populateCategorySheet === "function") {
      window.populateCategorySheet("✨ سينما 8K UHD الحصرية", items);
    }
  };

  function renderCinema8kRail() {
    const top10Sec = document.getElementById("top10Section");
    if (!top10Sec) return;

    let sec = document.getElementById("cinema8kSection");
    if (!sec) {
      sec = document.createElement("div");
      sec.className = "rail";
      sec.id = "cinema8kSection";
      sec.innerHTML = `
        <div class="rail-head">
          <div class="rail-title">✨ سينما 8K UHD الحصرية</div>
          <div class="rail-more" onclick="openAll8kCatalog()">عرض الكل ›</div>
        </div>
        <div class="h-scroll" id="homeCinema8kRow"></div>
      `;
      top10Sec.parentNode.insertBefore(sec, top10Sec);
    }

    // إخفاء الصف مؤقتاً إذا كان وضع الأطفال مفعلاً ولم تتوفر أعمال أطفال 8K
    const kidsBanner = document.getElementById("v3KidsModeBanner");
    const items = collectLocal8kItems();
    if (!items.length || (kidsBanner && !items.some(i => /ديزني|كرتون|اطفال|انميشن|disney|kids|pixar/i.test(i.title || "")))) {
      sec.style.display = "none";
      return;
    }

    const row = document.getElementById("homeCinema8kRow");
    if (!row || typeof window.cardHtml !== "function") return;
    sec.style.display = "block";
    row.innerHTML = items.slice(0, 20).map((it, i) =>
      window.cardHtml(it, "سينما 8K", { delay: Math.min(i * 0.03, 0.3) })
    ).join("");
  }

  /* 6. إضافة زر «✨ 8K» في شريط الرئيسية السريع + تبويب الأفلام + فلتر الجودة */
  function inject8kQuickButtons() {
    // زر سريع في الرئيسية
    const homeTabs = document.querySelector("#page-home .quick-tabs");
    if (homeTabs && !document.getElementById("homeQuick8kBtn")) {
      const btn = document.createElement("button");
      btn.id = "homeQuick8kBtn";
      btn.className = "q-tab q-tab-8k";
      btn.textContent = "✨ أفلام 8K";
      btn.setAttribute("onclick", "openAll8kCatalog()");
      const firstBtn = homeTabs.children[1] || null;
      homeTabs.insertBefore(btn, firstBtn);
    }

    // زر فلتر 8K داخل تبويب الأفلام بجانب 4K
    const movieTabs = document.querySelector("#page-movies .quick-tabs");
    if (movieTabs && !document.getElementById("moviePreset8kBtn")) {
      const btn = document.createElement("button");
      btn.id = "moviePreset8kBtn";
      btn.className = "q-tab q-tab-8k";
      btn.textContent = "8K UHD";
      btn.setAttribute("onclick", "setCatPreset('movie', '8k', this)");
      movieTabs.appendChild(btn);
    }
  }

  function ensure8kFilterOption() {
    const sel = document.getElementById("catQualSel");
    if (!sel || sel.querySelector('option[value="8k"]')) return;
    const opt = document.createElement("option");
    opt.value = "8k";
    opt.textContent = "8K UHD";
    if (sel.children.length > 1) sel.insertBefore(opt, sel.children[1]);
    else sel.appendChild(opt);
  }

  /* 7. دعم فلتر "8k" داخل نافذة تصفح التصنيف */
  const _origSetCatQual = window.setCatQualFilter;
  if (typeof _origSetCatQual === "function") {
    window.setCatQualFilter = function (v) {
      if (v === "8k") {
        window._catFilterQual = "8k";
        const q = typeof window.normalizeArabic === "function"
          ? window.normalizeArabic(document.getElementById("catSheetSearch")?.value || "")
          : "";
        window._catSheetFiltered = (window._catSheetAll || []).filter(it => {
          if (!it || !is8KItem(it)) return false;
          if (q && typeof window.normalizeArabic === "function" && !window.normalizeArabic(it.title || "").includes(q)) return false;
          return true;
        });
        window._catSheetRenderCount = 60;
        const cntEl = document.getElementById("catSheetCount");
        if (cntEl) cntEl.textContent = `${window._catSheetFiltered.length} عمل 8K`;
        if (typeof window.renderCategorySheetItems === "function") window.renderCategorySheetItems();
        return;
      }
      return _origSetCatQual.apply(this, arguments);
    };
  }

  const _origPopulateSheet8k = window.populateCategorySheet;
  if (typeof _origPopulateSheet8k === "function") {
    window.populateCategorySheet = function () {
      const out = _origPopulateSheet8k.apply(this, arguments);
      ensure8kFilterOption();
      return out;
    };
  }

  /* 8. تمييز شارة 8K في الهيرو وصفحة التفاصيل */
  const _origRenderHero8k = window.renderHero;
  if (typeof _origRenderHero8k === "function") {
    window.renderHero = function () {
      const out = _origRenderHero8k.apply(this, arguments);
      const pill = document.getElementById("heroQualPill");
      if (pill) {
        pill.classList.toggle("badge-8k-hero", (pill.textContent || "").includes("8K"));
      }
      return out;
    };
  }

  const _origOpenDetails8k = window.openDetailsView;
  if (typeof _origOpenDetails8k === "function") {
    window.openDetailsView = async function () {
      const out = await _origOpenDetails8k.apply(this, arguments);
      const qBadge = document.getElementById("detQualBadge");
      if (qBadge) {
        qBadge.classList.toggle("badge-8k-hero", (qBadge.textContent || "").includes("8K"));
      }
      return out;
    };
  }

  /* 9. الربط مع renderHome و loadXtreamLibrary */
  const _origRenderHome8k = window.renderHome;
  if (typeof _origRenderHome8k === "function") {
    window.renderHome = function () {
      const out = _origRenderHome8k.apply(this, arguments);
      inject8kQuickButtons();
      renderCinema8kRail();
      return out;
    };
  }

  const _origLoadXtream8k = window.loadXtreamLibrary;
  if (typeof _origLoadXtream8k === "function") {
    window.loadXtreamLibrary = async function () {
      const res = await _origLoadXtream8k.apply(this, arguments);
      ensure8kLibraryLoaded(true);
      return res;
    };
  }

  /* التشغيل الفوري */
  inject8kQuickButtons();
  ensure8kFilterOption();
  renderCinema8kRail();
  ensure8kLibraryLoaded(false);
})();
