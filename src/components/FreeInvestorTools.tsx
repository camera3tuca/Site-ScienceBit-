import React, { useMemo, useState } from 'react';
import {
  Calculator,
  Coins,
  Copy,
  Check,
  ExternalLink,
  MessageCircle,
  Play,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type { SiteLang } from '../lib/i18n';

interface FreeInvestorToolsProps {
  lang: SiteLang;
}

const RADARB3_PLAY_URL = 'https://play.google.com/store/apps/details?id=com.sciencebit.radarb3';
const MONITORB3_PLAY_URL =
  'https://play.google.com/store/apps/details?id=com.sciencebit.monitorbolsadevaloresswingtrade';
const MEUDINHEIRO_PLAY_URL =
  'https://play.google.com/store/apps/details?id=com.sciencebit.meudinheiro';

function formatBrl(value: number): string {
  if (!Number.isFinite(value)) return 'R$ 0,00';
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatPct(value: number): string {
  if (!Number.isFinite(value)) return '0,0%';
  return `${value.toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}%`;
}

function parseNum(raw: string): number {
  const cleaned = raw.replace(/\s+/g, '').replace(',', '.');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export const FreeInvestorTools: React.FC<FreeInvestorToolsProps> = ({ lang }) => {
  const isPt = lang === 'pt';
  const [activeTab, setActiveTab] = useState<'graham' | 'dividends'>('graham');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Tab 1: Graham Fair Price Calculator state
  const [tickerLabel, setTickerLabel] = useState<string>('EXEMPLO B3');
  const [currentPriceStr, setCurrentPriceStr] = useState<string>('28,50');
  const [lpaStr, setLpaStr] = useState<string>('4,20');
  const [vpaStr, setVpaStr] = useState<string>('18,90');

  // Tab 2: Dividends & FIIs Simulator state
  const [investedStr, setInvestedStr] = useState<string>('25000');
  const [yieldPctStr, setYieldPctStr] = useState<string>('10,5');
  const [monthlyContribStr, setMonthlyContribStr] = useState<string>('500');
  const [years, setYears] = useState<number>(5);

  const grahamResult = useMemo(() => {
    const price = Math.max(0, parseNum(currentPriceStr));
    const lpa = parseNum(lpaStr);
    const vpa = parseNum(vpaStr);
    const valid = lpa > 0 && vpa > 0;
    const intrinsicValue = valid ? Math.sqrt(22.5 * lpa * vpa) : 0;
    const marginOfSafetyPct =
      valid && intrinsicValue > 0 && price > 0
        ? ((intrinsicValue - price) / intrinsicValue) * 100
        : 0;
    const upsidePct =
      valid && price > 0 ? ((intrinsicValue - price) / price) * 100 : 0;
    const pe = lpa > 0 && price > 0 ? price / lpa : 0;
    const pb = vpa > 0 && price > 0 ? price / vpa : 0;
    return { price, lpa, vpa, valid, intrinsicValue, marginOfSafetyPct, upsidePct, pe, pb };
  }, [currentPriceStr, lpaStr, vpaStr]);

  const dividendResult = useMemo(() => {
    const principal = Math.max(0, parseNum(investedStr));
    const annualYieldPct = Math.max(0, Math.min(50, parseNum(yieldPctStr)));
    const monthlyContrib = Math.max(0, parseNum(monthlyContribStr));
    const monthlyRate = annualYieldPct / 100 / 12;

    const currentAnnualIncome = principal * (annualYieldPct / 100);
    const currentMonthlyIncome = currentAnnualIncome / 12;

    // Compound monthly reinvestment projection over `years`
    const months = years * 12;
    let projectedCapital = principal;
    for (let i = 0; i < months; i++) {
      projectedCapital = projectedCapital * (1 + monthlyRate) + monthlyContrib;
    }
    const projectedAnnualIncome = projectedCapital * (annualYieldPct / 100);
    const projectedMonthlyIncome = projectedAnnualIncome / 12;

    // Capital needed for R$ 1.000/month educational milestone
    const targetMonthly = 1000;
    const capitalFor1k =
      annualYieldPct > 0 ? (targetMonthly * 12) / (annualYieldPct / 100) : 0;
    const progressTo1kPct =
      capitalFor1k > 0 ? Math.min(100, (principal / capitalFor1k) * 100) : 0;

    return {
      principal,
      annualYieldPct,
      monthlyContrib,
      currentAnnualIncome,
      currentMonthlyIncome,
      projectedCapital,
      projectedAnnualIncome,
      projectedMonthlyIncome,
      capitalFor1k,
      progressTo1kPct,
    };
  }, [investedStr, yieldPctStr, monthlyContribStr, years]);

  const copySummary = (id: string, text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2500);
  };

  const grahamWhatsappText = useMemo(() => {
    const label = tickerLabel.trim() || 'Ativo B3';
    return (
      `🧮 *Calculadora Fórmula de Graham (ScienceBit)*\n` +
      `Ativo de estudo: *${label}*\n` +
      `• Cotação: ${formatBrl(grahamResult.price)}\n` +
      `• LPA: ${formatBrl(grahamResult.lpa)} | VPA: ${formatBrl(grahamResult.vpa)}\n` +
      `• Valor Intrínseco (Graham): *${formatBrl(grahamResult.intrinsicValue)}*\n` +
      `• Margem de Segurança: *${formatPct(grahamResult.marginOfSafetyPct)}*\n\n` +
      `Simule grátis em: https://sciencebit.com.br/#ferramentas\n` +
      `📡 Alertas B3 no WhatsApp (RadarB3): ${RADARB3_PLAY_URL}\n` +
      `_Conteúdo estritamente educacional — não é recomendação de investimento._`
    );
  }, [tickerLabel, grahamResult]);

  const dividendWhatsappText = useMemo(() => {
    return (
      `💰 *Simulador de Dividendos & FIIs (ScienceBit)*\n` +
      `• Capital inicial: ${formatBrl(dividendResult.principal)} (DY ${formatPct(dividendResult.annualYieldPct)} a.a.)\n` +
      `• Renda mensal estimada hoje: *${formatBrl(dividendResult.currentMonthlyIncome)}/mês*\n` +
      `• Em ${years} anos (reinvestindo + ${formatBrl(dividendResult.monthlyContrib)}/mês):\n` +
      `  Patrimônio estimado: *${formatBrl(dividendResult.projectedCapital)}*\n` +
      `  Renda mensal projetada: *${formatBrl(dividendResult.projectedMonthlyIncome)}/mês*\n\n` +
      `Simule grátis em: https://sciencebit.com.br/#ferramentas\n` +
      `📡 Acompanhe proventos e alertas no WhatsApp (RadarB3): ${RADARB3_PLAY_URL}\n` +
      `_Projeção meramente educativa — rendimentos passados não garantem retorno futuro._`
    );
  }, [dividendResult, years]);

  return (
    <section
      id="ferramentas"
      aria-labelledby="ferramentas-heading"
      className="bg-gradient-to-b from-slate-950 via-slate-900/95 to-slate-950 rounded-2xl p-5 sm:p-6 border border-emerald-500/30 shadow-2xl space-y-5"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-extrabold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {isPt
                ? 'Ferramentas Gratuitas ScienceBit · Uso Imediato no Navegador'
                : 'Free ScienceBit Investor Tools · Instant Browser Calculators'}
            </span>
          </div>
          <h3 id="ferramentas-heading" className="text-lg sm:text-2xl font-black text-white">
            {isPt
              ? 'Calculadora Fórmula de Graham & Simulador de Dividendos e FIIs'
              : 'Benjamin Graham Fair Price Calculator & Dividend / FII Simulator'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
            {isPt
              ? 'Faça simulações educativas gratuitas para seus estudos na B3 direto pelo navegador — sem cadastro — e compartilhe o resumo formatado no WhatsApp.'
              : 'Run instant educational simulations directly in your browser — no sign-up required — and share formatted results to WhatsApp.'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800 shrink-0 self-start md:self-center">
          <button
            type="button"
            onClick={() => setActiveTab('graham')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === 'graham'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>{isPt ? 'Fórmula de Graham' : 'Graham Formula'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('dividends')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === 'dividends'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Coins className="w-3.5 h-3.5" />
            <span>{isPt ? 'Dividendos & FIIs' : 'Dividends & FIIs'}</span>
          </button>
        </div>
      </div>

      {/* TAB 1: GRAHAM CALCULATOR */}
      {activeTab === 'graham' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Inputs */}
          <div className="lg:col-span-6 bg-slate-950/90 rounded-2xl p-4 sm:p-5 border border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-200 uppercase tracking-wide">
                {isPt ? 'Dados da Ação (Estudo Educativo)' : 'Stock Fundamentals (Educational)'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: isPt ? 'Ex. Elétrica' : 'Ex. Utility', ticker: 'EXEMPLO ELÉTRICA', p: '34,00', lpa: '4,80', vpa: '24,50' },
                  { label: isPt ? 'Ex. Banco' : 'Ex. Bank', ticker: 'EXEMPLO BANCO', p: '28,50', lpa: '4,20', vpa: '18,90' },
                  { label: isPt ? 'Ex. Crescimento' : 'Ex. Growth', ticker: 'EXEMPLO CRESC.', p: '52,00', lpa: '2,10', vpa: '9,40' },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setTickerLabel(preset.ticker);
                      setCurrentPriceStr(preset.p);
                      setLpaStr(preset.lpa);
                      setVpaStr(preset.vpa);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-semibold text-emerald-300 transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 block">
                <span className="text-[11px] font-bold text-slate-400">
                  {isPt ? 'Código / Nome (opcional)' : 'Ticker / Label (optional)'}
                </span>
                <input
                  type="text"
                  value={tickerLabel}
                  onChange={(e) => setTickerLabel(e.target.value.slice(0, 24))}
                  placeholder="Ex.: BBAS3, TAEE11..."
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-emerald-500 focus:outline-none text-sm font-bold text-white"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-[11px] font-bold text-slate-400">
                  {isPt ? 'Cotação Atual (R$)' : 'Current Price (BRL)'}
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={currentPriceStr}
                  onChange={(e) => setCurrentPriceStr(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-emerald-500 focus:outline-none text-sm font-bold text-white"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-[11px] font-bold text-slate-400">
                  {isPt ? 'LPA — Lucro por Ação (R$)' : 'EPS — Earnings Per Share'}
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={lpaStr}
                  onChange={(e) => setLpaStr(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-emerald-500 focus:outline-none text-sm font-bold text-white"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-[11px] font-bold text-slate-400">
                  {isPt ? 'VPA — Valor Patrimonial (R$)' : 'BVPS — Book Value Per Share'}
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={vpaStr}
                  onChange={(e) => setVpaStr(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-emerald-500 focus:outline-none text-sm font-bold text-white"
                />
              </label>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
              <strong className="text-slate-200">
                {isPt ? 'Fórmula clássica de Benjamin Graham:' : 'Classic Benjamin Graham formula:'}
              </strong>{' '}
              VI = √(22,5 × LPA × VPA).{' '}
              {isPt
                ? 'O fator 22,5 equivale a P/L máximo de 15 × P/VP máximo de 1,5. Válida apenas para empresas lucrativas (LPA > 0 e VPA > 0).'
                : 'The 22.5 constant represents P/E ≤ 15 × P/B ≤ 1.5. Valid only when EPS > 0 and BVPS > 0.'}
            </div>
          </div>

          {/* Outputs */}
          <div className="lg:col-span-6 bg-slate-950/90 rounded-2xl p-4 sm:p-5 border border-slate-800 flex flex-col justify-between gap-4">
            {grahamResult.valid ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30">
                    <div className="text-[11px] font-bold text-emerald-300">
                      {isPt ? 'Valor Intrínseco (Graham)' : 'Graham Intrinsic Value'}
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-white mt-1">
                      {formatBrl(grahamResult.intrinsicValue)}
                    </div>
                  </div>

                  <div
                    className={`p-3.5 rounded-xl border ${
                      grahamResult.marginOfSafetyPct >= 15
                        ? 'bg-emerald-950/35 border-emerald-500/35'
                        : grahamResult.marginOfSafetyPct >= 0
                        ? 'bg-amber-950/35 border-amber-500/35'
                        : 'bg-rose-950/35 border-rose-500/35'
                    }`}
                  >
                    <div className="text-[11px] font-bold text-slate-300">
                      {isPt ? 'Margem de Segurança' : 'Margin of Safety'}
                    </div>
                    <div
                      className={`text-2xl sm:text-3xl font-black mt-1 ${
                        grahamResult.marginOfSafetyPct >= 15
                          ? 'text-emerald-300'
                          : grahamResult.marginOfSafetyPct >= 0
                          ? 'text-amber-300'
                          : 'text-rose-300'
                      }`}
                    >
                      {grahamResult.marginOfSafetyPct > 0 ? '+' : ''}
                      {formatPct(grahamResult.marginOfSafetyPct)}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="text-[10px] font-bold text-slate-400">
                      {isPt ? 'Diferença p/ VI' : 'Diff. vs Fair'}
                    </div>
                    <div className="text-sm font-black text-white mt-0.5">
                      {grahamResult.upsidePct > 0 ? '+' : ''}
                      {formatPct(grahamResult.upsidePct)}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="text-[10px] font-bold text-slate-400">P/L</div>
                    <div className="text-sm font-black text-white mt-0.5">
                      {grahamResult.pe.toFixed(1).replace('.', ',')}x
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="text-[10px] font-bold text-slate-400">P/VP</div>
                    <div className="text-sm font-black text-white mt-0.5">
                      {grahamResult.pb.toFixed(2).replace('.', ',')}x
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-300 leading-relaxed">
                  {grahamResult.marginOfSafetyPct >= 15
                    ? isPt
                      ? 'Leitura educativa: a cotação informada está abaixo do valor intrínseco estimado por Graham, indicando margem de segurança positiva para aprofundar o estudo dos fundamentos.'
                      : 'Educational note: the entered price is below Graham intrinsic value, showing a positive margin of safety for further study.'
                    : grahamResult.marginOfSafetyPct >= 0
                    ? isPt
                      ? 'Leitura educativa: a cotação está próxima do valor intrínseco calculado por Graham (margem moderada). Vale comparar histórico de lucros, dívida e setor.'
                      : 'Educational note: price is close to Graham intrinsic value (moderate margin).'
                    : isPt
                    ? 'Leitura educativa: a cotação informada está acima do teto conservador da fórmula de Graham (comum em empresas de crescimento elevado ou múltiplos mais altos).'
                    : 'Educational note: price is above the conservative Graham threshold (common in high-growth companies).'}
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/30 text-xs text-amber-200">
                {isPt
                  ? 'Informe valores positivos para LPA e VPA para calcular a fórmula de Graham.'
                  : 'Enter positive values for EPS and BVPS to calculate the Graham formula.'}
              </div>
            )}

            {/* Actions & App Conversion CTAs */}
            <div className="space-y-2.5 pt-3 border-t border-slate-800">
              <div className="flex flex-wrap gap-2">
                <a
                  href={RADARB3_PLAY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>
                    {isPt
                      ? 'Monitorar Preço-Alvo no WhatsApp (RadarB3 Grátis)'
                      : 'Track Target-Price Alerts (RadarB3 Free)'}
                  </span>
                  <ExternalLink className="w-3 h-3" />
                </a>

                <a
                  href={MONITORB3_PLAY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-bold text-xs transition-colors"
                >
                  <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{isPt ? 'Scanner Técnico Monitor B3' : 'Monitor B3 Scanner'}</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(grahamWhatsappText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/70 hover:bg-emerald-900/80 border border-emerald-500/30 text-emerald-300 font-bold text-[11px] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{isPt ? 'Enviar resultado no WhatsApp' : 'Share to WhatsApp'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => copySummary('graham', grahamWhatsappText)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold text-[11px] transition-colors cursor-pointer"
                >
                  {copiedId === 'graham' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-300">{isPt ? 'Copiado!' : 'Copied!'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{isPt ? 'Copiar resumo' : 'Copy summary'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DIVIDENDS & FIIS SIMULATOR */}
      {activeTab === 'dividends' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Inputs */}
          <div className="lg:col-span-6 bg-slate-950/90 rounded-2xl p-4 sm:p-5 border border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-200 uppercase tracking-wide">
                {isPt ? 'Parâmetros da Simulação' : 'Simulation Parameters'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'R$ 10 mil', val: '10000' },
                  { label: 'R$ 25 mil', val: '25000' },
                  { label: 'R$ 50 mil', val: '50000' },
                  { label: 'R$ 100 mil', val: '100000' },
                ].map((q) => (
                  <button
                    key={q.label}
                    type="button"
                    onClick={() => setInvestedStr(q.val)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-semibold text-emerald-300 transition-colors cursor-pointer"
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 block">
                <span className="text-[11px] font-bold text-slate-400">
                  {isPt ? 'Valor Investido Hoje (R$)' : 'Initial Capital (BRL)'}
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={investedStr}
                  onChange={(e) => setInvestedStr(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-emerald-500 focus:outline-none text-sm font-bold text-white"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-[11px] font-bold text-slate-400">
                  {isPt ? 'Dividend Yield Anual (% a.a.)' : 'Annual Dividend Yield (%)'}
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={yieldPctStr}
                  onChange={(e) => setYieldPctStr(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-emerald-500 focus:outline-none text-sm font-bold text-white"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-[11px] font-bold text-slate-400">
                  {isPt ? 'Aporte Mensal (R$)' : 'Monthly Contribution (BRL)'}
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={monthlyContribStr}
                  onChange={(e) => setMonthlyContribStr(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-emerald-500 focus:outline-none text-sm font-bold text-white"
                />
              </label>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-400">
                    {isPt ? 'Horizonte (reinvestindo)' : 'Horizon (reinvesting)'}
                  </span>
                  <span className="text-xs font-black text-emerald-300">
                    {years} {isPt ? (years === 1 ? 'ano' : 'anos') : years === 1 ? 'yr' : 'yrs'}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={20}
                  value={years}
                  onChange={(e) => setYears(Number(e.target.value))}
                  className="w-full accent-emerald-500 mt-2 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                { label: isPt ? 'Ações Dividendos (8% a.a.)' : 'Dividend Stocks (8%)', dy: '8,0' },
                { label: isPt ? 'FIIs Tijolo (9,5% a.a.)' : 'Brick FIIs (9.5%)', dy: '9,5' },
                { label: isPt ? 'FIIs Papel (11,5% a.a.)' : 'Paper FIIs (11.5%)', dy: '11,5' },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setYieldPctStr(p.dy)}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-semibold text-cyan-300 transition-colors cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Outputs */}
          <div className="lg:col-span-6 bg-slate-950/90 rounded-2xl p-4 sm:p-5 border border-slate-800 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30">
                  <div className="text-[11px] font-bold text-emerald-300">
                    {isPt ? 'Renda Mensal Hoje' : 'Estimated Monthly Now'}
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-white mt-1">
                    {formatBrl(dividendResult.currentMonthlyIncome)}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {formatBrl(dividendResult.currentAnnualIncome)}/{isPt ? 'ano' : 'yr'}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-cyan-950/35 border border-cyan-500/30">
                  <div className="text-[11px] font-bold text-cyan-300">
                    {isPt
                      ? `Renda Mensal em ${years} ${years === 1 ? 'ano' : 'anos'}`
                      : `Monthly Income in ${years} yrs`}
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-cyan-200 mt-1">
                    {formatBrl(dividendResult.projectedMonthlyIncome)}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {isPt ? 'Patrimônio:' : 'Capital:'} {formatBrl(dividendResult.projectedCapital)}
                  </div>
                </div>
              </div>

              {/* Progress toward R$ 1.000/month */}
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-slate-300">
                    {isPt
                      ? 'Marco educativo: R$ 1.000/mês em proventos'
                      : 'Educational milestone: R$ 1,000/mo in dividends'}
                  </span>
                  <span className="font-black text-emerald-300">
                    {formatPct(dividendResult.progressTo1kPct)}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full transition-all"
                    style={{ width: `${dividendResult.progressTo1kPct}%` }}
                  />
                </div>
                <div className="text-[11px] text-slate-400">
                  {isPt
                    ? `Capital estimado para R$ 1.000/mês com DY de ${formatPct(dividendResult.annualYieldPct)}: ${formatBrl(dividendResult.capitalFor1k)}`
                    : `Estimated capital for R$ 1,000/mo at ${formatPct(dividendResult.annualYieldPct)} yield: ${formatBrl(dividendResult.capitalFor1k)}`}
                </div>
              </div>
            </div>

            {/* Actions & App Conversion CTAs */}
            <div className="space-y-2.5 pt-3 border-t border-slate-800">
              <div className="flex flex-wrap gap-2">
                <a
                  href={RADARB3_PLAY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>
                    {isPt
                      ? 'Ver Agenda de Proventos & Alertas WhatsApp (RadarB3)'
                      : 'Track Dividends & WhatsApp Alerts (RadarB3)'}
                  </span>
                  <ExternalLink className="w-3 h-3" />
                </a>

                <a
                  href={MEUDINHEIRO_PLAY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-bold text-xs transition-colors"
                >
                  <Coins className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isPt ? 'Organizar Aportes (Meu Dinheiro)' : 'Budget Offline (Meu Dinheiro)'}</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(dividendWhatsappText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/70 hover:bg-emerald-900/80 border border-emerald-500/30 text-emerald-300 font-bold text-[11px] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{isPt ? 'Enviar simulação no WhatsApp' : 'Share to WhatsApp'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => copySummary('dividends', dividendWhatsappText)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold text-[11px] transition-colors cursor-pointer"
                >
                  {copiedId === 'dividends' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-300">{isPt ? 'Copiado!' : 'Copied!'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{isPt ? 'Copiar resumo' : 'Copy summary'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Legal / Educational Disclaimer */}
      <div className="flex items-start gap-2 text-[11px] text-slate-400 pt-1">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {isPt
            ? 'Aviso educacional: as calculadoras acima têm finalidade exclusivamente informativa e didática, usando fórmulas matemáticas simplificadas. Não constituem recomendação de compra ou venda de valores mobiliários nem garantia de rentabilidade futura.'
            : 'Educational disclaimer: these calculators are strictly informative and educational, using simplified mathematical formulas. They do not constitute financial advice or investment recommendations.'}
        </p>
      </div>
    </section>
  );
};
