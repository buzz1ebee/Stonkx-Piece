import { useState, useCallback, useEffect } from 'react';
import BgScene from './components/BgScene.jsx';
import { IcMarket, IcComm, IcBook } from './components/Icons.jsx';
import MarketView    from './views/MarketView.jsx';
import CommunityView from './views/CommunityView.jsx';
import LogbookView   from './views/LogbookView.jsx';
import Welcome       from './views/Welcome.jsx';
import { STONKS, BOUNTIES } from './data.js';
import { fmtS } from './utils.js';

export default function App() {
  const [entered,     setEntered]     = useState(false);
  const [view,        setView]        = useState('market');
  const [favorites,   setFavorites]   = useState(['MDL','DMI']);
  const [portfolio,   setPortfolio]   = useState({ cash: 100000, holdings: [] });
  const [votes,       setVotes]       = useState({});
  const [bountyState, setBountyState] = useState({});

  const portVal = portfolio.holdings.reduce((a, h) => {
    const s = STONKS.find(x => x.id === h.id);
    return a + (s ? s.price * h.shares : 0);
  }, 0);
  const total = portfolio.cash + portVal;

  const onTrade = useCallback((id, amt, type) => {
    const s = STONKS.find(x => x.id === id);
    if (!s) return;
    const cost = s.price * amt;
    setPortfolio(p => {
      if (type === 'BUY') {
        if (p.cash < cost) return p;
        const h = p.holdings.find(x => x.id === id);
        return {
          cash: p.cash - cost,
          holdings: h
            ? p.holdings.map(x => x.id === id ? { ...x, shares: x.shares + amt } : x)
            : [...p.holdings, { id, shares: amt }],
        };
      } else {
        const h = p.holdings.find(x => x.id === id);
        if (!h || h.shares < amt) return p;
        return {
          cash: p.cash + cost,
          holdings: p.holdings
            .map(x => x.id === id ? { ...x, shares: x.shares - amt } : x)
            .filter(x => x.shares > 0),
        };
      }
    });
    setBountyState(b => ({ ...b, b1: { done: true, claimed: b.b1?.claimed || false } }));
  }, []);

  const onVote = useCallback((id, v) => {
    setVotes(p => ({ ...p, [id]: p[id] === v ? null : v }));
    setBountyState(b => ({ ...b, b2: { done: true, claimed: b.b2?.claimed || false } }));
  }, []);

  const onClaim = useCallback((bid) => {
    const b = BOUNTIES.find(x => x.id === bid);
    if (!b) return;
    setPortfolio(p => ({ ...p, cash: p.cash + b.reward }));
    setBountyState(st => ({ ...st, [bid]: { done: true, claimed: true } }));
  }, []);

  const onFav = useCallback((id) => {
    setFavorites(f => f.includes(id) ? f.filter(x => x !== id) : [...f, id]);
  }, []);

  useEffect(() => {
    setBountyState(b => {
      const n = { ...b };
      if (portfolio.holdings.length >= 3)                                  n.b3 = { done: true, claimed: b.b3?.claimed || false };
      if (portfolio.holdings.some(h => h.shares >= 5))                     n.b4 = { done: true, claimed: b.b4?.claimed || false };
      if (total >= 150000)                                                  n.b5 = { done: true, claimed: b.b5?.claimed || false };
      if (portfolio.cash >= 200000)                                         n.b6 = { done: true, claimed: b.b6?.claimed || false };
      return n;
    });
  }, [portfolio, total]);

  const hasRewards = Object.values(bountyState).some(v => v.done && !v.claimed);

  const navs = [
    { id: 'market',    label: 'Market',    Ic: IcMarket },
    { id: 'community', label: 'Community', Ic: IcComm   },
    { id: 'logbook',   label: 'Logbook',   Ic: IcBook, notif: hasRewards },
  ];

  return (
    <>
      <BgScene/>
      <div className="stage">
        <div className="phone">
          {!entered ? (
            <Welcome onEnter={() => setEntered(true)}/>
          ) : (
            <>
              {/* Header */}
              <div className="hdr">
                <div className="hdr-brand">
                  <div className="hdr-title">Stonkx Piece</div>
                  <div className="hdr-subtitle">GRAND LINE EXCHANGE  ·  LIVE</div>
                </div>
                <div className="hdr-bal-group">
                  <div className="hdr-bal">
                    <div className="hdr-bal-lbl">Cash</div>
                    <div className="hdr-bal-val">{fmtS(portfolio.cash)}</div>
                  </div>
                  <div className="hdr-bal highlight">
                    <div className="hdr-bal-lbl">Total</div>
                    <div className="hdr-bal-val">{fmtS(total)}</div>
                  </div>
                </div>
              </div>

              {/* Main content */}
              <div className="main">
                {view === 'market'    && <MarketView    stonks={STONKS} portfolio={portfolio} onTrade={onTrade} favorites={favorites} onFav={onFav}/>}
                {view === 'community' && <CommunityView stonks={STONKS} votes={votes} onVote={onVote}/>}
                {view === 'logbook'   && <LogbookView   stonks={STONKS} portfolio={portfolio} onTrade={onTrade} favorites={favorites} onFav={onFav} bountyState={bountyState} onClaim={onClaim}/>}
              </div>

              {/* Bottom nav */}
              <div className="bnav">
                {navs.map(({ id, label, Ic, notif }) => (
                  <button key={id} className={`nb${view === id ? ' active' : ''}`} onClick={() => setView(id)}>
                    <Ic/>
                    <span className="nb-lbl">{label}</span>
                    {notif && <span className="nb-dot"/>}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
