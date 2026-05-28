import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion'; // NUEVAS IMPORTACIONES
import Setup from './components/Setup';
import Quiz from './components/Quiz';
import Results from './components/Results';

function App() {
  const [gameState, setGameState] = useState('setup');
  const [quizData, setQuizData] = useState([]);
  const [userAnswers, setUserAnswers] = useState([]);
  const [score, setScore] = useState(0);
  const [finalPoints, setFinalPoints] = useState(0);
  const [player, setPlayer] = useState({ name: '', avatar: '' });

  const startQuiz = (data, name, avatar) => {
    setQuizData(data);
    setPlayer({ name, avatar }); 
    setGameState('playing');
    setScore(0);
    setUserAnswers([]);
    setFinalPoints(0); 
  };

  const finishQuiz = (finalScore, answers, points) => {
    setScore(finalScore);
    setUserAnswers(answers);
    setFinalPoints(points); // NUEVO
    setGameState('results');
  };

  const restartQuiz = () => {
    setGameState('setup');
  };

  return (
    <div className="quiz-container">
      <h1>Quiz</h1>
      
      {/* AnimatePresence maneja las animaciones al montar y desmontar */}
      <AnimatePresence mode="wait">
        
        {gameState === 'setup' && (
          <motion.div
            key="setup"
            initial={{ opacity: 0, y: 20 }}       // Como arranca (invisible y un poco abajo)
            animate={{ opacity: 1, y: 0 }}        // Como se queda (visible y en su lugar)
            exit={{ opacity: 0, x: -100 }}        // Como se va (invisible y hacia la izquierda)
            transition={{ duration: 0.3 }}
          >
            <Setup onStart={startQuiz} />
          </motion.div>
        )}

        {gameState === 'playing' && (
          <motion.div
            key="playing"
            initial={{ opacity: 0, x: 100 }}      // Entra desde la derecha
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}        // Se va por la izquierda
            transition={{ duration: 0.3 }}
          >
            <Quiz quizData={quizData} onFinish={finishQuiz} />
          </motion.div>
        )}

        {gameState === 'results' && (
          <motion.div
            key="results"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.4, type: 'spring' }}
          >
            <Results 
              score={score} 
              points={finalPoints} 
              totalQuestions={quizData.length} 
              userAnswers={userAnswers} 
              onRestart={restartQuiz} 
              player={player} 
            />
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}

export default App;