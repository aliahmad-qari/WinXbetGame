import GameWrapper from '../../components/GameWrapper';
import RouletteGame from '../../components/games/RouletteGame';

export default function Roulette() {
  return (
    <GameWrapper gameName="Roulette" title="Roulette">
      {({ isPlaying, onResult, betAmount, setIsPlaying }) => (
        <RouletteGame 
          isPlaying={isPlaying} 
          betAmount={betAmount}
          setIsPlaying={setIsPlaying}
          onWin={(amount) => onResult({ result: 'win', multiplier: amount / betAmount, winAmount: amount })}
          onLoss={() => onResult({ result: 'lose', multiplier: 0, winAmount: 0 })}
        />
      )}
    </GameWrapper>
  );
}
