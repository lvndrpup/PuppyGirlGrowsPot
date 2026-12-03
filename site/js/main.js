// main.js

const GALLON_TO_L = 3.78541;

/* --- Fallback (legacy) PPM contribution per 1.0 mL / US Gallon (500 scale) --- */
const BASE_PPM = {
  "FloraMicro": 115,
  "FloraGro": 63,
  "FloraBloom": 46,
  "CALiMAGic": 125,
  "Armor Si": 18,
  "Purpinator": 29,
  "Liquid KoolBloom": 53,
  "RapidStart": 38,
  "Ripen": 32,
  "Floralicious Plus": 0
};

/* Global container for nutrient JSON that will be loaded */
let NUTRIENT_DATA = null;
let FEEDING_SCHEDULES = null;

/* ----------------- Utility Functions ----------------- */

/**
 * Normalize a string to match keys: lowercase, remove non-alphanumeric.
 */
function normalizeKey(s){
  if(!s) return '';
  return s.toString().toLowerCase().replace(/[^a-z0-9]/g,'');
}

/**
 * Match table row label to nutrient data key.
 */
function matchProductKey(label){
  if(!label) return null;
  const normLabel = normalizeKey(label);
  if(NUTRIENT_DATA && NUTRIENT_DATA.products){
    const keys = Object.keys(NUTRIENT_DATA.products);
    for(const k of keys){
      if(normalizeKey(k) === normLabel) return k;
    }
    for(const k of keys){
      const normK = normalizeKey(k);
      if(normLabel.startsWith(normK) || normK.startsWith(normLabel) || normLabel.includes(normK) || normK.includes(normLabel)){
        return k;
      }
    }
  }
  for(const k of Object.keys(BASE_PPM)){
    if(normalizeKey(k) === normLabel) return k;
  }
  return null;
}

/**
 * Convert dose to elemental PPM using guaranteed analysis.
 */
function calculateElementalPPM_Precise(productKey, dose_ml_per_L) {
    if (!NUTRIENT_DATA || !NUTRIENT_DATA.products[productKey]) {
        console.warn(`Data not found for product: ${productKey}`);
        return {};
    }

    const product = NUTRIENT_DATA.products[productKey];
    const { density_g_per_ml, guaranteed_analysis } = product;
    const conversions = (NUTRIENT_DATA.element_conversion_factors || {});
    const elementalPPM = {};

    const mass_mg_per_L = density_g_per_ml * dose_ml_per_L * 1000;

    for (const [nutrient, ga_percent] of Object.entries(guaranteed_analysis)) {
        let ppm_mass = mass_mg_per_L * (ga_percent / 100);
        let factor = 1.0;
        let elemental_symbol = nutrient;

        if (nutrient === 'P2O5') { factor = conversions.P2O5_to_P || 0.436; elemental_symbol='P'; }
        else if (nutrient === 'K2O') { factor = conversions.K2O_to_K || 0.830; elemental_symbol='K'; }
        else if (nutrient === 'MgO') { factor = conversions.MgO_to_Mg || 0.603; elemental_symbol='Mg'; }
        else if (nutrient === 'SO3') { factor = conversions.SO3_to_S || 0.400; elemental_symbol='S'; }

        elementalPPM[elemental_symbol] = (elementalPPM[elemental_symbol] || 0) + (ppm_mass * factor);
    }

    return elementalPPM;
}

/**
 * Legacy-style "effective PPM" as reference
 */
function calculateEffectivePPM(productKey, dose_ml_per_L) {
  if (BASE_PPM[productKey]) {
    return BASE_PPM[productKey] * dose_ml_per_L; // approximate, familiar scale
  }
  return 0;
}


/* ----------------- CALiMAGic Adjustment ----------------- */

function getAdjustedCaliDose() {
    const startPPM = parseFloat(document.getElementById('startPPM').value) || 0;
    const { caliDose } = caliMagicAdjustmentFromTap(startPPM);
    console.log('CALiMAGic dose:', caliDose);  // <-- prints to console
    return caliDose || 0;
}

