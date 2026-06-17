/**
 * ═══════════════════════════════════════════════════════════════
 * ARIHANT PUB WORK WITH ABHISHEK — UI RENDERING
 * Card generators, modal builders, result renderers
 * ═══════════════════════════════════════════════════════════════
 */

'use strict';

// ─── CHANNEL LABELS ──────────────────────────────────────────────────────────
const CHANNEL_META = {
  publication: { label: 'PUB', icon: 'fa-book', cls: 'pub', pillCls: 'pill-pub', rebCls: 'reb-pub', tlCls: 'tl-pub', dotCls: 'dot-pub' },
  cbse:        { label: 'CBSE', icon: 'fa-graduation-cap', cls: 'cbse', pillCls: 'pill-cbse', rebCls: 'reb-cbse', tlCls: 'tl-cbse', dotCls: 'dot-cbse' },
  pkn:         { label: 'PKN', icon: 'fa-star', cls: 'pkn', pillCls: 'pill-pkn', rebCls: 'reb-pkn', tlCls: 'tl-pkn', dotCls: 'dot-pkn' },
};

// ─── FOR CARD ─────────────────────────────────────────────────────────────────
function renderFORCard(acc) {
  const execs = acc.executives || {};
  const channels = [];
  if (execs.publication) channels.push('publication');
  if (execs.cbse) channels.push('cbse');
  if (execs.pkn) channels.push('pkn');

  const channelPills = channels.map(ch => {
    const m = CHANNEL_META[ch];
    return `<span class="channel-pill ${m.pillCls}">${m.label}</span>`;
  }).join('');

  const execRows = channels.map(ch => {
    const m = CHANNEL_META[ch];
    const name = execs[ch];
    return `
      <div class="exec-row">
        <span class="exec-dot ${m.dotCls}"></span>
        <span class="exec-label">${m.label}</span>
        <span class="exec-name">${name}</span>
      </div>`;
  }).join('');

  const tagsHtml = (acc.tags || []).map(t => `<span class="channel-pill" style="background:#f3f3f3;color:#555">${t}</span>`).join('');

  const card = document.createElement('article');
  card.className = 'for-card';
  card.setAttribute('data-id', acc.id);
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');
  card.setAttribute('aria-label', `${acc.shortName}, ${acc.city}`);
  card.innerHTML = `
    <div class="for-card-header">
      <div class="for-card-icon"><i class="fas fa-store"></i></div>
      <div>
        <div class="for-card-name">${acc.shortName}</div>
        <div class="for-card-fullname">${acc.fullName}</div>
      </div>
    </div>
    <div class="for-card-city-row">
      <span class="for-city-tag"><i class="fas fa-map-marker-alt"></i>${acc.city}</span>
      ${tagsHtml}
    </div>
    <div class="for-card-channels">${channelPills}</div>
    ${execRows ? `<div class="for-card-execs">${execRows}</div>` : ''}
  `;
  card.addEventListener('click', () => UI.openFORModal(acc));
  card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') UI.openFORModal(acc); });
  return card;
}

// ─── EXECUTIVE CARD ───────────────────────────────────────────────────────────
function renderExecutiveCard(exec) {
  const territoryGroups = Object.entries(exec.territories)
    .filter(([, cities]) => cities.length > 0)
    .map(([channel, cities]) => {
      const m = CHANNEL_META[channel];
      const cityChips = cities.map(c =>
        `<span class="exec-city-chip">${DB.normaliseCity(c)}</span>`
      ).join('');
      return `
        <div class="exec-territory-group">
          <span class="exec-territory-label ${m.tlCls}">
            <i class="fas ${m.icon}"></i> ${m.label}
          </span>
          <div class="exec-city-chips">${cityChips}</div>
        </div>`;
    }).join('');

  const card = document.createElement('article');
  card.className = 'exec-card';
  card.setAttribute('data-id', exec.id);
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');
  card.setAttribute('aria-label', `Executive: ${exec.name}`);
  card.innerHTML = `
    <div class="exec-card-header">
      <div class="exec-avatar">${exec.initials}</div>
      <div>
        <div class="exec-card-name">${exec.name}</div>
        <div class="exec-card-role">Field Executive</div>
      </div>
    </div>
    <div class="exec-territories">${territoryGroups}</div>
  `;
  card.addEventListener('click', () => UI.openExecutiveModal(exec));
  card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') UI.openExecutiveModal(exec); });
  return card;
}

