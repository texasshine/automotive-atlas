// OICA all vehicles (units). Corporate figures in USD millions from SEC annual reports.
const marketHTML = year => {
  const output = [[2000,58374160],[2005,66482439],[2010,77629127],[2015,90780583],[2016,95057929],[2017,97302534],[2018,95634593],[2019,91876377],[2020,77711725],[2021,80020230],[2022,84881558],[2023,93540766],[2024,92723280],[2025,96383650]];
  const companies = [
    ['Ford',[127144,136341,158057,176191,184992,187267],'37996/000003799623000012/f-20221231.htm','37996/000003799626000015/f-20251231.htm'],
    ['GM',[122485,127004,156735,171842,187442,185019],'1467858/000146785823000029/gm-20221231.htm','1467858/000146785826000013/gm-20251231.htm'],
    ['Tesla',[31536,53823,81462,96773,97690,94827],'1318605/000095017023001409/tsla-20221231.htm','1318605/000162828026003952/tsla-20251231.htm']
  ];
  const mint='#69eed5';
  const link=sourceLink;
  const point=output.filter(([y])=>y<=year).pop();
  const selected=point?point[0]:null;
  const change=(a,b)=>((a/b-1)*100).toFixed(1)+'%';
  const note = (s)=>`<p style="font-size:14px;line-height:1.5;color:#b9cad7;margin:10px 0 16px">${s}</p>`;
  return `<section style="font-variant-numeric:tabular-nums;line-height:1.45;color:#f1f8fa">
  <h2>World production</h2>
  ${point?`<div style="font-size:26px;margin-top:14px;color:${mint}">${point[1].toLocaleString('en-US')}</div>${note('Vehicles built in '+selected+(selected===+year?'':', the latest sample by '+year)+'.')}`:note('The atlas is set to '+year+'. World figures here begin in 2000. The charts show later years for reference.')}
  ${output.map(([y,n])=>`<div style="display:grid;grid-template-columns:43px 1fr 59px;align-items:center;gap:7px;font-size:14px;min-height:23px;color:${y===selected?mint:'#dee9ee'}"><span>${y}</span><div style="height:8px;background:#ffffff0e;border-radius:2px"><div style="border-radius:2px;height:100%;width:${n/1e6}%;background:${y===selected?mint:'#53869b'}"></div></div><span style="text-align:right">${(n/1e6).toFixed(1)}M</span></div>`).join('')}
  ${note('Global output rose '+change(output.at(-1)[1],output[0][1])+' from 2000 to 2025. Even after the rebound from 2020, production in 2025 was still below the 2017 high.')}
  ${note('Selected years, all motor vehicles. OICA survey totals include estimates and revisions. Sources include '+link('https://beta.isdb.org/sites/default/files/media/documents/2021-06/GVC%20BOOK%20FINAL%20VERSION_06.06.2021.pdf#page=131','IsDB / OICA through 2018')+', '+link('https://www.oica.net/wp-content/uploads/By-country-region-2021.pdf','OICA for 2020')+' and '+link('https://oica.net/wp-content/uploads/2025/11/prod-total-2025.pdf','OICA for remaining years')+'.')}
  <h3>Automaker revenue</h3>
  ${note('Three U.S. manufacturers, in billions of nominal U.S. dollars. Company totals include financing and other businesses. These figures cover all operations worldwide.')}
  <table style="border-collapse:collapse;width:100%;font-size:14px;text-align:right;color:inherit"><thead><tr><th style="text-align:left">Year</th>${companies.map(([name])=>'<th>'+name+'</th>').join('')}</tr></thead>
  <tbody>${Array.from({length:6},(_,i)=>`<tr style="color:${selected===2020+i?mint:'inherit'};border-top:1px solid #ffffff1a"><td style="padding:7px 0;text-align:left">${2020+i}</td>${companies.map(([,a])=>`<td style="background:linear-gradient(to right,#69eed51c ${a[i]/2000}%,transparent 0)">$${(a[i]/1000).toFixed(1)}</td>`).join('')}</tr>`).join('')}
  <tr style="border-top:1px solid #ffffff44;color:${mint}"><th style="padding:8px 0;text-align:left">Gain</th>${companies.map(([,a])=>'<td>'+change(a[5],a[0])+'</td>').join('')}</tr></tbody></table>
  ${note('Gain compares 2025 with 2020 using unrounded revenue. Tesla grew fastest over six reporting years. Ford led this group in 2025.')}
  <h3>SEC filings</h3>
  ${companies.map(([name,,a,b])=>`<div style="display:flex;justify-content:space-between;align-items:center;font-size:14px"><strong>${name}</strong>${link('https://www.sec.gov/Archives/edgar/data/'+a,'2022 10-K')}${link('https://www.sec.gov/Archives/edgar/data/'+b,'2025 10-K')}</div>`).join('')}
  </section>`;
};
