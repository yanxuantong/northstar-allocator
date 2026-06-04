import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  BarChart3,
  Bell,
  Bot,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Gauge,
  LineChart,
  MessageSquare,
  RefreshCw,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Target,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import {
  formatCurrency,
  formatCurrencyPrecise,
  formatPercent,
  holdingWeight,
  portfolioHealthScore,
  scenarioLoss,
  statusForScore,
  unrealizedGain,
} from './analytics';
import { fetchRobinhoodPortfolio } from './portfolioApi';
import { fallbackPortfolioSnapshot, scenarioMoves, startingPolicy } from './portfolioData';

function App() {
  const [portfolioSnapshot, setPortfolioSnapshot] = useState(fallbackPortfolioSnapshot);
  const [singleStockCap, setSingleStockCap] = useState(startingPolicy.singleStockCap);
  const [cashFloor, setCashFloor] = useState(startingPolicy.cashFloor);
  const [selectedScenario, setSelectedScenario] = useState(-20);
  const [refreshStatus, setRefreshStatus] = useState<'idle' | 'refreshing' | 'synced' | 'error'>('idle');
  const [refreshError, setRefreshError] = useState<string | null>(null);

  const { holdings, portfolioTotal, cashValue, dataSource } = portfolioSnapshot;
  const topHolding = holdings[0];
  const topWeight = holdingWeight(topHolding, portfolioTotal);
  const cashWeight = (cashValue / portfolioTotal) * 100;
  const policy = { ...startingPolicy, singleStockCap, cashFloor };
  const healthScore = portfolioHealthScore(topWeight, cashWeight, policy);
  const capExcess = Math.max(0, topWeight - singleStockCap);
  const rebalanceDollars = Math.max(0, topHolding.marketValue - (portfolioTotal * singleStockCap) / 100);

  const scenarios = useMemo(
    () => scenarioMoves.map((move) => scenarioLoss(holdings, move, portfolioTotal)),
    [holdings, portfolioTotal],
  );
  const selectedScenarioResult = scenarios.find((scenario) => scenario.move === selectedScenario) ?? scenarios[1];
  const lastChecked = formatTimestamp(dataSource.fetchedAt);

  async function handleRefresh() {
    setRefreshStatus('refreshing');
    setRefreshError(null);

    try {
      const nextSnapshot = await fetchRobinhoodPortfolio();
      setPortfolioSnapshot(nextSnapshot);
      setRefreshStatus('synced');
    } catch (error) {
      setRefreshStatus('error');
      setRefreshError(error instanceof Error ? error.message : 'Robinhood MCP refresh failed');
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">NA</div>
          <div>
            <strong>Northstar Allocator</strong>
            <span>投资政策驾驶舱</span>
          </div>
        </div>
        <nav className="nav-list" aria-label="Dashboard navigation">
          <a className="active" href="#risk"><Gauge size={18} />风险总览</a>
          <a href="#policy"><ShieldCheck size={18} />政策监控</a>
          <a href="#scenario"><LineChart size={18} />情景模拟</a>
          <a href="#assistant"><Bot size={18} />对话助手</a>
          <a href="#actions"><Bell size={18} />行动队列</a>
        </nav>
        <div className="assistant-card">
          <Bot size={18} />
          <p>先解释风险、跑情景、生成调仓草案；任何交易动作都需要你明确确认。</p>
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div>
            <h1>Northstar Allocator</h1>
            <p>
              只读 MVP，数据源：{dataSource.provider} · {dataSource.accountLabel}。最近检查：{lastChecked}。
            </p>
          </div>
          <div className="topbar-actions">
            <button className="secondary-action" type="button" onClick={handleRefresh}>
              <RefreshCw className={refreshStatus === 'refreshing' ? 'spin' : ''} size={17} />
              {refreshStatus === 'refreshing' ? '刷新中' : '刷新数据'}
            </button>
            <a className="primary-action" href="#assistant">
              <MessageSquare size={17} />
              问助手
            </a>
          </div>
        </header>

        <section className="sync-strip" aria-live="polite">
          <div>
            <span className={`sync-dot ${refreshStatus}`} />
            <strong>
              {refreshStatus === 'synced'
                ? '已从 Robinhood MCP 刷新'
                : refreshStatus === 'error'
                  ? 'Robinhood MCP 刷新失败'
                  : dataSource.mode === 'live'
                    ? '当前为 Robinhood MCP 数据'
                    : '当前为 snapshot fallback'}
            </strong>
            <p>
              {refreshError ??
                '页面内交互会实时重算政策、分数和情景；刷新按钮会读取本地 Robinhood MCP cache。'}
            </p>
          </div>
          <div className="sync-pill">Read-only · No trades</div>
        </section>

        <section className="overview-grid" id="risk">
          <article className="score-panel">
            <div className="panel-heading">
              <div>
                <span className="label">Portfolio health · 组合健康度</span>
                <h2>{healthScore}</h2>
              </div>
              <div className={`status-badge ${healthScore < 70 ? 'warning' : ''}`}>{statusForScore(healthScore)}</div>
            </div>
            <div className="score-ring" style={{ '--score': `${healthScore}%` } as CSSProperties}>
              <span>{healthScore}</span>
            </div>
            <p className="panel-copy">
              账户现金缓冲充足，但风险高度集中。核心问题不是 {topHolding.ticker} 今天涨跌多少，而是组合有多少结果依赖同一只
              {topHolding.theme} 持仓。
            </p>
          </article>

          <article className="insight-panel">
            <div className="section-title">
              <AlertTriangle size={19} />
              <div>
                <span className="label">Dominant insight · 主要洞察</span>
                <h2>{topHolding.ticker} 集中度高于当前政策线</h2>
              </div>
            </div>
            <div className="metric-row">
              <MetricCard label={`${topHolding.ticker} 权重`} value={formatPercent(topWeight, 2)} tone="amber" />
              <MetricCard label="单股上限" value={formatPercent(singleStockCap, 0)} />
              <MetricCard label="超出上限" value={`${formatPercent(capExcess, 1)} pts`} tone="red" />
            </div>
            <div className="bar-track" aria-label={`${topHolding.ticker} concentration against policy cap`}>
              <div className="bar-fill" style={{ width: `${Math.min(topWeight, 100)}%` }} />
              <span className="policy-line" style={{ left: `${singleStockCap}%` }} />
            </div>
            <div className="track-labels">
              <span>0%</span>
              <span>单股上限：{formatPercent(singleStockCap, 0)}</span>
              <span>100%</span>
            </div>
          </article>

          <article className="notes-panel">
            <div className="section-title">
              <Activity size={19} />
              <div>
                <span className="label">Analyst notes · 分析备注</span>
                <h2>现在最值得关注什么</h2>
              </div>
            </div>
            <ul className="note-list">
              <li>当前更像是一笔 single-name high-conviction bet，不是分散化股票组合。</li>
              <li>现金缓冲约 {formatPercent(cashWeight, 1)}，所以有调仓空间，但不需要因为流动性而紧急行动。</li>
              <li>真正行动前，应先看 tax lots、持有周期，以及原投资 thesis 是否仍支持这么大的权重。</li>
            </ul>
          </article>
        </section>

        <section className="content-grid">
          <article className="panel holdings-panel">
            <div className="section-title">
              <BarChart3 size={19} />
              <div>
                <span className="label">Concentration risk · 集中度风险</span>
                <h2>最大风险暴露</h2>
              </div>
            </div>
            <div className="holding-row">
              <div>
                <strong>{topHolding.ticker}</strong>
                <span>{topHolding.name} · {topHolding.theme}</span>
              </div>
              <div>{formatPercent(topWeight, 2)}</div>
            </div>
            <div className="holding-bar">
              <div style={{ width: `${topWeight}%` }} />
            </div>
            <div className="detail-table">
              <div><span>股数 Quantity</span><strong>{topHolding.quantity}</strong></div>
              <div><span>市值 Market value</span><strong>{formatCurrencyPrecise(topHolding.marketValue)}</strong></div>
              <div><span>平均成本 Average cost</span><strong>{formatCurrencyPrecise(topHolding.averageCost)}</strong></div>
              <div><span>未实现收益 Unrealized gain</span><strong>{formatCurrency(unrealizedGain(topHolding))}</strong></div>
            </div>
          </article>

          <article className="panel policy-panel" id="policy">
            <div className="section-title">
              <SlidersHorizontal size={19} />
              <div>
                <span className="label">Policy monitor · 政策监控</span>
                <h2>风险边界</h2>
              </div>
            </div>
            <Control label="单股上限 Single-stock cap" value={singleStockCap} min={20} max={80} onChange={setSingleStockCap} />
            <Control label="现金底线 Cash floor" value={cashFloor} min={0} max={35} onChange={setCashFloor} />
            <div className="policy-alert">
              <Target size={18} />
              <div>
                <strong>{capExcess > 0 ? '需要复核 Review required' : '符合政策 Within policy'}</strong>
                <span>
                  {capExcess > 0
                    ? `若把 ${topHolding.ticker} 降到 ${formatPercent(singleStockCap, 0)}，大约需要从该持仓移出 ${formatCurrency(rebalanceDollars)}。`
                    : '当前单股暴露低于你选择的政策上限。'}
                </span>
              </div>
            </div>
          </article>

          <article className="panel scenario-panel" id="scenario">
            <div className="section-title">
              <ArrowDownRight size={19} />
              <div>
                <span className="label">Scenario simulator · 情景模拟</span>
                <h2>单一持仓下跌影响</h2>
              </div>
            </div>
            <div className="scenario-tabs">
              {scenarios.map((scenario) => (
                <button
                  className={scenario.move === selectedScenario ? 'selected' : ''}
                  key={scenario.move}
                  onClick={() => setSelectedScenario(scenario.move)}
                  type="button"
                >
                  {scenario.move}%
                </button>
              ))}
            </div>
            <div className="scenario-focus">
              <span>组合影响 Portfolio impact</span>
              <strong>{formatPercent(selectedScenarioResult.portfolioImpact, 2)}</strong>
              <small>情景后组合价值 {formatCurrency(selectedScenarioResult.endingValue)}</small>
            </div>
            <table className="scenario-table">
              <thead>
                <tr>
                  <th>{topHolding.ticker} 变动</th>
                  <th>组合损失</th>
                  <th>情景后价值</th>
                </tr>
              </thead>
              <tbody>
                {scenarios.map((scenario) => (
                  <tr key={scenario.move}>
                    <td>{scenario.move}%</td>
                    <td>{formatCurrency(scenario.loss)}</td>
                    <td>{formatCurrency(scenario.endingValue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </article>

          <article className="panel assistant-panel" id="assistant">
            <div className="section-title">
              <Bot size={19} />
              <div>
                <span className="label">Assistant control · 对话控制台</span>
                <h2>下一步你可以怎么跟它交互</h2>
              </div>
            </div>
            <div className="command-box">
              <Send size={18} />
              <span>例如：如果 {topHolding.ticker} 跌 25%，并且我要求单股不超过 35%，组合会怎样？</span>
            </div>
            <div className="prompt-grid">
              <PromptCard title="解释风险" detail="把当前集中度、现金缓冲、政策触发解释成一段中文分析。" />
              <PromptCard title="跑情景" detail={`指定 ${topHolding.ticker} 或组合冲击幅度，生成损失、阈值和行动建议。`} />
              <PromptCard title="生成草案" detail="先产出 tax-aware rebalance plan，不直接交易。" />
            </div>
            <div className="dynamic-map">
              <div>
                <CheckCircle2 size={17} />
                <span>页面内动态：滑杆、情景按钮、健康分、行动队列实时变化。</span>
              </div>
              <div>
                <RefreshCw size={17} />
                <span>账户动态：Codex 通过 Robinhood MCP 更新 cache，页面刷新后读取最新 portfolio、positions 和 quotes。</span>
              </div>
            </div>
          </article>

          <article className="panel action-panel" id="actions">
            <div className="section-title">
              <CircleDollarSign size={19} />
              <div>
                <span className="label">Action queue · 行动队列</span>
                <h2>需要复核的触发项</h2>
              </div>
            </div>
            <ActionItem severity="High" title="单股集中度超限" detail={`${topHolding.ticker} 比当前政策上限高出 ${formatPercent(capExcess, 1)} points。`} />
            <ActionItem severity="Medium" title="需要 tax lot review" detail="在设计减仓规模前，先区分 short-term 和 long-term gains。" />
            <ActionItem severity="Low" title="写入组合政策" detail="保存目标上限、现金底线和行动阈值，之后助手才能监控 drift。" />
          </article>
        </section>
      </main>
    </div>
  );
}

function MetricCard({ label, value, tone }: { label: string; value: string; tone?: 'amber' | 'red' }) {
  return (
    <div className={`metric-card ${tone ?? ''}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Control({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="control-row">
      <span>
        {label}
        <strong>{value}%</strong>
      </span>
      <input min={min} max={max} type="range" value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

function ActionItem({ severity, title, detail }: { severity: string; title: string; detail: string }) {
  return (
    <div className="action-item">
      <span className={`severity ${severity.toLowerCase()}`}>{severity}</span>
      <div>
        <strong>{title}</strong>
        <p>{detail}</p>
      </div>
      <ChevronRight size={17} />
    </div>
  );
}

function PromptCard({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="prompt-card">
      <strong>{title}</strong>
      <span>{detail}</span>
    </div>
  );
}

function formatTimestamp(value: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;

  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(parsed);
}

export default App;
