(function initAllExtensions() {
  var extra = { A2: { label: 'A2 (3 sets 6j pt dec.)', dur: 90, rest: 30 }, E: { label: 'E (1 set 10 pts - P25)', dur: 15, rest: 15 }, F: { label: 'F (2 sets gagnants 10 pts)', dur: 25, rest: 15 } };
  Object.keys(extra).forEach(function(k) { if (!state.formats[k]) state.formats[k] = extra[k]; });
  var ordered = {}; ['A1','A2','B1','B2','C1','C2','D1','D2','E','F'].forEach(function(k) { if (state.formats[k]) ordered[k] = state.formats[k]; });
  state.formats = ordered;

  var st = document.createElement('style');
  st.textContent = 'body.sun-mode{background:#fff!important;color:#000!important;}body.sun-mode .card{border:2px solid #000!important;}body.sun-mode header{background:#000!important;}body.night-mode{background:#0f172a!important;color:#f1f5f9!important;}body.night-mode .card{background:#1e293b!important;border-color:#334155!important;color:#f1f5f9!important;}.tactile-pad{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0;padding:8px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;text-align:center;}.tactile-num{width:64px;height:44px;font-size:1.4rem;font-weight:900;text-align:center;border:2px solid var(--primary);border-radius:8px;}.bracket-wrap{display:flex;gap:12px;overflow-x:auto;padding:8px 2px;}.bracket-round{min-width:200px;display:flex;flex-direction:column;justify-content:space-around;gap:8px;}.bracket-match{background:#fff;border:2px solid var(--primary);border-radius:8px;padding:8px;font-size:0.78rem;}.prog-bar-wrap{background:#e2e8f0;border-radius:99px;height:10px;overflow:hidden;margin-top:6px;}.prog-bar-fill{background:var(--success);height:100%;transition:width 0.3s;}';
  document.head.appendChild(st);

  var hdr = document.querySelector('header');
  if (hdr && !document.getElementById('japExtBar')) {
    var bar = document.createElement('div'); bar.id = 'japExtBar';
    bar.style.cssText = 'display:flex;gap:6px;align-items:center;justify-content:center;padding:4px 8px;background:rgba(0,0,0,0.18);flex-wrap:wrap;';
    bar.innerHTML = '<select id="dualTourneySwitch" style="padding:2px 6px;border-radius:6px;font-size:0.75rem;font-weight:800;"><option value="1">Tableau 1</option><option value="2">Tableau 2</option></select><button type="button" class="btn btn-sm" style="background:rgba(255,255,255,0.2);color:#fff;" onclick="document.body.classList.toggle(\'sun-mode\')">Soleil</button><button type="button" class="btn btn-sm" style="background:rgba(255,255,255,0.2);color:#fff;" onclick="document.body.classList.toggle(\'night-mode\')">Nuit</button>';
    hdr.appendChild(bar);
    var sw = document.getElementById('dualTourneySwitch');
    sw.value = localStorage.getItem('jap_active_slot') || '1';
    sw.onchange = function() {
      var cur = localStorage.getItem('jap_active_slot') || '1';
      localStorage.setItem('jap_slot_' + cur, JSON.stringify(state));
      localStorage.setItem('jap_active_slot', sw.value);
      var nxt = localStorage.getItem('jap_slot_' + sw.value);
      if (nxt) state = JSON.parse(nxt);
      else { state = JSON.parse(JSON.stringify(state)); state.name = 'Tableau ' + sw.value; state.matches = {}; }
      saveState(); renderAll();
    };
  }

  var startIn = document.getElementById('cfgStart');
  if (startIn && !document.getElementById('extConfigBoxes')) {
    var wrap = document.createElement('div'); wrap.id = 'extConfigBoxes';
    wrap.innerHTML = '<div style="margin-top:8px;padding:8px;background:#fefce8;border:1px solid #fde047;border-radius:8px;font-size:0.78rem;"><label style="color:#854d0e;">Retro-planning : Heure limite rendu terrains</label><div style="display:flex;gap:6px;"><input type="time" id="cfgEndLimit" value="' + (state.endLimit || '') + '"><button type="button" class="btn btn-warning btn-sm" onclick="calcReverseStart()">Calculer debut</button></div><div id="revMsg" style="margin-top:4px;font-weight:700;color:#854d0e;"></div></div><div style="margin-top:8px;padding:8px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;font-size:0.78rem;"><label style="color:var(--primary);">Liaison Wi-Fi Tele Club-House (Code Canal)</label><input type="text" id="cfgLiveRoom" placeholder="Ex: PADEL24" value="' + (state.liveRoom || '') + '"><div id="tvSyncStatus" style="font-size:0.72rem;font-weight:800;margin-top:4px;color:var(--primary);"></div></div>';
    startIn.parentElement.parentElement.after(wrap);
  }

  var mModal = document.getElementById('matchModal');
  if (mModal && !document.getElementById('tactileScorePad')) {
    var pad = document.createElement('div'); pad.id = 'tactileScorePad'; pad.className = 'tactile-pad';
    pad.innerHTML = '<div><div style="font-size:0.72rem;font-weight:800;">Equipe A</div><div style="display:flex;gap:3px;justify-content:center;margin:4px 0;"><button type="button" class="btn btn-outline btn-sm" onclick="setPadScore(\'A\',9)">9</button><button type="button" class="btn btn-outline btn-sm" onclick="setPadScore(\'A\',8)">8</button><button type="button" class="btn btn-outline btn-sm" onclick="setPadScore(\'A\',7)">7</button><button type="button" class="btn btn-outline btn-sm" onclick="setPadScore(\'A\',6)">6</button></div><input type="number" id="padA" class="tactile-num" inputmode="numeric" oninput="syncPadToScore()"></div><div><div style="font-size:0.72rem;font-weight:800;">Equipe B</div><div style="display:flex;gap:3px;justify-content:center;margin:4px 0;"><button type="button" class="btn btn-outline btn-sm" onclick="setPadScore(\'B\',9)">9</button><button type="button" class="btn btn-outline btn-sm" onclick="setPadScore(\'B\',8)">8</button><button type="button" class="btn btn-outline btn-sm" onclick="setPadScore(\'B\',7)">7</button><button type="button" class="btn btn-outline btn-sm" onclick="setPadScore(\'B\',6)">6</button></div><input type="number" id="padB" class="tactile-num" inputmode="numeric" oninput="syncPadToScore()"></div>';
    var firstInput = mModal.querySelector('input[type="text"]');
    if (firstInput) firstInput.parentElement.before(pad);
  }

  var cfgTab = document.getElementById('tab-config');
  if (cfgTab && !document.getElementById('copyrightFooter')) {
    var f = document.createElement('div'); f.id = 'copyrightFooter';
    f.style.cssText = 'text-align:center;font-size:0.72rem;color:var(--muted);margin:14px 0 6px;padding:8px;border-top:1px solid var(--border);';
    f.innerHTML = '© 2026 <strong>Christophe COUSTILLAS</strong> — Tous droits reserves';
    cfgTab.appendChild(f);
  }
})();
function setPadScore(side, val) { document.getElementById('pad' + side).value = val; syncPadToScore(); }
function syncPadToScore() {
  var a = document.getElementById('padA').value, b = document.getElementById('padB').value;
  var modal = document.getElementById('matchModal'), scIn = modal ? modal.querySelector('input[type="text"]') : null;
  if (scIn && a !== '' && b !== '') {
    scIn.value = a + '/' + b;
    scIn.dispatchEvent(new Event('input', { bubbles: true }));
    scIn.dispatchEvent(new Event('change', { bubbles: true }));
    var winSel = Array.from(modal.querySelectorAll('select')).find(function(s) { return Array.from(s.options).some(function(o) { return o.value === 'A'; }); });
    if (winSel && Number(a) !== Number(b)) { winSel.value = Number(a) > Number(b) ? 'A' : 'B'; winSel.dispatchEvent(new Event('change', { bubbles: true })); }
  }
}