// ─── CITY CARD ────────────────────────────────────────────────────────────────
function renderCityCard(city) {
  const forCount = DB.FOR.filter(a => DB.normaliseCity(a.city).toLowerCase() === city.toLowerCase()).length;
  const card = document.createElement('article');
  card.className = 'city-card';
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');
  card.setAttribute('aria-label', `City: ${city}`);
  card.innerHTML = `
    <div class="city-card-header">
      <div class="city-icon"><i class="fas fa-city"></i></div>
      <div>
        <div class="city-card-name">${city}</div>
        <div class="city-card-count">${forCount > 0 ? forCount + ' FOR account(s)' : 'Territory only'}</div>
      </div>
    </div>
    <div class="for-card-channels">
      ${['publication','cbse','pkn'].map(ch => {
        const exec = DB.getExecutiveForCityChannel(city, ch);
        const m = CHANNEL_META[ch];
        return exec ? `<span class="channel-pill ${m.pillCls}">${m.label}: ${exec}</span>` : '';
      }).join('')}
    </div>
  `;
  card.addEventListener('click', () => App.runSearch(city));
  card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') App.runSearch(city); });
  return card;
}

// ─── RESULT CARD ──────────────────────────────────────────────────────────────
function renderResultCard(acc, matchType, matchLabel) {
  const execs = acc.executives || {};
  const matchCls = matchType === '100' ? 'match-100' : matchType === '50' ? 'match-50' : 'match-0';
  const matchIcon = matchType === '100' ? 'fa-check-circle' : matchType === '50' ? 'fa-exclamation-circle' : 'fa-times-circle';

  const execBoxes = ['publication','cbse','pkn'].map(ch => {
    const m = CHANNEL_META[ch];
    const exec = execs[ch];
    return `
      <div class="result-exec-box ${m.rebCls}">
        <div class="reb-icon"><i class="fas ${m.icon}"></i></div>
        <div class="reb-content">
          <div class="reb-channel">${m.label}</div>
          <div class="reb-exec-name">${exec || '<span class="reb-not-assigned">Not Assigned</span>'}</div>
        </div>
      </div>`;
  }).join('');

  const card = document.createElement('article');
  card.className = 'result-card';
  card.setAttribute('data-id', acc.id);
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');
  card.setAttribute('aria-label', `Result: ${acc.shortName}`);

  card.innerHTML = `
    <div class="result-card-top">
      <div class="result-card-left">
        <div class="result-match-badge ${matchCls}">
          <i class="fas ${matchIcon}"></i> ${matchLabel}
        </div>
        <div class="result-for-name">${acc.shortName}</div>
        <div class="result-fullname">${acc.fullName}</div>
        <div class="result-city-badge">
          <span class="result-city-pill">
            <i class="fas fa-map-marker-alt"></i> ${acc.city}
          </span>
        </div>
      </div>
      <div class="result-card-actions">
        <button class="result-action-icon copy-btn" title="Copy Result" aria-label="Copy Result">
          <i class="fas fa-copy"></i>
        </button>
        <button class="result-action-icon pdf-btn" title="Export PDF" aria-label="Export PDF">
          <i class="fas fa-file-pdf"></i>
        </button>
        <button class="result-action-icon detail-btn" title="View Details" aria-label="View Details">
          <i class="fas fa-expand-alt"></i>
        </button>
      </div>
    </div>
    <div class="result-exec-grid">${execBoxes}</div>
  `;

  // Card-level click → open modal
  card.addEventListener('click', e => {
    if (!e.target.closest('.result-card-actions')) {
      UI.openFORModal(acc, matchLabel);
    }
  });
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter') UI.openFORModal(acc, matchLabel);
  });

  // Action buttons
  card.querySelector('.copy-btn').addEventListener('click', e => {
    e.stopPropagation();
    copyToClipboard(SearchEngine.formatResultAsText(acc, matchLabel));
    showToast('Result copied to clipboard!', 'success');
  });
  card.querySelector('.pdf-btn').addEventListener('click', e => {
    e.stopPropagation();
    exportPDF(acc, matchLabel);
  });
  card.querySelector('.detail-btn').addEventListener('click', e => {
    e.stopPropagation();
    UI.openFORModal(acc, matchLabel);
  });

  return card;
}

