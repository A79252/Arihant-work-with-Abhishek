/**
 * ═══════════════════════════════════════════════════════════════
 * ARIHANT PUB WORK WITH ABHISHEK — APP CONTROLLER
 * Main app logic, event binding, voice search, PWA
 * ═══════════════════════════════════════════════════════════════
 */

'use strict';

// ─── APP STATE ────────────────────────────────────────────────────────────────
const AppState = {
  currentTab: 'all',
  currentSection: 'home',
  darkMode: localStorage.getItem('arihant_dark') === 'true',
  lastQuery: '',
  lastResults: null,
  voiceActive: false,
  installPrompt: null,
};

// ─── DOM REFS ─────────────────────────────────────────────────────────────────
const DOM = {
  body: () => document.getElementById('body'),
  splash: () => document.getElementById('splash-screen'),
  searchInput: () => document.getElementById('global-search'),
  clearBtn: () => document.getElementById('clear-btn'),
  voiceBtn: () => document.getElementById('voice-btn'),
  voiceIcon: () => document.getElementById('voice-icon'),
  voiceOverlay: () => document.getElementById('voice-overlay'),
  voiceStatus: () => document.getElementById('voice-status'),
  voiceTranscript: () => document.getElementById('voice-transcript'),
  voiceCancel: () => document.getElementById('voice-cancel'),
  suggestions: () => document.getElementById('search-suggestions'),
  homeSection: () => document.getElementById('home-section'),
  resultsSection: () => document.getElementById('results-section'),
  cardsGrid: () => document.getElementById('cards-grid'),
  resultsList: () => document.getElementById('results-list'),
  tabBar: () => document.getElementById('tab-bar'),
  darkToggle: () => document.getElementById('dark-toggle'),
  darkIcon: () => document.getElementById('dark-icon'),
  statsBtn: () => document.getElementById('stats-btn'),
  helpBtn: () => document.getElementById('help-btn'),
  statsModal: () => document.getElementById('stats-modal'),
  helpModal: () => document.getElementById('help-modal'),
  statsBody: () => document.getElementById('stats-body'),
  backBtn: () => document.getElementById('back-btn'),
  resultsQueryLabel: () => document.getElementById('results-query-label'),
  resultsCount: () => document.getElementById('results-count'),
  exportPdfBtn: () => document.getElementById('export-pdf-btn'),
  copyAllBtn: () => document.getElementById('copy-all-btn'),
  logoBtn: () => document.getElementById('logo-btn'),
  footerTime: () => document.getElementById('footer-time'),
  installBanner: () => document.getElementById('install-banner'),
  installBtn: () => document.getElementById('install-btn'),
  installDismiss: () => document.getElementById('install-dismiss'),
};

// ─── DARK MODE ────────────────────────────────────────────────────────────────
function applyDarkMode(dark) {
  AppState.darkMode = dark;
  const body = DOM.body();
  if (dark) {
    body.classList.add('dark-mode');
    body.classList.remove('light-mode');
    DOM.darkIcon().className = 'fas fa-sun';
  } else {
    body.classList.remove('dark-mode');
    body.classList.add('light-mode');
    DOM.darkIcon().className = 'fas fa-moon';
  }
  localStorage.setItem('arihant_dark', dark);
}

// ─── SECTION NAVIGATION ───────────────────────────────────────────────────────
function showSection(id) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(id);
  if (target) {
    target.classList.add('active');
    AppState.currentSection = id.replace('-section', '');
  }
}