function caliMagicAdjustmentFromTap(startPPM) {
    const caFromTap = startPPM * 0.52;
    const mgFromTap = startPPM * 0.17;

    // Find CALiMAGic row in feed table
    const caliRow = Array.from(document.querySelectorAll('#feedTable tbody tr')).find(r => {
        const label = r.querySelector('td.left')?.innerText || '';
        return label.toLowerCase().includes('calimagic');
    });

    let week3Cali = 0;
    if (caliRow) {
        // Dynamically find the 4th cell (week 3) that has data-mlgal
        const cell = Array.from(caliRow.querySelectorAll('td')).find((td, idx) => idx === 3);
        week3Cali = parseFloat(cell?.dataset.mlgal) || 0;
    }

    const CALIMAGIC_CA_PER_ML = 96;
    const CALIMAGIC_MG_PER_ML = 29;

    const desiredCa = week3Cali * CALIMAGIC_CA_PER_ML;
    const desiredMg = week3Cali * CALIMAGIC_MG_PER_ML;

    const doseCa = (desiredCa - caFromTap) / CALIMAGIC_CA_PER_ML;
    const doseMg = (desiredMg - mgFromTap) / CALIMAGIC_MG_PER_ML;

    // Use the larger absolute dose to correct both Ca/Mg
    const caliDose = Math.abs(doseCa) > Math.abs(doseMg) ? doseCa : doseMg;

    return {
        caFromTap,
        mgFromTap,
        desiredCa,
        desiredMg,
        neededCa: desiredCa - caFromTap,
        neededMg: desiredMg - mgFromTap,
        caliDose
    };
}

function renderWaterFacts() {
    const startPPM = parseFloat(document.getElementById('startPPM').value) || 0;
    const { caFromTap, mgFromTap, desiredCa, desiredMg, caliDose } = caliMagicAdjustmentFromTap(startPPM);

    // Notes based on water hardness
    let note = '', doseText = '';
    if (caliDose > 0) { doseText = `${caliDose.toFixed(2)} mL/gal`; note = 'Add CALiMAGic to reach target Ca/Mg levels.'; }
    else if (caliDose < 0) { doseText = `${caliDose.toFixed(2)} mL/gal (skip/reduce)`; note = 'Water is hard; reduce or skip CALiMAGic.'; }
    else { doseText = `0.00 mL/gal`; note = 'Tap water already meets target Ca/Mg levels.'; }

    document.getElementById('wf-ppm').textContent = startPPM.toFixed(1);
    document.getElementById('wf-ca').textContent = caFromTap.toFixed(1);
    document.getElementById('wf-mg').textContent = mgFromTap.toFixed(1);
    document.getElementById('wf-adjust').textContent = doseText;
    document.getElementById('wf-note').textContent = note + ' ' + note;

    // Update PPM totals after adjusting CALiMAGic
    updateEstimatedPPM();
}

/* ----------------- Input Syncing ----------------- */

function syncInputs(source) {
  const volLInput = document.getElementById('volL');
  const volGInput = document.getElementById('volGal');
  if (source==='L') {
    const L = parseFloat(volLInput.value) || 1;
    const G = L / GALLON_TO_L;
    volGInput.value = G.toFixed(3).replace(/\.?0+$/,'');
  } else {
    const G = parseFloat(volGInput.value) || 1;
    const L = G * GALLON_TO_L;
    volLInput.value = L.toFixed(3).replace(/\.?0+$/,'');
  }
  renderTable();
}

function resetScale(){
  document.getElementById('volL').value = '1';
  document.getElementById('volGal').value = '0.264';
  renderTable();
}



/* ----------------- Estimated PPM Calculation ----------------- */

function updateEstimatedPPM() {
    const table = document.getElementById('feedTable');
    const estimatedRow = document.getElementById('estimatedPPMRow');
    const startPPM = parseFloat(document.getElementById('startPPM').value) || 0;
    const WEEK_COUNT = 13;

    const adjustedCali = getAdjustedCaliDose();
    const totalPPM = Array(WEEK_COUNT).fill(startPPM);

    table.querySelectorAll('tbody tr').forEach(row => {
        const labelCell = row.querySelector('td.left');
        const productKey = matchProductKey(labelCell.textContent);
        if (!productKey) return;

        const normLabel = normalizeKey(labelCell.textContent);
        const normKey = normalizeKey(productKey);

        const cells = Array.from(row.querySelectorAll('td')).slice(1, WEEK_COUNT + 1);
        cells.forEach((cell, idx) => {
            let dose = parseFloat(cell.getAttribute('data-mlgal')) || 0;

            // Apply CALiMAGic adjustment dynamically
            //if (normLabel.includes('calimagic') || normKey.includes('calimagic')) {
              //  dose = adjustedCali; // always override
          //  }

            if (dose > 0 && BASE_PPM[productKey]) {
                totalPPM[idx] += BASE_PPM[productKey] * dose;
            }
        });
    });

    // Render to table
    if (estimatedRow) {
        Array.from(estimatedRow.querySelectorAll('th')).forEach((th, idx) => {
            if (idx === 0) return;
            th.textContent = idx - 1 < WEEK_COUNT ? Math.round(totalPPM[idx - 1]) : '–';
        });
    }

    // Push to chart
    updateChart(undefined, undefined, totalPPM);
}

