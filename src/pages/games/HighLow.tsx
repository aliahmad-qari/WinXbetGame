import GameWrapper from '../../components/GameWrapper';
import HighLowGame from '../../components/games/HighLowGame';

export default function HighLow() {
  return (
    <GameWrapper gameName="High/Low" title="High/Low">
      {({ isPlaying, onResult, betAmount, setIsPlaying }) => (
        <HighLowGame 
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