var _origOpenMatchModal = openMatchModal;
var _origOpenMatchModal = openMatchModal;
openMatchModal = function(id) {
  _origOpenMatchModal(id);
  var modal = document.getElementById('matchModal'); if (!modal) return;
  modal.dataset.curMatchId = id;
  var m = state.matches[id], parts = ((m && m.score) || '').split('/').map(function(x) { return x.replace(/[^0-9]/g, ''); });
  if (document.getElementById('padA')) document.getElementById('padA').value = parts[0] || '';
  if (document.getElementById('padB')) document.getElementById('padB').value = parts[1] || '';
  if (!document.getElementById('modalActionBarExt')) {
    var bar = document.createElement('div'); bar.id = 'modalActionBarExt';
    bar.style.cssText = 'display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;';
    var sb = document.createElement('button'); sb.id = 'btnStopTimerModal'; sb.type = 'button'; sb.className = 'btn btn-danger';
    sb.style.cssText = 'flex:1;padding:9px 12px;font-size:0.85rem;font-weight:800;';
    sb.innerHTML = '⏹️ Stopper chrono';
    sb.onclick = function() { var c = modal.dataset.curMatchId; if (c && state.matches[c]) { state.matches[c].start = null; saveState(); renderAll(); modal.classList.remove('open'); } };
    var lk = document.createElement('button'); lk.id = 'btnLockMatchModal'; lk.type = 'button'; lk.className = 'btn btn-outline';
    lk.style.cssText = 'flex:1;padding:9px 12px;font-size:0.85rem;font-weight:800;border-width:2px;';
    lk.onclick = function() { var c = modal.dataset.curMatchId; if (c && state.matches[c]) { state.matches[c].locked = !state.matches[c].locked; saveState(); openMatchModal(c); } };
    bar.appendChild(sb); bar.appendChild(lk);
    var pad = document.getElementById('tactileScorePad'); if (pad) pad.before(bar);
  }
  var sb2 = document.getElementById('btnStopTimerModal'), lk2 = document.getElementById('btnLockMatchModal');
  if (sb2) sb2.style.display = (m && m.start) ? 'inline-flex' : 'none';
  if (lk2 && m) {
    lk2.innerHTML = m.locked ? '🔒 Déverrouiller score' : '🔓 Verrouiller score';
    lk2.style.borderColor = m.locked ? 'var(--danger)' : 'var(--primary)';
    lk2.style.color = m.locked ? 'var(--danger)' : 'var(--primary)';
    modal.querySelectorAll('input, select').forEach(function(el) { el.disabled = !!m.locked; });
  }
};


