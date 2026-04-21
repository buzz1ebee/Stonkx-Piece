import { LEADERBOARD, POPULAR } from '../data.js';
import { Av } from '../components/Avatar.jsx';
import { fmt } from '../utils.js';

const VOTABLE_IDS = POPULAR.slice(0, 5);

const VOTE_OPTS = [
  { v: -6, l: 'Bearish', cls: 'bear-s' },
  { v:  1, l: 'Steady',  cls: 'neu-s'  },
  { v:  8, l: 'Bullish', cls: 'bull-s' },
];
const RANK_CLASSES = ['r1','r2','r3','rn','rn'];

export default function CommunityView({ stonks, votes, onVote }) {
  const votable = stonks.filter(s => VOTABLE_IDS.includes(s.id));
  const ranked  = [...LEADERBOARD].sort((a, b) => b.cur - a.cur);

  return (
    <div className="scrollable">
      <div className="main-pad">
        <div>
          <div className="view-title">Community Hub</div>
          <div className="view-sub">Vote to influence next chapter's market prices.</div>
        </div>

        {/* Chapter card */}
        <div className="chapter-card">
          <div className="chapter-label">☆ Latest Chapter</div>
          <div className="chapter-text">
            The Cross Guild's influence rises as bounties on Marines shake the Grand Line. Straw Hats depart Egghead Island toward Elbaf. Ancient secrets near revelation — pirate stocks surging!
          </div>
        </div>

        {/* Live Voting */}
        <div>
          <div className="sec-head">⚡ Live Voting</div>
          {votable.map(s => {
            const mv = votes[s.id];
            return (
              <div key={s.id} className="vote-card">
                <div className="vote-char">
                  <Av stonk={s} size={34}/>
                  <div>
                    <div className="vote-char-name">{s.name}</div>
                    <div className="vote-char-crew">{s.crew}</div>
                  </div>
                </div>
                <div className="vote-opts">
                  {VOTE_OPTS.map(o => (
                    <div
                      key={o.v}
                      className={`vopt${mv === o.v ? ' ' + o.cls : ''}`}
                      onClick={() => onVote(s.id, o.v)}
                    >
                      <div className="vl">{o.l}</div>
                      <div className="vv">{o.v > 0 ? '+' : ''}{o.v}%</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Leaderboard */}
        <div>
          <div className="sec-head">🏆 Top Traders</div>
          {ranked.slice(0, 5).map((t, i) => {
            const g = (t.cur - t.init) / t.init * 100;
            return (
              <div key={t.u} className="leader-row">
                <div className={`rank ${RANK_CLASSES[i]}`}>{i + 1}</div>
                <div style={{ flex: 1 }}>
                  <div className="leader-name">{t.u}</div>
                  <div className="leader-sub">{fmt(t.cur)}</div>
                </div>
                <div className={`leader-pct ${g >= 0 ? 'up' : 'dn'}`}>
                  {g >= 0 ? '+' : ''}{g.toFixed(1)}%
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
