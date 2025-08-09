(function(){
  const KGLB = 2.20462262185;
  const L_PER_USG = 3.785411784;

  const fuelType = document.getElementById('fuelType');
  const densityEl = document.getElementById('density');
  const customWrap = document.getElementById('customDensityWrap');

  const lbsEl = document.getElementById('lbs');
  const kgEl = document.getElementById('kg');
  const lEl = document.getElementById('liters');
  const usgEl = document.getElementById('usg');
  const clearBtn = document.getElementById('clearBtn');
  const shareBtn = document.getElementById('shareBtn');

  const defaultDensities = {
    jetA1: 0.80,
    jetA: 0.81,
    avgas: 0.72
  };

  function currentDensity(){
    if (fuelType.value === 'custom') {
      const v = parseFloat(densityEl.value);
      return isFinite(v) && v>0 ? v : 0.80;
    }
    return defaultDensities[fuelType.value] || 0.80;
  }

  function setFromKg(kg){
    if (!isFinite(kg)) return;
    kgEl.value = kg;
    lbsEl.value = kg * KGLB;
    const liters = kg / currentDensity();
    lEl.value = liters;
    usgEl.value = liters / L_PER_USG;
  }

  function setFromL(liters){
    if (!isFinite(liters)) return;
    lEl.value = liters;
    const kg = liters * currentDensity();
    kgEl.value = kg;
    lbsEl.value = kg * KGLB;
    usgEl.value = liters / L_PER_USG;
  }

  function setFromLbs(lbs){
    if (!isFinite(lbs)) return;
    lbsEl.value = lbs;
    const kg = lbs / KGLB;
    kgEl.value = kg;
    const liters = kg / currentDensity();
    lEl.value = liters;
    usgEl.value = liters / L_PER_USG;
  }

  function setFromUSG(usg){
    if (!isFinite(usg)) return;
    usgEl.value = usg;
    const liters = usg * L_PER_USG;
    lEl.value = liters;
    const kg = liters * currentDensity();
    kgEl.value = kg;
    lbsEl.value = kg * KGLB;
  }

  function parseNum(x){ const v = parseFloat(x); return isFinite(v) ? v : NaN; }

  // Event wiring
  fuelType.addEventListener('change', () => {
    customWrap.classList.toggle('hidden', fuelType.value !== 'custom');
    recalcFromAny();
  });
  densityEl.addEventListener('input', recalcFromAny);

  lbsEl.addEventListener('input', () => setFromLbs(parseNum(lbsEl.value)));
  kgEl.addEventListener('input', () => setFromKg(parseNum(kgEl.value)));
  lEl.addEventListener('input', () => setFromL(parseNum(lEl.value)));
  usgEl.addEventListener('input', () => setFromUSG(parseNum(usgEl.value)));

  function recalcFromAny(){
    // choose priority based on last non-empty
    if (document.activeElement === lbsEl) return setFromLbs(parseNum(lbsEl.value));
    if (document.activeElement === kgEl) return setFromKg(parseNum(kgEl.value));
    if (document.activeElement === lEl) return setFromL(parseNum(lEl.value));
    if (document.activeElement === usgEl) return setFromUSG(parseNum(usgEl.value));
    // default: if any field has a value, recalc from that order
    const fields = [lbsEl, kgEl, lEl, usgEl];
    for (const f of fields){
      const v = parseNum(f.value);
      if (isFinite(v)) {
        if (f===lbsEl) return setFromLbs(v);
        if (f===kgEl) return setFromKg(v);
        if (f===lEl) return setFromL(v);
        if (f===usgEl) return setFromUSG(v);
      }
    }
  }

  clearBtn.addEventListener('click', () => {
    [lbsEl, kgEl, lEl, usgEl].forEach(el => el.value = '');
  });

  shareBtn.addEventListener('click', async () => {
    const data = {
      fuelType: fuelType.value,
      density: currentDensity(),
      lbs: lbsEl.value,
      kg: kgEl.value,
      liters: lEl.value,
      usg: usgEl.value,
    };
    const text = `Aviation Fuel Converter\nFuel: ${fuelType.value} (ρ=${data.density.toFixed(3)} kg/L)\n` +
                 `lb: ${data.lbs} | kg: ${data.kg} | L: ${data.liters} | US gal: ${data.usg}`;
    try {
      if (navigator.share) {
        await navigator.share({text, title: 'Aviation Fuel Converter'});
      } else {
        await navigator.clipboard.writeText(text);
        alert('Copied to clipboard!');
      }
    } catch (e) {
      console.log(e);
    }
  });

  // Initialize
  recalcFromAny();
})();