function calcReverseStart() {
  var lim = document.getElementById('cfgEndLimit').value; if (!lim) return;
  state.endLimit = lim;
  var struct = finalizeSchedule(), nodes = struct.nodes;
  var firstEst = nodes.length ? timeToMins(nodes[0].time || nodes[0].estTime || state.startTime) : timeToMins(state.startTime);
  var lastEnd = nodes.reduce(function(mx, n) { return Math.max(mx, timeToMins(n.time || n.estTime || state.startTime) + (state.formats[n.format] || { dur: 45 }).dur); }, firstEst);
  var ideal = Math.max(360, timeToMins(lim) - Math.max(0, lastEnd - firstEst));
  var h = String(Math.floor(ideal / 60)).padStart(2, '0'), m = String(ideal % 60).padStart(2, '0');
  state.startTime = h + ':' + m; document.getElementById('cfgStart').value = state.startTime;
  document.getElementById('revMsg').textContent = 'Debut calcule a ' + h + ':' + m + ' pour finir a ' + lim;
  saveState(); renderAll();
}

var _origRenderDirectUlt = renderDirect;
renderDirect = function() {
  _origRenderDirectUlt();
  var struct = finalizeSchedule(), totalM = struct.nodes.length;
  var doneM = struct.nodes.filter(function(n) { return state.matches[n.id].winner || state.matches[n.id].wo !== 'NONE'; }).length;
  var pct = totalM ? Math.round((doneM / totalM) * 100) : 0;
  var lastNode = totalM ? struct.nodes[totalM - 1] : null;
  var lastEst = lastNode ? (lastNode.time || lastNode.estTime || state.startTime) : state.startTime;
  var dTab = document.getElementById('tab-direct');
  if (dTab && !document.body.classList.contains('tv-mode')) {
    var pCard = document.getElementById('tourneyProgressCard');
    if (!pCard) { pCard = document.createElement('div'); pCard.id = 'tourneyProgressCard'; dTab.prepend(pCard); }
    pCard.innerHTML = '<div class="card" style="padding:10px 12px;"><div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:800;"><span>Avancement : ' + doneM + ' / ' + totalM + ' matchs (' + pct + ' %)</span><span>Fin estimee : ' + lastEst + '</span></div><div class="prog-bar-wrap"><div class="prog-bar-fill" style="width:' + pct + '%;"></div></div></div>';
  }
  var ko = struct.nodes.filter(function(n) { return n.tour && (n.tour.indexOf('1/4') !== -1 || n.tour.indexOf('1/2') !== -1 || n.tour.indexOf('Finale') !== -1); });
  var pBox = document.getElementById('poolsStandingsBox');
  if (pBox && ko.length && !document.getElementById('graphicBracketBox')) {
    var groups = {}; ko.forEach(function(n) { var k = n.tour.split(' - ')[0]; if (!groups[k]) groups[k] = []; groups[k].push(state.matches[n.id]); });
    var bDiv = document.createElement('div'); bDiv.id = 'graphicBracketBox'; bDiv.className = 'card';
    bDiv.innerHTML = '<div class="card-title">Arbre du Tableau Final</div><div class="bracket-wrap">' + Object.keys(groups).map(function(r) { return '<div class="bracket-round"><div style="font-size:0.75rem;font-weight:800;color:var(--primary);text-align:center;">' + r + '</div>' + groups[r].map(function(m) { return '<div class="bracket-match" style="' + (m.winner ? 'border-color:var(--success);background:#f0fdf4;' : '') + '"><div>' + getLabelForCode(m.srcA) + '</div><div style="border-top:1px solid #e2e8f0;margin:4px 0;"></div><div>' + getLabelForCode(m.srcB) + '</div>' + (m.score ? '<div style="margin-top:4px;font-weight:800;color:var(--success);font-size:0.74rem;">' + m.score + '</div>' : '<div style="margin-top:4px;color:var(--muted);font-size:0.7rem;">~' + (m.time || m.estTime || '') + '</div>') + '</div>'; }).join('') + '</div>'; }).join('') + '</div>';
    pBox.after(bDiv);
  }
  if (document.body.classList.contains('tv-mode')) {
    var openCourts = state.courts.filter(function(c) { return c.open; });
    var colsHtml = '<div style="display:grid;grid-template-columns:repeat(' + Math.max(1, openCourts.length) + ',minmax(220px,1fr));gap:12px;margin-top:10px;">' + openCourts.map(function(c) {
      var cMatches = struct.nodes.map(function(n) { return state.matches[n.id]; }).filter(function(m) { return m && String(m.court) === String(c.id) && !m.winner && m.wo === 'NONE'; });
      return '<div class="card" style="border-top:5px solid var(--primary);"><div style="font-weight:900;font-size:1rem;color:var(--primary);margin-bottom:8px;">' + c.name + '</div>' + (cMatches.slice(0, 3).map(function(m, idx) { return '<div style="padding:8px;margin-bottom:6px;border-radius:8px;background:' + (m.start ? '#dcfce7' : '#f8fafc') + ';border:1px solid ' + (m.start ? '#16a34a' : '#cbd5e1') + ';"><div style="font-size:0.72rem;font-weight:800;color:' + (m.start ? '#15803d' : '#64748b') + ';">' + (m.start ? 'EN COURS' : (idx === 0 ? 'A SUIVRE' : (m.time || ''))) + '</div><div style="font-weight:800;font-size:0.85rem;margin-top:2px;">' + getLabelForCode(m.srcA) + '</div><div style="font-size:0.72rem;color:#64748b;">vs</div><div style="font-weight:800;font-size:0.85rem;">' + getLabelForCode(m.srcB) + '</div></div>'; }).join('') || '<div style="color:var(--muted);font-size:0.8rem;">Piste libre</div>') + '</div>';
    }).join('') + '</div>';
    var listBox = document.getElementById('matchesList'); if (listBox) listBox.innerHTML = colsHtml;
  }
};