// ─── TAB RENDERING ────────────────────────────────────────────────────────────
function renderTab(tabId) {
  AppState.currentTab = tabId;
  const grid = DOM.cardsGrid();

  // Update tab buttons
  DOM.tabBar().querySelectorAll('.tab').forEach(t => {
    t.classList.toggle('active', t.dataset.tab === tabId);
    t.setAttribute('aria-selected', t.dataset.tab === tabId);
  });

  // Show skeleton briefly
  grid.innerHTML = renderSkeletonCards(6);

  setTimeout(() => {
    grid.innerHTML = '';
    let items = [];

    if (tabId === 'all' || tabId === 'for') {
      items = DB.FOR.map(acc => renderFORCard(acc));
    } else if (tabId === 'executives') {
      items = DB.EXECUTIVES.map(exec => renderExecutiveCard(exec));
    } else if (tabId === 'publication' || tabId === 'cbse' || tabId === 'pkn') {
      const channel = tabId === 'publication' ? 'publication' : tabId;
      const cities = DB.getCitiesForChannel(channel);
      items = cities.map(city => renderCityCard(city));
    }

    if (items.length === 0) {
      grid.innerHTML = '<p style="color:var(--text-muted);padding:20px">No items found.</p>';
    } else {
      items.forEach(item => grid.appendChild(item));
    }
  }, 200);
}

// ─── SEARCH EXECUTION ─────────────────────────────────────────────────────────
function runSearch(query) {
  if (!query || !query.trim()) return;
  AppState.lastQuery = query;

  // Hide suggestions
  DOM.suggestions().classList.remove('open');
  DOM.searchInput().value = query;
  DOM.clearBtn().style.display = 'flex';

  const result = SearchEngine.performSearch(query);
  AppState.lastResults = result;

  showSection('results-section');
  renderResults(result);
}

