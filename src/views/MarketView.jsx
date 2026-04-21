import { useState, useMemo } from 'react';
import { Av, CrewBadge } from '../components/Avatar.jsx';
import { Spark } from '../components/Charts.jsx';
import { IcSearch, IcHeart } from '../components/Icons.jsx';
import Detail from '../components/Detail.jsx';
import { POPULAR } from '../data.js';
import { fmtS } from '../utils.js';

export default function MarketView({ stonks, portfolio, onTrade, favorites, onFav }) {
  const [search, setSearch] = useState('');
  const [tab,    setTab]    = useState('popular');
  const [sel,    setSel]    = useState(null);

  const list = useMemo(() => {
    let s = tab === 'popular'
      ? stonks.filter(x => POPULAR.includes(x.id))
      : tab === 'favs'
        ? stonks.filter(x => favorites.includes(x.id))
        : stonks;
    if (search) {
      s = s.filter(x =>
        x.name.toLowerCase().includes(search.toLowerCase()) ||
        x.id.includes(search.toUpperCase())
      );
    }
    return s;
  }, [stonks, tab, search, favorites]);

  return (
    <div style={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Ticker tape */}
      <div className="ticker">
        <div className="ticker-track">
          {[...stonks, ...stonks].map((s, i) => (
            <div key={i} className="tick">
              <span className="tid">{s.id}</span>
              <span>{fmtS(s.price)}</span>
              <span className={s.change >= 0 ? 't-up' : 't-dn'}>
                {s.change >= 0 ? '▲' : '▼'}{Math.abs(s.pct).toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="scrollable">
        <div className="main-pad">
          <div>
            <div className="view-title">Grand Line Market</div>
            <div className="view-sub">Trade stonks of the world's most wanted pirates.</div>
          </div>

          <div className="searchbar">
            <IcSearch/>
            <input
              placeholder="Search by name or ticker…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="tabbar">
            {[['popular','⭐ Popular'],['all','All'],['favs','♥ Favorites']].map(([v, l]) => (
              <button key={v} className={tab === v ? 'on' : ''} onClick={() => setTab(v)}>{l}</button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {list.map(s => {
              const owned = portfolio.holdings.find(h => h.id === s.id)?.shares || 0;
              const isPos = s.change >= 0;
              const isFav = favorites.includes(s.id);
              return (
                <div key={s.id} className="srow" onClick={() => setSel(s)}>
                  <Av stonk={s} size={40} owned={owned}/>
                  <div className="srow-info">
                    <div className="srow-name">{s.name}</div>
                    <div className="srow-meta">
                      <span className="srow-id">{s.id}</span>
                      <CrewBadge crew={s.crew}/>
                      {s.fruit && <span style={{ fontSize: 8, color: 'var(--t3)' }}>🍎</span>}
                    </div>
                  </div>
                  <Spark data={s.h} color={isPos ? '#22C55E' : '#F43F5E'}/>
                  <div className="srow-right">
                    <div className="srow-price">{fmtS(s.price)}</div>
                    <div className={`srow-chg ${isPos ? 'up' : 'dn'}`}>
                      {isPos ? '▲' : '▼'}{Math.abs(s.pct).toFixed(2)}%
                    </div>
                  </div>
                  <button
                    className={`fav${isFav ? ' on' : ''}`}
                    onClick={e => { e.stopPropagation(); onFav(s.id); }}
                  >
                    <IcHeart filled={isFav}/>
                  </button>
                </div>
              );
            })}
            {list.length === 0 && <div className="empty">No characters found.</div>}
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
