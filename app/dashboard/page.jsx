'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';


// Helpers
function formatCurrency(v){ return Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}); }

// calcula o 5º dia útil de um mês (ano, mêsIndex 0-11)
function fifthBusinessDay(year, monthIndex){
  // começa no dia 1 e conta dias úteis (segunda=1 .. domingo=0/7)
  const isBusiness = d => d.getDay() !== 0 && d.getDay() !== 6;
  let count = 0;
  for(let d=1; d<=31; d++){
    const date = new Date(year, monthIndex, d);
    if(date.getMonth() !== monthIndex) break;
    if(isBusiness(date)) count++;
    if(count===5) return date.toISOString().slice(0,10);
  }
  return null;
}

// Gera CSV a partir de linhas
function exportCSV(rows){
  const header = ['data','gasto','valor'];
  const lines = [header.join(',')].concat(rows.map(r=>[r.date, `"${String(r.gasto).replace(/"/g,'""')}"`, Number(r.valor).toFixed(2)].join(',')));
  const blob = new Blob([lines.join('\n')], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'redinplan_gastos.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Calcula soma por mês (YYYY-MM)
function summarizeByMonth(rows, salaryObj){
  const map = {};
  rows.forEach(r=>{
    const key = (r.date||'').slice(0,7) || 'unknown';
    map[key] = map[key] || { gastos:0, receita:0 };
    map[key].gastos += Number(r.valor||0);
  });
  // receitas: if salary use20 or use5, add into each month the configured values
  // assume salaryObj.day20 and day5 are monthly totals (if both used, sum)
  const months = Object.keys(map).sort();
  months.forEach(m=>{
    let rec = 0;
    if(salaryObj.use20) rec += Number(salaryObj.day20||0);
    if(salaryObj.use5) rec += Number(salaryObj.day5||0);
    map[m].receita = rec;
  });
  return months.map(m=>({ month: m, gastos: map[m].gastos, receita: map[m].receita }));
}
const CURRENT_KEY = 'rp_current';

function getCurrent(){ return localStorage.getItem(CURRENT_KEY); }

export default function Dashboard(){
  const router = useRouter();
  const user = getCurrent();
  useEffect(()=> { if(!user) router.push('/login'); }, [user, router]);

  const storageKey = `rp_data_${user||'guest'}`;
  const [rows, setRows] = useState([]);
  const [date, setDate] = useState('');
  const [gasto, setGasto] = useState('');
  const [valor, setValor] = useState('');
  const [salary, setSalary] = useState({ day20: '', day5: '', use20: false, use5: false });

  useEffect(()=> {
    if(!user) return;
    const raw = localStorage.getItem(storageKey);
    if(raw){
      const parsed = JSON.parse(raw);
      setRows(parsed.rows || []);
      setSalary(parsed.salary || salary);
    }
  }, [user]);

  useEffect(()=> {
    if(!user) return;
    localStorage.setItem(storageKey, JSON.stringify({ rows, salary }));
  }, [rows, salary, user]);

  function addRow(e){
    e && e.preventDefault();
    if(!date||!gasto||!valor) return;
    const v = parseFloat(String(valor).replace(',','.'))||0;
    setRows([...rows, { id: Date.now(), date, gasto, valor: v }]);
    setDate(''); setGasto(''); setValor('');
  }

  function delRow(id){ setRows(rows.filter(r=>r.id!==id)); }

  function totalExpenses(){ return rows.reduce((s,r)=>s + Number(r.valor||0), 0); }
  function monthlyIncome(){
    let t = 0;
    if(salary.use20) t += Number(salary.day20||0);
    if(salary.use5) t += Number(salary.day5||0);
    return t;
  }
  function remaining(){ return monthlyIncome() - totalExpenses(); }

  function logout(){ localStorage.removeItem(CURRENT_KEY); router.push('/login'); }

  return (
    <div className="dashboard">
      <header className="dash-header">
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <img src="/img/logo.png" alt="logo" style={{width:64}} />
          <div>
            <h1>Redinplan</h1>
            <div className="muted">Tenho: R$ {monthlyIncome().toFixed(2)} · Restante: R$ {remaining().toFixed(2)}</div>
          </div>
        </div>
        <div>
          <button className="btn outline small" onClick={logout}>Sair</button>
        </div>
      </header>

      <main className="dash-main">
        <section className="salary">
          <h3>Salário</h3>
          <div className="salary-grid">
            <label><input type="checkbox" checked={salary.use20||false}
              onChange={(e)=>setSalary({...salary, use20: e.target.checked})} /> Recebo dia 20</label>
            <input placeholder="Valor dia 20" value={salary.day20||''}
              onChange={(e)=>setSalary({...salary, day20: e.target.value})} />
            <label><input type="checkbox" checked={salary.use5||false}
              onChange={(e)=>setSalary({...salary, use5: e.target.checked})} /> Recebo 5º dia útil <span id="fifthDateNote" style={{fontSize:12, color:"#9aa3ad", marginLeft:6}}></span></label>
            <input placeholder="Valor 5º dia útil" value={salary.day5||''}
              onChange={(e)=>setSalary({...salary, day5: e.target.value})} />
          </div>
        </section>

        <section className="expenses">
          <h3>Planilha (data, gasto, valor)</h3>
          <form className="add-row" onSubmit={addRow}>
            <input type="date" value={date} onChange={(e)=>setDate(e.target.value)} />
            <input placeholder="Gasto" value={gasto} onChange={(e)=>setGasto(e.target.value)} />
            <input placeholder="Valor" value={valor} onChange={(e)=>setValor(e.target.value)} />
            <button className="btn small">Adicionar</button>
          </form>

          <table className="expenses-table">
            <thead><tr><th>Data</th><th>Gasto</th><th>Valor</th><th></th></tr></thead>
            <tbody>
              {rows.map(r=>(
                <tr key={r.id}>
                  <td>{r.date}</td>
                  <td>{r.gasto}</td>
                  <td>R$ {Number(r.valor).toFixed(2)}</td>
                  <td><button onClick={()=>delRow(r.id)} className="btn tiny outline">X</button></td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><td></td><td>Total</td><td>R$ {totalExpenses().toFixed(2)}</td><td></td></tr></tfoot>
          </table>
        </section>
      </main>
    </div>
  )
}

// Client-side effects: wire export, filter, chart rendering and compute 5th business day label
useEffect(()=>{
  // compute 5th business day for current month and set into salary.day5 if empty
  try{
    const now = new Date();
    const auto5 = fifthBusinessDay(now.getFullYear(), now.getMonth());
    // set only if user hasn't provided a value for day5 but has checked use5
    if(salary.use5 && (!salary.day5 || salary.day5==='')) {
      // leave value blank for amount, but we can show the date in a small note element
      const el = document.getElementById('fifthDateNote');
      if(el) el.textContent = ' (5º útil: ' + auto5 + ')';
    } else {
      const el = document.getElementById('fifthDateNote');
      if(el) el.textContent = '';
    }
  } catch(e){ console.warn(e) }

  // export CSV
  const exBtn = document.getElementById('exportCSV');
  if(exBtn){
    exBtn.onclick = ()=> exportCSV(rows);
  }

  // filter
  const apply = document.getElementById('applyFilter');
  const clear = document.getElementById('clearFilter');
  function applyFilter(){
    const from = document.getElementById('filter-from').value;
    const to = document.getElementById('filter-to').value;
    const trs = document.querySelectorAll('.expenses-table tbody tr');
    trs.forEach(tr=>{
      const d = tr.children[0].textContent.trim();
      let show = true;
      if(from && d < from) show = false;
      if(to && d > to) show = false;
      tr.style.display = show ? '' : 'none';
    });
  }
  if(apply) apply.onclick = applyFilter;
  if(clear){
    clear.onclick = ()=>{
      document.getElementById('filter-from').value = '';
      document.getElementById('filter-to').value = '';
      applyFilter();
    }
  }

  // render chart
  const chartWrap = document.getElementById('svgChart');
  if(chartWrap){
    const summary = summarizeByMonth(rows, salary);
    // determine max for scaling
    const maxVal = Math.max(1, ...summary.flatMap(s=>[s.gastos, s.receita]));
    const width = Math.min(900, Math.max(300, summary.length * 80));
    const height = 220;
    let svg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">`;
    const pad = 40;
    const barW = Math.floor((width - pad*2) / Math.max(1, summary.length)) - 10;
    summary.forEach((s,i)=>{
      const x = pad + i*(barW+12);
      const gastosH = Math.round((s.gastos / maxVal) * (height - pad*2));
      const receitaH = Math.round((s.receita / maxVal) * (height - pad*2));
      // receitas (top, greenish) and gastos (red)
      const ry = height - pad - receitaH;
      const gy = height - pad - gastosH;
      // receita bar (light)
      svg += `<rect x="${x}" y="${ry}" width="${barW}" height="${receitaH}" fill="#ffffff22" stroke="#ffffff44" />`;
      // gasto bar overlay
      svg += `<rect x="${x+Math.floor(barW/4)}" y="${gy}" width="${Math.floor(barW/1.5)}" height="${gastosH}" fill="#ff2b2b" stroke="#ff2b2b" />`;
      // month label
      svg += `<text x="${x + barW/2}" y="${height - pad + 14}" font-size="11" text-anchor="middle" fill="#9aa3ad">${s.month}</text>`;
    });
    svg += `</svg>`;
    chartWrap.innerHTML = svg;
  }

}, [rows, salary]);