(function initWifiTvSync() {
  var lastPushed = '', lastMsgId = '', lastTvSyncTime = '';
  function cleanRoom() { return (state.liveRoom || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, ''); }
  function updateTvBanner(msg) {
    var listBox = document.getElementById('matchesList');
    if (!listBox || !document.body.classList.contains('tv-mode')) return;
    var b = document.getElementById('tvLiveBanner');
    if (!b) { b = document.createElement('div'); b.id = 'tvLiveBanner'; b.style.cssText = 'text-align:center;font-size:0.78rem;font-weight:800;padding:6px;margin-bottom:8px;border-radius:8px;background:#eff6ff;color:var(--primary);border:1px solid #bfdbfe;'; listBox.prepend(b); }
    b.textContent = msg;
  }
  function applyRemote(raw) {
    try {
      var d = JSON.parse(raw);
      if (d && d.state && document.body.classList.contains('tv-mode')) {
        Object.assign(state, d.state);
        lastTvSyncTime = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        renderAll();
        updateTvBanner('📡 Canal ' + cleanRoom() + ' • Synchro en direct à ' + lastTvSyncTime);
      }
    } catch (e) {}
  }
    
  setInterval(function() { if (document.body.classList.contains('tv-mode')) pollFromPhone(); else pushToTv(false); }, 3000);
  var _origSaveTv = saveState;
  saveState = function() { _origSaveTv(); pushToTv(true); };
  var roomIn = document.getElementById('cfgLiveRoom'), stLbl = document.getElementById('tvSyncStatus');
  if (roomIn) {
    var upd = function() { state.liveRoom = roomIn.value.trim().toUpperCase(); saveState(); pushToTv(true); pollFromPhone(); if (stLbl) stLbl.textContent = state.liveRoom ? '🟢 Canal actif : ' + state.liveRoom : ''; };
    roomIn.oninput = upd; roomIn.onchange = upd;
    if (state.liveRoom && stLbl) stLbl.textContent = '🟢 Canal actif : ' + state.liveRoom;
  }
  var tvBtn = document.getElementById('btnTv');
  if (tvBtn) tvBtn.addEventListener('click', function() { setTimeout(function() { lastMsgId = ''; pollFromPhone(); renderAll(); }, 150); });
})();
renderAll();
  if (location.search.indexOf('reset=1') !== -1 && 'serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(function(regs) {
      regs.forEach(function(r) { r.unregister(); });
      caches.keys().then(function(ks) { ks.forEach(function(k) { caches.delete(k); }); });
      alert('Cache TV reinitialise ! Rechargez la page.');
    });
  }

  function pushToTv(force) {
    var r = cleanRoom(); if (!r || document.body.classList.contains('tv-mode')) return;
    var light = { name: state.name, cat: state.cat, epreuve: state.epreuve, startTime: state.startTime, courts: state.courts, teams: state.teams, matches: state.matches, formats: state.formats, liveRoom: state.liveRoom };
    var payload = JSON.stringify({ state: light, ts: Date.now() });
    var checkStr = JSON.stringify(light);
    if (!force && checkStr === lastPushed) return;
    lastPushed = checkStr;
    var xhr = new XMLHttpRequest();
    xhr.open('POST', 'https://ntfy.sh_' + r, true);
    xhr.send(payload);
  }

  function pollFromPhone() {
    var r = cleanRoom();
    if (!document.body.classList.contains('tv-mode')) return;
    if (!r) { updateTvBanner('⚠️ Entrez le Code Canal dans Accueil avant de passer en mode TV'); return; }
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'https://ntfy.sh_' + r + '/raw?poll=1&since=2h&t=' + Date.now(), true);
    xhr.onreadystatechange = function() {
      if (xhr.readyState === 4) {
        if (xhr.status === 200) {
          var lines = xhr.responseText.trim().split('\n').filter(Boolean);
          if (!lines.length) { updateTvBanner('⏳ Canal ' + r + ' connecté • En attente du téléphone...'); return; }
          var lastLine = lines[lines.length - 1];
          if (lastLine === lastMsgId) return;
          lastMsgId = lastLine;
          applyRemote(lastLine);
        } else {
          updateTvBanner('⚠️ Erreur TV (' + xhr.status + ') sur canal ' + r);
        }
      }
    };
    xhr.send();
  }
