// Each observation is dated to the underlying measure. Empty years are never interpolated.
const atlasImpactData=[
 ['Where assembly moved','Annual motor vehicle production in four countries',['China','United States','Japan','India'],
 [[1999,1829953,13024978,9895476,818193],[2000,2069069,12799857,10144347,796185],[2019,25750650,10892884,9684507,4524366],[2021,26121712,9157205,7836908,4399112],[2022,27020615,10052958,7835539,5457242],[2023,30160966,10639140,8998538,5852143],[2024,31281592,10522394,8234645,6016764],[2025,34530738,10243844,8410232,6490810]],
 'In 2000, the United States built six vehicles for every one made in China. In 2025 China built more than three for every one in the United States. These counts follow the assembly location, regardless of brand ownership.',
 [['OICA 1999–2000','https://oica.net/wp-content/uploads/worldprod_country.PDF'],['OICA 2019–25','https://oica.net/wp-content/uploads/2025/11/prod-total-2025.pdf']]],
 ['Who got the jobs?','Workers making motor vehicles, trailers and semi-trailers',['China','Japan','India','United States','Germany','Mexico','Brazil','France'],
 [[2009,3061400,806096,618560,741816,754286,387760,471019,234168],[2017,5152245,1086177,961563,884865,851438,796270,417692,220651]],
 'Employment in Mexico more than doubled while Brazil lost over 53,000 jobs in this sector. The comparison starts during the financial crisis. This sample excludes work at dealerships, repair shops and many suppliers.',
 [['ILO and UNIDO · Table 2','https://www.ilo.org/media/225971/download#page=17']]],
 ['Cars reach the street','U.S. registrations of automobiles',['Registered automobiles'],
 [[1900,8000],[1910,458377],[1920,8131522],[1930,23034753],[1940,27465826],[1950,40339077],[1960,61671390],[1970,89243557],[1980,121600843],[1990,133700497]],
 'By 1920, the U.S. registered more than a thousand automobiles for every one registered in 1900. The totals include early estimates. The source counts trucks and buses separately.',
 [['Federal Highway Administration · MV-200','https://www.fhwa.dot.gov/ohim/Summary95/mv200.pdf']]],
 ['Sharing the family car','U.S. households by number of vehicles',['No vehicles','One vehicle','Two vehicles','Three or more'],
 [[1960,21.5,56.9,19,2.5],[1970,17.5,47.7,29.3,5.5],[1980,12.9,35.5,34,17.5]],
 'In 1960, about one in five households had at least two vehicles. By 1980, more than half did. A second car could let two household members travel independently. Rounded figures may not sum to 100%.',
 [['Transportation Energy Data Book · Table 9.4','https://afdc.energy.gov/files/u/publication/TEDB_Ed_40.pdf#page=239']],'percent'],
 ['How full was the car?','People per U.S. household vehicle, weighted by miles traveled',['Home to work','Shopping','Social and recreational','All purposes'],
 [[1977,1.3,2.1,2.4,1.9],[2009,1.2,2,2.2,1.7],[2017,1.2,1.8,2.1,1.7]],
 'A trip to see friends typically carried more people than a commute. In 2017, the average work trip carried only a fraction more than the driver alone. These are survey estimates.',
 [['U.S. household travel surveys · Chapter 9','https://afdc.energy.gov/files/u/publication/TEDB_Ed_40.pdf#page=245']],'decimal'],
 ['The world fleet','Estimated motor vehicles in service worldwide',['Vehicles in use'],
 [[2005,892028000],[2006,926642000],[2007,960228000],[2008,992375000],[2009,1019856000],[2010,1055700000],[2011,1097019000],[2012,1141636000],[2013,1184928000],[2014,1234887000],[2015,1282270000]],
 'The fleet passed one billion in 2009 in this series. These vehicles could need tires, brakes and repairs for years after a sale. The figures measure vehicles in use, not annual demand for replacement parts.',
 [['OICA · Vehicles in use','https://www.oica.net/wp-content/uploads/Total_in-use-All-Vehicles.pdf#page=2']]],
 ['A factory payroll through a downturn','U.S. motor vehicle and parts payroll jobs in January, seasonally adjusted',['Payroll jobs'],
 [[1990,975500],[1995,1232500],[2000,1328100],[2005,1107200],[2010,661200],[2015,892300],[2020,979500],[2025,975500],[2026,952300]],
 'The January 2010 payroll count was about half the January 2000 level. The subsequent recovery had yet to reach the 2000 level in January 2026. This U.S. payroll series uses a different definition from the international employment table.',
 [['BLS via FRED · CES3133600101','https://fred.stlouisfed.org/data/CES3133600101']]],
 ['Lives lost on the road','Estimated annual road traffic deaths per 100,000 people worldwide',['Approximate fatality rate'],
 [[2010,18],[2021,15]],
 'WHO reports a 16% decline in the rate, yet an estimated 1.19 million people died in 2021. These rounded rates cover all road users, including pedestrians, cyclists and motorcyclists. Individual vehicle types cannot be assigned responsibility from this series.',
 [['WHO · Global status report on road safety','https://iris.who.int/bitstream/handle/10665/374868/9789240086456-eng.pdf']],'rounded']
];
function impactBars(id,start,end){
 const [,,labels,rows,,,unit]=atlasImpactData[id],pct=unit==='percent',peak=pct?100:Math.max(...rows.flatMap(row=>row.slice(1)));
 return labels.map((label,i)=>{
  const delta=rows[end][i+1]-rows[start][i+1],change=pct||unit==='decimal'||unit==='rounded'?delta:100*delta/rows[start][i+1];
  const diff=(change>0?'+':'')+(unit==='rounded'?change.toFixed(0):change.toLocaleString('en-US',{maximumFractionDigits:1,minimumFractionDigits:1}))+(pct?' pp':unit==='decimal'||unit==='rounded'?'':'%');
  return `<div style="margin:15px 0;font-size:14px;font-variant-numeric:tabular-nums"><div style="display:flex;justify-content:space-between;gap:8px"><b>${label}</b><span style="color:#ffce95">${diff}</span></div>${[start,end].map((idx,j)=>{
   const n=rows[idx][i+1],v=pct?n.toFixed(1)+'%':n.toLocaleString('en-US');
   return `<div style="display:grid;align-items:center;grid-template-columns:36px minmax(15px,1fr) ${unit?52:100}px;gap:6px;font-size:13px;line-height:1.85"><span>${rows[idx][0]}</span><div style="height:9px;background:#ffffff0e;border-radius:3px"><div style="border-radius:3px;height:100%;background:${j?'#7bf3d9':'#86abc3'};width:${n*100/peak}%"></div></div><span style="text-align:right">${v}</span></div>`
  }).join('')}</div>`
 }).join('')
}
function impactHTML(year){
 return `<section><h2>Life on wheels</h2><p>Compare the same measure across two years. Each chart follows the most recent observation through ${year}. When the timeline predates a series, both endpoints are shown for context. These comparisons cannot establish cause and effect.</p>
 ${atlasImpactData.map(([title,subtitle,labels,rows,note,links,unit],id)=>{
  const through=rows.filter(r=>r[0]<=year).length,end=through?through-1:rows.length-1;
  return `<section data-history-metric="${id}" style="border-top:1px solid #ffffff26;margin-top:20px"><h3>${title}</h3><p style="font-size:14px;margin:6px 0 12px">${subtitle}</p>
  ${!through?'<small style="color:#ffce95;margin:8px 0">Later records</small>':''}
  <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px">${[0,end].map((idx,j)=>`<div><small style="font-size:11px;letter-spacing:.6px;margin-bottom:5px;color:${j?'#7bf3d9':'#a9c6dc'}">${j?'Compare':'Baseline'}</small><select aria-label="${title} · ${j?'Comparison year':'Baseline year'}" style="font-size:16px;padding-left:9px">${rows.map(([y],k)=>`<option value="${k}" ${k===idx?'selected':''}>${y}</option>`).join('')}</select></div>`).join('')}</div>
  <div data-history-bars aria-live="polite">${impactBars(id,0,end)}</div>
  <p style="font-size:14px">${note}${unit==='percent'?' Changes are percentage points.':''}</p>
  ${links.map(([name,url])=>sourceLink(url,name)).join(' · ')}
  <button class="secondary" data-history-jump>View ${rows[end][0]} on globe</button></section>`
 }).join('')}</section>`
}
document.addEventListener('change',e=>{
 const sec=e.target.closest('[data-history-metric]');if(!sec)return
 const id=+sec.dataset.historyMetric,[start,end]=Array.from(sec.querySelectorAll('select'),s=>+s.value);
 sec.querySelector('[data-history-bars]').innerHTML=impactBars(id,start,end);
 sec.querySelector('[data-history-jump]').textContent='View '+atlasImpactData[id][3][end][0]+' on globe'
});
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-history-jump]');if(!btn)return
 const sec=btn.closest('[data-history-metric]'),end=+sec.querySelectorAll('select')[1].value;
 selectAtlasYear(atlasImpactData[+sec.dataset.historyMetric][3][end][0])
})
