import GameWrapper from '../../components/GameWrapper';
import MinesGame from '../../components/games/MinesGame';

export default function Mines() {
  return (
    <GameWrapper gameName="mines" title="Mines Hunter">
      {(props) => <MinesGame {...props} />}
    </GameWrapper>
  );
}