// ─── FOR DETAIL MODAL CONTENT ─────────────────────────────────────────────────
function buildFORModalBody(acc, matchLabel) {
  const execs = acc.executives || {};
  const ml = matchLabel || '100% VERIFIED';
  const matchCls = ml.includes('100') ? 'match-100' : ml.includes('50') ? 'match-50' : 'match-0';
  const matchIcon = ml.includes('100') ? 'fa-check-circle' : 'fa-exclamation-circle';

  const execRows = ['publication','cbse','pkn'].map(ch => {
    const m = CHANNEL_META[ch];
    const exec = execs[ch];
    return `
      <div class="mds-exec-row">
        <div class="mds-exec-icon" style="background: var(--orange-pale)">
          <i class="fas ${m.icon}" style="color: var(--orange)"></i>
        </div>
        <div class="mds-exec-info">
          <div class="mds-exec-channel" style="color: var(--text-muted)">${m.label} EXECUTIVE</div>
          <div class="mds-exec-name">${exec || '<em style="color:var(--text-muted);font-size:12px">Not Assigned</em>'}</div>
        </div>
      </div>`;
  }).join('');

  const tags = (acc.tags || []).map(t =>
    `<span class="channel-pill" style="background:#f3f3f3;color:#555">${t}</span>`
  ).join(' ');

  return `
    <div class="modal-detail-section">
      <div class="mds-title">Match Status</div>
      <span class="result-match-badge ${matchCls}" style="display:inline-flex;margin-bottom:0">
        <i class="fas ${matchIcon}"></i> ${ml}
      </span>
    </div>
    <div class="divider"></div>
    <div class="modal-detail-section">
      <div class="mds-title">FOR Account</div>
      <div class="mds-value">${acc.shortName}</div>
      <div class="mds-sub">${acc.fullName}</div>
      ${tags ? `<div style="margin-top:8px">${tags}</div>` : ''}
    </div>
    <div class="modal-detail-section">
      <div class="mds-title">City</div>
      <div class="mds-city-row">
        <span class="mds-city-big">
          <i class="fas fa-map-marker-alt"></i> ${acc.city}
        </span>
        ${acc.city2 ? `<span class="mds-city-big" style="background:var(--gray-700)"><i class="fas fa-map-marker-alt"></i> ${acc.city2}</span>` : ''}
      </div>
    </div>
    <div class="divider"></div>
    <div class="modal-detail-section">
      <div class="mds-title">Executive Assignments</div>
      <div class="mds-exec-grid">${execRows}</div>
    </div>
  `;
}

// ─── EXECUTIVE MODAL CONTENT ─────────────────────────────────────────────────
function buildExecutiveModalBody(exec) {
  const territoryGroups = Object.entries(exec.territories)
    .filter(([, cities]) => cities.length > 0)
    .map(([channel, cities]) => {
      const m = CHANNEL_META[channel];
      const cityRows = cities.map(c => {
        const norm = DB.normaliseCity(c);
        const forCount = DB.FOR.filter(a => DB.normaliseCity(a.city).toLowerCase() === norm.toLowerCase()).length;
        return `
          <tr>
            <td style="padding:6px 8px;font-size:13px;font-weight:500;color:var(--text-primary)">${norm}</td>
            <td style="padding:6px 8px;font-size:11px;color:var(--text-muted)">${forCount > 0 ? forCount + ' FOR' : '—'}</td>
          </tr>`;
      }).join('');

      return `
        <div class="modal-detail-section">
          <div class="mds-title">
            <span class="exec-territory-label ${m.tlCls}" style="display:inline-flex">
              <i class="fas ${m.icon}"></i> ${channel.toUpperCase()} TERRITORIES (${cities.length})
            </span>
          </div>
          <table style="width:100%;border-collapse:collapse;border:1px solid var(--border);border-radius:var(--radius-md);overflow:hidden;margin-top:4px">
            <thead>
              <tr style="background:var(--bg-page)">
                <th style="padding:6px 8px;font-size:11px;text-align:left;color:var(--text-muted);font-weight:700">CITY</th>
                <th style="padding:6px 8px;font-size:11px;text-align:left;color:var(--text-muted);font-weight:700">FOR ACCOUNTS</th>
              </tr>
            </thead>
            <tbody>${cityRows}</tbody>
          </table>
        </div>`;
    }).join('');

  return `
    <div class="modal-detail-section">
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:4px">
        <div class="exec-avatar" style="width:56px;height:56px;font-size:22px">${exec.initials}</div>
        <div>
          <div style="font-size:22px;font-weight:800;color:var(--text-primary)">${exec.name}</div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:2px">Field Executive · Arihant Publications</div>
        </div>
      </div>
    </div>
    <div class="divider"></div>
    ${territoryGroups}
  `;
}

