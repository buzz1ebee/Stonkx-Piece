
import React from 'react';

interface WelcomeScreenProps {
  onEnter: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onEnter }) => {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center bg-sea-deep text-parchment-light p-4"
    >
      <div className="text-center space-y-6 max-w-2xl animate-fade-in">
        <h1 className="text-4xl md:text-6xl font-black font-serif">
          Welcome, Future King of the Pirates!
        </h1>
        <p className="text-lg md:text-xl text-parchment-light/90 font-sans">
          Your adventure on the high seas of finance begins now. Chart your course, trade legendary characters, and claim your treasure in the One Piece Stonkx Market.
        </p>
        <button
          onClick={onEnter}
          className="px-8 py-4 bg-gold-coin text-ink-brown text-xl font-bold rounded-lg shadow-lg hover:bg-parchment-dark transition-all duration-300 ease-in-out transform hover:scale-105"
        >
          Set Sail!
        </button>
      </div>
      
      <div className="absolute bottom-4 text-xs text-parchment-light/50 font-sans">
        All rights reserved. One Piece is a property of Eiichiro Oda. This is a fan-made project.
      </div>
    </div>
  );
};

export default WelcomeScreen;