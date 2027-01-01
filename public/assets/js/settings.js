/* ==========================================================================
   dautovic.com - Shared Settings & Preferences (Master-Detail Dialog)
   Follows personal-design-system baseline across desktop and mobile
   ========================================================================== */

(function () {
  const APP_VERSION = 'v.2026.12.31.3';
  const STORAGE_KEY = 'dautovic-settings';
  const THEME_KEY = 'dautovic-theme';

  const TEXT_SCALE_VALUES = {
    default: 1,
    comfortable: 1.1176,
  };

  const DEFAULTS = {
    theme: 'system',        // 'system' | 'light' | 'dark'
    textSize: 'default',    // 'default' | 'comfortable' (Large)
    appZoom: 100,           // 100..160 step 1
    articleFont: 'serif',   // 'serif' | 'sans'
    readingProgress: 'on',  // 'on' | 'off'
    postsPerPage: 10,       // 10 | 20 | 30
  };

  const phoneQuery = window.matchMedia('(max-width: 900px) and (hover: none), (max-width: 900px) and (pointer: coarse)');
  const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function clampZoom(val) {
    const num = Math.round(Number(val));
    if (!Number.isFinite(num)) return DEFAULTS.appZoom;
    return Math.min(160, Math.max(100, num));
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      const legacyTheme = localStorage.getItem(THEME_KEY);
      const theme = parsed.theme || (legacyTheme === 'light' || legacyTheme === 'dark' ? legacyTheme : DEFAULTS.theme);
      return {
        theme: ['system', 'light', 'dark'].includes(theme) ? theme : DEFAULTS.theme,
        textSize: Object.prototype.hasOwnProperty.call(TEXT_SCALE_VALUES, parsed.textSize) ? parsed.textSize : DEFAULTS.textSize,
        appZoom: parsed.appZoom !== undefined ? clampZoom(parsed.appZoom) : DEFAULTS.appZoom,
        articleFont: ['serif', 'sans'].includes(parsed.articleFont) ? parsed.articleFont : DEFAULTS.articleFont,
        readingProgress: ['on', 'off'].includes(parsed.readingProgress) ? parsed.readingProgress : DEFAULTS.readingProgress,
        postsPerPage: [10, 20, 30].includes(Number(parsed.postsPerPage)) ? Number(parsed.postsPerPage) : DEFAULTS.postsPerPage,
      };
    } catch (e) {
      return { ...DEFAULTS };
    }
  }

  let current = loadSettings();

  function resolveTheme(themePref) {
    if (themePref === 'light' || themePref === 'dark') return themePref;
    return systemDarkQuery.matches ? 'dark' : 'light';
  }

  function syncThemeMetaAndIcon(resolved) {
    const meta = document.getElementById('meta-theme-color');
    if (meta) {
      meta.setAttribute('content', resolved === 'dark' ? (phoneQuery.matches ? '#000000' : '#0a0a0a') : '#ffffff');
    }
    const toggle = document.getElementById('theme-toggle');
    if (toggle) {
      toggle.innerHTML = resolved === 'dark'
        ? '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
        : '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
  }

  function applySettings(s) {
    const root = document.documentElement;
    const resolvedTheme = resolveTheme(s.theme);
    root.setAttribute('data-theme', resolvedTheme);
    syncThemeMetaAndIcon(resolvedTheme);

    const scale = TEXT_SCALE_VALUES[s.textSize] || 1;
    root.style.setProperty('--text-scale', String(scale));
    root.style.setProperty('--title-scale', String(scale));
    root.style.setProperty('--app-zoom', String(s.appZoom / 100));

    root.setAttribute('data-article-font', s.articleFont);
    root.setAttribute('data-progress-bar', s.readingProgress);
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
      if (current.theme === 'system') {
        localStorage.removeItem(THEME_KEY);
      } else {
        localStorage.setItem(THEME_KEY, current.theme);
      }
    } catch (e) {
      // Ignore storage errors (e.g. private browsing restrictions)
    }
  }

  function updateSetting(key, value) {
    current = { ...current, [key]: value };
    saveSettings();
    applySettings(current);
    syncDialogControls();
    window.dispatchEvent(new CustomEvent('dautovic:settings-change', { detail: { ...current, changedKey: key } }));
  }

  function resetSettings() {
    current = { ...DEFAULTS };
    saveSettings();
    applySettings(current);
    syncDialogControls();
    window.dispatchEvent(new CustomEvent('dautovic:settings-change', { detail: { ...current, changedKey: 'reset' } }));
  }

  // Apply immediately before paint
  applySettings(current);

  systemDarkQuery.addEventListener('change', () => {
    if (current.theme === 'system') {
      applySettings(current);
    }
  });

  // Expose public API for other scripts (e.g. app.js)
  window.DautovicSettings = {
    get: () => ({ ...current }),
    set: updateSetting,
    reset: resetSettings,
    open: () => openDialog(),
  };

  let dialogEl = null;
  let shellEl = null;
  let activeSection = 'appearance';

  function buildDialog() {
    if (dialogEl) return dialogEl;

    const chevronSvg = '<svg class="settings-nav-chevron" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>';

    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
      <dialog id="settings-dialog" class="settings-dialog" closedby="any" aria-labelledby="settings-modal-title">
        <div class="settings-shell" data-mobile-level="root">
          <div class="settings-header">
            <div class="settings-header-left">
              <button type="button" class="settings-back-btn" id="settings-back-btn" aria-label="Back to Settings">
                <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>
                <span>Settings</span>
              </button>
              <h2 id="settings-modal-title" class="settings-title">Settings</h2>
            </div>
            <button type="button" class="settings-close-btn" id="settings-close-btn" aria-label="Close settings">
              <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>

          <div class="settings-body">
            <nav class="settings-nav" aria-label="Settings categories">
              <div class="settings-nav-group">
                <div class="settings-nav-group-label">Display</div>
                <button type="button" class="settings-nav-item active" data-section="appearance">
                  <span class="settings-nav-label">Appearance</span>
                  ${chevronSvg}
                </button>
                <button type="button" class="settings-nav-item" data-section="typography">
                  <span class="settings-nav-label">Font Size &amp; Text</span>
                  ${chevronSvg}
                </button>
              </div>

              <div class="settings-nav-group">
                <div class="settings-nav-group-label">Reading</div>
                <button type="button" class="settings-nav-item" data-section="reading">
                  <span class="settings-nav-label">Reading Experience</span>
                  ${chevronSvg}
                </button>
              </div>

              <div class="settings-nav-group">
                <div class="settings-nav-group-label">Site</div>
                <button type="button" class="settings-nav-item" data-section="general">
                  <span class="settings-nav-label">Shortcuts &amp; Data</span>
                  ${chevronSvg}
                </button>
              </div>

              <div class="settings-version">dautovic.com · ${APP_VERSION}</div>
            </nav>

            <div class="settings-detail">
              <!-- Appearance -->
              <section class="settings-section active" data-panel="appearance">
                <h3 class="settings-section-heading">Appearance</h3>
                <p class="settings-section-subtitle">Choose how the site looks on desktop and mobile.</p>
                <div class="settings-list">
                  <div class="settings-row">
                    <div class="settings-row-info">
                      <label for="setting-theme" class="settings-row-label">Theme</label>
                      <span class="settings-row-hint">Dark mode uses neutral #0a0a0a on desktop and OLED #000000 on phone.</span>
                    </div>
                    <select id="setting-theme" class="settings-select" data-key="theme">
                      <option value="system">System</option>
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                    </select>
                  </div>
                  <div class="settings-row">
                    <div class="settings-row-info">
                      <label for="setting-zoom" class="settings-row-label">App Zoom</label>
                      <span class="settings-row-hint">Scale interface controls and reading copy together.</span>
                    </div>
                    <div class="settings-range-wrap">
                      <input type="range" id="setting-zoom" class="settings-range" data-key="appZoom" min="100" max="160" step="1" value="100" aria-label="App Zoom percentage">
                      <span id="setting-zoom-value" class="settings-range-value">100%</span>
                    </div>
                  </div>
                </div>
              </section>

              <!-- Font Size & Text -->
              <section class="settings-section" data-panel="typography">
                <h3 class="settings-section-heading">Font Size &amp; Text</h3>
                <p class="settings-section-subtitle">Adjust reading scale and article typeface.</p>
                <div class="settings-list">
                  <div class="settings-row">
                    <div class="settings-row-info">
                      <label for="setting-text-size" class="settings-row-label">Font Size</label>
                      <span class="settings-row-hint">Scales headlines and body text anchored at 17px default.</span>
                    </div>
                    <select id="setting-text-size" class="settings-select" data-key="textSize">
                      <option value="default">Default</option>
                      <option value="comfortable">Large</option>
                    </select>
                  </div>
                  <div class="settings-row">
                    <div class="settings-row-info">
                      <label for="setting-article-font" class="settings-row-label">Article Font</label>
                      <span class="settings-row-hint">Applies to long-form story pages.</span>
                    </div>
                    <select id="setting-article-font" class="settings-select" data-key="articleFont">
                      <option value="serif">Newsreader Serif</option>
                      <option value="sans">System Sans</option>
                    </select>
                  </div>
                </div>
              </section>

              <!-- Reading Experience -->
              <section class="settings-section" data-panel="reading">
                <h3 class="settings-section-heading">Reading Experience</h3>
                <p class="settings-section-subtitle">Customize how stories and lists behave.</p>
                <div class="settings-list">
                  <div class="settings-row">
                    <div class="settings-row-info">
                      <label for="setting-progress" class="settings-row-label">Reading Progress Bar</label>
                      <span class="settings-row-hint">Thin top bar tracking scroll position inside stories.</span>
                    </div>
                    <select id="setting-progress" class="settings-select" data-key="readingProgress">
                      <option value="on">On</option>
                      <option value="off">Off</option>
                    </select>
                  </div>
                  <div class="settings-row">
                    <div class="settings-row-info">
                      <label for="setting-posts-per-page" class="settings-row-label">Stories Per Page</label>
                      <span class="settings-row-hint">Number of stories displayed per page on Home.</span>
                    </div>
                    <select id="setting-posts-per-page" class="settings-select" data-key="postsPerPage">
                      <option value="10">10</option>
                      <option value="20">20</option>
                      <option value="30">30</option>
                    </select>
                  </div>
                </div>
              </section>

              <!-- Shortcuts & Data -->
              <section class="settings-section" data-panel="general">
                <h3 class="settings-section-heading">Shortcuts &amp; Data</h3>
                <p class="settings-section-subtitle">Keyboard shortcuts, RSS feed, and local preferences.</p>
                <div class="settings-list">
                  <div class="settings-row">
                    <div class="settings-row-info">
                      <span class="settings-row-label">Focus Search</span>
                      <span class="settings-row-hint">Jump straight to the search bar on Home.</span>
                    </div>
                    <kbd class="settings-kbd">/ or ⌘K</kbd>
                  </div>
                  <div class="settings-row">
                    <div class="settings-row-info">
                      <span class="settings-row-label">Clear Search</span>
                      <span class="settings-row-hint">Clears query and restores full stream.</span>
                    </div>
                    <kbd class="settings-kbd">Esc</kbd>
                  </div>
                </div>
                <div class="settings-list">
                  <div class="settings-row">
                    <div class="settings-row-info">
                      <span class="settings-row-label">RSS Feed</span>
                      <span class="settings-row-hint">Subscribe in your favorite feed reader.</span>
                    </div>
                    <a href="/feed.xml" class="settings-pill-btn">Open Feed</a>
                  </div>
                  <div class="settings-row">
                    <div class="settings-row-info">
                      <span class="settings-row-label">Reset Preferences</span>
                      <span class="settings-row-hint">Restore theme, zoom, font size, and reading defaults.</span>
                    </div>
                    <button type="button" id="settings-reset-btn" class="settings-pill-btn">Reset</button>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </dialog>
    `;

    dialogEl = wrapper.firstElementChild;
    shellEl = dialogEl.querySelector('.settings-shell');
    document.body.appendChild(dialogEl);

    // Light-dismiss fallback for browsers without closedby support (Safari)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialogEl.addEventListener('click', (event) => {
        if (event.target !== dialogEl) return;
        const rect = dialogEl.getBoundingClientRect();
        const isInside = (
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width
        );
        if (!isInside) dialogEl.close();
      });
    }

    dialogEl.querySelector('#settings-close-btn').addEventListener('click', () => {
      dialogEl.close();
    });

    dialogEl.querySelector('#settings-back-btn').addEventListener('click', () => {
      shellEl.setAttribute('data-mobile-level', 'root');
    });

    dialogEl.querySelectorAll('.settings-nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sec = btn.getAttribute('data-section');
        switchSection(sec);
        shellEl.setAttribute('data-mobile-level', 'detail');
      });
    });

    dialogEl.querySelectorAll('.settings-select').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const key = e.target.getAttribute('data-key');
        const val = (key === 'appZoom' || key === 'postsPerPage') ? Number(e.target.value) : e.target.value;
        updateSetting(key, val);
      });
    });

    const zoomInput = dialogEl.querySelector('#setting-zoom');
    if (zoomInput) {
      zoomInput.addEventListener('input', (e) => {
        const val = clampZoom(e.target.value);
        updateSetting('appZoom', val);
      });
    }

    dialogEl.querySelector('#settings-reset-btn').addEventListener('click', () => {
      resetSettings();
    });

    syncDialogControls();
    return dialogEl;
  }

  function switchSection(sectionKey) {
    activeSection = sectionKey;
    if (!dialogEl) return;
    dialogEl.querySelectorAll('.settings-nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-section') === sectionKey);
    });
    dialogEl.querySelectorAll('.settings-section').forEach((panel) => {
      panel.classList.toggle('active', panel.getAttribute('data-panel') === sectionKey);
    });
  }

  function syncDialogControls() {
    if (!dialogEl) return;
    const themeSel = dialogEl.querySelector('#setting-theme');
    const zoomInput = dialogEl.querySelector('#setting-zoom');
    const zoomVal = dialogEl.querySelector('#setting-zoom-value');
    const sizeSel = dialogEl.querySelector('#setting-text-size');
    const fontSel = dialogEl.querySelector('#setting-article-font');
    const progSel = dialogEl.querySelector('#setting-progress');
    const perPageSel = dialogEl.querySelector('#setting-posts-per-page');
    if (themeSel) themeSel.value = current.theme;
    if (zoomInput) zoomInput.value = String(current.appZoom);
    if (zoomVal) zoomVal.textContent = `${current.appZoom}%`;
    if (sizeSel) sizeSel.value = current.textSize;
    if (fontSel) fontSel.value = current.articleFont;
    if (progSel) progSel.value = current.readingProgress;
    if (perPageSel) perPageSel.value = String(current.postsPerPage);
  }

  function openDialog() {
    const dlg = buildDialog();
    syncDialogControls();
    switchSection(activeSection);
    shellEl.setAttribute('data-mobile-level', 'root');
    if (!dlg.open) {
      dlg.showModal();
    }
  }

  function initDomBindings() {
    document.querySelectorAll('[data-open-settings]').forEach((btn) => {
      btn.addEventListener('click', () => openDialog());
    });

    // Keep quick header theme toggle synchronized with Settings storage
    const toggle = document.getElementById('theme-toggle');
    if (toggle && !toggle.dataset.settingsBound) {
      toggle.dataset.settingsBound = 'true';
      toggle.addEventListener('click', (e) => {
        // Run after any inline handler or handle directly cleanly
        e.stopImmediatePropagation();
        const cur = document.documentElement.getAttribute('data-theme');
        const next = cur === 'dark' ? 'light' : 'dark';
        updateSetting('theme', next);
      }, true);
    }

    syncThemeMetaAndIcon(resolveTheme(current.theme));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDomBindings);
  } else {
    initDomBindings();
  }
})();
