import { BERRY } from '../utils.js';

export default function Welcome({ onEnter }) {
  return (
    <div className="welcome">
      <div className="w-jolly">☠️</div>
      <div className="w-title">Stonkx Piece</div>
      <div className="w-divider"/>
      <div className="w-sub">
        Trade legendary pirates. Vote on chapters. Claim your bounty. Become King of the Market.
      </div>
      <div className="w-stats">
        <div className="w-stat">
          <div className="w-sv">150+</div>
          <div className="w-sl">Stonks</div>
        </div>
        <div className="w-stat">
          <div className="w-sv">{BERRY}100k</div>
          <div className="w-sl">Starting</div>
        </div>
        <div className="w-stat">
          <div className="w-sv">Live</div>
          <div className="w-sl">Voting</div>
        </div>
      </div>
      <button className="w-btn" onClick={onEnter}>Set Sail ⚓</button>
    </div>
  );
}
