import { useState } from 'react';
import { Av, CrewBadge } from './Avatar.jsx';
import { AreaChart } from './Charts.jsx';
import { IcHeart, IcX } from './Icons.jsx';
import { REPORTS } from '../data.js';
import { fmt, fmtS } from '../utils.js';

export default function Detail({ stonk, portfolio, onTrade, onClose, onFav, isFav }) {
  const [ba, setBa] = useState(0);
  const [sa, setSa] = useState(0);

  const held    = portfolio.holdings.find(h => h.id === stonk.id)?.shares || 0;
  const maxBuy  = Math.min(Math.floor(portfolio.cash / stonk.price), 10 - held);
  const isPos   = stonk.change >= 0;
  const cc      = isPos ? '#22C55E' : '#F43F5E';

  const doTrade = (amt, type) => {
    onTrade(stonk.id, amt, type);
    if (type === 'BUY') setBa(0); else setSa(0);
  };

  const report = REPORTS[stonk.id]
    || `${stonk.name} (${stonk.crew}) shows ${isPos ? 'bullish' : 'bearish'} momentum. Community sentiment ${isPos ? 'positive' : 'cautious'}. Monitor chapter releases for volatility triggers.`;

  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet" onClick={e => e.stopPropagation()}>
        <div className="handle"/>

        <div className="sheet-head">
          <Av stonk={stonk} size={46} owned={held}/>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 15, color: 'var(--t1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {stonk.name}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
              <span style={{ fontFamily: 'var(--fp)', fontSize: 9, color: 'var(--t3)', letterSpacing: '.05em' }}>{stonk.id}</span>
              <CrewBadge crew={stonk.crew}/>
              {stonk.fruit && <span style={{ fontSize: 8, color: 'var(--t3)', fontStyle: 'italic' }}>🍎 {stonk.fruit}</span>}
            </div>
          </div>
          <button className={`fav${isFav ? ' on' : ''}`} onClick={onFav}>
            <IcHeart filled={isFav}/>
          </button>
          <button className="close-x" onClick={onClose}><IcX/></button>
        </div>

        <div className="sheet-pad">
          {/* Price + chart */}
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 8 }}>
              <span style={{ fontFamily: 'var(--fp)', fontSize: 24, fontWeight: 700, color: 'var(--t1)' }}>{fmt(stonk.price)}</span>
              <span style={{ fontFamily: 'var(--fp)', fontSize: 12, fontWeight: 700, color: cc }}>
                {isPos ? '▲' : '▼'} {fmt(Math.abs(stonk.change))} ({Math.abs(stonk.pct).toFixed(2)}%)
              </span>
            </div>
            <AreaChart data={stonk.h} color={cc} h={76}/>
          </div>

          {/* Stats */}
          <div className="stats-row">
            <div className="stat-chip">
              <div className="stat-lbl">Holding</div>
              <div className="stat-val">{held} shares</div>
            </div>
            <div className="stat-chip">
              <div className="stat-lbl">Value</div>
              <div className="stat-val">{fmtS(held * stonk.price)}</div>
            </div>
            <div className="stat-chip">
              <div className="stat-lbl">Cash</div>
              <div className="stat-val">{fmtS(portfolio.cash)}</div>
            </div>
          </div>

          {/* Trade */}
          <div className="trade-row">
            <div className="trade-box">
              <div className="trade-lbl">Buy · max {maxBuy}</div>
              <div className="trade-ctrl">
                <button className="adj" disabled={ba <= 0}     onClick={() => setBa(v => Math.max(0, v - 1))}>−</button>
                <span className="adj-count">{ba}</span>
                <button className="adj" disabled={ba >= maxBuy} onClick={() => setBa(v => Math.min(maxBuy, v + 1))}>+</button>
                <button className="exec buy-btn" disabled={ba === 0} onClick={() => doTrade(ba, 'BUY')}>BUY</button>
              </div>
            </div>
            <div className="trade-box">
              <div className="trade-lbl">Sell · have {held}</div>
              <div className="trade-ctrl">
                <button className="adj" disabled={sa <= 0}    onClick={() => setSa(v => Math.max(0, v - 1))}>−</button>
                <span className="adj-count">{sa}</span>
                <button className="adj" disabled={sa >= held} onClick={() => setSa(v => Math.min(held, v + 1))}>+</button>
                <button className="exec sel-btn" disabled={sa === 0 || held === 0} onClick={() => doTrade(sa, 'SELL')}>SELL</button>
              </div>
            </div>
          </div>

          {/* Analyst report */}
          <div>
            <div className="report-head">🏴‍☠️ Fandom Analyst Report</div>
            <div className="report">{report}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