// ─── CITY TERRITORY MODAL CONTENT ─────────────────────────────────────────────
function buildCityModalBody(city, forAccounts, cityTerritoryInfo, channel) {
  const channelFilter = channel ? channel.toLowerCase() : null;
  const filteredInfo = channelFilter
    ? cityTerritoryInfo.filter(i => i.channel === channelFilter)
    : cityTerritoryInfo;

  const execSection = filteredInfo.length > 0 ? filteredInfo.map(info => {
    const m = CHANNEL_META[info.channel];
    return `
      <div class="mds-exec-row">
        <div class="mds-exec-icon" style="background:var(--orange-pale)">
          <i class="fas ${m.icon}" style="color:var(--orange)"></i>
        </div>
        <div class="mds-exec-info">
          <div class="mds-exec-channel" style="color:var(--text-muted)">${info.channel.toUpperCase()} EXECUTIVE</div>
          <div class="mds-exec-name">${info.executive.name}</div>
        </div>
      </div>`;
  }).join('') : '<p style="color:var(--text-muted);font-size:13px">No executive assigned for this channel.</p>';

  const forRows = forAccounts.map(acc => `
    <div class="for-card" style="cursor:pointer;margin-bottom:8px" onclick="UI.openFORModal(DB.FOR.find(a=>a.id==='${acc.id}'))">
      <div class="for-card-header">
        <div class="for-card-icon"><i class="fas fa-store"></i></div>
        <div>
          <div class="for-card-name">${acc.shortName}</div>
          <div class="for-card-fullname">${acc.fullName}</div>
        </div>
      </div>
    </div>`).join('');

  return `
    <div class="modal-detail-section">
      <div class="mds-title">City</div>
      <div class="mds-city-row">
        <span class="mds-city-big"><i class="fas fa-map-marker-alt"></i> ${city}</span>
        ${channel ? `<span class="channel-pill ${CHANNEL_META[channel.toLowerCase()]?.pillCls || ''}">${channel.toUpperCase()}</span>` : ''}
      </div>
    </div>
    <div class="divider"></div>
    <div class="modal-detail-section">
      <div class="mds-title">Executive Coverage</div>
      <div class="mds-exec-grid">${execSection}</div>
    </div>
    ${forAccounts.length > 0 ? `
    <div class="divider"></div>
    <div class="modal-detail-section">
      <div class="mds-title">FOR Accounts in ${city} (${forAccounts.length})</div>
      ${forRows}
    </div>` : ''}
  `;
}

// ─── SKELETON LOADER ─────────────────────────────────────────────────────────
function renderSkeletonCards(count = 6) {
  return Array.from({length: count}, () => `
    <div class="skel-card">
      <div style="display:flex;gap:10px;margin-bottom:12px">
        <div class="skeleton skel-circle"></div>
        <div style="flex:1">
          <div class="skeleton skel-line skel-med"></div>
          <div class="skeleton skel-line skel-short" style="margin-top:4px"></div>
        </div>
      </div>
      <div class="skeleton skel-line skel-full"></div>
      <div class="skeleton skel-line skel-med" style="margin-top:6px"></div>
    </div>
  `).join('');
}

