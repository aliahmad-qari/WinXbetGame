import GameWrapper from '../../components/GameWrapper';
import DragonTigerGame from '../../components/games/DragonTigerGame';

export default function DragonTiger() {
  return (
    <GameWrapper gameName="dragon-tiger" title="Dragon vs Tiger">
      {(props) => <DragonTigerGame {...props} />}
    </GameWrapper>
  );
}