/* ----------------- Nutrient Data Loading ----------------- */

async function loadNutrientData() {
    try {
        const response = await fetch('datasets/nutrient_data.json');
        if(!response.ok) throw new Error(`HTTP ${response.status}`);
        NUTRIENT_DATA = await response.json();
        console.log("Nutrient data loaded.", NUTRIENT_DATA);
        syncInputs('L'); 
    } catch (error) {
        console.error("Error loading nutrient data:", error);
        syncInputs('L'); 
    }
}

/* ----------------- Feeding Schedule Data Loading ----------------- */

async function loadFeedingScheduleData() {
    try {
        const response = await fetch('datasets/feeding_schedules.json');
        if(!response.ok) throw new Error(`HTTP ${response.status}`);
        FEEDING_SCHEDULES = await response.json();
        console.log("Feeding schedule data loaded.", FEEDING_SCHEDULES);

        // Now that schedules are loaded, populate default 'light' table
        updateFeedTable('light');

        // Also update charts/PPM
        renderTable();
        renderWaterFacts();

    } catch (error) {
        console.error("Error loading schedule data:", error);
    }
}

/* ----------------- Breakdown Table ----------------- */


function renderTable() {
  const showGal = document.getElementById('unitToggle').checked;
  const volL = parseFloat(document.getElementById('volL').value) || 1;
  const volGal = parseFloat(document.getElementById('volGal').value) || 1;
  const table = document.getElementById('feedTable');
  const WEEK_COUNT = 13;

  // 1️⃣ Update table cells
  table.querySelectorAll('tbody tr').forEach(row => {
    const cells = row.querySelectorAll('td');
    cells.forEach((cell, idx) => {
      if (idx === 0) return; // skip label column
      const mlgalAttr = cell.getAttribute('data-mlgal');
      const mlgal = mlgalAttr ? parseFloat(mlgalAttr) || 0 : 0;
      const perGal = mlgal * volGal;
      const perL = (mlgal / GALLON_TO_L) * volL;

      cell.innerHTML = mlgal > 0
        ? (showGal
            ? `${perGal.toFixed(1)}<br><small style="color:var(--muted)">mL / ${volGal} gal</small>`
            : `${perL.toFixed(1)}<br><small style="color:var(--muted)">mL / ${volL} L</small>`)
        : '–';
    });
  });

// 2️⃣ Delegate estimated PPM calculation to unified function
updateEstimatedPPM();

}

// Chart.js update
let nutChartInstance = null;
let ppmTargetChartInstance = null;