// ─── RESULT RENDERER ──────────────────────────────────────────────────────────
function renderResults(result) {
  const list = DOM.resultsList();
  const queryLabel = DOM.resultsQueryLabel();
  const countLabel = DOM.resultsCount();

  list.innerHTML = '';
  queryLabel.textContent = `"${result.query}"`;

  if (result.type === 'empty') {
    countLabel.textContent = '';
    list.innerHTML = '<p style="color:var(--text-muted)">Please enter a search term.</p>';
    return;
  }

  if (result.type === 'not_found') {
    countLabel.textContent = '';
    list.innerHTML = `
      <div class="no-result">
        <div class="no-result-icon">🔍</div>
        <div class="no-result-title">No Results Found</div>
        <div class="no-result-sub">
          No FOR account, city, or executive matched your query.<br>
          Please check the spelling or try a different search term.
        </div>
        <div class="no-result-badge">DATA NOT FOUND</div>
      </div>`;
    return;
  }

  if (result.type === 'for') {
    countLabel.textContent = `${result.results.length} result(s) · ${result.matchLabel}`;
    result.results.forEach(acc => {
      list.appendChild(renderResultCard(acc, result.matchType, result.matchLabel));
    });

    // Export all
    DOM.exportPdfBtn().onclick = () => {
      if (result.results.length === 1) {
        exportPDF(result.results[0], result.matchLabel);
      } else {
        showToast('Select an individual result to export.', 'info');
      }
    };
    DOM.copyAllBtn().onclick = () => {
      const text = result.results.map(a =>
        SearchEngine.formatResultAsText(a, result.matchLabel)
      ).join('\n\n');
      copyToClipboard(text);
      showToast('All results copied!', 'success');
    };
    return;
  }

  if (result.type === 'city' || result.type === 'city_channel') {
    const city = result.city;
    const channel = result.channel || null;
    countLabel.textContent = `City: ${city}${channel ? ' · ' + channel.toUpperCase() : ''}`;

    // Channel territory section
    const info = result.cityTerritoryInfo || [];
    if (info.length > 0) {
      const infoDiv = document.createElement('div');
      infoDiv.className = 'result-card';
      infoDiv.style.cursor = 'default';

      const execHTML = info.map(i => {
        const m = CHANNEL_META[i.channel];
        return `
          <div class="result-exec-box ${m.rebCls}">
            <div class="reb-icon"><i class="fas ${m.icon}"></i></div>
            <div class="reb-content">
              <div class="reb-channel">${i.channel.toUpperCase()}</div>
              <div class="reb-exec-name">${i.executive.name}</div>
            </div>
          </div>`;
      }).join('');

      infoDiv.innerHTML = `
        <div class="result-card-top" style="margin-bottom:10px">
          <div class="result-card-left">
            <div class="result-match-badge match-100" style="margin-bottom:6px">
              <i class="fas fa-check-circle"></i> 100% VERIFIED
            </div>
            <div class="result-for-name">${city}</div>
            <div class="result-fullname">City Territory Information</div>
          </div>
        </div>
        <div class="result-exec-grid">${execHTML}</div>`;
      list.appendChild(infoDiv);
    }

    // FOR accounts in this city
    if (result.forAccounts && result.forAccounts.length > 0) {
      const heading = document.createElement('div');
      heading.style.cssText = 'font-size:13px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:1px;margin:16px 0 8px;';
      heading.textContent = `FOR Accounts in ${city} (${result.forAccounts.length})`;
      list.appendChild(heading);
      result.forAccounts.forEach(acc => {
        list.appendChild(renderResultCard(acc, '100', '100% VERIFIED'));
      });
    }

    if (info.length === 0 && (!result.forAccounts || result.forAccounts.length === 0)) {
      list.innerHTML = `
        <div class="no-result">
          <div class="no-result-icon">🏙️</div>
          <div class="no-result-title">City Not in Territory</div>
          <div class="no-result-sub">No executive territory data found for "${city}".</div>
          <div class="no-result-badge">UNABLE TO VERIFY</div>
        </div>`;
    }

    DOM.exportPdfBtn().onclick = () => showToast('Select an account to export.', 'info');
    DOM.copyAllBtn().onclick = () => {
      const text = `City: ${city}\n` +
        info.map(i => `${i.channel.toUpperCase()}: ${i.executive.name}`).join('\n');
      copyToClipboard(text);
      showToast('Copied!', 'success');
    };
    return;
  }

  if (result.type === 'executive') {
    const exec = result.executive;
    countLabel.textContent = `Executive Profile`;

    const card = document.createElement('div');
    card.className = 'result-card';
    card.style.cursor = 'default';

    const territoryHTML = Object.entries(exec.territories)
      .filter(([, cities]) => cities.length > 0)
      .map(([ch, cities]) => {
        const m = CHANNEL_META[ch];
        return `
          <div style="margin-bottom:12px">
            <div class="exec-territory-label ${m.tlCls}" style="display:inline-flex;margin-bottom:6px">
              <i class="fas ${m.icon}"></i> ${ch.toUpperCase()} (${cities.length})
            </div>
            <div class="exec-city-chips">
              ${cities.map(c => `<span class="exec-city-chip">${DB.normaliseCity(c)}</span>`).join('')}
            </div>
          </div>`;
      }).join('');

    card.innerHTML = `
      <div class="result-card-top" style="margin-bottom:14px">
        <div class="result-card-left">
          <div class="result-match-badge match-100" style="margin-bottom:6px">
            <i class="fas fa-check-circle"></i> 100% VERIFIED
          </div>
          <div style="display:flex;align-items:center;gap:12px">
            <div class="exec-avatar" style="width:50px;height:50px;font-size:18px;flex-shrink:0">${exec.initials}</div>
            <div>
              <div class="result-for-name">${exec.name}</div>
              <div class="result-fullname">Field Executive · Arihant Publications</div>
            </div>
          </div>
        </div>
      </div>
      <div class="divider" style="margin:12px 0"></div>
      <div>${territoryHTML}</div>`;
    list.appendChild(card);

    DOM.exportPdfBtn().style.display = 'none';
    DOM.copyAllBtn().onclick = () => {
      const channels = Object.entries(exec.territories)
        .filter(([,v]) => v.length > 0)
        .map(([ch, cities]) => `${ch.toUpperCase()}: ${cities.map(c => DB.normaliseCity(c)).join(', ')}`)
        .join('\n');
      copyToClipboard(`Executive: ${exec.name}\n${channels}`);
      showToast('Copied!', 'success');
    };
    return;
  }
}

