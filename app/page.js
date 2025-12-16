'use client';
import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';

const PieChart = dynamic(() => import('recharts').then(m => m.PieChart), { ssr: false });
const Pie = dynamic(() => import('recharts').then(m => m.Pie), { ssr: false });
const Cell = dynamic(() => import('recharts').then(m => m.Cell), { ssr: false });
const LineChart = dynamic(() => import('recharts').then(m => m.LineChart), { ssr: false });
const Line = dynamic(() => import('recharts').then(m => m.Line), { ssr: false });
const XAxis = dynamic(() => import('recharts').then(m => m.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then(m => m.YAxis), { ssr: false });
const Tooltip = dynamic(() => import('recharts').then(m => m.Tooltip), { ssr: false });
const ResponsiveContainer = dynamic(() => import('recharts').then(m => m.ResponsiveContainer), { ssr: false });

// Formatação
const fmt = v => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
const fmtK = v => v >= 1e6 ? `R$ ${(v/1e6).toFixed(2)}M` : v >= 1e3 ? `R$ ${(v/1e3).toFixed(1)}K` : fmt(v);
const pct = v => `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`;
const parseNum = s => parseFloat(String(s||'').replace(/[^\d,.-]/g,'').replace(',','.')) || 0;

// Cores
const COLORS = { rf: '#f97316', rv: '#22c55e', fiis: '#3b82f6', fundos: '#a855f7', accent: '#6366f1' };

// Base de dados
const ACOES = {
  PETR4: { nome: 'Petrobras PN', setor: 'Petróleo', preco: 36.80, var: 1.25, dy: 14.2 },
  PETR3: { nome: 'Petrobras ON', setor: 'Petróleo', preco: 40.20, var: 1.18, dy: 13.8 },
  VALE3: { nome: 'Vale ON', setor: 'Mineração', preco: 59.20, var: -0.85, dy: 8.5 },
  ITUB4: { nome: 'Itaú Unibanco PN', setor: 'Bancos', preco: 33.50, var: 0.45, dy: 6.8 },
  BBDC4: { nome: 'Bradesco PN', setor: 'Bancos', preco: 11.90, var: -0.35, dy: 9.2 },
  BBAS3: { nome: 'Banco do Brasil ON', setor: 'Bancos', preco: 27.80, var: 0.92, dy: 11.5 },
  ABEV3: { nome: 'Ambev ON', setor: 'Bebidas', preco: 11.45, var: -0.22, dy: 5.8 },
  B3SA3: { nome: 'B3 ON', setor: 'Serviços Fin.', preco: 10.25, var: -0.68, dy: 7.2 },
  WEGE3: { nome: 'WEG ON', setor: 'Bens Industriais', preco: 53.80, var: 1.55, dy: 1.2 },
  RENT3: { nome: 'Localiza ON', setor: 'Locação', preco: 38.50, var: 0.72, dy: 2.8 },
  SUZB3: { nome: 'Suzano ON', setor: 'Papel/Celulose', preco: 55.20, var: -1.12, dy: 3.5 },
  GGBR4: { nome: 'Gerdau PN', setor: 'Siderurgia', preco: 17.80, var: 0.42, dy: 5.2 },
  EMBR3: { nome: 'Embraer ON', setor: 'Aviação', preco: 56.40, var: 2.35, dy: 0.8 },
  JBSS3: { nome: 'JBS ON', setor: 'Alimentos', preco: 36.80, var: 1.05, dy: 4.2 },
  LREN3: { nome: 'Lojas Renner ON', setor: 'Varejo', preco: 14.20, var: 0.28, dy: 3.5 },
  MGLU3: { nome: 'Magazine Luiza ON', setor: 'Varejo', preco: 8.50, var: 2.15, dy: 0 },
  PRIO3: { nome: 'PRIO ON', setor: 'Petróleo', preco: 40.20, var: 1.85, dy: 2.5 },
  ELET3: { nome: 'Eletrobras ON', setor: 'Energia', preco: 36.50, var: 0.82, dy: 4.5 },
  CPLE6: { nome: 'Copel PNB', setor: 'Energia', preco: 9.80, var: 0.62, dy: 7.5 },
  CMIG4: { nome: 'Cemig PN', setor: 'Energia', preco: 10.90, var: 0.55, dy: 12.2 },
  VIVT3: { nome: 'Telefônica Brasil ON', setor: 'Telecom', preco: 51.80, var: 0.22, dy: 5.8 },
  TOTS3: { nome: 'Totvs ON', setor: 'Tecnologia', preco: 28.50, var: 0.95, dy: 1.5 },
  SBSP3: { nome: 'Sabesp ON', setor: 'Saneamento', preco: 95.80, var: 1.25, dy: 2.5 },
  TAEE11: { nome: 'Taesa UNT', setor: 'Energia', preco: 34.20, var: 0.32, dy: 9.8 },
  ITSA4: { nome: 'Itaúsa PN', setor: 'Holding', preco: 9.85, var: 0.42, dy: 8.2 },
  BBSE3: { nome: 'BB Seguridade ON', setor: 'Seguros', preco: 35.20, var: 0.85, dy: 8.5 },
  BPAC11: { nome: 'BTG Pactual UNT', setor: 'Bancos', preco: 32.50, var: 1.12, dy: 3.2 },
};

const FIIS = {
  HGLG11: { nome: 'CSHG Logística', seg: 'Logística', preco: 156.80, var: 0.32, dy: 8.8 },
  XPLG11: { nome: 'XP Log', seg: 'Logística', preco: 96.50, var: 0.55, dy: 9.5 },
  BTLG11: { nome: 'BTG Log', seg: 'Logística', preco: 97.80, var: 0.28, dy: 8.9 },
  HGBS11: { nome: 'Hedge Brasil Shopping', seg: 'Shoppings', preco: 195.50, var: 0.35, dy: 8.2 },
  XPML11: { nome: 'XP Malls', seg: 'Shoppings', preco: 100.80, var: 0.42, dy: 9.0 },
  VISC11: { nome: 'Vinci Shopping', seg: 'Shoppings', preco: 113.50, var: 0.25, dy: 8.5 },
  KNRI11: { nome: 'Kinea Renda Imob', seg: 'Lajes', preco: 140.50, var: 0.15, dy: 8.0 },
  HGRE11: { nome: 'CSHG Real Estate', seg: 'Lajes', preco: 125.80, var: 0.12, dy: 8.2 },
  MXRF11: { nome: 'Maxi Renda', seg: 'Papel', preco: 9.85, var: -0.18, dy: 12.5 },
  KNCR11: { nome: 'Kinea Rendimentos', seg: 'Papel', preco: 100.20, var: 0.22, dy: 11.2 },
  RECR11: { nome: 'REC Recebíveis', seg: 'Papel', preco: 84.50, var: 0.12, dy: 11.8 },
  IRDM11: { nome: 'Iridium Recebíveis', seg: 'Papel', preco: 76.80, var: -0.35, dy: 12.0 },
  CPTS11: { nome: 'Capitânia Securities', seg: 'Papel', preco: 80.50, var: -0.25, dy: 12.2 },
  KNIP11: { nome: 'Kinea Índices', seg: 'Papel', preco: 88.50, var: 0.08, dy: 11.0 },
  BCFF11: { nome: 'BTG Pactual FoF', seg: 'FoF', preco: 67.50, var: -0.32, dy: 10.8 },
  RBRF11: { nome: 'RBR Alpha', seg: 'FoF', preco: 72.80, var: 0.22, dy: 10.2 },
  TGAR11: { nome: 'TG Ativo Real', seg: 'Híbrido', preco: 115.20, var: 0.45, dy: 11.2 },
  RZTR11: { nome: 'Riza Terrax', seg: 'Agro', preco: 90.20, var: 0.52, dy: 10.5 },
};

const FUNDOS = {
  '97929213000134': { nome: 'Alaska Black FIC FIA II', classe: 'Ações', gestor: 'Alaska', rentMes: 2.15, rentAno: 18.5, rent12m: 22.8 },
  '11314664000130': { nome: 'SPX Nimitz FIC FIM', classe: 'Multimercado', gestor: 'SPX Capital', rentMes: 1.25, rentAno: 14.8, rent12m: 16.2 },
  '73232530000139': { nome: 'Verde FIC FIM', classe: 'Multimercado', gestor: 'Verde Asset', rentMes: 1.18, rentAno: 14.5, rent12m: 16.8 },
  '18391138000118': { nome: 'Kapitalo Kappa FIC FIM', classe: 'Multimercado', gestor: 'Kapitalo', rentMes: 0.95, rentAno: 12.5, rent12m: 14.8 },
  '09143435000136': { nome: 'Adam Macro II FIC FIM', classe: 'Multimercado', gestor: 'Adam Capital', rentMes: 1.12, rentAno: 13.8, rent12m: 15.5 },
  '06916384000173': { nome: 'Dynamo Cougar FIC FIA', classe: 'Ações', gestor: 'Dynamo', rentMes: 1.65, rentAno: 16.5, rent12m: 20.2 },
  '03319016000150': { nome: 'Atmos Ações FIC FIA', classe: 'Ações', gestor: 'Atmos Capital', rentMes: 1.78, rentAno: 17.2, rent12m: 21.5 },
  '18600711000181': { nome: 'Kinea Chronos FIC FIM', classe: 'Multimercado', gestor: 'Kinea', rentMes: 0.98, rentAno: 13.2, rent12m: 15.2 },
};

// API BCB
async function fetchFocus() {
  const y = new Date().getFullYear() + 1, r = {};
  for (const ind of ['Selic', 'IPCA', 'PIB Total', 'Câmbio']) {
    try {
      const res = await fetch(`https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata/ExpectativasMercadoAnuais?$filter=Indicador eq '${ind}' and DataReferencia eq '${y}'&$orderby=Data desc&$top=1&$format=json`);
      const d = await res.json();
      if (d.value?.[0]) r[ind] = d.value[0].Mediana;
    } catch {}
  }
  return r;
}

async function fetchCDI() {
  try {
    const r = await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.4189/dados/ultimos/1?formato=json');
    const d = await r.json();
    return d?.[0] ? parseFloat(d[0].valor) : 14.25;
  } catch { return 14.25; }
}

// Gerar histórico simulado
const gerarHistorico = (patrimonio) => {
  const meses = [];
  const hoje = new Date();
  let carteira = patrimonio * 0.4;
  let ibov = 100;
  let cdi = 100;
  
  for (let i = 24; i >= 0; i--) {
    const d = new Date(hoje);
    d.setMonth(d.getMonth() - i);
    const mes = d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' });
    
    // Simular variações
    const varCarteira = 0.8 + Math.random() * 2.5;
    const varIbov = -0.5 + Math.random() * 1.5;
    const varCdi = 0.9 + Math.random() * 0.3;
    
    carteira *= (1 + varCarteira / 100);
    ibov *= (1 + varIbov / 100);
    cdi *= (1 + varCdi / 100);
    
    meses.push({
      mes,
      carteira: ((carteira / (patrimonio * 0.4) - 1) * 100).toFixed(1),
      ibov: ((ibov / 100 - 1) * 100).toFixed(1),
      cdi: ((cdi / 100 - 1) * 100).toFixed(1)
    });
  }
  return meses;
};

export default function Home() {
  const [portfolio, setPortfolio] = useState([{ id: 1, produto: '', taxa: '', tributacao: 'ISENTO', valor: '' }]);
  const [client, setClient] = useState({ nome: '', perfilRisco: 'Moderado' });
  const [acoes, setAcoes] = useState([]);
  const [fiis, setFiis] = useState([]);
  const [fundos, setFundos] = useState([]);
  const [inputs, setInputs] = useState({ ticker: '', qtdAcao: '100', fii: '', qtdFii: '100', cnpj: '', valorFundo: '' });
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [generating, setGenerating] = useState(false);
  const [focus, setFocus] = useState({});
  const [cdi, setCdi] = useState(14.25);
  const [view, setView] = useState('dashboard');
  const [logoPreview, setLogoPreview] = useState(null);
  const [palette, setPalette] = useState({ primary: '#1e3a5f', secondary: '#d4af37' });
  const logoRef = useRef(null);

  useEffect(() => { (async () => { const [f, c] = await Promise.all([fetchFocus(), fetchCDI()]); setFocus(f); setCdi(c); })(); }, []);

  const showMsg = (text, type = 'error') => { setMsg({ text, type }); setTimeout(() => setMsg({ text: '', type: '' }), 4000); };

  // Handlers
  const addRowRF = () => setPortfolio([...portfolio, { id: Date.now(), produto: '', taxa: '', tributacao: 'ISENTO', valor: '' }]);
  const removeRowRF = id => portfolio.length > 1 && setPortfolio(portfolio.filter(p => p.id !== id));
  const updateRowRF = (id, k, v) => setPortfolio(portfolio.map(p => p.id === id ? { ...p, [k]: v } : p));

  const addAcao = () => {
    const t = inputs.ticker.toUpperCase().trim();
    if (!t) return;
    if (acoes.find(a => a.ticker === t)) { showMsg(`${t} já na carteira`); return; }
    const data = ACOES[t];
    if (data) {
      const qtd = parseInt(inputs.qtdAcao) || 100;
      setAcoes([...acoes, { ticker: t, ...data, quantidade: qtd, valorTotal: data.preco * qtd }]);
      setInputs(p => ({ ...p, ticker: '', qtdAcao: '100' }));
      showMsg(`${t} adicionado!`, 'success');
    } else showMsg(`Ticker não encontrado. Disponíveis: ${Object.keys(ACOES).slice(0,10).join(', ')}...`);
  };

  const addFII = () => {
    const t = inputs.fii.toUpperCase().trim();
    if (!t) return;
    if (fiis.find(f => f.ticker === t)) { showMsg(`${t} já na carteira`); return; }
    const data = FIIS[t];
    if (data) {
      const qtd = parseInt(inputs.qtdFii) || 100;
      setFiis([...fiis, { ticker: t, ...data, quantidade: qtd, valorTotal: data.preco * qtd }]);
      setInputs(p => ({ ...p, fii: '', qtdFii: '100' }));
      showMsg(`${t} adicionado!`, 'success');
    } else showMsg(`FII não encontrado. Disponíveis: ${Object.keys(FIIS).slice(0,10).join(', ')}...`);
  };

  const addFundo = () => {
    const c = inputs.cnpj.replace(/\D/g, '');
    if (c.length < 14) { showMsg('CNPJ inválido'); return; }
    if (fundos.find(f => f.cnpj === c)) { showMsg('Fundo já na carteira'); return; }
    const data = FUNDOS[c];
    if (data) {
      setFundos([...fundos, { cnpj: c, ...data, valorInvestido: parseNum(inputs.valorFundo) || 10000 }]);
      setInputs(p => ({ ...p, cnpj: '', valorFundo: '' }));
      showMsg(`${data.nome} adicionado!`, 'success');
    } else showMsg('CNPJ não encontrado. Ex: 97929213000134 (Alaska), 11314664000130 (SPX)');
  };

  // Cálculos
  const totalRF = portfolio.reduce((s, p) => s + parseNum(p.valor), 0);
  const totalAcoes = acoes.reduce((s, a) => s + a.valorTotal, 0);
  const totalFIIs = fiis.reduce((s, f) => s + f.valorTotal, 0);
  const totalFundos = fundos.reduce((s, f) => s + f.valorInvestido, 0);
  const patrimonio = totalRF + totalAcoes + totalFIIs + totalFundos;
  const ativosRF = portfolio.filter(p => p.produto && parseNum(p.valor) > 0);

  // Percentuais
  const percRF = patrimonio > 0 ? Math.round((totalRF / patrimonio) * 100) : 0;
  const percRV = patrimonio > 0 ? Math.round((totalAcoes / patrimonio) * 100) : 0;
  const percFIIs = patrimonio > 0 ? Math.round((totalFIIs / patrimonio) * 100) : 0;
  const percFundos = patrimonio > 0 ? Math.round((totalFundos / patrimonio) * 100) : 0;

  // Métricas
  const volatilidade = 2.01 + (percRV * 0.08);
  const rentabilidade = 12.5 + (percRV * 0.15) + (percFIIs * 0.1);
  const riscoRetorno = rentabilidade / volatilidade;

  // Dados para gráficos
  const pieData = [
    { name: 'Renda Fixa', value: totalRF, color: COLORS.rf },
    { name: 'Renda Variável', value: totalAcoes, color: COLORS.rv },
    { name: 'FIIs', value: totalFIIs, color: COLORS.fiis },
    { name: 'Fundos', value: totalFundos, color: COLORS.fundos },
  ].filter(d => d.value > 0);

  const historico = gerarHistorico(patrimonio || 100000);
  const isValid = (ativosRF.length + acoes.length + fiis.length + fundos.length) > 0 && patrimonio > 0;

  // Card de métrica
  const MetricCard = ({ icon, label, value, sub }) => (
    <div className="flex items-center gap-3 p-3 bg-[#1f1f23] rounded-lg">
      <span className="text-lg">{icon}</span>
      <div>
        <p className="text-zinc-500 text-xs">{label}</p>
        <p className="text-white font-bold">{value}</p>
        {sub && <p className="text-zinc-600 text-[10px]">{sub}</p>}
      </div>
    </div>
  );

  // Barra de alocação
  const AllocBar = ({ label, value, perc, color }) => (
    <div className="mb-3">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-zinc-400">Carteira de<br/><span className="text-white font-semibold">{label}</span></span>
        <span className="text-white font-bold">{perc}%</span>
      </div>
      <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${perc}%`, background: color }} />
      </div>
    </div>
  );

  // Gerar PDF
  const gerarPDF = async () => {
    setGenerating(true);
    try {
      const { jsPDF } = await import('jspdf');
      await import('jspdf-autotable');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight(), M = 10;
      let y = 0;

      const BG = [18, 18, 20], CARD = [31, 31, 35], WHITE = [255, 255, 255], GRAY = [161, 161, 170];
      const RF_C = [249, 115, 22], RV_C = [34, 197, 94], FIIS_C = [59, 130, 246], FUNDOS_C = [168, 85, 247];
      const data = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

      // Background escuro
      pdf.setFillColor(...BG); pdf.rect(0, 0, W, H, 'F');

      // Header
      pdf.setFillColor(...CARD); pdf.roundedRect(M, M, W - M*2, 20, 2, 2, 'F');
      if (logoPreview) { try { pdf.addImage(logoPreview, 'PNG', M + 5, M + 3, 20, 14); } catch {} }
      else { pdf.setTextColor(...WHITE); pdf.setFontSize(14); pdf.setFont('helvetica', 'bold'); pdf.text('DAMA', M + 8, M + 13); }
      pdf.setTextColor(...WHITE); pdf.setFontSize(12); pdf.text('Relatório de Carteira', W/2, M + 10, { align: 'center' });
      pdf.setFontSize(8); pdf.setTextColor(...GRAY); pdf.text(client.nome || 'Cliente', W/2, M + 16, { align: 'center' });
      pdf.setFontSize(7); pdf.text(data, W - M - 5, M + 13, { align: 'right' });
      y = M + 28;

      // Cards de resumo
      const cardW = (W - M*2 - 6) / 4;
      [[fmt(patrimonio), 'Vol. Financeiro'], [riscoRetorno.toFixed(2), 'Risco/Retorno'], [`${volatilidade.toFixed(2)}% a.a`, 'Volatilidade'], [`${rentabilidade.toFixed(2)}% a.a`, 'Rentabilidade']].forEach(([v, l], i) => {
        const x = M + i * (cardW + 2);
        pdf.setFillColor(...CARD); pdf.roundedRect(x, y, cardW, 18, 2, 2, 'F');
        pdf.setTextColor(...GRAY); pdf.setFontSize(6); pdf.text(l, x + 3, y + 5);
        pdf.setTextColor(...WHITE); pdf.setFontSize(10); pdf.setFont('helvetica', 'bold'); pdf.text(v, x + 3, y + 13);
      });
      y += 24;

      // Gráfico de rosca (simulado)
      pdf.setFillColor(...CARD); pdf.roundedRect(M, y, 90, 60, 2, 2, 'F');
      pdf.setTextColor(...WHITE); pdf.setFontSize(9); pdf.setFont('helvetica', 'bold'); pdf.text('Sua carteira', M + 5, y + 8);
      
      // Desenhar arcos do gráfico
      const cx = M + 45, cy = y + 38, r = 20;
      let angle = -Math.PI/2;
      [[percRF, RF_C], [percRV, RV_C], [percFIIs, FIIS_C], [percFundos, FUNDOS_C]].filter(([p]) => p > 0).forEach(([perc, col]) => {
        const sweep = (perc / 100) * Math.PI * 2;
        pdf.setDrawColor(...col); pdf.setLineWidth(6);
        // Simular arco com linhas
        for (let a = angle; a < angle + sweep; a += 0.1) {
          const x1 = cx + Math.cos(a) * r, y1 = cy + Math.sin(a) * r;
          const x2 = cx + Math.cos(a + 0.1) * r, y2 = cy + Math.sin(a + 0.1) * r;
          pdf.line(x1, y1, x2, y2);
        }
        angle += sweep;
      });
      
      // Centro do gráfico
      pdf.setFillColor(...BG); pdf.circle(cx, cy, 12, 'F');
      pdf.setTextColor(...WHITE); pdf.setFontSize(8); pdf.setFont('helvetica', 'bold'); pdf.text(fmtK(patrimonio), cx, cy + 2, { align: 'center' });
      
      // Legenda
      [[RF_C, 'Renda Fixa'], [RV_C, 'Renda Variável']].forEach(([col, txt], i) => {
        pdf.setFillColor(...col); pdf.rect(M + 5, y + 50 + i * 5, 4, 3, 'F');
        pdf.setTextColor(...WHITE); pdf.setFontSize(6); pdf.text(txt, M + 11, y + 53 + i * 5);
      });

      // Barras de alocação
      pdf.setFillColor(...CARD); pdf.roundedRect(M + 95, y, W - M*2 - 95, 60, 2, 2, 'F');
      let by = y + 8;
      [['Renda Fixa', percRF, RF_C], ['Renda Variável', percRV, RV_C], ['Fundos Imobiliários', percFIIs, FIIS_C], ['Fundos de Investimento', percFundos, FUNDOS_C]].forEach(([l, p, c]) => {
        pdf.setTextColor(...WHITE); pdf.setFontSize(6); pdf.text(`Carteira de ${l}`, M + 100, by);
        pdf.setTextColor(...WHITE); pdf.setFontSize(8); pdf.setFont('helvetica', 'bold'); pdf.text(`${p}%`, W - M - 5, by, { align: 'right' });
        pdf.setFillColor(60, 60, 60); pdf.roundedRect(M + 100, by + 2, W - M*2 - 110, 2, 1, 1, 'F');
        if (p > 0) { pdf.setFillColor(...c); pdf.roundedRect(M + 100, by + 2, (W - M*2 - 110) * p / 100, 2, 1, 1, 'F'); }
        by += 14;
      });
      y += 66;

      // Tabelas
      const tableStyle = { theme: 'plain', styles: { fillColor: CARD, textColor: WHITE, fontSize: 6, cellPadding: 2 }, headStyles: { fillColor: [40, 40, 45], textColor: GRAY, fontSize: 5 }, alternateRowStyles: { fillColor: [25, 25, 28] } };

      if (ativosRF.length > 0) {
        pdf.setTextColor(...WHITE); pdf.setFontSize(8); pdf.setFont('helvetica', 'bold'); pdf.text('Renda Fixa', M, y + 5); y += 8;
        pdf.autoTable({ startY: y, head: [['Produto', 'Taxa', 'Tributação', 'Valor']], body: ativosRF.map(p => [p.produto, p.taxa, p.tributacao, fmt(parseNum(p.valor))]), ...tableStyle, margin: { left: M, right: M } });
        y = pdf.lastAutoTable.finalY + 5;
      }

      if (acoes.length > 0) {
        if (y > H - 50) { pdf.addPage(); pdf.setFillColor(...BG); pdf.rect(0, 0, W, H, 'F'); y = M; }
        pdf.setTextColor(...WHITE); pdf.setFontSize(8); pdf.setFont('helvetica', 'bold'); pdf.text('Ações', M, y + 5); y += 8;
        pdf.autoTable({ startY: y, head: [['Ticker', 'Empresa', 'Qtd', 'Preço', 'Total']], body: acoes.map(a => [a.ticker, a.nome, a.quantidade, fmt(a.preco), fmt(a.valorTotal)]), ...tableStyle, margin: { left: M, right: M } });
        y = pdf.lastAutoTable.finalY + 5;
      }

      if (fiis.length > 0) {
        if (y > H - 50) { pdf.addPage(); pdf.setFillColor(...BG); pdf.rect(0, 0, W, H, 'F'); y = M; }
        pdf.setTextColor(...WHITE); pdf.setFontSize(8); pdf.setFont('helvetica', 'bold'); pdf.text('Fundos Imobiliários', M, y + 5); y += 8;
        pdf.autoTable({ startY: y, head: [['Ticker', 'Nome', 'Qtd', 'DY', 'Total']], body: fiis.map(f => [f.ticker, f.nome, f.quantidade, `${f.dy}%`, fmt(f.valorTotal)]), ...tableStyle, margin: { left: M, right: M } });
        y = pdf.lastAutoTable.finalY + 5;
      }

      if (fundos.length > 0) {
        if (y > H - 50) { pdf.addPage(); pdf.setFillColor(...BG); pdf.rect(0, 0, W, H, 'F'); y = M; }
        pdf.setTextColor(...WHITE); pdf.setFontSize(8); pdf.setFont('helvetica', 'bold'); pdf.text('Fundos de Investimento', M, y + 5); y += 8;
        pdf.autoTable({ startY: y, head: [['Fundo', 'Classe', 'Mês', '12M', 'Valor']], body: fundos.map(f => [f.nome.substring(0, 25), f.classe, pct(f.rentMes), pct(f.rent12m), fmt(f.valorInvestido)]), ...tableStyle, margin: { left: M, right: M } });
        y = pdf.lastAutoTable.finalY + 5;
      }

      // Footer
      const tp = pdf.internal.getNumberOfPages();
      for (let i = 1; i <= tp; i++) {
        pdf.setPage(i);
        pdf.setFillColor(...CARD); pdf.rect(0, H - 8, W, 8, 'F');
        pdf.setTextColor(...GRAY); pdf.setFontSize(5);
        pdf.text('DAMA Portfolio | Dados: BCB Focus, B3', W/2, H - 3, { align: 'center' });
        pdf.text(`${i}/${tp}`, W - M, H - 3, { align: 'right' });
      }

      pdf.save(`DAMA-${client.nome || 'Relatorio'}-${new Date().toISOString().split('T')[0]}.pdf`);
      showMsg('PDF gerado!', 'success');
    } catch (e) { showMsg('Erro: ' + e.message); }
    setGenerating(false);
  };

  return (
    <div className="min-h-screen bg-[#121214] text-white">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-52 bg-[#1f1f23] border-r border-zinc-800 p-4 flex flex-col">
        <div className="flex items-center gap-3 mb-8">
          {logoPreview ? <img src={logoPreview} className="w-10 h-10 rounded-lg object-cover" /> : <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: palette.secondary }}><span className="font-bold">D</span></div>}
          <div><p className="font-bold">DAMA</p><p className="text-[10px] text-zinc-500">Portfolio</p></div>
        </div>
        
        <nav className="flex-1 space-y-1">
          {[['dashboard', '📊', 'Dashboard'], ['carteira', '💼', 'Renda Fixa'], ['acoes', '📈', 'Ações'], ['fiis', '🏢', 'FIIs'], ['fundos', '🏦', 'Fundos'], ['config', '⚙️', 'Configurações']].map(([id, ico, lb]) => (
            <button key={id} onClick={() => setView(id)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${view === id ? 'bg-zinc-700/50 text-white' : 'text-zinc-400 hover:bg-zinc-800'}`}>
              <span>{ico}</span>{lb}
            </button>
          ))}
        </nav>

        <button onClick={gerarPDF} disabled={!isValid || generating} className={`w-full py-3 rounded-lg font-semibold text-sm transition ${isValid && !generating ? 'bg-red-600 hover:bg-red-500 text-white' : 'bg-zinc-800 text-zinc-500'}`}>
          {generating ? '⏳ Gerando...' : '📄 Gerar PDF'}
        </button>
      </aside>

      {/* Main */}
      <main className="ml-52 p-6">
        {msg.text && <div className={`mb-4 p-3 rounded-lg text-sm ${msg.type === 'success' ? 'bg-emerald-900/40 text-emerald-400' : 'bg-red-900/40 text-red-400'}`}>{msg.text}</div>}

        {/* Dashboard */}
        {view === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-6">
              {/* Gráfico principal */}
              <div className="col-span-2 bg-[#1f1f23] rounded-xl p-5">
                <h2 className="text-lg font-semibold mb-4">Sua carteira</h2>
                <div className="flex items-center gap-8">
                  <div className="relative">
                    <ResponsiveContainer width={200} height={200}>
                      <PieChart>
                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={85} dataKey="value" stroke="none">
                          {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <p className="text-2xl font-bold">{fmtK(patrimonio)}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 space-y-4">
                    <MetricCard icon="💰" label="Vol. Financeiro" value={fmt(patrimonio)} />
                    <MetricCard icon="⚖️" label="Risco/Retorno" value={riscoRetorno.toFixed(2)} />
                    <MetricCard icon="📉" label="Volatilidade" value={`${volatilidade.toFixed(2)}% a.a`} />
                    <MetricCard icon="📈" label="Rentabilidade" value={`${rentabilidade.toFixed(2)}% a.a`} />
                  </div>
                </div>
                <div className="flex gap-4 mt-4">
                  {pieData.map((d, i) => <div key={i} className="flex items-center gap-2"><div className="w-3 h-3 rounded" style={{ background: d.color }} /><span className="text-xs text-zinc-400">{d.name}</span></div>)}
                </div>
              </div>

              {/* Alocação */}
              <div className="bg-[#1f1f23] rounded-xl p-5">
                <AllocBar label="Renda Fixa" value={totalRF} perc={percRF} color={COLORS.rf} />
                <AllocBar label="Renda Variável" value={totalAcoes} perc={percRV} color={COLORS.rv} />
                <AllocBar label="Fundos Imobiliários" value={totalFIIs} perc={percFIIs} color={COLORS.fiis} />
                <AllocBar label="Fundos de Investimento" value={totalFundos} perc={percFundos} color={COLORS.fundos} />
                
                <div className="mt-6 pt-4 border-t border-zinc-800">
                  <p className="text-zinc-500 text-xs mb-1">Seu patrimônio atual:</p>
                  <p className="text-2xl font-bold">{fmt(patrimonio)}</p>
                </div>
              </div>
            </div>

            {/* Gráfico histórico */}
            <div className="bg-[#1f1f23] rounded-xl p-5">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Histórico teórico da carteira</h2>
                <div className="flex gap-2">
                  <span className="px-3 py-1 bg-zinc-700 rounded text-xs">Ibovespa</span>
                  <span className="px-3 py-1 bg-zinc-800 rounded text-xs">CDI</span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={historico}>
                  <XAxis dataKey="mes" tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                  <Tooltip contentStyle={{ background: '#27272a', border: 'none', borderRadius: 8 }} />
                  <Line type="monotone" dataKey="carteira" stroke={COLORS.fiis} strokeWidth={2} dot={false} name="Carteira" />
                  <Line type="monotone" dataKey="ibov" stroke="#f97316" strokeWidth={1.5} dot={false} name="Ibovespa" />
                  <Line type="monotone" dataKey="cdi" stroke="#22c55e" strokeWidth={1.5} dot={false} name="CDI" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Macro */}
            <div className="grid grid-cols-5 gap-4">
              {[['SELIC', `${focus.Selic || 15}%`, '📊'], ['IPCA', `${focus.IPCA || 4.4}%`, '📉'], ['PIB', `${focus['PIB Total'] || 2.0}%`, '📈'], ['Câmbio', `R$ ${focus['Câmbio'] || 5.8}`, '💵'], ['CDI', `${cdi.toFixed(2)}%`, '🏦']].map(([l, v, i]) => (
                <div key={l} className="bg-[#1f1f23] rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2"><span>{i}</span><span className="text-zinc-500 text-xs">{l}</span></div>
                  <p className="text-xl font-bold">{v}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Renda Fixa */}
        {view === 'carteira' && (
          <div className="bg-[#1f1f23] rounded-xl p-5">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">💼 Renda Fixa</h2>
              <button onClick={addRowRF} className="text-sm text-amber-400 hover:underline">+ Adicionar</button>
            </div>
            <div className="space-y-2">
              {portfolio.map(item => (
                <div key={item.id} className="grid grid-cols-5 gap-3 items-center">
                  <input type="text" value={item.produto} onChange={e => updateRowRF(item.id, 'produto', e.target.value.toUpperCase())} placeholder="CRA VALE 2030" className="col-span-2 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
                  <input type="text" value={item.taxa} onChange={e => updateRowRF(item.id, 'taxa', e.target.value)} placeholder="CDI + 2%" className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
                  <select value={item.tributacao} onChange={e => updateRowRF(item.id, 'tributacao', e.target.value)} className={`rounded-lg px-3 py-2 text-sm font-medium ${item.tributacao === 'ISENTO' ? 'bg-emerald-900/40 text-emerald-400' : 'bg-amber-900/40 text-amber-400'}`}>
                    <option>ISENTO</option><option>REGRESSIVA</option>
                  </select>
                  <div className="flex gap-2">
                    <input type="text" value={item.valor} onChange={e => updateRowRF(item.id, 'valor', e.target.value)} placeholder="100.000" className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-right" />
                    <button onClick={() => removeRowRF(item.id)} disabled={portfolio.length === 1} className="text-zinc-500 hover:text-red-400 disabled:opacity-30">✕</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-zinc-800 flex justify-end"><span className="text-zinc-400 mr-2">Total:</span><span className="text-xl font-bold text-emerald-400">{fmt(totalRF)}</span></div>
          </div>
        )}

        {/* Ações */}
        {view === 'acoes' && (
          <div className="bg-[#1f1f23] rounded-xl p-5">
            <h2 className="text-lg font-semibold mb-4">📈 Ações</h2>
            <div className="flex gap-3 mb-4">
              <input type="text" value={inputs.ticker} onChange={e => setInputs(p => ({ ...p, ticker: e.target.value.toUpperCase() }))} onKeyDown={e => e.key === 'Enter' && addAcao()} placeholder="Ex: PETR4" className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
              <input type="number" value={inputs.qtdAcao} onChange={e => setInputs(p => ({ ...p, qtdAcao: e.target.value }))} placeholder="Qtd" className="w-24 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-center" />
              <button onClick={addAcao} className="px-5 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium">Adicionar</button>
            </div>
            {acoes.length > 0 ? (
              <table className="w-full text-sm">
                <thead><tr className="text-zinc-500 text-xs"><th className="text-left py-2">Ticker</th><th className="text-left">Empresa</th><th className="text-right">Qtd</th><th className="text-right">Preço</th><th className="text-right">Var.</th><th className="text-right">Total</th><th></th></tr></thead>
                <tbody>{acoes.map(a => <tr key={a.ticker} className="border-t border-zinc-800"><td className="py-2 font-bold">{a.ticker}</td><td className="text-zinc-400">{a.nome}</td><td className="text-right">{a.quantidade}</td><td className="text-right">{fmt(a.preco)}</td><td className={`text-right ${a.var >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{pct(a.var)}</td><td className="text-right font-medium">{fmt(a.valorTotal)}</td><td><button onClick={() => setAcoes(acoes.filter(x => x.ticker !== a.ticker))} className="text-zinc-500 hover:text-red-400 ml-2">✕</button></td></tr>)}</tbody>
                <tfoot><tr className="border-t border-zinc-700"><td colSpan="5" className="py-2 text-right font-bold">TOTAL</td><td className="text-right font-bold text-emerald-400">{fmt(totalAcoes)}</td><td></td></tr></tfoot>
              </table>
            ) : <p className="text-center py-8 text-zinc-500">Nenhuma ação adicionada</p>}
          </div>
        )}

        {/* FIIs */}
        {view === 'fiis' && (
          <div className="bg-[#1f1f23] rounded-xl p-5">
            <h2 className="text-lg font-semibold mb-4">🏢 Fundos Imobiliários</h2>
            <div className="flex gap-3 mb-4">
              <input type="text" value={inputs.fii} onChange={e => setInputs(p => ({ ...p, fii: e.target.value.toUpperCase() }))} onKeyDown={e => e.key === 'Enter' && addFII()} placeholder="Ex: HGLG11" className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
              <input type="number" value={inputs.qtdFii} onChange={e => setInputs(p => ({ ...p, qtdFii: e.target.value }))} placeholder="Qtd" className="w-24 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-center" />
              <button onClick={addFII} className="px-5 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg text-sm font-medium">Adicionar</button>
            </div>
            {fiis.length > 0 ? (
              <table className="w-full text-sm">
                <thead><tr className="text-zinc-500 text-xs"><th className="text-left py-2">Ticker</th><th className="text-left">Nome</th><th className="text-left">Segmento</th><th className="text-right">Qtd</th><th className="text-right">DY</th><th className="text-right">Total</th><th></th></tr></thead>
                <tbody>{fiis.map(f => <tr key={f.ticker} className="border-t border-zinc-800"><td className="py-2 font-bold">{f.ticker}</td><td className="text-zinc-400">{f.nome}</td><td className="text-zinc-500 text-xs">{f.seg}</td><td className="text-right">{f.quantidade}</td><td className="text-right text-emerald-400">{f.dy}%</td><td className="text-right font-medium">{fmt(f.valorTotal)}</td><td><button onClick={() => setFiis(fiis.filter(x => x.ticker !== f.ticker))} className="text-zinc-500 hover:text-red-400 ml-2">✕</button></td></tr>)}</tbody>
                <tfoot><tr className="border-t border-zinc-700"><td colSpan="5" className="py-2 text-right font-bold">TOTAL</td><td className="text-right font-bold text-emerald-400">{fmt(totalFIIs)}</td><td></td></tr></tfoot>
              </table>
            ) : <p className="text-center py-8 text-zinc-500">Nenhum FII adicionado</p>}
          </div>
        )}

        {/* Fundos */}
        {view === 'fundos' && (
          <div className="bg-[#1f1f23] rounded-xl p-5">
            <h2 className="text-lg font-semibold mb-4">🏦 Fundos de Investimento</h2>
            <div className="flex gap-3 mb-4">
              <input type="text" value={inputs.cnpj} onChange={e => setInputs(p => ({ ...p, cnpj: e.target.value }))} placeholder="CNPJ (só números)" className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
              <input type="text" value={inputs.valorFundo} onChange={e => setInputs(p => ({ ...p, valorFundo: e.target.value }))} placeholder="Valor" className="w-32 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
              <button onClick={addFundo} className="px-5 py-2 bg-amber-600 hover:bg-amber-500 rounded-lg text-sm font-medium">Buscar</button>
            </div>
            {fundos.length > 0 ? (
              <div className="space-y-3">{fundos.map(f => (
                <div key={f.cnpj} className="bg-zinc-800/50 rounded-lg p-4">
                  <div className="flex justify-between"><div><p className="font-bold">{f.nome}</p><p className="text-zinc-500 text-xs">{f.classe} | {f.gestor}</p></div><button onClick={() => setFundos(fundos.filter(x => x.cnpj !== f.cnpj))} className="text-zinc-500 hover:text-red-400">✕</button></div>
                  <div className="grid grid-cols-4 gap-4 mt-3 text-xs"><div><span className="text-zinc-500">Mês:</span> <span className="text-emerald-400">{pct(f.rentMes)}</span></div><div><span className="text-zinc-500">Ano:</span> <span className="text-emerald-400">{pct(f.rentAno)}</span></div><div><span className="text-zinc-500">12M:</span> <span className="text-emerald-400">{pct(f.rent12m)}</span></div><div><span className="text-zinc-500">Valor:</span> <span className="font-bold">{fmt(f.valorInvestido)}</span></div></div>
                </div>
              ))}<div className="flex justify-end pt-3 border-t border-zinc-800"><span className="text-zinc-400 mr-2">Total:</span><span className="text-xl font-bold text-emerald-400">{fmt(totalFundos)}</span></div></div>
            ) : <p className="text-center py-8 text-zinc-500">Nenhum fundo adicionado</p>}
          </div>
        )}

        {/* Configurações */}
        {view === 'config' && (
          <div className="bg-[#1f1f23] rounded-xl p-5 max-w-xl">
            <h2 className="text-lg font-semibold mb-4">⚙️ Configurações</h2>
            <div className="space-y-4">
              <div><label className="block text-zinc-400 text-xs mb-1">Nome do Cliente</label><input type="text" value={client.nome} onChange={e => setClient(p => ({ ...p, nome: e.target.value }))} placeholder="João da Silva" className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm" /></div>
              <div><label className="block text-zinc-400 text-xs mb-1">Perfil de Risco</label><select value={client.perfilRisco} onChange={e => setClient(p => ({ ...p, perfilRisco: e.target.value }))} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm">{['Conservador', 'Moderado', 'Arrojado', 'Agressivo'].map(o => <option key={o}>{o}</option>)}</select></div>
              <div><label className="block text-zinc-400 text-xs mb-1">Logo</label><button onClick={() => logoRef.current?.click()} className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm">{logoPreview ? '✓ Logo carregado' : '📷 Carregar Logo'}</button><input ref={logoRef} type="file" accept="image/*" onChange={e => { const f = e.target.files[0]; if (f) { const r = new FileReader(); r.onloadend = () => setLogoPreview(r.result); r.readAsDataURL(f); } }} className="hidden" /></div>
              <div><label className="block text-zinc-400 text-xs mb-1">Cores</label><div className="flex gap-3">{Object.entries(palette).map(([k, v]) => <label key={k} className="flex items-center gap-2"><span className="text-xs capitalize">{k}</span><input type="color" value={v} onChange={e => setPalette(p => ({ ...p, [k]: e.target.value }))} className="w-8 h-6 rounded" /></label>)}</div></div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
