import GameWrapper from '../../components/GameWrapper';
import AviatorGame from '../../components/games/AviatorGame';

export default function Aviator() {
  return (
    <GameWrapper gameName="aviator" title="Aviator Run">
      {(props) => <AviatorGame {...props} />}
    </GameWrapper>
  );
}