function updateChart(volL = 1, volGal = 1, estimatedPPM = null) {
    const table = document.getElementById('feedTable');
    const rows = Array.from(table.querySelectorAll('tbody tr'));

    const firstHeaderRow = table.querySelector('thead tr:first-child');
    const labels = Array.from(firstHeaderRow.querySelectorAll('th'))
        .slice(1)
        .map(th => {
            const week = th.childNodes[0] ? th.childNodes[0].textContent.trim() : '';
            const stageSpan = th.querySelector('.stage-sub');
            const stageText = stageSpan ? stageSpan.textContent.trim() : '';
            return stageText ? `${week} • ${stageText}` : week;
        });

    // Utility: get dose in mL/L for a cell
    function cellMlPerL(cell) {
        const mlgalAttr = cell.getAttribute('data-mlgal');
        const rangeAttr = cell.getAttribute('data-range');
        if (rangeAttr) {
            const parts = rangeAttr.split('-').map(p => parseFloat(p));
            if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
                const midGal = (parts[0] + parts[1]) / 2;
                return (midGal / GALLON_TO_L) * volL;
            }
            return 0;
        } else if (mlgalAttr) {
            const mlgal = parseFloat(mlgalAttr) || 0;
            return (mlgal / GALLON_TO_L) * volL;
        }
        return 0;
    }

  function gatherRowData(name) {
    const row = rows.find(r => r.querySelector('td.left').innerText.toLowerCase().startsWith(name.toLowerCase()));
    if (!row) return labels.map(() => 0);

    if (normalizeKey(name) === 'calimagic') {
        // Return adjusted CALiMAGic in mL/L for all weeks
        const adjustedDoseGal = getAdjustedCaliDose(); // mL/gal
        return labels.map(() => (adjustedDoseGal / GALLON_TO_L) * volL);
    }

    return Array.from(row.querySelectorAll('td')).slice(1).map(cell => cellMlPerL(cell));
}

    // Gather mL/L data per product
    const dataMicro   = gatherRowData('FloraMicro');
    const dataGro     = gatherRowData('FloraGro');
    const dataBloom   = gatherRowData('FloraBloom');
    const dataCali    = gatherRowData('CALiMAGic');
    const dataArmor   = gatherRowData('Armor Si');
    const dataFloral  = gatherRowData('Floralicious');
    const dataKool    = gatherRowData('Liquid KoolBloom');
    const dataPurp    = gatherRowData('Purpinator');
    const dataRapidStart   = gatherRowData('Rapid Start');
    const dataRipen   = gatherRowData('Ripen');

    const mlDatasets = [
        { label:'FloraMicro (mL/L)', data:dataMicro, borderColor:'#9b7ff7', tension:0.3, fill:false, pointRadius:3, yAxisID:'y' },
        { label:'FloraGro (mL/L)',   data:dataGro,   borderColor:'#63d7be', tension:0.3, fill:false, pointRadius:3, yAxisID:'y' },
        { label:'FloraBloom (mL/L)', data:dataBloom, borderColor:'#ff9fc8', tension:0.3, fill:false, pointRadius:3, yAxisID:'y' },
        { label:'CALiMAGic (mL/L)',  data:dataCali,  borderColor:'#ff9f66', tension:0.3, fill:false, pointRadius:3, yAxisID:'y' },
        { label:'Armor Si (mL/L)',   data:dataArmor, borderColor:'#7fb4ff', tension:0.3, fill:false, pointRadius:3, yAxisID:'y' },
        { label:'Floralicious (mL/L)',data:dataFloral,borderColor:'#ffe88a', tension:0.3, fill:false, pointRadius:3, yAxisID:'y' },
        { label:'KoolBloom (mL/L)',  data:dataKool,  borderColor:'#b9f7d8', tension:0.3, fill:false, pointRadius:3, yAxisID:'y' },
        { label:'Purpinator (mL/L)', data:dataPurp,  borderColor:'#c6a7ff', tension:0.3, fill:false, pointRadius:3, yAxisID:'y' },
        { label:'Rapid Start (mL/L)', data:dataRapidStart, borderColor:'#7cff9e', tension:0.3, fill:false, pointRadius:3, yAxisID:'y' },
        { label:'Ripen (mL/L)',      data:dataRipen, borderColor:'#ff7c7c', tension:0.3, fill:false, pointRadius:3, yAxisID:'y' }
    ];

    // Get PPM target min/max from header
    const ppmRangeRow = Array.from(table.querySelectorAll('thead tr')).find(tr => tr.classList.contains('ppm-row'));
    const targetMin = [];
    const targetMax = [];
    if(ppmRangeRow){
        Array.from(ppmRangeRow.querySelectorAll('th')).slice(1).forEach(th => {
            const txt = th.textContent.trim();
            if(txt === '–' || txt === '') { targetMin.push(null); targetMax.push(null); }
            else {
                const parts = txt.split('-').map(p => parseFloat(p));
                if(parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])){
                    targetMin.push(parts[0]);
                    targetMax.push(parts[1]);
                } else { targetMin.push(null); targetMax.push(null); }
            }
        });
    }

    // Ensure estimatedPPM array
   let ppmData = [];
