import GameWrapper from '../../components/GameWrapper';
import CrashGame from '../../components/games/CrashGame';

export default function Crash() {
  return (
    <GameWrapper gameName="crash" title="Crash">
      {(props) => <CrashGame {...props} />}
    </GameWrapper>
  );
}