// ─── TOAST NOTIFICATION ──────────────────────────────────────────────────────
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const icons = { success: 'fa-check-circle', error: 'fa-times-circle', info: 'fa-info-circle' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<i class="fas ${icons[type]} toast-icon"></i> ${message}`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('out');
    setTimeout(() => toast.remove(), 350);
  }, 2800);
}

// ─── CLIPBOARD ──────────────────────────────────────────────────────────────
function copyToClipboard(text) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).catch(() => legacyCopy(text));
  } else {
    legacyCopy(text);
  }
}
function legacyCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select(); document.execCommand('copy');
  document.body.removeChild(ta);
}

// ─── PDF EXPORT ──────────────────────────────────────────────────────────────
function exportPDF(acc, matchLabel) {
  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a6' });
    const ml = matchLabel || '100% VERIFIED';

    // Header bar
    doc.setFillColor(232, 80, 10);
    doc.rect(0, 0, 105, 18, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14); doc.setFont('helvetica', 'bold');
    doc.text('ARIHANT PUBLICATIONS', 8, 11);
    doc.setFontSize(8); doc.setFont('helvetica', 'normal');
    doc.text('Field Operations Result', 8, 16);

    // Subtitle
    doc.setTextColor(80, 80, 80); doc.setFontSize(9); doc.setFont('helvetica', 'normal');
    doc.text('Work With Abhishek', 70, 13);

    let y = 26;
    const field = (label, value) => {
      doc.setFontSize(7); doc.setTextColor(150, 150, 150); doc.setFont('helvetica', 'bold');
      doc.text(label.toUpperCase(), 8, y);
      y += 4.5;
      doc.setFontSize(11); doc.setTextColor(20, 20, 20); doc.setFont('helvetica', 'bold');
      doc.text(value || '—', 8, y);
      y += 7;
    };
    const divider = () => {
      doc.setDrawColor(230, 230, 230);
      doc.line(8, y, 97, y);
      y += 5;
    };

    field('FOR Account', acc.shortName);
    field('Full Name', acc.fullName);
    field('City', acc.city);
    divider();
    field('Match Status', ml);
    divider();
    field('Publication Executive', acc.executives.publication || 'N/A');
    field('CBSE Executive', acc.executives.cbse || 'N/A');
    field('PKN Executive', acc.executives.pkn || 'N/A');
    divider();

    doc.setFontSize(7); doc.setTextColor(180, 180, 180);
    doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, 8, y);

    doc.save(`Arihant_${acc.shortName.replace(/[^a-z0-9]/gi, '_')}.pdf`);
    showToast('PDF exported successfully!', 'success');
  } catch (e) {
    console.error('PDF export failed:', e);
    showToast('PDF export failed. Please try again.', 'error');
  }
}

// ─── MODAL MANAGER ───────────────────────────────────────────────────────────
const UI = {
  openFORModal(acc, matchLabel) {
    const modal = document.getElementById('detail-modal');
    const title = document.getElementById('modal-title');
    const body = document.getElementById('modal-body');
    title.textContent = acc.shortName;
    body.innerHTML = buildFORModalBody(acc, matchLabel);
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    document.getElementById('modal-copy').onclick = () => {
      copyToClipboard(SearchEngine.formatResultAsText(acc, matchLabel));
      showToast('Copied to clipboard!', 'success');
    };
    document.getElementById('modal-pdf').onclick = () => exportPDF(acc, matchLabel);
  },

  openExecutiveModal(exec) {
    const modal = document.getElementById('detail-modal');
    const title = document.getElementById('modal-title');
    const body = document.getElementById('modal-body');
    title.textContent = exec.name;
    body.innerHTML = buildExecutiveModalBody(exec);
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    document.getElementById('modal-copy').onclick = () => {
      const text = `Executive: ${exec.name}\nArihant Publications Field Executive`;
      copyToClipboard(text);
      showToast('Copied!', 'success');
    };
    document.getElementById('modal-pdf').style.display = 'none';
  },

  openCityModal(city, forAccounts, cityTerritoryInfo, channel) {
    const modal = document.getElementById('detail-modal');
    const title = document.getElementById('modal-title');
    const body = document.getElementById('modal-body');
    title.textContent = `${city}${channel ? ' · ' + channel.toUpperCase() : ''}`;
    body.innerHTML = buildCityModalBody(city, forAccounts, cityTerritoryInfo, channel);
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    document.getElementById('modal-pdf').style.display = 'none';
    document.getElementById('modal-copy').onclick = () => {
      const text = `City: ${city}\nArihant Publications Territory`;
      copyToClipboard(text);
      showToast('Copied!', 'success');
    };
  },

  closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('hidden');
    document.body.style.overflow = '';
    // Reset pdf button display
    const pdfBtn = document.getElementById('modal-pdf');
    if (pdfBtn) pdfBtn.style.display = '';
  }
};

// ─── EXPORTS ─────────────────────────────────────────────────────────────────
window.UI = UI;
window.renderFORCard = renderFORCard;
window.renderExecutiveCard = renderExecutiveCard;
window.renderCityCard = renderCityCard;
window.renderResultCard = renderResultCard;
window.renderSkeletonCards = renderSkeletonCards;
window.showToast = showToast;
window.copyToClipboard = copyToClipboard;
window.exportPDF = exportPDF;
window.CHANNEL_META = CHANNEL_META;