if (estimatedPPM && Array.isArray(estimatedPPM)) {
    ppmData = estimatedPPM.slice(0, labels.length);
    while(ppmData.length < labels.length) ppmData.push(0);
} else {
    ppmData = new Array(labels.length).fill(parseFloat(document.getElementById('startPPM').value) || 0);
}

    const ppmDatasets = [
        { label:'Target Min (PPM)', data: targetMin, borderColor:'#bfbfbf', borderDash:[6,4], fill:false, yAxisID:'ppm' },
        { label:'Target Max (PPM)', data: targetMax, borderColor:'#bfbfbf', borderDash:[6,4], fill:false, yAxisID:'ppm' },
        { label:'Projected PPM', data: ppmData, borderColor:'#64d6c0', backgroundColor:'#64d6c0', tension:0.25, fill:false, pointRadius:3, yAxisID:'ppm' }
    ];

    // --- nutChart: only mL/L datasets ---
    const nutCtx = document.getElementById('nutChart').getContext('2d');
    if(nutChartInstance){
        nutChartInstance.data.labels = labels;
        nutChartInstance.data.datasets = mlDatasets;  // <-- only mL/L
        nutChartInstance.update();
    } else {
        nutChartInstance = new Chart(nutCtx, {
            type:'line',
            data:{ labels:labels, datasets:mlDatasets },
            options:{
                responsive:true, maintainAspectRatio:false,
                plugins:{ legend:{ position:'top', labels:{boxWidth:18, boxHeight:8} } },
                interaction:{ mode:'index', intersect:false },
                scales:{
                    x:{ ticks:{ maxRotation:45, minRotation:25, autoSkip:true, maxTicksLimit:20 } },
                    y:{ type:'linear', display:true, position:'left', title:{ display:true, text:`mL per L (scaled to ${volL} L)` }, beginAtZero:true, grid:{ drawOnChartArea:true } }
                }
            }
        });
    }

    // --- ppmTargetChart ---
    const ppmCtx = document.getElementById('ppmTargetChart').getContext('2d');
    if(ppmTargetChartInstance){
        ppmTargetChartInstance.data.labels = labels;
        ppmTargetChartInstance.data.datasets = ppmDatasets;
        ppmTargetChartInstance.update();
    } else {
        ppmTargetChartInstance = new Chart(ppmCtx, {
            type:'line',
            data:{ labels:labels, datasets:ppmDatasets },
            options:{
                responsive:true, maintainAspectRatio:false,
                plugins:{ legend:{ position:'top', labels:{boxWidth:18, boxHeight:8} } },
                interaction:{ mode:'index', intersect:false },
                scales:{
                    x:{ ticks:{ maxRotation:45, minRotation:25, autoSkip:true, maxTicksLimit:20 } },
                    y:{ type:'linear', display:true, position:'left', title:{ display:true, text:`Total PPM` }, beginAtZero:true, grid:{ drawOnChartArea:true } }
                }
            }
        });
    }
}


const feedTable = document.getElementById('feedTable');
const feedIntensitySelect = document.getElementById('feedIntensitySelect');



function updateFeedTable(intensity) {
  if (!FEEDING_SCHEDULES || !FEEDING_SCHEDULES[intensity]) return;

  const schedule = FEEDING_SCHEDULES[intensity];

  Object.keys(schedule).forEach(nutrient => {
    const norm = nutrient.toLowerCase().replace(/[^a-z0-9]/g, '');
    const row = Array.from(feedTable.querySelectorAll('tbody tr')).find(r => {
      const label = r.querySelector('td.left')?.innerText || '';
      return label.toLowerCase().replace(/[^a-z0-9]/g, '') === norm;
    });

    if (!row) {
      console.warn(`No table row found for nutrient: ${nutrient}`);
      return;
    }

    const values = schedule[nutrient];
    const mlgalCells = row.querySelectorAll('td[data-mlgal]');
    mlgalCells.forEach((cell, i) => {
      const val = values[i];
      cell.dataset.mlgal = val ?? '';
      cell.textContent = val && val !== 0 ? val : '–';
    });
  });

  if (typeof renderTable === 'function') renderTable();
  // Then update water facts after table has DOM values
  if (typeof renderWaterFacts === 'function') {
    setTimeout(renderWaterFacts, 0); // ensures week3Cali is read correctly
  }}

/* ----------------- Event Listeners ----------------- */

document.addEventListener('DOMContentLoaded', ()=>{
  document.getElementById('startPPM').addEventListener('input', renderWaterFacts);
  window.addEventListener('DOMContentLoaded', renderWaterFacts);

document.getElementById('volL').addEventListener('input', ()=>{ syncInputs('L'); renderWaterFacts(); });
document.getElementById('volGal').addEventListener('input', ()=>{ syncInputs('G'); renderWaterFacts(); });
  document.getElementById('unitToggle').addEventListener('change', renderTable);


  // Update table when selector changes
  feedIntensitySelect.addEventListener('change', e => {
    const intensity = e.target.value;
    updateFeedTable(intensity);
  });
Promise.all([loadNutrientData(), loadFeedingScheduleData()])
       .then(() => {
           renderTable();
           renderWaterFacts();
       });
});
