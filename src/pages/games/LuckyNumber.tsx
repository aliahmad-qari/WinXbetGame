import GameWrapper from '../../components/GameWrapper';
import LuckyNumberGame from '../../components/games/LuckyNumberGame';

export default function LuckyNumber() {
  return (
    <GameWrapper gameName="Lucky Number" title="Lucky Number">
      {({ isPlaying, onResult, betAmount, setIsPlaying }) => (
        <LuckyNumberGame 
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
