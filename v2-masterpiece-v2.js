/* ============================================================================
   ServTV V2 Masterpiece (v2) — Brand Logo + Clean Account + iOS Settings
   + Real Daily Football Matches (Saudi Pro League, AFC, Major Leagues)
   + Saudi Clubs Match Center + 4 Luxury Themes
   ============================================================================ */
(function () {
  if (window._servV2MasterpieceLoaded) return;
  window._servV2MasterpieceLoaded = true;

  const SERV_LOGO_PATH = "./logo.png";

  const safePrefs = (typeof prefs !== "undefined" && prefs) ? prefs : (window.prefs = {});
  const safeStore = (typeof store !== "undefined" && store) ? store : (window.store = {});

  if (typeof safePrefs.favSaudiClub !== "string") safePrefs.favSaudiClub = "all";
  if (!Array.isArray(safePrefs.matchReminders)) safePrefs.matchReminders = [];

  function _savePrefs() {
    if (typeof savePrefs === "function") {
      try { savePrefs(); } catch (_) {}
    }
  }

  function _toast(msg) {
    if (typeof showToast === "function") {
      try { showToast(msg); } catch (_) {}
    }
  }

  function _haptic(type) {
    if (typeof triggerHaptic === "function") {
      try { triggerHaptic(type); } catch (_) {}
    }
  }

  function _esc(str) {
    if (typeof escHtml === "function") return escHtml(String(str == null ? "" : str));
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function _normAr(str) {
    if (typeof normalizeArabic === "function") return normalizeArabic(String(str || ""));
    return String(str || "")
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .trim();
  }

  const SAUDI_CLUBS = [
    { id: "all", name: "الكل", color: "#10b981", glow: "rgba(16, 185, 129, 0.26)", keys: [] },
    { id: "hilal", name: "الهلال", color: "#2563eb", glow: "rgba(37, 99, 235, 0.34)", keys: ["الهلال", "هلال", "hilal", "al hilal", "al-hilal"] },
    { id: "nassr", name: "النصر", color: "#eab308", glow: "rgba(234, 179, 8, 0.32)", keys: ["النصر", "نصر", "nassr", "nasr", "al nassr", "al-nassr"] },
    { id: "ittihad", name: "الاتحاد", color: "#d97706", glow: "rgba(217, 119, 6, 0.34)", keys: ["الاتحاد", "اتحاد", "ittihad", "al ittihad", "al-ittihad"] },
    { id: "ahli", name: "الأهلي", color: "#059669", glow: "rgba(5, 150, 105, 0.36)", keys: ["الاهلي", "اهلي", "ahli", "al ahli", "al-ahli"] },
    { id: "shabab", name: "الشباب", color: "#94a3b8", glow: "rgba(148, 163, 184, 0.28)", keys: ["الشباب", "شباب", "shabab", "al shabab", "al-shabab"] },
    { id: "qadsiah", name: "القادسية", color: "#dc2626", glow: "rgba(220, 38, 38, 0.32)", keys: ["القادسيه", "قادسيه", "qadsiah", "qadisiyah", "al qadsiah", "al-qadsiah"] }
  ];

  const SAUDI_LEAGUE_KEYS = ["ssc", "ثمني", "ثماني", "thmanyah", "روشن", "السعودي", "دوري روشن", "كاس الملك", "khas", "ksa sport", "saudi"];

  /* ================= 1. تثبيت شعار SERV الجديد (النخلة الذهبية) في كل مكان ================= */
  function applyNewServLogoEverywhere() {
    const fallbackUrl = (safeStore.logo_url && safeStore.logo_url.startsWith("http")) ? safeStore.logo_url : "";
    const logoImgTag = `<img src="${SERV_LOGO_PATH}" alt="SERV" onerror="if('${fallbackUrl}'){this.onerror=null;this.src='${fallbackUrl}';}else{this.parentElement.textContent='SERV';}">`;

    ["headerLogo", "lockLogo", "splashLogo", "v2VipCrest"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = logoImgTag;
    });

    const fav = document.getElementById("siteFavicon");
    const touch = document.getElementById("appleTouchIcon");
    if (fav) fav.href = SERV_LOGO_PATH;
    if (touch) touch.href = SERV_LOGO_PATH;
  }

  const _origApplyBrandingV2 = window.applyBranding;
  if (typeof _origApplyBrandingV2 === "function") {
    window.applyBranding = function () {
      _origApplyBrandingV2.apply(this, arguments);
      applyNewServLogoEverywhere();
    };
  }

  /* ================= 2. دعم الهويات البصرية الأربعة (+ الفاتح) ================= */
  const _origApplyThemeV2 = window.applyTheme;
  window.applyTheme = function () {
    const t = safePrefs.theme || "serv";
    document.documentElement.setAttribute("data-theme", t);
    if (typeof _origApplyThemeV2 === "function") {
      try { _origApplyThemeV2.apply(this, arguments); } catch (_) {}
    }
    document.querySelectorAll(".v2-theme-pill").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.theme === t);
    });
  };

  /* ================= 3. تنظيف شاشة «حسابي» + بناء شاشة «الإعدادات» المستقلة ================= */
  function organizeCleanAccountPage() {
    const accPage = document.getElementById("page-account");
    if (!accPage) return;

    if (!document.getElementById("v2AccHeader")) {
      const oldH2 = accPage.querySelector(":scope > h2");
      const head = document.createElement("div");
      head.id = "v2AccHeader";
      head.className = "v2-acc-header";
      head.innerHTML = `
        <h2>حسابي</h2>
        <button class="v2-settings-trigger" onclick="openServSettingsScreen()">
          <svg class="ic ic-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>
          <span>الإعدادات</span>
        </button>
      `;
      if (oldH2) {
        oldH2.replaceWith(head);
      } else {
        accPage.insertBefore(head, accPage.firstChild);
      }
    }

    const vipCard = accPage.querySelector(".vip-member-card");
    if (vipCard && !document.getElementById("v2VipCrest")) {
      const topFlex = vipCard.querySelector(":scope > div:first-child");
      if (topFlex) {
        const crest = document.createElement("div");
        crest.id = "v2VipCrest";
        crest.className = "v2-vip-crest";
        topFlex.insertBefore(crest, topFlex.firstChild);
      }
    }

    if (vipCard && !document.getElementById("v2AccStats")) {
      const stats = document.createElement("div");
      stats.id = "v2AccStats";
      stats.className = "v2-acc-stats";
      stats.innerHTML = `
        <div class="v2-stat-tile" onclick="openListModal('قائمتي المفضلة', prefs.favorites)">
          <span class="v2-stat-num" id="v2StatFavs">0</span>
          <span class="v2-stat-name">قائمتي</span>
        </div>
        <div class="v2-stat-tile" onclick="openListModal('سجل المشاهدة', prefs.history)">
          <span class="v2-stat-num" id="v2StatHist">0</span>
          <span class="v2-stat-name">السجل</span>
        </div>
        <div class="v2-stat-tile" onclick="switchPage('matches')">
          <span class="v2-stat-num" id="v2StatPins">0</span>
          <span class="v2-stat-name">المثبتة</span>
        </div>
      `;
      vipCard.parentNode.insertBefore(stats, vipCard.nextSibling);
    }

    const hideIds = [
      "accParentalRow",
      "accTmdbRow",
      "accBackupFavRow",
      "accShareAppRow",
      "accFaqRow",
      "perfToggleWrap"
    ];
    hideIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.add("v2-moved-to-settings");
    });

    accPage.querySelectorAll(".menu-row").forEach(row => {
      const oc = row.getAttribute("onclick") || "";
      if (oc.includes("openListModal(") || oc.includes("clearData(")) {
        row.classList.add("v2-moved-to-settings");
      }
    });

    const seg4 = accPage.querySelector(".seg-4");
    if (seg4) {
      seg4.classList.add("v2-moved-to-settings");
      if (seg4.previousElementSibling && seg4.previousElementSibling.tagName === "P") {
        seg4.previousElementSibling.classList.add("v2-moved-to-settings");
      }
    }
    const menuLists = accPage.querySelectorAll(".menu-list");
    if (menuLists.length > 1) {
      menuLists[menuLists.length - 1].classList.add("v2-moved-to-settings");
    }

    updateV2AccountStats();
    applyNewServLogoEverywhere();
  }

  function updateV2AccountStats() {
    const f = document.getElementById("v2StatFavs");
    const h = document.getElementById("v2StatHist");
    const p = document.getElementById("v2StatPins");
    if (f) f.textContent = String((safePrefs.favorites || []).length);
    if (h) h.textContent = String((safePrefs.history || []).length);
    if (p) p.textContent = String((safePrefs.pinnedSports || []).length);
  }

  /* ================= 4. شاشة الإعدادات الكاملة بأسلوب iOS ================= */
  function ensureSettingsScreenDOM() {
    if (document.getElementById("servSettingsScreen")) return;
    const scr = document.createElement("div");
    scr.id = "servSettingsScreen";
    scr.className = "v2-settings-screen";
    scr.innerHTML = `
      <div class="v2-set-header">
        <h3>الإعدادات</h3>
        <button class="v2-set-back" onclick="closeServSettingsScreen()">
          <span>رجوع</span>
          <svg class="ic ic-sm" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>

      <div class="v2-set-body">
        <div class="v2-set-group-title">المظهر والأداء</div>
        <div class="v2-set-card">
          <div class="v2-themes-grid">
            <div class="v2-theme-pill" data-theme="serv" onclick="setTheme('serv')">
              <span class="v2-theme-swatch" style="background:linear-gradient(135deg,#064e3b,#e8c568);"></span>
              <span>زمرد سيرف الملكي</span>
            </div>
            <div class="v2-theme-pill" data-theme="obsidian" onclick="setTheme('obsidian')">
              <span class="v2-theme-swatch" style="background:linear-gradient(135deg,#050508,#334155);"></span>
              <span>أوبسيديان سينما</span>
            </div>
            <div class="v2-theme-pill" data-theme="gold" onclick="setTheme('gold')">
              <span class="v2-theme-swatch" style="background:linear-gradient(135deg,#451a03,#f5d061);"></span>
              <span>ذهب ليلي VIP</span>
            </div>
            <div class="v2-theme-pill" data-theme="vision" onclick="setTheme('vision')">
              <span class="v2-theme-swatch" style="background:linear-gradient(135deg,#0f172a,#38bdf8);"></span>
              <span>كريستال Vision</span>
            </div>
            <div class="v2-theme-pill" data-theme="light" style="grid-column:span 2;" onclick="setTheme('light')">
              <span class="v2-theme-swatch" style="background:linear-gradient(135deg,#ecfdf5,#059669);"></span>
              <span>الوضع الفاتح (نهاري)</span>
            </div>
          </div>

          <div class="v2-set-row" onclick="toggleReduceMotionPref(); syncSettingsScreenState();">
            <div class="v2-set-row-main">
              <div class="v2-set-ico">⚡</div>
              <div class="v2-set-txt">
                <strong>وضع الأداء وتقليل الحركة</strong>
                <span id="v2SetMotionDesc">جميع الحركات والتأثيرات مفعّلة</span>
              </div>
            </div>
            <div class="perf-switch" id="v2SetMotionSwitch"></div>
          </div>
        </div>

        <div class="v2-set-group-title">البث والمشغّل</div>
        <div class="v2-set-card">
          <div class="v2-set-row" onclick="v2ToggleGroupQualitiesFromSettings()">
            <div class="v2-set-row-main">
              <div class="v2-set-ico">📡</div>
              <div class="v2-set-txt">
                <strong>دمج جودات القنوات تلقائياً</strong>
                <span>جمع 4K و FHD و HD داخل بطاقة قناة واحدة</span>
              </div>
            </div>
            <div class="perf-switch" id="v2SetQualSwitch"></div>
          </div>

          <div class="v2-set-row" onclick="v2RefreshFullCatalogFromSettings()">
            <div class="v2-set-row-main">
              <div class="v2-set-ico gold">🔎</div>
              <div class="v2-set-txt">
                <strong>تحديث فهرس البحث الشامل</strong>
                <span>إعادة جلب كامل أفلام ومسلسلات وقنوات السيرفر</span>
              </div>
            </div>
            <span class="v2-set-val">تحديث ›</span>
          </div>
        </div>

        <div class="v2-set-group-title">الخصوصية والمكتبة</div>
        <div class="v2-set-card">
          <div class="v2-set-row" onclick="openParentalSettings()">
            <div class="v2-set-row-main">
              <div class="v2-set-ico">🔒</div>
              <div class="v2-set-txt">
                <strong>الرقابة الأبوية (قفل PIN)</strong>
                <span>قفل التصنيفات الحساسة برقم سري</span>
              </div>
            </div>
            <span class="v2-set-val" id="v2SetParentalVal">معطّلة ›</span>
          </div>

          <div class="v2-set-row" onclick="openTmdbConfigModal()">
            <div class="v2-set-row-main">
              <div class="v2-set-ico gold">🎬</div>
              <div class="v2-set-txt">
                <strong>ربط TMDB باللغة العربية</strong>
                <span>القصص والشعارات الشفافة وطاقم التمثيل</span>
              </div>
            </div>
            <span class="v2-set-val" id="v2SetTmdbVal">إعداد ›</span>
          </div>

          <div class="v2-set-row" onclick="openFavoritesBackupModal()">
            <div class="v2-set-row-main">
              <div class="v2-set-ico">💾</div>
              <div class="v2-set-txt">
                <strong>النسخ الاحتياطي للمفضلة والمثبتة</strong>
                <span>تصدير أو استيراد بياناتك عند تغيير الجهاز</span>
              </div>
            </div>
            <span class="v2-set-val">إدارة ›</span>
          </div>
        </div>

        <div class="v2-set-group-title">المساعدة والذاكرة</div>
        <div class="v2-set-card">
          <div class="v2-set-row" onclick="openShareAppModal()">
            <div class="v2-set-row-main">
              <div class="v2-set-ico">📤</div>
              <div class="v2-set-txt">
                <strong>مشاركة التطبيق مع الأصدقاء</strong>
                <span>أرسل رابط ServTV عبر واتساب أو تليجرام</span>
              </div>
            </div>
            <span class="v2-set-val">مشاركة ›</span>
          </div>

          <div class="v2-set-row" onclick="openFaqModal()">
            <div class="v2-set-row-main">
              <div class="v2-set-ico gold">❓</div>
              <div class="v2-set-txt">
                <strong>الأسئلة الشائعة وحل المشاكل</strong>
                <span>دليل التفعيل والتجربة وحل مشاكل البث</span>
              </div>
            </div>
            <span class="v2-set-val">عرض ›</span>
          </div>

          <div class="v2-set-row" onclick="clearData('history'); syncSettingsScreenState();">
            <div class="v2-set-row-main">
              <div class="v2-set-ico danger">🧹</div>
              <div class="v2-set-txt">
                <strong>مسح سجل المشاهدة</strong>
                <span>تصفير قائمة أكمل المشاهدة وتقدم الحلقات</span>
              </div>
            </div>
            <span class="v2-set-val" style="color:#fca5a5;">مسح</span>
          </div>

          <div class="v2-set-row" onclick="clearData('favorites'); syncSettingsScreenState();">
            <div class="v2-set-row-main">
              <div class="v2-set-ico danger">🗑️</div>
              <div class="v2-set-txt">
                <strong>حذف المفضلة بالكامل</strong>
                <span>إزالة جميع الأعمال من قائمتي</span>
              </div>
            </div>
            <span class="v2-set-val" style="color:#f87171;">حذف</span>
          </div>

          <div class="v2-set-row" id="v2SetLogoutRow" onclick="closeServSettingsScreen(); if(typeof logoutServAccount==='function') logoutServAccount();">
            <div class="v2-set-row-main">
              <div class="v2-set-ico danger">🚪</div>
              <div class="v2-set-txt">
                <strong>تسجيل الخروج من الحساب</strong>
                <span>مسح بيانات الدخول الحالية من هذا الجهاز</span>
              </div>
            </div>
            <span class="v2-set-val" style="color:#f87171;">خروج</span>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(scr);
  }

  window.syncSettingsScreenState = function () {
    const curTheme = safePrefs.theme || "serv";
    document.querySelectorAll(".v2-theme-pill").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.theme === curTheme);
    });

    const mSw = document.getElementById("v2SetMotionSwitch");
    const mDesc = document.getElementById("v2SetMotionDesc");
    if (mSw) mSw.classList.toggle("on", Boolean(safePrefs.reduceMotion));
    if (mDesc) {
      mDesc.textContent = safePrefs.reduceMotion
        ? "مفعّل — حركة خفيفة لتوفير البطارية"
        : "معطّل — جميع الحركات والتأثيرات مفعّلة";
    }

    const qSw = document.getElementById("v2SetQualSwitch");
    if (qSw) qSw.classList.toggle("on", safePrefs.groupLiveQualities !== false);

    const pVal = document.getElementById("v2SetParentalVal");
    if (pVal) {
      const enabled = Boolean(safePrefs.parental && safePrefs.parental.enabled);
      pVal.textContent = enabled ? "مفعّلة ✓" : "معطّلة ›";
      pVal.style.color = enabled ? "#34d399" : "var(--muted)";
    }

    const tVal = document.getElementById("v2SetTmdbVal");
    if (tVal) {
      const hasTmdb = Boolean((safePrefs.tmdbKey || safeStore.tmdb_api_key || "").trim());
      tVal.textContent = hasTmdb ? "متصل ✓" : "إعداد ›";
      tVal.style.color = hasTmdb ? "#34d399" : "var(--gold)";
    }

    const logoutRow = document.getElementById("v2SetLogoutRow");
    if (logoutRow) {
      logoutRow.style.display = (safePrefs.xtream && safePrefs.xtream.user) ? "flex" : "none";
    }
  };

  window.openServSettingsScreen = function () {
    ensureSettingsScreenDOM();
    syncSettingsScreenState();
    _haptic("light");
    const el = document.getElementById("servSettingsScreen");
    if (el) el.classList.add("open");
  };

  window.closeServSettingsScreen = function () {
    const el = document.getElementById("servSettingsScreen");
    if (el) el.classList.remove("open");
  };

  window.v2ToggleGroupQualitiesFromSettings = function () {
    if (typeof window.toggleGroupLiveQualities === "function") {
      window.toggleGroupLiveQualities(document.getElementById("toggleGroupQualBtn"));
    } else {
      safePrefs.groupLiveQualities = !safePrefs.groupLiveQualities;
      _savePrefs();
    }
    syncSettingsScreenState();
  };

  window.v2RefreshFullCatalogFromSettings = function () {
    if (typeof window.ensureFullCatalogLoaded === "function") {
      _toast("جاري تحديث فهرس السيرفر بالكامل...");
      window.ensureFullCatalogLoaded(true);
    } else if (typeof syncContent === "function") {
      syncContent(true);
    }
  };

  /* ================= 5. محرك جلب المباريات الحقيقية التلقائي (دوري روشن + آسيا + أوروبا) ================= */
  const REAL_LEAGUES = [
    {
      slug: "ksa.1",
      arName: "دوري روشن السعودي",
      icon: "🇸🇦",
      group: "saudi",
      priority: 1,
      broadcaster: "ثمانية / SSC",
      channelKeys: ["ثمانية", "ثمانيه", "thmanyah", "ssc 1", "ssc extra", "ssc", "ksa sport", "الرياضية"]
    },
    {
      slug: "ksa.kings.cup",
      arName: "كأس خادم الحرمين",
      icon: "🏆",
      group: "saudi",
      priority: 1,
      broadcaster: "ثمانية / SSC",
      channelKeys: ["ثمانية", "ثمانيه", "thmanyah", "ssc 1", "ssc", "ksa sport"]
    },
    {
      slug: "afc.champions",
      arName: "دوري أبطال آسيا للنخبة",
      icon: "🌏",
      group: "asia",
      priority: 2,
      broadcaster: "beIN AFC / SSC / الكأس",
      channelKeys: ["bein sports afc", "bein afc", "ssc", "الكاس", "alkass", "ثمانية", "bein 1"]
    },
    {
      slug: "uefa.champions",
      arName: "دوري أبطال أوروبا",
      icon: "⭐",
      group: "europe",
      priority: 3,
      broadcaster: "beIN Sports",
      channelKeys: ["bein sports 1", "bein 1", "bein sports 2", "bein 2", "bein sports", "بي ان"]
    },
    {
      slug: "eng.1",
      arName: "الدوري الإنجليزي",
      icon: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
      group: "europe",
      priority: 4,
      broadcaster: "beIN Sports",
      channelKeys: ["bein sports 1", "bein 1", "bein sports 2", "bein 2", "bein sports", "بي ان"]
    },
    {
      slug: "esp.1",
      arName: "الدوري الإسباني",
      icon: "🇪🇸",
      group: "europe",
      priority: 5,
      broadcaster: "beIN Sports",
      channelKeys: ["bein sports 3", "bein 3", "bein sports 1", "bein sports", "بي ان"]
    },
    {
      slug: "ita.1",
      arName: "الدوري الإيطالي",
      icon: "🇮🇹",
      group: "europe",
      priority: 6,
      broadcaster: "أبوظبي الرياضية / StarzPlay",
      channelKeys: ["ad sports", "ابوظبي", "starzplay", "stc", "bein"]
    },
    {
      slug: "ger.1",
      arName: "الدوري الألماني",
      icon: "🇩🇪",
      group: "europe",
      priority: 7,
      broadcaster: "beIN Sports",
      channelKeys: ["bein sports 5", "bein 5", "bein sports", "بي ان"]
    },
    {
      slug: "fra.1",
      arName: "الدوري الفرنسي",
      icon: "🇫🇷",
      group: "europe",
      priority: 8,
      broadcaster: "beIN Sports",
      channelKeys: ["bein sports 4", "bein 4", "bein sports", "بي ان"]
    }
  ];

  const AR_TEAM_MAP = {
    // الأندية السعودية
    "al hilal": "الهلال",
    "al-hilal": "الهلال",
    "al hilal riyadh": "الهلال",
    "al nassr": "النصر",
    "al-nassr": "النصر",
    "al ittihad": "الاتحاد",
    "al-ittihad": "الاتحاد",
    "al ittihad jeddah": "الاتحاد",
    "al ahli": "الأهلي",
    "al-ahli": "الأهلي",
    "al ahli saudi": "الأهلي",
    "al ahli jeddah": "الأهلي",
    "al shabab": "الشباب",
    "al-shabab": "الشباب",
    "al qadsiah": "القادسية",
    "al-qadsiah": "القادسية",
    "al qadisiyah": "القادسية",
    "al ettifaq": "الاتفاق",
    "al-ettifaq": "الاتفاق",
    "al taawoun": "التعاون",
    "al-taawoun": "التعاون",
    "al taawon": "التعاون",
    "al fateh": "الفتح",
    "al-fateh": "الفتح",
    "al khaleej": "الخليج",
    "al-khaleej": "الخليج",
    "al riyadh": "الرياض",
    "al-riyadh": "الرياض",
    "al feiha": "الفيحاء",
    "al fayha": "الفيحاء",
    "al-fayha": "الفيحاء",
    "al raed": "الرائد",
    "al-raed": "الرائد",
    "al wehda": "الوحدة",
    "al-wehda": "الوحدة",
    "damac": "ضمك",
    "damac fc": "ضمك",
    "al okhdood": "الأخدود",
    "al-okhdood": "الأخدود",
    "al akhdood": "الأخدود",
    "al orobah": "العروبة",
    "al-orobah": "العروبة",
    "al kholood": "الخلود",
    "al-kholood": "الخلود",
    "neom": "نيوم",
    "neom sc": "نيوم",
    "al hazem": "الحزم",
    "al-hazem": "الحزم",
    "al hazm": "الحزم",
    "al najma": "النجمة",
    "abha": "أبها",
    "al tai": "الطائي",
    // أندية خليجية وآسيوية
    "al sadd": "السد",
    "al duhail": "الدحيل",
    "al rayyan": "الريان",
    "al gharafa": "الغرافة",
    "al ain": "العين",
    "al wasl": "الوصل",
    "shabab al ahli": "شباب الأهلي",
    "al shorta": "الشرطة",
    "persepolis": "برسبوليس",
    "esteghlal": "الاستقلال",
    "pakhtakor": "باختاكور",
    // كبار أوروبا
    "real madrid": "ريال مدريد",
    "barcelona": "برشلونة",
    "fc barcelona": "برشلونة",
    "atletico madrid": "أتلتيكو مدريد",
    "atlético madrid": "أتلتيكو مدريد",
    "sevilla": "إشبيلية",
    "valencia": "فالنسيا",
    "villarreal": "فياريال",
    "real betis": "ريال بيتيس",
    "real sociedad": "ريال سوسيداد",
    "athletic club": "أتلتيك بيلباو",
    "liverpool": "ليفربول",
    "arsenal": "أرسنال",
    "manchester city": "مانشستر سيتي",
    "man city": "مانشستر سيتي",
    "manchester united": "مانشستر يونايتد",
    "man united": "مانشستر يونايتد",
    "chelsea": "تشيلسي",
    "tottenham hotspur": "توتنهام",
    "tottenham": "توتنهام",
    "newcastle united": "نيوكاسل",
    "newcastle": "نيوكاسل",
    "aston villa": "أستون فيلا",
    "west ham united": "وست هام",
    "west ham": "وست هام",
    "brighton": "برايتون",
    "everton": "إيفرتون",
    "fulham": "فولهام",
    "nottingham forest": "نوتنغهام فورست",
    "bayern munich": "بايرن ميونخ",
    "fc bayern münchen": "بايرن ميونخ",
    "borussia dortmund": "بوروسيا دورتموند",
    "bayer leverkusen": "باير ليفركوزن",
    "rb leipzig": "لايبزيغ",
    "eintracht frankfurt": "فرانكفورت",
    "paris saint-germain": "باريس سان جيرمان",
    "psg": "باريس سان جيرمان",
    "marseille": "مارسيليا",
    "olympique marseille": "مارسيليا",
    "lyon": "ليون",
    "monaco": "موناكو",
    "lille": "ليل",
    "ac milan": "ميلان",
    "milan": "ميلان",
    "internazionale": "إنتر ميلان",
    "inter milan": "إنتر ميلان",
    "inter": "إنتر ميلان",
    "juventus": "يوفنتوس",
    "napoli": "نابولي",
    "as roma": "روما",
    "roma": "روما",
    "lazio": "لاتسيو",
    "atalanta": "أتالانتا",
    "fiorentina": "فيورنتينا",
    "bologna": "بولونيا",
    "benfica": "بنفيكا",
    "fc porto": "بورتو",
    "sporting cp": "سبورتينغ لشبونة",
    "ajax": "أياكس",
    "psv eindhoven": "آيندهوفن"
  };

  function translateTeamToAr(rawName, shortName) {
    const candidates = [rawName, shortName].filter(Boolean);
    for (let i = 0; i < candidates.length; i++) {
      const cleaned = String(candidates[i])
        .toLowerCase()
        .replace(/\b(fc|sc|cf|ac|afc|club|saudi)\b/g, "")
        .replace(/\s+/g, " ")
        .trim();
      const rawLower = String(candidates[i]).toLowerCase().trim();
      if (AR_TEAM_MAP[rawLower]) return AR_TEAM_MAP[rawLower];
      if (AR_TEAM_MAP[cleaned]) return AR_TEAM_MAP[cleaned];
    }
    return shortName || rawName || "فريق";
  }

  function getSaudiDateKey(offsetDays) {
    const now = new Date();
    const target = new Date(now.getTime() + (offsetDays || 0) * 86400000);
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Riyadh",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(target);
    const y = parts.find(p => p.type === "year").value;
    const m = parts.find(p => p.type === "month").value;
    const d = parts.find(p => p.type === "day").value;
    return `${y}${m}${d}`;
  }

  function formatSaudiKickoff(isoStr) {
    try {
      const dt = new Date(isoStr);
      if (isNaN(dt.getTime())) return "--:--";
      return new Intl.DateTimeFormat("ar-SA-u-nu-latn", {
        timeZone: "Asia/Riyadh",
        hour: "numeric",
        minute: "2-digit",
        hour12: true
      }).format(dt);
    } catch (_) {
      return "--:--";
    }
  }

  function formatRelativeCountdown(isoStr) {
    const diffMs = new Date(isoStr).getTime() - Date.now();
    if (diffMs <= 0 || diffMs > 4 * 3600000) return "";
    const mins = Math.max(1, Math.round(diffMs / 60000));
    if (mins < 60) return `بعد ${mins} د`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `بعد ${h} س ${m} د` : `بعد ${h} س`;
  }

  function formatLiveClock(statusObj) {
    const st = statusObj || {};
    const type = st.type || {};
    const shortDetail = String(type.shortDetail || st.displayClock || "").trim();
    const name = String(type.name || "").toUpperCase();
    if (name.includes("HALFTIME") || shortDetail.toUpperCase() === "HT") return "استراحة";
    if (shortDetail) return shortDetail.replace(/\s+/g, " ");
    return "مباشر";
  }

  const liveCenterState = {
    dayOffset: 0,       // -1 أمس | 0 اليوم | 1 غداً
    leagueGroup: "all", // all | saudi | asia | europe
    expanded: false,
    loading: false,
    error: false,
    lastUpdatedText: "",
    cache: {},          // dateKey -> { ts, matches }
    byId: {}            // matchId -> match object
  };

  async function fetchLeagueScoreboard(league, dateKey) {
    const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/${league.slug}/scoreboard?dates=${dateKey}`;
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 8500) : null;
    try {
      const res = await fetch(url, { signal: ctrl ? ctrl.signal : undefined, cache: "no-store" });
      if (!res.ok) return [];
      const data = await res.json();
      const events = Array.isArray(data && data.events) ? data.events : [];
      const parsed = [];

      events.forEach(ev => {
        const comp = ev && Array.isArray(ev.competitions) ? ev.competitions[0] : null;
        if (!comp || !Array.isArray(comp.competitors) || comp.competitors.length < 2) return;

        const homeObj = comp.competitors.find(c => c.homeAway === "home") || comp.competitors[0];
        const awayObj = comp.competitors.find(c => c.homeAway === "away") || comp.competitors[1];
        const homeTeam = (homeObj && homeObj.team) || {};
        const awayTeam = (awayObj && awayObj.team) || {};

        const statusObj = ev.status || comp.status || {};
        const statusType = statusObj.type || {};
        const state = statusType.state || "pre"; // pre | in | post

        const homeRaw = homeTeam.displayName || homeTeam.shortDisplayName || "";
        const awayRaw = awayTeam.displayName || awayTeam.shortDisplayName || "";
        const homeAr = translateTeamToAr(homeRaw, homeTeam.shortDisplayName);
        const awayAr = translateTeamToAr(awayRaw, awayTeam.shortDisplayName);

        const matchId = `${league.slug}_${ev.id}`;
        const kickoffMs = new Date(ev.date || comp.date || Date.now()).getTime();

        parsed.push({
          id: matchId,
          leagueSlug: league.slug,
          leagueName: league.arName,
          leagueIcon: league.icon,
          leagueGroup: league.group,
          priority: league.priority,
          broadcaster: league.broadcaster,
          channelKeys: league.channelKeys,
          state: state,
          clockText: state === "in" ? formatLiveClock(statusObj) : (state === "post" ? "انتهت" : formatSaudiKickoff(ev.date || comp.date)),
          kickoffIso: ev.date || comp.date || "",
          kickoffMs: isNaN(kickoffMs) ? 0 : kickoffMs,
          home: {
            ar: homeAr,
            en: homeRaw,
            abbr: (homeTeam.abbreviation || homeAr.slice(0, 2)).slice(0, 3),
            logo: homeTeam.logo || "",
            score: homeObj && homeObj.score != null ? String(homeObj.score) : "0"
          },
          away: {
            ar: awayAr,
            en: awayRaw,
            abbr: (awayTeam.abbreviation || awayAr.slice(0, 2)).slice(0, 3),
            logo: awayTeam.logo || "",
            score: awayObj && awayObj.score != null ? String(awayObj.score) : "0"
          },
          searchBlob: `${homeAr} ${awayAr} ${homeRaw} ${awayRaw} ${league.arName}`
        });
      });

      return parsed;
    } catch (_) {
      return [];
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function loadRealMatchesForDay(dayOffset, force) {
    const dateKey = getSaudiDateKey(dayOffset);
    const cached = liveCenterState.cache[dateKey];
    const now = Date.now();

    if (!force && cached && (now - cached.ts) < 60000) {
      renderRealMatchesBox();
      if (dayOffset === 0) renderHomeLiveMatchStrip();
      return cached.matches;
    }

    liveCenterState.loading = true;
    liveCenterState.error = false;
    if (liveCenterState.dayOffset === dayOffset) renderRealMatchesBox();

    try {
      const results = await Promise.allSettled(
        REAL_LEAGUES.map(lg => fetchLeagueScoreboard(lg, dateKey))
      );

      let all = [];
      let succeededCount = 0;
      results.forEach(r => {
        if (r.status === "fulfilled") {
          succeededCount++;
          if (Array.isArray(r.value)) all = all.concat(r.value);
        }
      });

      // إزالة أي تكرار بالمعرف
      const seen = new Set();
      const unique = [];
      all.forEach(m => {
        if (!seen.has(m.id)) {
          seen.add(m.id);
          unique.push(m);
          liveCenterState.byId[m.id] = m;
        }
      });

      liveCenterState.cache[dateKey] = { ts: Date.now(), matches: unique };
      liveCenterState.error = (succeededCount === 0);
      liveCenterState.lastUpdatedText = new Intl.DateTimeFormat("ar-SA-u-nu-latn", {
        timeZone: "Asia/Riyadh",
        hour: "numeric",
        minute: "2-digit",
        hour12: true
      }).format(new Date());
      liveCenterState.loading = false;

      renderRealMatchesBox();
      if (dayOffset === 0) renderHomeLiveMatchStrip();
      return unique;
    } catch (_) {
      liveCenterState.loading = false;
      liveCenterState.error = true;
      renderRealMatchesBox();
      return [];
    }
  }

  function getActiveSaudiClub() {
    return SAUDI_CLUBS.find(c => c.id === safePrefs.favSaudiClub) || SAUDI_CLUBS[0];
  }

  function textMatchesClub(txt, club) {
    if (!club || club.id === "all" || !club.keys.length) return false;
    const norm = _normAr(txt || "");
    return club.keys.some(k => norm.includes(_normAr(k)));
  }

  function textMatchesSaudiChannel(txt) {
    const norm = _normAr(txt || "");
    return SAUDI_LEAGUE_KEYS.some(k => norm.includes(_normAr(k)));
  }

  function sortMatchesForUser(list) {
    const favClub = getActiveSaudiClub();
    const stateRank = { in: 0, pre: 1, post: 2 };
    return list.slice().sort((a, b) => {
      const aFav = favClub.id !== "all" && textMatchesClub(a.searchBlob, favClub) ? 0 : 1;
      const bFav = favClub.id !== "all" && textMatchesClub(b.searchBlob, favClub) ? 0 : 1;
      if (aFav !== bFav) return aFav - bFav;

      const aLive = a.state === "in" ? 0 : 1;
      const bLive = b.state === "in" ? 0 : 1;
      if (aLive !== bLive) return aLive - bLive;

      if (a.priority !== b.priority) return a.priority - b.priority;

      const srA = stateRank[a.state] != null ? stateRank[a.state] : 1;
      const srB = stateRank[b.state] != null ? stateRank[b.state] : 1;
      if (srA !== srB) return srA - srB;

      return a.kickoffMs - b.kickoffMs;
    });
  }

  function ensureRealMatchesContainer() {
    const matchesPage = document.getElementById("page-matches");
    if (!matchesPage) return null;

    let box = document.getElementById("v2RealMatchesBox");
    if (!box) {
      box = document.createElement("div");
      box.id = "v2RealMatchesBox";
      box.className = "v2-live-matches-box";
      const clubBar = document.getElementById("saudiClubsSpotlight");
      if (clubBar && clubBar.parentNode === matchesPage) {
        matchesPage.insertBefore(box, clubBar.nextSibling);
      } else {
        matchesPage.insertBefore(box, matchesPage.firstChild);
      }
    }
    return box;
  }

  function renderTeamBadgeHtml(team) {
    if (team.logo) {
      return `<div class="v2-mc-logo"><img src="${_esc(team.logo)}" alt="${_esc(team.ar)}" loading="lazy" onerror="this.remove();this.parentElement.innerHTML='<span class=v2-mc-logo-fb>${_esc(team.abbr)}</span>'"></div>`;
    }
    return `<div class="v2-mc-logo"><span class="v2-mc-logo-fb">${_esc(team.abbr)}</span></div>`;
  }

  function renderRealMatchesBox() {
    const box = ensureRealMatchesContainer();
    if (!box) return;

    const dateKey = getSaudiDateKey(liveCenterState.dayOffset);
    const cached = liveCenterState.cache[dateKey];
    const allMatches = cached ? cached.matches : [];
    const favClub = getActiveSaudiClub();

    const liveCount = allMatches.filter(m => m.state === "in").length;
    const filtered = allMatches.filter(m => {
      if (liveCenterState.leagueGroup === "all") return true;
      return m.leagueGroup === liveCenterState.leagueGroup;
    });
    const sorted = sortMatchesForUser(filtered);
    const limit = liveCenterState.expanded ? sorted.length : 6;
    const visible = sorted.slice(0, limit);

    let bodyHtml = "";
    if (liveCenterState.loading && !cached) {
      bodyHtml = `
        <div class="v2-lm-loading">
          <div class="v2-lm-skel"></div>
          <div class="v2-lm-skel"></div>
        </div>
      `;
    } else if (liveCenterState.error && !allMatches.length) {
      bodyHtml = `
        <div class="v2-lm-empty">
          تعذّر تحديث جدول المباريات المباشر حالياً — تأكد من الاتصال واضغط تحديث ↻
        </div>
      `;
    } else if (!visible.length) {
      const dayLabel = liveCenterState.dayOffset === 0 ? "اليوم" : (liveCenterState.dayOffset === 1 ? "غداً" : "أمس");
      bodyHtml = `
        <div class="v2-lm-empty">
          لا توجد مباريات مسجّلة في هذا القسم ${dayLabel}.
          ${liveCenterState.dayOffset === 0 ? `<div style="margin-top:8px;"><button class="v2-mc-btn remind" onclick="v2SetMatchesDay(1)">عرض مباريات غداً ›</button></div>` : ""}
        </div>
      `;
    } else {
      bodyHtml = `<div class="v2-lm-list">` + visible.map(m => {
        const isFav = favClub.id !== "all" && textMatchesClub(m.searchBlob, favClub);
        const isReminded = safePrefs.matchReminders.includes(m.id);
        const countdown = m.state === "pre" ? formatRelativeCountdown(m.kickoffIso) : "";

        const statusBadge = m.state === "in"
          ? `<span class="v2-mc-status live">● مباشر • ${_esc(m.clockText)}</span>`
          : (m.state === "post"
            ? `<span class="v2-mc-status post">انتهت</span>`
            : `<span class="v2-mc-status pre">${_esc(countdown || m.clockText)}</span>`);

        const centerHtml = (m.state === "in" || m.state === "post")
          ? `<div class="v2-mc-score">${_esc(m.home.score)} - ${_esc(m.away.score)}</div><div class="v2-mc-sub">${m.state === "in" ? "النتيجة المباشرة" : "النتيجة النهائية"}</div>`
          : `<div class="v2-mc-time">${_esc(m.clockText)}</div><div class="v2-mc-sub">بتوقيت السعودية</div>`;

        const actionBtn = m.state === "post"
          ? `<button class="v2-mc-btn remind" onclick="v2WatchRealMatch('${_esc(m.id)}')">📺 القنوات</button>`
          : (m.state === "in"
            ? `<button class="v2-mc-btn watch" onclick="v2WatchRealMatch('${_esc(m.id)}')">▶ شاهد البث</button>`
            : `
              <button class="v2-mc-btn remind ${isReminded ? "active" : ""}" onclick="v2ToggleMatchReminder('${_esc(m.id)}')">${isReminded ? "🔔 مذكّر" : "🔔 تذكير"}</button>
              <button class="v2-mc-btn watch" onclick="v2WatchRealMatch('${_esc(m.id)}')">▶ القناة</button>
            `);

        const favStyle = isFav ? `style="--fav-border:${favClub.color};--fav-glow:${favClub.glow};"` : "";

        return `
          <div class="v2-match-card ${m.state === "in" ? "is-live" : ""} ${isFav ? "is-fav" : ""}" ${favStyle}>
            <div class="v2-mc-head">
              <div class="v2-mc-league"><span>${m.leagueIcon}</span><span>${_esc(m.leagueName)}</span></div>
              <div class="v2-mc-badges">
                ${isFav ? `<span class="v2-club-match-badge">⭐ ${_esc(favClub.name)}</span>` : ""}
                ${statusBadge}
              </div>
            </div>
            <div class="v2-mc-body">
              <div class="v2-mc-team">
                ${renderTeamBadgeHtml(m.home)}
                <div class="v2-mc-name">${_esc(m.home.ar)}</div>
              </div>
              <div class="v2-mc-center">${centerHtml}</div>
              <div class="v2-mc-team">
                ${renderTeamBadgeHtml(m.away)}
                <div class="v2-mc-name">${_esc(m.away.ar)}</div>
              </div>
            </div>
            <div class="v2-mc-foot">
              <div class="v2-mc-channel">📡 الناقل: ${_esc(m.broadcaster)}</div>
              <div class="v2-mc-actions">${actionBtn}</div>
            </div>
          </div>
        `;
      }).join("") + `</div>`;

      if (sorted.length > 6) {
        bodyHtml += `
          <button class="v2-lm-more-btn" onclick="v2ToggleExpandRealMatches()">
            ${liveCenterState.expanded ? "إخفاء باقي المباريات ▲" : `عرض جميع المباريات (${sorted.length}) ▼`}
          </button>
        `;
      }
    }

    box.innerHTML = `
      <div class="v2-lm-top">
        <div class="v2-lm-title-wrap">
          <span class="v2-lm-title">⚽ جدول المباريات المباشر</span>
          ${liveCount > 0 ? `<span class="v2-lm-live-pill"><span class="v2-lm-live-dot"></span>${liveCount} مباشر</span>` : ""}
        </div>
        <button class="v2-lm-refresh" onclick="v2RefreshRealMatches()">
          <span>${liveCenterState.loading ? "جاري التحديث..." : "تحديث ↻"}</span>
        </button>
      </div>

      <div class="v2-lm-controls">
        <div class="v2-lm-days">
          <button class="v2-lm-day-btn ${liveCenterState.dayOffset === -1 ? "active" : ""}" onclick="v2SetMatchesDay(-1)">أمس</button>
          <button class="v2-lm-day-btn ${liveCenterState.dayOffset === 0 ? "active" : ""}" onclick="v2SetMatchesDay(0)">اليوم</button>
          <button class="v2-lm-day-btn ${liveCenterState.dayOffset === 1 ? "active" : ""}" onclick="v2SetMatchesDay(1)">غداً</button>
        </div>
        ${liveCenterState.lastUpdatedText ? `<span style="font-size:10px;color:var(--muted);font-weight:700;">آخر تحديث ${_esc(liveCenterState.lastUpdatedText)}</span>` : ""}
      </div>

      <div class="v2-lm-leagues">
        <button class="v2-lm-league-chip ${liveCenterState.leagueGroup === "all" ? "active" : ""}" onclick="v2SetMatchesLeagueGroup('all')">الكل (${allMatches.length})</button>
        <button class="v2-lm-league-chip ${liveCenterState.leagueGroup === "saudi" ? "active" : ""}" onclick="v2SetMatchesLeagueGroup('saudi')">🇸🇦 الدوري السعودي</button>
        <button class="v2-lm-league-chip ${liveCenterState.leagueGroup === "asia" ? "active" : ""}" onclick="v2SetMatchesLeagueGroup('asia')">🌏 أبطال آسيا</button>
        <button class="v2-lm-league-chip ${liveCenterState.leagueGroup === "europe" ? "active" : ""}" onclick="v2SetMatchesLeagueGroup('europe')">⭐ الدوريات الأوروبية</button>
      </div>

      ${bodyHtml}
    `;
  }

  window.v2SetMatchesDay = function (offset) {
    _haptic("light");
    liveCenterState.dayOffset = offset;
    liveCenterState.expanded = false;
    loadRealMatchesForDay(offset, false);
  };

  window.v2SetMatchesLeagueGroup = function (group) {
    _haptic("light");
    liveCenterState.leagueGroup = group;
    liveCenterState.expanded = false;
    renderRealMatchesBox();
  };

  window.v2RefreshRealMatches = function () {
    _haptic("light");
    loadRealMatchesForDay(liveCenterState.dayOffset, true);
  };

  window.v2ToggleExpandRealMatches = function () {
    liveCenterState.expanded = !liveCenterState.expanded;
    renderRealMatchesBox();
  };

  window.v2ToggleMatchReminder = function (matchId) {
    _haptic("success");
    const idx = safePrefs.matchReminders.indexOf(matchId);
    if (idx >= 0) {
      safePrefs.matchReminders.splice(idx, 1);
      _toast("تم إلغاء تذكير المباراة");
    } else {
      safePrefs.matchReminders.push(matchId);
      const m = liveCenterState.byId[matchId];
      _toast(m ? `تم حفظ تذكير: ${m.home.ar} × ${m.away.ar} (${m.clockText}) 🔔` : "تم تفعيل التذكير 🔔");
    }
    _savePrefs();
    renderRealMatchesBox();
  };

  /* ================= 6. ربط المباراة بالقناة الناقلة الحقيقية داخل سيرفرك ================= */
  function collectAvailableLiveChannels() {
    const pool = [];
    const seenKeys = new Set();

    const candidateArrays = [
      window.liveItems,
      window.liveChannels,
      window.allLiveChannels,
      window.allItems,
      window.catalog,
      window.items,
      window.moviesData
    ];

    candidateArrays.forEach(arr => {
      if (!Array.isArray(arr)) return;
      arr.forEach(item => {
        if (!item || typeof item !== "object") return;
        const title = String(item.title || item.name || "").trim();
        const url = item.raw_url || item.stream_url || item.alt_url || item.hls_url || "";
        const isLiveItem = item.type === "بث مباشر" || item.stream_type === "live" || item.isLive === true || String(item.category || "").includes("رياض") || String(item.category || "").toLowerCase().includes("sport") || String(item.category || "").toLowerCase().includes("ssc") || String(item.category || "").toLowerCase().includes("bein");
        if (!title || !url || !isLiveItem) return;
        const key = `${title}__${url}`;
        if (seenKeys.has(key)) return;
        seenKeys.add(key);
        pool.push({ kind: "item", title: title, item: item });
      });
    });

    if (!pool.length) {
      const grid = document.getElementById("matchesChannelsGrid");
      if (grid) {
        Array.from(grid.children).forEach((card, idx) => {
          const titleEl = card.querySelector(".ch-name, .live-title, .card-title, strong, h4, h3") || card;
          const title = String(titleEl.textContent || "").replace(/\s+/g, " ").trim().slice(0, 70);
          if (title) {
            pool.push({ kind: "dom", title: title, index: idx, card: card });
          }
        });
      }
    }

    return pool;
  }

  function findBestChannelsForMatch(match) {
    const channels = collectAvailableLiveChannels();
    if (!channels.length) return [];

    const teamTokens = [match.home.ar, match.away.ar, match.home.en, match.away.en]
      .map(_normAr)
      .filter(t => t.length >= 3);
    const keyTokens = (match.channelKeys || []).map(_normAr);

    const scored = [];
    channels.forEach(ch => {
      const normTitle = _normAr(ch.title);
      let score = 0;

      teamTokens.forEach(t => {
        if (normTitle.includes(t)) score += 100;
      });
      keyTokens.forEach((k, i) => {
        if (k && normTitle.includes(k)) {
          score += Math.max(20, 60 - i * 5);
        }
      });

      if (score > 0) {
        if (normTitle.includes("4k") || normTitle.includes("uhd")) score += 8;
        else if (normTitle.includes("fhd") || normTitle.includes("1080")) score += 5;
        scored.push({ ch: ch, score: score });
      }
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 8).map(x => x.ch);
  }

  function ensureChannelSheetDOM() {
    if (document.getElementById("v2ChannelSheetBackdrop")) return;
    const wrap = document.createElement("div");
    wrap.id = "v2ChannelSheetBackdrop";
    wrap.className = "v2-ch-sheet-backdrop";
    wrap.addEventListener("click", function (e) {
      if (e.target === wrap) closeV2ChannelSheet();
    });
    wrap.innerHTML = `
      <div class="v2-ch-sheet">
        <div class="v2-ch-sheet-head">
          <h4 id="v2ChSheetTitle">اختر القناة الناقلة</h4>
          <button class="v2-ch-sheet-close" onclick="closeV2ChannelSheet()">إغلاق</button>
        </div>
        <div class="v2-ch-sheet-list" id="v2ChSheetList"></div>
      </div>
    `;
    document.body.appendChild(wrap);
  }

  window.closeV2ChannelSheet = function () {
    const el = document.getElementById("v2ChannelSheetBackdrop");
    if (el) el.classList.remove("open");
  };

  let currentSheetChannels = [];

  window.v2PlayMatchedChannelIdx = function (idx) {
    const chosen = currentSheetChannels[idx];
    closeV2ChannelSheet();
    if (!chosen) return;

    if (chosen.kind === "item" && typeof window.startFullscreenPlayer === "function") {
      window.startFullscreenPlayer(chosen.item);
    } else if (chosen.kind === "dom" && chosen.card) {
      const clickable = chosen.card.querySelector("button, a, [onclick]") || chosen.card;
      clickable.click();
    }
  };

  window.v2FilterBroadcasterInGrid = function (keyword) {
    closeV2ChannelSheet();
    if (typeof window.switchPage === "function") window.switchPage("matches");
    const inp = document.getElementById("matchesSearchInput");
    if (inp) {
      inp.value = keyword;
      inp.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const grid = document.getElementById("matchesChannelsGrid");
    if (grid) {
      grid.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  window.v2WatchRealMatch = function (matchId) {
    const match = liveCenterState.byId[matchId];
    if (!match) return;
    _haptic("light");

    const matched = findBestChannelsForMatch(match);
    const defaultFilter = match.leagueGroup === "saudi" ? "SSC" : "beIN";

    if (!matched.length) {
      if (typeof window.switchPage === "function") window.switchPage("matches");
      const inp = document.getElementById("matchesSearchInput");
      if (inp) {
        inp.value = defaultFilter;
        inp.dispatchEvent(new Event("input", { bubbles: true }));
      }
      _toast(`الناقل المتوقع: ${match.broadcaster} — اختر القناة من الأسفل`);
      const grid = document.getElementById("matchesChannelsGrid");
      if (grid) grid.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    ensureChannelSheetDOM();
    currentSheetChannels = matched;
    const titleEl = document.getElementById("v2ChSheetTitle");
    const listEl = document.getElementById("v2ChSheetList");
    if (titleEl) titleEl.textContent = `📡 ${match.home.ar} × ${match.away.ar}`;
    if (listEl) {
      listEl.innerHTML = matched.map((ch, i) => `
        <div class="v2-ch-option" onclick="v2PlayMatchedChannelIdx(${i})">
          <strong>${_esc(ch.title)}</strong>
          <span class="v2-ch-option-play">▶ تشغيل</span>
        </div>
      `).join("") + `
        <button class="v2-lm-more-btn" onclick="v2FilterBroadcasterInGrid('${_esc(defaultFilter)}')">
          عرض جميع قنوات ${_esc(match.broadcaster)} في القائمة
        </button>
      `;
    }
    const bd = document.getElementById("v2ChannelSheetBackdrop");
    if (bd) bd.classList.add("open");
  };

  /* ================= 7. شريط المباراة المباشرة الحقيقية في الصفحة الرئيسية ================= */
  function renderHomeLiveMatchStrip() {
    const homePage = document.getElementById("page-home");
    if (!homePage) return;

    const todayKey = getSaudiDateKey(0);
    const todayMatches = (liveCenterState.cache[todayKey] && liveCenterState.cache[todayKey].matches) || [];
    const existing = document.getElementById("v2HomeLivePill");

    if (!todayMatches.length) {
      if (existing) existing.remove();
      return;
    }

    const favClub = getActiveSaudiClub();
    const sorted = sortMatchesForUser(todayMatches);
    // الأولوية: مباراة مباشرة الآن، وإلا مباراة ناديك المفضل اليوم، وإلا قمة دوري روشن أو أبطال آسيا/أوروبا اليوم
    const spotlight = sorted.find(m => m.state === "in")
      || (favClub.id !== "all" ? sorted.find(m => m.state === "pre" && textMatchesClub(m.searchBlob, favClub)) : null)
      || sorted.find(m => m.state === "pre" && (m.leagueGroup === "saudi" || m.leagueSlug === "afc.champions" || m.leagueSlug === "uefa.champions"));

    if (!spotlight) {
      if (existing) existing.remove();
      return;
    }

    const pill = existing || document.createElement("div");
    pill.id = "v2HomeLivePill";
    pill.className = "v2-home-live-pill";
    pill.onclick = function () {
      if (spotlight.state === "in") {
        v2WatchRealMatch(spotlight.id);
      } else if (typeof window.switchPage === "function") {
        window.switchPage("matches");
      }
    };

    const scoreOrTime = spotlight.state === "in"
      ? `${spotlight.home.ar} ${spotlight.home.score} - ${spotlight.away.score} ${spotlight.away.ar}`
      : `${spotlight.home.ar} × ${spotlight.away.ar}`;

    const subText = spotlight.state === "in"
      ? `● مباشر • ${spotlight.clockText} • ${spotlight.leagueName}`
      : `اليوم ${spotlight.clockText} • ${spotlight.leagueName}`;

    pill.innerHTML = `
      <div class="v2-home-live-left">
        ${spotlight.state === "in" ? `<span class="v2-lm-live-dot"></span>` : `<span>${spotlight.leagueIcon}</span>`}
        <div class="v2-home-live-text">
          <strong>${_esc(scoreOrTime)}</strong>
          <span>${_esc(subText)}</span>
        </div>
      </div>
      <span class="v2-home-live-cta">${spotlight.state === "in" ? "شاهد الآن" : "المباريات"}</span>
    `;

    if (!existing) {
      const hero = homePage.querySelector(".cinema-hero");
      if (hero && hero.parentNode === homePage) {
        homePage.insertBefore(pill, hero.nextSibling);
      } else {
        homePage.insertBefore(pill, homePage.firstChild);
      }
    }
  }

  /* ================= 8. مركز مباريات الأندية السعودية الذكي ================= */
  function ensureSaudiClubsBar() {
    const matchesPage = document.getElementById("page-matches");
    if (!matchesPage) return;

    let box = document.getElementById("saudiClubsSpotlight");
    if (!box) {
      box = document.createElement("div");
      box.id = "saudiClubsSpotlight";
      box.className = "v2-club-spotlight";
      const tabs = matchesPage.querySelector(".quick-tabs");
      if (tabs) matchesPage.insertBefore(box, tabs);
      else matchesPage.insertBefore(box, matchesPage.firstChild);
    }

    const club = getActiveSaudiClub();
    matchesPage.style.setProperty("--club-glow", club.glow);

    box.innerHTML = `
      <div class="v2-club-head">
        <div class="v2-club-head-title">
          <span>🇸🇦 مركز الأندية السعودية</span>
        </div>
        <span class="v2-club-active-tag">${club.id === "all" ? "اختر ناديك المفضل" : `⭐ ${_esc(club.name)}`}</span>
      </div>
      <div class="v2-clubs-scroll">
        ${SAUDI_CLUBS.map(c => `
          <button class="v2-club-chip ${c.id === club.id ? "active" : ""}" style="--club-color:${c.color};" onclick="selectFavoriteSaudiClub('${c.id}')">
            <span class="v2-club-dot" style="background:${c.color};"></span>
            <span>${_esc(c.name)}</span>
          </button>
        `).join("")}
      </div>
    `;
  }

  window.selectFavoriteSaudiClub = function (clubId) {
    _haptic("success");
    safePrefs.favSaudiClub = clubId;
    _savePrefs();
    ensureSaudiClubsBar();
    renderRealMatchesBox();
    renderHomeLiveMatchStrip();
    const club = getActiveSaudiClub();
    if (typeof window.renderMatchesPage === "function") {
      const searchEl = document.getElementById("matchesSearchInput");
      window.renderMatchesPage(searchEl ? searchEl.value : "");
    }
    if (club.id !== "all") {
      _toast(`تم تثبيت مباريات وقنوات نادي ${club.name} بالأعلى ⚽`);
    } else {
      _toast("عرض جميع المباريات والقنوات الرياضية");
    }
  };

  function prioritizeSaudiClubCards() {
    const club = getActiveSaudiClub();
    if (club.id === "all") return;

    const schedRow = document.querySelector("#matchScheduleSection .sched-row");
    if (schedRow) {
      const cards = Array.from(schedRow.children);
      const matched = [];
      cards.forEach(card => {
        if (textMatchesClub(card.textContent, club)) {
          card.style.borderColor = club.color;
          card.style.boxShadow = `0 10px 26px ${club.glow}`;
          const head = card.querySelector(".sched-head");
          if (head && !head.querySelector(".v2-club-match-badge")) {
            const b = document.createElement("span");
            b.className = "v2-club-match-badge";
            b.textContent = `⭐ ${club.name}`;
            head.appendChild(b);
          }
          matched.push(card);
        }
      });
      matched.reverse().forEach(c => schedRow.insertBefore(c, schedRow.firstChild));
    }

    const grid = document.getElementById("matchesChannelsGrid");
    if (grid) {
      const cards = Array.from(grid.children);
      const exactClub = [];
      const saudiBroadcasters = [];
      cards.forEach(card => {
        const txt = card.textContent || "";
        if (textMatchesClub(txt, club)) {
          card.style.borderColor = club.color;
          exactClub.push(card);
        } else if (textMatchesSaudiChannel(txt)) {
          saudiBroadcasters.push(card);
        }
      });
      [...exactClub, ...saudiBroadcasters].reverse().forEach(c => grid.insertBefore(c, grid.firstChild));
    }
  }

  /* ================= 9. ربط الدوال القائمة + التحديث التلقائي كل 60 ثانية ================= */
  const _prevRenderAccountV2 = window.renderAccountInfo;
  if (typeof _prevRenderAccountV2 === "function") {
    window.renderAccountInfo = function () {
      _prevRenderAccountV2.apply(this, arguments);
      organizeCleanAccountPage();
      const scr = document.getElementById("servSettingsScreen");
      if (scr && scr.classList.contains("open")) {
        syncSettingsScreenState();
      }
    };
  }

  const _prevRenderMatchesV2 = window.renderMatchesPage;
  if (typeof _prevRenderMatchesV2 === "function") {
    window.renderMatchesPage = function () {
      const out = _prevRenderMatchesV2.apply(this, arguments);
      ensureSaudiClubsBar();
      ensureRealMatchesContainer();
      renderRealMatchesBox();
      prioritizeSaudiClubCards();
      return out;
    };
  }

  const _prevRenderHomeV2 = window.renderHome;
  if (typeof _prevRenderHomeV2 === "function") {
    window.renderHome = function () {
      const out = _prevRenderHomeV2.apply(this, arguments);
      renderHomeLiveMatchStrip();
      return out;
    };
  }

  const _prevSwitchPageV2 = window.switchPage;
  if (typeof _prevSwitchPageV2 === "function") {
    window.switchPage = function (pageName) {
      closeServSettingsScreen();
      closeV2ChannelSheet();
      const out = _prevSwitchPageV2.apply(this, arguments);
      if (pageName === "matches") {
        ensureSaudiClubsBar();
        loadRealMatchesForDay(liveCenterState.dayOffset, false);
      } else if (pageName === "home") {
        renderHomeLiveMatchStrip();
      }
      return out;
    };
  }

  const _prevIsAnyOverlayOpenV2 = window.isAnyOverlayOpen;
  if (typeof _prevIsAnyOverlayOpenV2 === "function") {
    window.isAnyOverlayOpen = function () {
      const scr = document.getElementById("servSettingsScreen");
      const sh = document.getElementById("v2ChannelSheetBackdrop");
      return _prevIsAnyOverlayOpenV2()
        || Boolean(scr && scr.classList.contains("open"))
        || Boolean(sh && sh.classList.contains("open"));
    };
  }

  // تحديث تلقائي كل 60 ثانية عند وجود مباريات مباشرة أو فتح صفحة المباريات
  setInterval(function () {
    const matchesPage = document.getElementById("page-matches");
    const isMatchesOpen = matchesPage && (matchesPage.classList.contains("active") || matchesPage.style.display === "block");
    const todayKey = getSaudiDateKey(0);
    const cachedToday = liveCenterState.cache[todayKey];
    const hasLive = cachedToday && cachedToday.matches.some(m => m.state === "in");
    if (isMatchesOpen) {
      loadRealMatchesForDay(liveCenterState.dayOffset, true);
    } else if (hasLive) {
      loadRealMatchesForDay(0, true);
    }
  }, 60000);

  // تشغيل فوري عند التحميل
  ensureSettingsScreenDOM();
  applyTheme();
  applyNewServLogoEverywhere();
  organizeCleanAccountPage();
  ensureSaudiClubsBar();
  loadRealMatchesForDay(0, false);
})();