// ─── AUTOCOMPLETE ─────────────────────────────────────────────────────────────
let suggestTimer = null;
function handleSearchInput(e) {
  const val = e.target.value;
  DOM.clearBtn().style.display = val.length > 0 ? 'flex' : 'none';

  clearTimeout(suggestTimer);
  if (!val.trim()) {
    DOM.suggestions().classList.remove('open');
    return;
  }

  suggestTimer = setTimeout(() => {
    const suggs = SearchEngine.getAutocompleteSuggestions(val);
    renderSuggestions(suggs);
  }, 120);
}

function renderSuggestions(suggs) {
  const container = DOM.suggestions();
  container.innerHTML = '';
  if (!suggs.length) { container.classList.remove('open'); return; }

  suggs.forEach((s, i) => {
    const li = document.createElement('li');
    li.className = 'suggestion-item';
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', 'false');
    li.innerHTML = `
      <div class="suggestion-icon"><i class="fas ${s.icon}"></i></div>
      <div class="suggestion-text">
        <div class="suggestion-name">${s.name}</div>
        <div class="suggestion-sub">${s.sub}</div>
      </div>
      <span class="suggestion-badge">${s.badge}</span>`;
    li.addEventListener('click', () => {
      DOM.searchInput().value = s.query;
      container.classList.remove('open');
      runSearch(s.query);
    });
    li.addEventListener('mouseenter', () => {
      container.querySelectorAll('.suggestion-item').forEach(el => el.classList.remove('active'));
      li.classList.add('active');
    });
    container.appendChild(li);
  });
  container.classList.add('open');
}

// ─── KEYBOARD NAVIGATION ─────────────────────────────────────────────────────
function handleSearchKeydown(e) {
  const suggestions = DOM.suggestions();
  const items = suggestions.querySelectorAll('.suggestion-item');
  const active = suggestions.querySelector('.suggestion-item.active');

  if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (!active) { items[0]?.classList.add('active'); }
    else {
      active.classList.remove('active');
      const next = active.nextElementSibling;
      if (next) next.classList.add('active');
      else items[0]?.classList.add('active');
    }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (active) {
      active.classList.remove('active');
      const prev = active.previousElementSibling;
      if (prev) prev.classList.add('active');
      else items[items.length - 1]?.classList.add('active');
    }
  } else if (e.key === 'Enter') {
    if (active) {
      active.click();
    } else {
      suggestions.classList.remove('open');
      runSearch(DOM.searchInput().value);
    }
  } else if (e.key === 'Escape') {
    suggestions.classList.remove('open');
    DOM.searchInput().blur();
  }
}

// ─── VOICE SEARCH ─────────────────────────────────────────────────────────────
let recognition = null;

function startVoiceSearch() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    showToast('Voice search not supported on this browser.', 'error');
    return;
  }

  recognition = new SR();
  recognition.lang = 'en-IN';
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  AppState.voiceActive = true;
  DOM.voiceOverlay().classList.remove('hidden');
  DOM.voiceStatus().textContent = 'Listening…';
  DOM.voiceTranscript().textContent = '';
  DOM.voiceBtn().classList.add('recording');
  DOM.voiceIcon().className = 'fas fa-microphone-slash';

  recognition.onresult = e => {
    const transcript = Array.from(e.results)
      .map(r => r[0].transcript).join('');
    DOM.voiceTranscript().textContent = transcript;
    DOM.voiceStatus().textContent = e.results[0].isFinal ? 'Got it!' : 'Listening…';
  };

  recognition.onend = () => {
    const transcript = DOM.voiceTranscript().textContent;
    stopVoiceSearch();
    if (transcript.trim()) {
      DOM.searchInput().value = transcript;
      setTimeout(() => runSearch(transcript), 300);
    }
  };

  recognition.onerror = e => {
    stopVoiceSearch();
    const msgs = {
      'no-speech': 'No speech detected. Try again.',
      'not-allowed': 'Microphone access denied.',
      'network': 'Network error. Check connection.',
    };
    showToast(msgs[e.error] || 'Voice search error.', 'error');
  };

  recognition.start();
}

