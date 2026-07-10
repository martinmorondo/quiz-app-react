import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaHeart, FaRegHeart, FaFire, FaLightbulb, FaClock, FaCheckCircle, FaTimesCircle, FaStar, FaStepForward } from 'react-icons/fa';
import useSound from 'use-sound';

export default function Quiz({ quizData, onFinish, isMuted }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  
  const [currentScore, setCurrentScore] = useState(0);
  const [points, setPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [answersHistory, setAnswersHistory] = useState([]);

  // Comodines
  const [isFiftyFiftyUsed, setIsFiftyFiftyUsed] = useState(false);
  const [hiddenOptions, setHiddenOptions] = useState([]);
  const [isTimePlusUsed, setIsTimePlusUsed] = useState(false);
  const [isSkipUsed, setIsSkipUsed] = useState(false);

  const currentQuestion = quizData[currentIndex];

  const [playPop] = useSound('/sounds/pop.mp3', { volume: 0.5, soundEnabled: !isMuted });
  const [playCorrect] = useSound('/sounds/correct.mp3', { volume: 0.6, soundEnabled: !isMuted });
  const [playWrong] = useSound('/sounds/wrong.mp3', { volume: 0.4, soundEnabled: !isMuted });
  const [playTick, { stop: stopTick }] = useSound('/sounds/tick.mp3', { volume: 0.8, soundEnabled: !isMuted });

  useEffect(() => {
    if (isChecking) return;
    if (timeLeft <= 0) {
      processAnswer(null);
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, isChecking]);

  useEffect(() => {
    if (!isChecking && timeLeft <= 5 && timeLeft > 0) {
      playTick();
    } else {
      stopTick();
    }
    return () => stopTick();
  }, [timeLeft, isChecking, playTick, stopTick]);

  // --- FUNCIONES DE COMODINES ---
  const handleFiftyFifty = () => {
    if (isFiftyFiftyUsed || isChecking) return;
    playPop();
    setIsFiftyFiftyUsed(true);
    const incorrectLetters = ['a', 'b', 'c', 'd'].filter(l => l !== currentQuestion.correct);
    const shuffled = incorrectLetters.sort(() => 0.5 - Math.random());
    setHiddenOptions([shuffled[0], shuffled[1]]);
  };

  const handleTimePlus = () => {
    if (isTimePlusUsed || isChecking) return;
    playPop();
    setIsTimePlusUsed(true);
    setTimeLeft(prev => prev + 10);
  };

  // Saltar Pregunta
  const handleSkip = () => {
    if (isSkipUsed || isChecking) return;
    playPop();
    setIsSkipUsed(true);
    setStreak(0); // Saltar rompe la racha de multiplicador

    // Guardamos en el historial que esta fue omitida
    const answerRecord = {
      question: currentQuestion.question,
      category: currentQuestion.category,
      selectedText: "Pregunta omitida ⏭️",
      correctText: currentQuestion[currentQuestion.correct],
      isCorrect: false,
      pointsEarned: 0,
      isSkipped: true // Bandera especial para la pantalla de Resultados
    };
    
    setAnswersHistory([...answersHistory, answerRecord]);

    // Avanzamos instantáneamente
    if (currentIndex + 1 < quizData.length) {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setTimeLeft(15);
      setHiddenOptions([]);
    } else {
      onFinish(currentScore, [...answersHistory, answerRecord], points);
    }
  };

  // --- LÓGICA DE VALIDACIÓN ---
  const processAnswer = (answer) => {
    setIsChecking(true);
    
    const isCorrect = answer === currentQuestion.correct;
    let earnedPoints = 0;
    let newLives = lives;
    let newScore = currentScore;
    
    if (isCorrect) {
      playCorrect();
      newScore = currentScore + 1;
      setCurrentScore(newScore);
      const basePoints = 1000 + (timeLeft * 100);
      const multiplier = streak >= 2 ? 2 : 1; 
      earnedPoints = basePoints * multiplier;
      setPoints(prev => prev + earnedPoints);
      setStreak(prev => prev + 1);
    } else {
      playWrong();
      setStreak(0);
      newLives = lives - 1;
      setLives(newLives);
    }

    const answerRecord = {
      question: currentQuestion.question,
      category: currentQuestion.category,
      selectedText: answer ? currentQuestion[answer] : "Se acabó el tiempo",
      correctText: currentQuestion[currentQuestion.correct],
      isCorrect,
      pointsEarned: earnedPoints,
      isSkipped: false
    };
    
    setAnswersHistory([...answersHistory, answerRecord]);

    setTimeout(() => {
      if (newLives === 0) {
        onFinish(newScore, [...answersHistory, answerRecord], points + earnedPoints);
        return;
      }
      if (currentIndex + 1 < quizData.length) {
        setCurrentIndex(prev => prev + 1);
        setSelectedAnswer(null);
        setTimeLeft(15);
        setIsChecking(false);
        setHiddenOptions([]);
      } else {
        onFinish(newScore, [...answersHistory, answerRecord], points + earnedPoints);
      }
    }, 1500);
  };

  const progressPercentage = (currentIndex / quizData.length) * 100;

  const getOptionState = (letter) => {
    if (!isChecking) return selectedAnswer === letter ? 'selected' : 'default';
    if (letter === currentQuestion.correct) return 'correct';
    if (letter === selectedAnswer && selectedAnswer !== currentQuestion.correct) return 'incorrect';
    return 'disabled';
  };

  return (
    <div className="setup-card game-card" style={{ padding: '1.5rem' }}>
      
      <div className="game-hud">
        <div className="hud-pill lives-pill">
          {[1, 2, 3].map(num => (
            <motion.span 
              key={num} 
              animate={{ scale: lives >= num ? 1 : 0.8, opacity: lives >= num ? 1 : 0.3 }}
              style={{ color: '#ff4757', display: 'flex' }}
            >
              {lives >= num ? <FaHeart /> : <FaRegHeart />}
            </motion.span>
          ))}
        </div>
        
        <div className="hud-pill score-pill">
          <FaStar style={{ color: '#ffa502' }} /> {points}
        </div>
      </div>

      <div className="action-bar">
        {/* Contenedor con los 3 comodines */}
        <div className="lifelines">
          <button className={`lifeline-btn ${isFiftyFiftyUsed ? 'used' : ''}`} onClick={handleFiftyFifty} disabled={isFiftyFiftyUsed || isChecking}>
            <FaLightbulb /> 50/50
          </button>
          <button className={`lifeline-btn ${isTimePlusUsed ? 'used' : ''}`} onClick={handleTimePlus} disabled={isTimePlusUsed || isChecking}>
            <FaClock /> +10s
          </button>
          <button className={`lifeline-btn ${isSkipUsed ? 'used' : ''}`} onClick={handleSkip} disabled={isSkipUsed || isChecking}>
            <FaStepForward /> Saltar
          </button>
        </div>

        <div className={`timer-pill ${timeLeft <= 5 ? 'danger' : ''}`}>
          {timeLeft}s
        </div>
      </div>

      <div className="progress-container" style={{ margin: '0.5rem 0 1.5rem' }}>
        <div className="progress-bar" style={{ width: `${progressPercentage}%` }}></div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="question-container"
        >
          <div className="question-header-wrapper">
            <span className="question-counter">Pregunta {currentIndex + 1}/{quizData.length}</span>
            <h2 className="modern-question">{currentQuestion.question}</h2>
          </div>

          {streak >= 3 && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="streak-badge">
              <FaFire /> ¡Racha de {streak}! (x2)
            </motion.div>
          )}

          <div className="options-grid">
            {['a', 'b', 'c', 'd'].map((letter) => {
              const isHidden = hiddenOptions.includes(letter);
              const optionState = getOptionState(letter);

              return (
                <motion.button
                  key={letter}
                  whileHover={!isChecking && !isHidden ? { scale: 1.02 } : {}}
                  whileTap={!isChecking && !isHidden ? { scale: 0.98 } : {}}
                  onClick={() => {
                    if (!isChecking) {
                      playPop();
                      setSelectedAnswer(letter);
                    }
                  }}
                  disabled={isChecking || isHidden}
                  className={`option-card ${optionState} ${isHidden ? 'hidden-option' : ''}`}
                >
                  <div className="option-letter">{letter.toUpperCase()}</div>
                  <div className="option-text">{currentQuestion[letter]}</div>
                  
                  {optionState === 'correct' && <FaCheckCircle className="feedback-icon" />}
                  {optionState === 'incorrect' && <FaTimesCircle className="feedback-icon" />}
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      <motion.button 
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="btn start-btn" 
        onClick={() => {
          playPop();
          processAnswer(selectedAnswer);
        }}
        disabled={!selectedAnswer || isChecking} 
        style={{ marginTop: '1.5rem' }}
      >
        Enviar Respuesta
      </motion.button>
    </div>
  );
}