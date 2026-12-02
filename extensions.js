(function initAllExtensions() {
  var extra = {
    A1: { label: 'A1 (3 sets 6j)', dur: 95, rest: 30 },
    A2: { label: 'A2 (3 sets 6j pt dec.)', dur: 90, rest: 30 },
    B1: { label: 'B1 (2 sets 6j + SJD 10)', dur: 65, rest: 30 },
    B2: { label: 'B2 (2 sets 6j pt dec + SJD)', dur: 60, rest: 30 },
    C1: { label: 'C1 (2 sets 4j + SJD 10)', dur: 45, rest: 15 },
    C2: { label: 'C2 (2 sets 4j pt dec + SJD)', dur: 40, rest: 15 },
    D1: { label: 'D1 (1 set 9j)', dur: 35, rest: 15 },
    D2: { label: 'D2 (1 set 9j pt dec.)', dur: 30, rest: 15 },
    E:  { label: 'E (1 set 10 pts - P25)', dur: 15, rest: 15 },
    F:  { label: 'F (2 sets gagnants 10 pts)', dur: 25, rest: 15 }
  };
  if (!state.formats) state.formats = {};
  Object.keys(extra).forEach(function(k) { if (!state.formats[k]) state.formats[k] = extra[k]; });
  var ordered = {};
  ['A1','A2','B1','B2','C1','C2','D1','D2','E','F'].forEach(function(k) { if (state.formats[k]) ordered[k] = state.formats[k]; });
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

  var cfgTab = document.getElementById('tab-config');
  if (cfgTab && !document.getElementById('copyrightFooter')) {
    var f = document.createElement('div'); f.id = 'copyrightFooter';
    f.style.cssText = 'text-align:center;font-size:0.72rem;color:var(--muted);margin:14px 0 6px;padding:8px;border-top:1px solid var(--border);';
    f.innerHTML = '© 2026 <strong>Christophe COUSTILLAS</strong> — Tous droits reserves';
    cfgTab.appendChild(f);
  }
})();
