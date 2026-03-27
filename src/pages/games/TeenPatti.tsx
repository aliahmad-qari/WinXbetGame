import GameWrapper from '../../components/GameWrapper';
import TeenPattiGame from '../../components/games/TeenPattiGame';

export default function TeenPatti() {
  return (
    <GameWrapper gameName="teen-patti" title="Teen Patti">
      {(props) => <TeenPattiGame {...props} />}
    </GameWrapper>
  );
}
