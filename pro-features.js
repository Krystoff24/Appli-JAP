(function() {
  if (typeof state === 'undefined') return;
  var st = document.createElement('style');
  st.textContent = '.padel-courts-grid{display:flex;gap:10px;overflow-x:auto;padding:6px 2px 10px;scroll-snap-type:x mandatory;}.padel-court{min-width:280px;min-height:142px;flex:1;scroll-snap-align:start;background:radial-gradient(circle at 50% 50%,#2563eb 0%,#1e40af 100%);border:4px solid #38bdf8;box-shadow:inset 0 0 0 2px #fff,0 6px 14px rgba(0,0,0,0.28);border-radius:10px;padding:10px;color:#fff;position:relative;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;}.padel-court::before{content:"";position:absolute;inset:12px 24px;border:2px solid rgba(255,255,255,0.65);pointer-events:none;}.padel-court::after{content:"";position:absolute;left:24px;right:24px;top:50%;border-top:2px solid rgba(255,255,255,0.65);pointer-events:none;}.padel-court.ocre{background:radial-gradient(circle at 50% 50%,#ea580c 0%,#9a3412 100%);border-color:#fdba74;}.padel-court.warn{border-color:#f59e0b;box-shadow:inset 0 0 0 2px #fff,0 0 16px #f59e0b;}.padel-court.over{border-color:#ef4444;box-shadow:inset 0 0 0 2px #fff,0 0 18px #ef4444;}.padel-field-row{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;flex:1;margin-top:4px;position:relative;z-index:2;}.padel-net-v{width:4px;height:86px;background:repeating-linear-gradient(0deg,#fff,#fff 4px,#0f172a 4px,#0f172a 8px);border-radius:2px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 8px rgba(0,0,0,0.5);}.padel-net-v span{background:#0f172a;color:#38bdf8;border:1px solid #38bdf8;font-size:0.7rem;font-weight:900;padding:2px 7px;border-radius:99px;white-space:nowrap;}.padel-side{background:rgba(15,23,42,0.78);backdrop-filter:blur(3px);border-radius:8px;padding:6px;font-size:0.75rem;font-weight:800;text-align:center;min-height:48px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,0.35);}';
  document.head.appendChild(st);

  window.seedTeamsFFT = function() {
    if (!state.teams || state.teams.length < 2) return;
    state.teams.sort(function(a, b) {
      var wA = (Number(a.r1) || 99999) + (Number(a.r2) || 99999);
      var wB = (Number(b.r1) || 99999) + (Number(b.r2) || 99999);
      return wA - wB;
    });
    if (typeof saveState === 'function') saveState();
    if (typeof renderAll === 'function') renderAll();
  };

  window.addGlobalDelay = function(mins) {
    var p = String(state.startTime || '09:00').split(':');
    var tot = (parseInt(p[0], 10) || 9) * 60 + (parseInt(p[1], 10) || 0) + mins;
    state.startTime = String(Math.floor(tot / 60) % 24).padStart(2, '0') + ':' + String(tot % 60).padStart(2, '0');
    var cfgSt = document.getElementById('cfgStart'); if (cfgSt) cfgSt.value = state.startTime;
    if (typeof saveState === 'function') saveState();
    if (typeof renderAll === 'function') renderAll();
  };

  window.sendConvocation = function(idx) {
    var t = state.teams[idx]; if (!t) return;
    var nodes = (typeof finalizeSchedule === 'function') ? (finalizeSchedule().nodes || []) : [];
    var firstM = nodes.map(function(n) { return state.matches[n.id]; }).find(function(m) {
      return m && (String(m.srcA).indexOf(String(idx + 1)) !== -1 || String(m.srcB).indexOf(String(idx + 1)) !== -1);
    });
    var h = (firstM && firstM.schedTime) || state.startTime || '09:00';
    var cName = firstM && firstM.court ? ('Terrain ' + firstM.court) : 'les pistes';
    var txt = 'Bonjour ' + (t.name || 'Équipe ' + (idx + 1)) + ', votre 1er match au tournoi ' + (state.name || 'Padel') + ' est prévu à ' + h + ' sur ' + cName + '. Merci d\'arriver 15 min avant !';
    var tel = String(t.phone || '').replace(/[^0-9+]/g, '');
        window.open(tel ? ('https://wa.me/' + tel.replace(/^0/, '33') + '?text=' + encodeURIComponent(txt)) : ('sms:?body=' + encodeURIComponent(txt)), '_blank');
};

  window.exportTourneyJSON = function() {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = (state.name || 'tournoi-padel').replace(/\s+/g, '_') + '.json'; a.click();
  };

  window.exportResultsCSV = function() {
    var rows = ['Match;Horaire;Equipe A;Equipe B;Score;Vainqueur'];
    Object.keys(state.matches || {}).forEach(function(k) {
      var m = state.matches[k];
      var lA = typeof getLabelForCode === 'function' ? getLabelForCode(m.srcA) : m.srcA;
      var lB = typeof getLabelForCode === 'function' ? getLabelForCode(m.srcB) : m.srcB;
      rows.push([m.label || k, m.schedTime || '', lA, lB, m.score || '', m.winner || ''].join(';'));
    });
    var blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'resultats-fft.csv'; a.click();
  };

  var lastSyncHash = '';
  setInterval(function() {
    var room = (state.liveRoom || '').trim().toUpperCase();
    if (!room) return;
    var url = 'https://firebasedatabase.app' + encodeURIComponent(room) + '.json';
    var curHash = JSON.stringify({ m: state.matches, s: state.startTime, t: state.teams });
    if (document.body.classList.contains('tv-mode') || state.isReceiver) {
      fetch(url).then(function(r) { return r.json(); }).then(function(data) {
        if (data && data.payload && JSON.stringify(data.payload) !== curHash) {
          state.matches = data.payload.m || state.matches;
          state.startTime = data.payload.s || state.startTime;
          state.teams = data.payload.t || state.teams;
          if (typeof saveState === 'function') saveState();
          if (typeof renderAll === 'function') renderAll();
        }
      }).catch(function() {});
    } else if (curHash !== lastSyncHash) {
      lastSyncHash = curHash;
      fetch(url, { method: 'PUT', body: JSON.stringify({ updated: Date.now(), payload: { m: state.matches, s: state.startTime, t: state.teams } }) }).catch(function() {});
    }
  }, 4000);

  setInterval(function() {
    var dTab = document.getElementById('tab-direct');
    if (dTab) {
            var cBox = document.getElementById('padelCourtsView');
      if (!cBox) { cBox = document.createElement('div'); cBox.id = 'padelCourtsView'; dTab.prepend(cBox); }
      var openCourts = (state.courts || []).filter(function(c) { return c.open; });
      var nodes = (typeof finalizeSchedule === 'function') ? (finalizeSchedule().nodes || []) : [];
      var ocreTop = state.courtTheme === 'ocre' ? ' ocre' : '';
      var toolbar = document.body.classList.contains('tv-mode') ? '' : '<div style="display:flex;gap:6px;margin-bottom:6px;flex-wrap:wrap;align-items:center;"><button type="button" class="btn btn-warning btn-sm" onclick="addGlobalDelay(15)">⏸️ Pause +15 min</button><button type="button" class="btn btn-outline btn-sm" onclick="addGlobalDelay(30)">⏸️ Pause +30 min</button><button type="button" class="btn btn-outline btn-sm" onclick="state.courtTheme=(state.courtTheme===\'ocre\'?\'bleu\':\'ocre\');saveState();">🎨 Bleu / Ocre</button></div>';
      cBox.innerHTML = toolbar + '<div class="padel-courts-grid">' + openCourts.map(function(c) {
        var liveM = nodes.map(function(n) { return state.matches[n.id]; }).find(function(m) { return m && String(m.court) === String(c.id) && m.start && !m.winner && m.wo === 'NONE'; });
        var nextM = nodes.map(function(n) { return state.matches[n.id]; }).find(function(m) { return m && String(m.court) === String(c.id) && !m.start && !m.winner && m.wo === 'NONE'; });
        var mins = liveM ? Math.floor((Date.now() - liveM.start) / 60000) : 0;
        var dur = liveM ? ((state.formats[liveM.format || state.defFormat || 'C1'] || { dur: 45 }).dur) : 45;
        var cls = !liveM ? '' : (mins >= dur ? 'over' : (mins >= dur - 5 ? 'warn' : ''));
        var topTxt = liveM ? (typeof getLabelForCode === 'function' ? getLabelForCode(liveM.srcA) : liveM.srcA) : (nextM ? 'À suivre (' + (nextM.schedTime || '') + ')' : 'Piste libre');
        var botTxt = liveM ? (typeof getLabelForCode === 'function' ? getLabelForCode(liveM.srcB) : liveM.srcB) : (nextM ? ((typeof getLabelForCode === 'function' ? getLabelForCode(nextM.srcA) : nextM.srcA) + ' vs ' + (typeof getLabelForCode === 'function' ? getLabelForCode(nextM.srcB) : nextM.srcB)) : 'En attente');
        var netTxt = liveM ? ('⏱️ ' + mins + ' / ' + dur + 'm') : 'FILET';
        return '<div class="padel-court' + ocreTop + ' ' + cls + '"><div style="font-size:0.72rem;font-weight:900;text-transform:uppercase;display:flex;justify-content:space-between;background:rgba(15,23,42,0.75);padding:2px 8px;border-radius:6px;"><span>' + c.name + '</span><span>' + (liveM ? (mins >= dur ? '🔴 DÉPASSÉ' : '🟢 EN JEU') : '⚪ LIBRE') + '</span></div><div class="padel-field-row"><div class="padel-side">' + topTxt + '</div><div class="padel-net-v"><span>' + netTxt + '</span></div><div class="padel-side">' + botTxt + '</div></div></div>';
      }).join('') + '</div>';

    }

    var tTab = document.getElementById('tab-teams') || document.getElementById('tab-equipes');
    if (tTab && !document.getElementById('proTeamsTools')) {
      var box = document.createElement('div'); box.id = 'proTeamsTools'; box.className = 'card'; box.style.marginTop = '10px';
      box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><strong style="font-size:0.85rem;">Pointage & Convocations Joueurs</strong><button type="button" class="btn btn-primary btn-sm" onclick="seedTeamsFFT()">⚖️ Répartir têtes de série</button></div><div id="proTeamsList"></div>';
      tTab.appendChild(box);
    }
    var pList = document.getElementById('proTeamsList');
    if (pList && state.teams) {
      pList.innerHTML = state.teams.map(function(t, i) {
        return '<div style="display:flex;gap:6px;align-items:center;padding:6px 0;border-bottom:1px solid var(--border);flex-wrap:wrap;"><button type="button" class="btn btn-sm" style="background:' + (t.arrived ? '#dcfce7' : '#fee2e2') + ';color:' + (t.arrived ? '#15803d' : '#b91c1c') + ';" onclick="state.teams[' + i + '].arrived=!state.teams[' + i + '].arrived;saveState();">' + (t.arrived ? '🟢 Arrivé' : '🔴 Attendu') + '</button><span style="font-weight:800;font-size:0.8rem;flex:1;">' + (t.name || 'Équipe ' + (i + 1)) + '</span><input type="tel" placeholder="06..." value="' + (t.phone || '') + '" style="width:105px;padding:3px 6px;font-size:0.78rem;" onchange="state.teams[' + i + '].phone=this.value;saveState();"><button type="button" class="btn btn-outline btn-sm" onclick="sendConvocation(' + i + ')">💬 Convoc.</button></div>';
      }).join('');
    }

    var extCfg = document.getElementById('extConfigBoxes');
    if (extCfg && !document.getElementById('proBackupBar')) {
      var bDiv = document.createElement('div'); bDiv.id = 'proBackupBar'; bDiv.style.cssText = 'display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;';
      bDiv.innerHTML = '<button type="button" class="btn btn-outline btn-sm" onclick="exportTourneyJSON()">💾 Sauvegarde (.json)</button><button type="button" class="btn btn-outline btn-sm" onclick="exportResultsCSV()">📊 Export FFT (.csv)</button><label style="display:inline-flex;align-items:center;gap:4px;font-size:0.75rem;font-weight:700;"><input type="checkbox" ' + (state.isReceiver ? 'checked' : '') + ' onchange="state.isReceiver=this.checked;saveState();"> Mode Récepteur PC/TV</label>';
      extCfg.appendChild(bDiv);
    }

      var splitPane = document.getElementById('pcSplitRightPane');
    if (!splitPane) {
      var spStyle = document.createElement('style');
      spStyle.textContent = '@media(min-width:1100px){body:not(.tv-mode) main,body:not(.tv-mode) .container,body:not(.tv-mode) #app{max-width:56%!important;margin-left:16px!important;margin-right:auto!important;}body:not(.tv-mode) #padelCourtsView{display:none!important;}#pcSplitRightPane{display:block!important;position:fixed;top:68px;right:16px;width:40%;bottom:66px;overflow-y:auto;background:#f8fafc;border:2px solid #cbd5e1;border-radius:14px;padding:12px;box-shadow:0 4px 16px rgba(0,0,0,0.08);z-index:50;}}#pcSplitRightPane{display:none;}';
      document.head.appendChild(spStyle);
      splitPane = document.createElement('aside');
      splitPane.id = 'pcSplitRightPane';
      document.body.appendChild(splitPane);
    }
        if (window.innerWidth >= 1100 && !document.body.classList.contains('tv-mode')) {
      var openC = (state.courts || []).filter(function(c) { return c.open; });
      var nds = (typeof finalizeSchedule === 'function') ? (finalizeSchedule().nodes || []) : [];
      var ocreCls = state.courtTheme === 'ocre' ? ' ocre' : '';
      splitPane.innerHTML = '<div style="font-weight:900;font-size:0.95rem;color:var(--primary);margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;"><span>🎾 Pistes en direct (' + openC.length + ')</span><button type="button" class="btn btn-outline btn-sm" onclick="state.courtTheme=(state.courtTheme===\'ocre\'?\'bleu\':\'ocre\');saveState();">🎨 Bleu / Ocre</button></div><div style="display:grid;grid-template-columns:1fr;gap:12px;">' + openC.map(function(c) {
        var liveM = nds.map(function(n) { return state.matches[n.id]; }).find(function(m) { return m && String(m.court) === String(c.id) && m.start && !m.winner && m.wo === 'NONE'; });
        var nextM = nds.map(function(n) { return state.matches[n.id]; }).find(function(m) { return m && String(m.court) === String(c.id) && !m.start && !m.winner && m.wo === 'NONE'; });
        var mins = liveM ? Math.floor((Date.now() - liveM.start) / 60000) : 0;
        var dur = liveM ? ((state.formats[liveM.format || state.defFormat || 'C1'] || { dur: 45 }).dur) : 45;
        var rem = liveM ? Math.max(0, dur - mins) : 0;
        var cls = !liveM ? '' : (mins >= dur ? 'over' : (mins >= dur - 5 ? 'warn' : ''));
        var topTxt = liveM ? (typeof getLabelForCode === 'function' ? getLabelForCode(liveM.srcA) : liveM.srcA) : (nextM ? 'À suivre (' + (nextM.schedTime || '') + ')' : 'Piste libre');
        var botTxt = liveM ? (typeof getLabelForCode === 'function' ? getLabelForCode(liveM.srcB) : liveM.srcB) : (nextM ? ((typeof getLabelForCode === 'function' ? getLabelForCode(nextM.srcA) : nextM.srcA) + ' vs ' + (typeof getLabelForCode === 'function' ? getLabelForCode(nextM.srcB) : nextM.srcB)) : 'En attente');
        var netTxt = liveM ? ('⏱️ ' + mins + 'm / ~' + rem + 'm') : 'FILET';
        return '<div class="padel-court' + ocreCls + ' ' + cls + '" style="min-width:0;"><div style="font-size:0.75rem;font-weight:900;text-transform:uppercase;margin-bottom:6px;display:flex;justify-content:space-between;background:rgba(15,23,42,0.78);padding:3px 8px;border-radius:6px;"><span>' + c.name + '</span><span>' + (liveM ? (mins >= dur ? '🔴 DÉPASSÉ' : '🟢 EN JEU') : '⚪ LIBRE') + '</span></div><div class="padel-field-row" style="min-height:110px;"><div class="padel-side">' + topTxt + '</div><div class="padel-net-v" style="height:95px;"><span>' + netTxt + '</span></div><div class="padel-side">' + botTxt + '</div></div></div>';
      }).join('') + '</div>';
    }

  }, 1500);
})();
