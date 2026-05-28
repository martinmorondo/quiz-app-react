import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaHeart, FaRegHeart, FaFire, FaLightbulb, FaClock, FaCheckCircle, FaTimesCircle, FaStar } from 'react-icons/fa';

export default function Quiz({ quizData, onFinish }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  
  const [currentScore, setCurrentScore] = useState(0);
  const [points, setPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [answersHistory, setAnswersHistory] = useState([]);

  const [isFiftyFiftyUsed, setIsFiftyFiftyUsed] = useState(false);
  const [hiddenOptions, setHiddenOptions] = useState([]);
  const [isTimePlusUsed, setIsTimePlusUsed] = useState(false);

  const currentQuestion = quizData[currentIndex];

  useEffect(() => {
    if (isChecking) return;
    if (timeLeft <= 0) {
      processAnswer(null);
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, isChecking]);

  const handleFiftyFifty = () => {
    if (isFiftyFiftyUsed || isChecking) return;
    setIsFiftyFiftyUsed(true);
    const incorrectLetters = ['a', 'b', 'c', 'd'].filter(l => l !== currentQuestion.correct);
    const shuffled = incorrectLetters.sort(() => 0.5 - Math.random());
    setHiddenOptions([shuffled[0], shuffled[1]]);
  };

  const handleTimePlus = () => {
    if (isTimePlusUsed || isChecking) return;
    setIsTimePlusUsed(true);
    setTimeLeft(prev => prev + 10);
  };

  const processAnswer = (answer) => {
    setIsChecking(true);
    
    const isCorrect = answer === currentQuestion.correct;
    let earnedPoints = 0;
    let newLives = lives;
    let newScore = currentScore;
    
    if (isCorrect) {
      newScore = currentScore + 1;
      setCurrentScore(newScore);
      const basePoints = 1000 + (timeLeft * 100);
      const multiplier = streak >= 2 ? 2 : 1; 
      earnedPoints = basePoints * multiplier;
      setPoints(prev => prev + earnedPoints);
      setStreak(prev => prev + 1);
    } else {
      setStreak(0);
      newLives = lives - 1;
      setLives(newLives);
    }

    const answerRecord = {
      question: currentQuestion.question,
      selectedText: answer ? currentQuestion[answer] : "Se acabó el tiempo",
      correctText: currentQuestion[currentQuestion.correct],
      isCorrect,
      pointsEarned: earnedPoints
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

  // Lógica para determinar el estilo de cada tarjeta de opción
  const getOptionState = (letter) => {
    if (!isChecking) return selectedAnswer === letter ? 'selected' : 'default';
    if (letter === currentQuestion.correct) return 'correct';
    if (letter === selectedAnswer && selectedAnswer !== currentQuestion.correct) return 'incorrect';
    return 'disabled';
  };

  return (
    // Reutilizamos la clase setup-card para mantener el efecto de cristal unificado
    <div className="setup-card game-card" style={{ padding: '1.5rem' }}>
      
      {/* --- HUD: ESTADÍSTICAS SUPERIORES --- */}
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

      {/* --- PANEL DE COMODINES Y TIEMPO --- */}
      <div className="action-bar">
        <div className="lifelines">
          <button className={`lifeline-btn ${isFiftyFiftyUsed ? 'used' : ''}`} onClick={handleFiftyFifty} disabled={isFiftyFiftyUsed || isChecking}>
            <FaLightbulb /> 50/50
          </button>
          <button className={`lifeline-btn ${isTimePlusUsed ? 'used' : ''}`} onClick={handleTimePlus} disabled={isTimePlusUsed || isChecking}>
            <FaClock /> +10s
          </button>
        </div>

        <div className={`timer-pill ${timeLeft <= 5 ? 'danger' : ''}`}>
          {timeLeft}s
        </div>
      </div>

      <div className="progress-container" style={{ margin: '0.5rem 0 1.5rem' }}>
        <div className="progress-bar" style={{ width: `${progressPercentage}%` }}></div>
      </div>

      {/* --- PREGUNTA Y OPCIONES (ANIMADAS) --- */}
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

          {/* Tarjetas de opciones en lugar de radio buttons */}
          <div className="options-grid">
            {['a', 'b', 'c', 'd'].map((letter) => {
              const isHidden = hiddenOptions.includes(letter);
              const optionState = getOptionState(letter);

              return (
                <motion.button
                  key={letter}
                  whileHover={!isChecking && !isHidden ? { scale: 1.02 } : {}}
                  whileTap={!isChecking && !isHidden ? { scale: 0.98 } : {}}
                  onClick={() => !isChecking && setSelectedAnswer(letter)}
                  disabled={isChecking || isHidden}
                  className={`option-card ${optionState} ${isHidden ? 'hidden-option' : ''}`}
                >
                  <div className="option-letter">{letter.toUpperCase()}</div>
                  <div className="option-text">{currentQuestion[letter]}</div>
                  
                  {/* Iconos de feedback que solo aparecen al enviar la respuesta */}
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
        onClick={() => processAnswer(selectedAnswer)}
        disabled={!selectedAnswer || isChecking} 
        style={{ marginTop: '1.5rem' }}
      >
        Enviar Respuesta
      </motion.button>
    </div>
  );
}