function stopVoiceSearch() {
  if (recognition) { try { recognition.stop(); } catch(e) {} }
  AppState.voiceActive = false;
  DOM.voiceOverlay().classList.add('hidden');
  DOM.voiceBtn().classList.remove('recording');
  DOM.voiceIcon().className = 'fas fa-microphone';
}

// ─── STATS MODAL ──────────────────────────────────────────────────────────────
function buildStats() {
  const pubCities = DB.getCitiesForChannel('publication').length;
  const cbseCities = DB.getCitiesForChannel('cbse').length;
  const pknCities = DB.getCitiesForChannel('pkn').length;

  const execRows = DB.EXECUTIVES.map(exec => {
    const channels = Object.entries(exec.territories)
      .filter(([,v]) => v.length > 0)
      .map(([ch, v]) => {
        const m = CHANNEL_META[ch];
        return `<span class="stats-exec-pill ${m.pillCls}">${m.label}: ${v.length}</span>`;
      }).join('');
    return `
      <div class="stats-exec-item">
        <div class="stats-exec-avatar">${exec.initials}</div>
        <div style="flex:1;min-width:0">
          <div class="stats-exec-name">${exec.name}</div>
          <div class="stats-exec-pills">${channels}</div>
        </div>
      </div>`;
  }).join('');

  DOM.statsBody().innerHTML = `
    <div class="stats-grid">
      <div class="stat-box">
        <div class="stat-box-num">${DB.FOR.length}</div>
        <div class="stat-box-label">Total FOR Accounts</div>
      </div>
      <div class="stat-box">
        <div class="stat-box-num">${DB.EXECUTIVES.length}</div>
        <div class="stat-box-label">Field Executives</div>
      </div>
      <div class="stat-box">
        <div class="stat-box-num">${pubCities}</div>
        <div class="stat-box-label">Publication Cities</div>
      </div>
      <div class="stat-box">
        <div class="stat-box-num">${cbseCities}</div>
        <div class="stat-box-label">CBSE Cities</div>
      </div>
      <div class="stat-box">
        <div class="stat-box-num">${pknCities}</div>
        <div class="stat-box-label">PKN Cities</div>
      </div>
      <div class="stat-box">
        <div class="stat-box-num">3</div>
        <div class="stat-box-label">Channels</div>
      </div>
    </div>
    <div class="stats-section-title">Executive Profiles</div>
    <div class="stats-exec-list">${execRows}</div>`;
}

// ─── UPDATE FOOTER TIME ───────────────────────────────────────────────────────
function updateFooterTime() {
  const el = DOM.footerTime();
  if (el) {
    const now = new Date();
    el.textContent = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }
}

// ─── PWA INSTALL ──────────────────────────────────────────────────────────────
function initPWAInstall() {
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    AppState.installPrompt = e;
    if (!localStorage.getItem('arihant_install_dismissed')) {
      setTimeout(() => DOM.installBanner().classList.remove('hidden'), 5000);
    }
  });

  DOM.installBtn().addEventListener('click', async () => {
    if (AppState.installPrompt) {
      AppState.installPrompt.prompt();
      const { outcome } = await AppState.installPrompt.userChoice;
      if (outcome === 'accepted') showToast('App installed successfully!', 'success');
      DOM.installBanner().classList.add('hidden');
      AppState.installPrompt = null;
    }
  });

  DOM.installDismiss().addEventListener('click', () => {
    DOM.installBanner().classList.add('hidden');
    localStorage.setItem('arihant_install_dismissed', '1');
  });
}

