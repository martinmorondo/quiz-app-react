import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion'; 
import Setup from './components/Setup';
import Quiz from './components/Quiz';
import Results from './components/Results';
import { FaVolumeUp, FaVolumeMute } from 'react-icons/fa';

function App() {
  const [gameState, setGameState] = useState('setup');
  const [quizData, setQuizData] = useState([]);
  const [userAnswers, setUserAnswers] = useState([]);
  const [score, setScore] = useState(0);
  const [finalPoints, setFinalPoints] = useState(0);
  const [player, setPlayer] = useState({ name: '', avatar: '' });
  
  const [isMuted, setIsMuted] = useState(false);

  // Referencia para el reproductor de música de fondo
  const bgMusicRef = useRef(null);

  // Efecto para controlar la reproducción y el silencio dinámico
  useEffect(() => {
    if (bgMusicRef.current) {
      bgMusicRef.current.volume = 0.15; // Un volumen bajito (15%) para no tapar los efectos

      if (isMuted) {
        bgMusicRef.current.pause();
      } else {
        // Usamos un .catch() porque los navegadores bloquean el "autoplay" 
        // hasta que el usuario hace su primer clic en la pantalla.
        bgMusicRef.current.play().catch(() => {
          console.log("Esperando interacción del usuario para reproducir música...");
        });
      }
    }
  }, [isMuted, gameState]); // Se evalúa cuando silencias o cambias de pantalla

  const startQuiz = (data, name, avatar) => {
    setQuizData(data);
    setPlayer({ name, avatar }); 
    setGameState('playing');
    setScore(0);
    setUserAnswers([]);
    setFinalPoints(0); 

    // Forzamos el play de la música al empezar la aventura (ya hubo interacción de clic)
    if (!isMuted && bgMusicRef.current) {
      bgMusicRef.current.play().catch(() => {});
    }
  };

  const finishQuiz = (finalScore, answers, points) => {
    setScore(finalScore);
    setUserAnswers(answers);
    setFinalPoints(points); 
    setGameState('results');
  };

  const restartQuiz = () => {
    setGameState('setup');
  };

  return (
    <div className="quiz-container">
      
      {/* Elemento de audio invisible que se repetirá en bucle */}
      <audio ref={bgMusicRef} src="/sounds/bg-music.mp3" loop />

      <button 
        className="global-mute-btn" 
        onClick={() => setIsMuted(!isMuted)}
        title={isMuted ? "Activar sonido" : "Silenciar"}
      >
        {isMuted ? <FaVolumeMute color="#e74c3c" /> : <FaVolumeUp color="#2ecc71" />}
      </button>

      <h1>Quiz</h1>
      
      <AnimatePresence mode="wait">
        {gameState === 'setup' && (
          <motion.div key="setup" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -100 }} transition={{ duration: 0.3 }}>
            <Setup onStart={startQuiz} />
          </motion.div>
        )}

        {gameState === 'playing' && (
          <motion.div key="playing" initial={{ opacity: 0, x: 100 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -100 }} transition={{ duration: 0.3 }}>
            <Quiz quizData={quizData} onFinish={finishQuiz} isMuted={isMuted} />
          </motion.div>
        )}

        {gameState === 'results' && (
          <motion.div key="results" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.4, type: 'spring' }}>
            <Results score={score} points={finalPoints} totalQuestions={quizData.length} userAnswers={userAnswers} onRestart={restartQuiz} player={player} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;