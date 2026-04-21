import { useState } from 'react';
import { Av } from '../components/Avatar.jsx';
import Detail from '../components/Detail.jsx';
import { BOUNTIES } from '../data.js';
import { fmt } from '../utils.js';

export default function LogbookView({ stonks, portfolio, onTrade, favorites, onFav, bountyState, onClaim }) {
  const [sel, setSel] = useState(null);

  const owned = portfolio.holdings.map(h => {
    const s = stonks.find(x => x.id === h.id);
    return s ? { ...s, shares: h.shares } : null;
  }).filter(Boolean);

  const portVal = owned.reduce((a, s) => a + s.price * s.shares, 0);
  const total   = portfolio.cash + portVal;

  return (
    <div style={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="scrollable">
        <div className="main-pad">
          <div>
            <div className="view-title">Logbook</div>
            <div className="view-sub">Your treasure and active bounty missions.</div>
          </div>

          {/* Portfolio banner */}
          <div className="portfolio-banner">
            <div>
              <div className="pb-label">Total Assets</div>
              <div className="pb-val">{fmt(total)}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="pb-label">Cash</div>
              <div className="pb-val">{fmt(portfolio.cash)}</div>
            </div>
          </div>

          {/* Holdings */}
          <div>
            <div className="sec-head">💰 My Treasure</div>
            {owned.length === 0
              ? <div className="empty">Your chest is empty. Visit the Market!</div>
              : owned.map(s => (
                  <div key={s.id} className="hold-row" onClick={() => setSel(s)}>
                    <Av stonk={s} size={36}/>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--t1)' }}>{s.name}</div>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 2 }}>
                        <span className="hold-shares">{s.shares} shares</span>
                        <span style={{ fontFamily: 'var(--fp)', fontSize: 10, color: 'var(--t2)' }}>
                          {fmt(s.price * s.shares)}
                        </span>
                      </div>
                    </div>
                    <div className={`srow-chg ${s.change >= 0 ? 'up' : 'dn'}`} style={{ fontSize: 11 }}>
                      {s.change >= 0 ? '▲' : '▼'}{Math.abs(s.pct).toFixed(2)}%
                    </div>
                  </div>
                ))
            }
          </div>

          {/* Bounties */}
          <div>
            <div className="sec-head">📜 Bounty Missions</div>
            {BOUNTIES.map(b => {
              const st    = bountyState[b.id] || { done: false, claimed: false };
              const ready = st.done && !st.claimed;
              return (
                <div key={b.id} className={`bounty-row${ready ? ' claimable' : ''}`}>
                  <div className="bounty-icon">{b.icon}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="bounty-title">{b.title}</div>
                    <div className="bounty-desc">{b.desc}</div>
                  </div>
                  {ready
                    ? <button className="claim-btn" onClick={() => onClaim(b.id)}>Claim {fmt(b.reward)}</button>
                    : st.claimed
                      ? <span className="bounty-done">✓ Claimed</span>
                      : <span className="bounty-reward">{fmt(b.reward)}</span>
                  }
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {sel && (
        <Detail
          stonk={sel}
          portfolio={portfolio}
          onTrade={onTrade}
          onClose={() => setSel(null)}
          onFav={() => onFav(sel.id)}
          isFav={favorites.includes(sel.id)}
        />
      )}
    </div>
  );
}