// ─── MAIN INIT ────────────────────────────────────────────────────────────────
function init() {
  // Splash
  setTimeout(() => DOM.splash().classList.add('hidden'), 1900);

  // Dark mode
  applyDarkMode(AppState.darkMode);

  // Footer time
  updateFooterTime();
  setInterval(updateFooterTime, 60000);

  // Render home tab
  setTimeout(() => renderTab('all'), 2000);

  // Tab bar
  DOM.tabBar().addEventListener('click', e => {
    const tab = e.target.closest('.tab');
    if (tab) renderTab(tab.dataset.tab);
  });

  // Search input
  DOM.searchInput().addEventListener('input', handleSearchInput);
  DOM.searchInput().addEventListener('keydown', handleSearchKeydown);
  DOM.searchInput().addEventListener('focus', () => {
    if (DOM.searchInput().value.trim()) {
      renderSuggestions(SearchEngine.getAutocompleteSuggestions(DOM.searchInput().value));
    }
  });

  // Search button
  document.getElementById('search-btn').addEventListener('click', () => {
    DOM.suggestions().classList.remove('open');
    runSearch(DOM.searchInput().value);
  });

  // Clear button
  DOM.clearBtn().addEventListener('click', () => {
    DOM.searchInput().value = '';
    DOM.clearBtn().style.display = 'none';
    DOM.suggestions().classList.remove('open');
    DOM.searchInput().focus();
  });

  // Voice button
  DOM.voiceBtn().addEventListener('click', () => {
    if (AppState.voiceActive) stopVoiceSearch();
    else startVoiceSearch();
  });
  DOM.voiceCancel().addEventListener('click', stopVoiceSearch);

  // Close suggestions on outside click
  document.addEventListener('click', e => {
    if (!e.target.closest('#search-container') && !e.target.closest('#search-suggestions')) {
      DOM.suggestions().classList.remove('open');
    }
  });

  // Back button
  DOM.backBtn().addEventListener('click', () => {
    showSection('home-section');
    DOM.exportPdfBtn().style.display = '';
    DOM.resultsQueryLabel().textContent = '';
    DOM.resultsCount().textContent = '';
  });

  // Logo
  DOM.logoBtn().addEventListener('click', () => {
    showSection('home-section');
    DOM.searchInput().value = '';
    DOM.clearBtn().style.display = 'none';
  });
  DOM.logoBtn().addEventListener('keydown', e => {
    if (e.key === 'Enter') DOM.logoBtn().click();
  });

  // Dark toggle
  DOM.darkToggle().addEventListener('click', () => applyDarkMode(!AppState.darkMode));

  // Stats button
  DOM.statsBtn().addEventListener('click', () => {
    buildStats();
    DOM.statsModal().classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  });

  // Help button
  DOM.helpBtn().addEventListener('click', () => {
    document.getElementById('help-modal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  });

  // Modal close buttons
  document.getElementById('modal-close').addEventListener('click', () => UI.closeModal('detail-modal'));
  document.getElementById('modal-backdrop').addEventListener('click', () => UI.closeModal('detail-modal'));
  document.getElementById('stats-modal-close').addEventListener('click', () => {
    DOM.statsModal().classList.add('hidden');
    document.body.style.overflow = '';
  });
  document.getElementById('stats-modal-backdrop').addEventListener('click', () => {
    DOM.statsModal().classList.add('hidden');
    document.body.style.overflow = '';
  });
  document.getElementById('help-modal-close').addEventListener('click', () => {
    document.getElementById('help-modal').classList.add('hidden');
    document.body.style.overflow = '';
  });
  document.getElementById('help-modal-backdrop').addEventListener('click', () => {
    document.getElementById('help-modal').classList.add('hidden');
    document.body.style.overflow = '';
  });

  // Keyboard: ESC closes modals
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      UI.closeModal('detail-modal');
      DOM.statsModal().classList.add('hidden');
      document.getElementById('help-modal').classList.add('hidden');
      document.body.style.overflow = '';
      if (AppState.voiceActive) stopVoiceSearch();
    }
  });

  // Quick search chips
  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const q = chip.dataset.query;
      DOM.searchInput().value = q;
      DOM.clearBtn().style.display = 'flex';
      runSearch(q);
    });
  });

  // PWA Install
  initPWAInstall();

  // Service Worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

// ─── EXPOSE FOR INLINE CALLS ──────────────────────────────────────────────────
window.App = { runSearch };

// ─── BOOT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', init);
