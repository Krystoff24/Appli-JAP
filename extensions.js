(function() {
  var extra = { A1:{label:'A1 (3 sets 6j)',dur:95,rest:30}, A2:{label:'A2 (3 sets 6j pt dec.)',dur:90,rest:30}, B1:{label:'B1 (2 sets 6j + SJD)',dur:65,rest:30}, B2:{label:'B2 (2 sets 6j pt dec)',dur:60,rest:30}, C1:{label:'C1 (2 sets 4j + SJD)',dur:45,rest:15}, C2:{label:'C2 (2 sets 4j pt dec)',dur:40,rest:15}, D1:{label:'D1 (1 set 9j)',dur:35,rest:15}, D2:{label:'D2 (1 set 9j pt dec.)',dur:30,rest:15}, E:{label:'E (1 set 10 pts)',dur:15,rest:15}, F:{label:'F (2 sets 10 pts)',dur:25,rest:15} };
  if (window.state) {
    if (!state.formats) state.formats = {};
    Object.keys(extra).forEach(function(k) { if (!state.formats[k]) state.formats[k] = extra[k]; });
  }

  function toMins(s) { var p = String(s || '09:00').split(':'); return (parseInt(p[0], 10) || 9) * 60 + (parseInt(p[1], 10) || 0); }
  function fromMins(m) { return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }

  window.computeAllSlots = function(customStart) {
    var startM = toMins(customStart || (window.state && state.startTime) || '09:00');
    var courts = (window.state && state.courts || []).filter(function(c) { return c.open; });
    if (!courts.length) courts = [{ id: 1, open: true }];
    var cNext = {}, tNext = {}, maxEnd = startM, map = {};
    courts.forEach(function(c) { cNext[String(c.id)] = startM; });
    var nodes = (typeof finalizeSchedule === 'function') ? (finalizeSchedule().nodes || []) : [];
    nodes.forEach(function(n) {
      var m = state.matches[n.id]; if (!m) return;
      var fmt = state.formats[m.format || state.defFormat || 'C1'] || { dur: 45, rest: 15 };
      var cId = String(m.court || '');
      if (!cId || cId === 'auto' || cNext[cId] === undefined) {
        cId = String(courts[0].id);
        courts.forEach(function(c) { if (cNext[String(c.id)] < cNext[cId]) cId = String(c.id); });
      }
      var slot = Math.max(startM, cNext[cId], m.srcA ? (tNext[m.srcA] || startM) : startM, m.srcB ? (tNext[m.srcB] || startM) : startM);
      map[n.id] = fromMins(slot);
      var end = slot + (Number(fmt.dur) || 45);
      if (end > maxEnd) maxEnd = end;
      cNext[cId] = end;
      if (m.srcA) tNext[m.srcA] = end + (Number(fmt.rest) || 15);
      if (m.srcB) tNext[m.srcB] = end + (Number(fmt.rest) || 15);
    });
    return { dur: Math.max(0, maxEnd - startM), endM: maxEnd, map: map, nodes: nodes };
  };

  window.calcReverseStart = function(silent) {
    var limIn = document.getElementById('cfgEndLimit');
    var lim = limIn ? limIn.value : (window.state && state.endLimit);
    if (!lim) { if (window.state) state.endLimit = ''; return; }
    state.endLimit = lim;
    var sim = computeAllSlots('08:00');
    var ideal = Math.max(360, toMins(lim) - sim.dur);
    state.startTime = fromMins(ideal);
    var cfgSt = document.getElementById('cfgStart'); if (cfgSt) cfgSt.value = state.startTime;
    var msg = document.getElementById('revMsg');
    if (msg) msg.textContent = 'Début auto à ' + state.startTime + ' pour libérer les terrains à ' + lim + ' (durée : ' + Math.floor(sim.dur / 60) + 'h' + String(sim.dur % 60).padStart(2, '0') + ').';
    if (!silent && typeof saveState === 'function') { saveState(); if (typeof renderAll === 'function') renderAll(); }
  };

  document.addEventListener('click', function(e) {
    var btn = e.target.closest('button'); if (!btn) return;
    var t = (btn.textContent || '').toLowerCase();
    if (t.indexOf('pay') !== -1 || t.indexOf('encais') !== -1 || t.indexOf('valid') !== -1) {
      setTimeout(function() { if (typeof renderAll === 'function') renderAll(); }, 60);
    }
  }, true);

  document.addEventListener('change', function(e) {
    if (e.target && (e.target.id === 'cfgFormat' || e.target.id === 'cfgEpreuve' || e.target.id === 'cfgEndLimit')) {
      if (window.state && state.endLimit) calcReverseStart(false);
    }
  });

  setInterval(function() {
    if (!window.state) return;
    var startIn = document.getElementById('cfgStart');
    if (startIn && !document.getElementById('extConfigBoxes')) {
      var wrap = document.createElement('div'); wrap.id = 'extConfigBoxes';
      wrap.innerHTML = '<div style="margin-top:8px;padding:8px;background:#fefce8;border:1px solid #fde047;border-radius:8px;font-size:0.78rem;"><label style="color:#854d0e;font-weight:800;">Rétro-planning : Heure limite rendu terrains</label><div style="display:flex;gap:6px;margin-top:4px;"><input type="time" id="cfgEndLimit" value="' + (state.endLimit || '') + '" onchange="calcReverseStart()"><button type="button" class="btn btn-warning btn-sm" onclick="calcReverseStart()">Calculer début</button></div><div id="revMsg" style="margin-top:4px;font-weight:700;color:#854d0e;"></div></div>';
      startIn.parentElement.parentElement.after(wrap);
    }
    var plan = computeAllSlots(state.startTime), nodes = plan.nodes, total = nodes.length;
    var done = nodes.filter(function(n) { return state.matches[n.id] && (state.matches[n.id].winner || state.matches[n.id].wo !== 'NONE'); }).length;
    var pct = total ? Math.round((done / total) * 100) : 0;
    var dTab = document.getElementById('tab-direct');
    if (dTab) {
      var pCard = document.getElementById('tourneyProgressCard');
      if (!pCard) { pCard = document.createElement('div'); pCard.id = 'tourneyProgressCard'; dTab.prepend(pCard); }
      pCard.innerHTML = '<div class="card" style="padding:10px 12px;margin-bottom:8px;"><div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:800;"><span>Avancement : ' + done + ' / ' + total + ' matchs (' + pct + ' %)</span><span>Fin estimée : ' + fromMins(plan.endM) + '</span></div><div style="background:#e2e8f0;border-radius:99px;height:10px;overflow:hidden;margin-top:6px;"><div style="background:var(--success);height:100%;width:' + pct + '%;"></div></div></div>';
    }
    var cards = document.querySelectorAll('#matchesList .card');
    nodes.forEach(function(n, i) {
      var tStr = plan.map[n.id] || state.startTime || '09:00';
      if (cards[i]) cards[i].querySelectorAll('span, div').forEach(function(el) {
        if (el.children.length === 0 && /\(\d{2}:\d{2}\)/.test(el.textContent)) el.textContent = el.textContent.replace(/\(\d{2}:\d{2}\)/, '(' + tStr + ')');
      });
    });
  }, 800);
})();
