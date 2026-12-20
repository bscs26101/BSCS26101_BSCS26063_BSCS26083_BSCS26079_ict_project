// Priority ranking for NYC DSNY community districts.
// Score (0-100) = weighted mix of three measures, each divided by the highest
// value among all districts so they share one scale:
//   complaints   : 311 complaints last month + 2 x staff complaints still pending
//   refuse       : refuse tons collected last month (more waste = more pressure)
//   low diversion: 100 minus diversion rate (less recycling = more waste going out)
// If no district has complaint data yet, the complaint weight is shared
// between the other two measures.

const WEIGHTS = { complaints: 0.5, refuse: 0.3, lowDiversion: 0.2 };

function getTopAreas(areas, savedComplaints, n = 5) {
  // Count staff complaints that are not Cleaned yet, per district id
  const pending = {};
  (savedComplaints || []).forEach(c => {
    if (c.status !== "Cleaned") pending[c.area] = (pending[c.area] || 0) + 1;
  });

  const compRaw = a => (a.complaints_last_month || 0) + 2 * (pending[a.id] || 0);
  const refRaw = a => a.refuse_tons || 0;
  const divRaw = a => 100 - (a.diversion_rate_pct || 0);

  const maxOf = f => Math.max(...areas.map(f), 1);
  const maxComp = maxOf(compRaw), maxRef = maxOf(refRaw), maxDiv = maxOf(divRaw);

  let w = { ...WEIGHTS };
  if (maxComp <= 1 && !areas.some(a => a.complaints_last_month)) {
    w = { complaints: 0, refuse: 0.6, lowDiversion: 0.4 };
  }

  return areas
    .map(a => ({
      id: a.id,
      borough: a.borough,
      score: Math.round(100 * (
        w.complaints * compRaw(a) / maxComp +
        w.refuse * refRaw(a) / maxRef +
        w.lowDiversion * divRaw(a) / maxDiv
      ) * 10) / 10,
      complaints: compRaw(a),
      refuse_tons: a.refuse_tons,
      diversion_rate_pct: a.diversion_rate_pct
    }))
    .sort((x, y) => y.score - x.score)
    .slice(0, n);
}

// Works in the browser (script tag) and in Node (for testing)
if (typeof module !== "undefined") module.exports = { getTopAreas };