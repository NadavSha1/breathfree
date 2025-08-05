import React from 'react';

const ConfettiPiece = ({ id }) => (
    <div className={`confetti-piece confetti-piece-${id}`}></div>
);

export default function Confetti() {
    const confettiCount = 50; // Number of confetti pieces
    return (
        <>
            <style>
                {`
                    .confetti-container {
                        position: absolute;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        overflow: hidden;
                        pointer-events: none;
                        z-index: 5;
                    }

                    .confetti-piece {
                        position: absolute;
                        width: 10px;
                        height: 10px;
                        background: #ffd300;
                        top: -20px;
                        opacity: 0;
                        animation: drop 4s ease-in-out forwards;
                    }

                    @keyframes drop {
                        0% {
                            transform: translateY(0) rotateZ(0deg);
                            opacity: 1;
                        }
                        100% {
                            transform: translateY(120vh) rotateZ(720deg);
                            opacity: 0;
                        }
                    }

                    .confetti-piece-0 { left: 5%; animation-delay: 0.1s; background: #ff5733; }
                    .confetti-piece-1 { left: 10%; animation-delay: 0.8s; background: #33ff57; }
                    .confetti-piece-2 { left: 15%; animation-delay: 1.5s; background: #3357ff; }
                    .confetti-piece-3 { left: 20%; animation-delay: 2.2s; background: #ff33a1; }
                    .confetti-piece-4 { left: 25%; animation-delay: 2.9s; background: #a133ff; }
                    .confetti-piece-5 { left: 30%; animation-delay: 3.6s; background: #33fff3; }
                    .confetti-piece-6 { left: 35%; animation-delay: 0.5s; background: #f3ff33; }
                    .confetti-piece-7 { left: 40%; animation-delay: 1.2s; background: #ff9433; }
                    .confetti-piece-8 { left: 45%; animation-delay: 1.9s; background: #d433ff; }
                    .confetti-piece-9 { left: 50%; animation-delay: 2.6s; background: #33ff8a; }
                    .confetti-piece-10 { left: 55%; animation-delay: 3.3s; background: #ff5733; }
                    .confetti-piece-11 { left: 60%; animation-delay: 0.3s; background: #33ff57; }
                    .confetti-piece-12 { left: 70%; animation-delay: 1s; background: #3357ff; }
                    .confetti-piece-13 { left: 80%; animation-delay: 2s; background: #ff33a1; }
                    .confetti-piece-14 { left: 90%; animation-delay: 3s; background: #a133ff; }
                `}
            </style>
            <div className="confetti-container">
                {Array.from({ length: confettiCount }).map((_, index) => (
                    <ConfettiPiece key={index} id={index % 15} />
                ))}
            </div>
        </>
    );
}