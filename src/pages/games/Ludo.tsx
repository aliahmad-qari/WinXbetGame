import GameWrapper from '../../components/GameWrapper';
import LudoGame from '../../components/games/LudoGame';

export default function Ludo() {
  return (
    <GameWrapper gameName="Ludo" title="Ludo Color Bet">
      {({ isPlaying, onResult, betAmount, setIsPlaying }) => (
        <LudoGame 
          isPlaying={isPlaying} 
          betAmount={betAmount}
          setIsPlaying={setIsPlaying}
          onWin={(amount) => onResult({ result: 'win', multiplier: 3.8, winAmount: amount })}
          onLoss={() => onResult({ result: 'lose', multiplier: 0, winAmount: 0 })}
        />
      )}
    </GameWrapper>
  );
}
