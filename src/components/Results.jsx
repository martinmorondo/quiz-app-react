import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaTrophy, FaMedal, FaStar, FaHistory, FaRedo, FaCheckCircle, FaTimesCircle, FaShareAlt } from 'react-icons/fa';
import StatsBoard from './StatsBoard';

export default function Results({ score, points, totalQuestions, userAnswers, onRestart, player }) { 
  const [highScore, setHighScore] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const savedScore = parseInt(localStorage.getItem('quizHighScore')) || 0;
    
    if (points > savedScore) {
      localStorage.setItem('quizHighScore', points);
      setHighScore(points);
      setIsNewRecord(true);
    } else {
      setHighScore(savedScore);
    }
  }, [points]);

  // Lógica nativa para compartir
  const handleShare = async () => {
    const shareText = `¡Logré ${points} puntos y el rango de "${score} aciertos" en el Quiz Supervivencia! 🏆 ¿Crees que puedes superarme?`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: '¡Mira mi récord!',
          text: shareText,
          url: window.location.href // Comparte el link actual de tu app
        });
      } catch (error) {
        console.log('El usuario canceló o hubo un error al compartir.', error);
      }
    } else {
      // Plan B: Si está en PC y no soporta el menú de compartir nativo, lo copiamos.
      navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.15 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300 } }
  };

  return (
    <motion.div 
      className="setup-card results-card"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      <motion.div variants={itemVariants} className="results-header">
        <div className="avatar-wrapper">
          <img src={player.avatar} alt="Avatar" className="player-avatar" />
        </div>
        <h2 className="results-title">
          {score < totalQuestions && userAnswers.length < totalQuestions 
            ? `¡GAME OVER, ${player.name}! 💀` 
            : `¡Gran trabajo, ${player.name}! 🎉`}
        </h2>
      </motion.div>
      
      <motion.div variants={itemVariants} className="score-showcase">
        <h1 className="huge-points">{points} <span className="pts-label">pts</span></h1>
        <div className="correct-count">
          <FaCheckCircle style={{ color: '#2ecc71' }} /> {score} de {userAnswers.length} correctas
        </div>
      </motion.div>
      
      <motion.div variants={itemVariants} className="record-box">
        {isNewRecord ? (
          <div className="new-record badge">
            <FaTrophy className="icon-pulse" /> ¡NUEVO RÉCORD DE PUNTOS!
          </div>
        ) : (
          <div className="old-record badge">
            <FaMedal /> Mejor histórico: {highScore} pts
          </div>
        )}
      </motion.div>

      <motion.div variants={itemVariants} className="analytics-section" style={{ width: '100%', marginBottom: '1.5rem' }}>
        <StatsBoard userAnswers={userAnswers} score={score} />
      </motion.div>

      <motion.div variants={itemVariants} className="history-section">
        <h3 className="history-title"><FaHistory /> Resumen de la Partida</h3>
        
        <div className="history-container">
          {userAnswers.map((ans, index) => (
            <div 
              key={index} 
              className={`history-card ${ans.isSkipped ? 'skipped' : ans.isCorrect ? 'correct' : 'incorrect'}`}
            >
              <div className="hc-question">
                <span className="hc-number">{index + 1}</span> {ans.question}
              </div>
              
              <div className="hc-answers">
                {ans.isSkipped ? (
                  <>
                    <div className="hc-user-answer" style={{ color: '#f39c12' }}>
                      {ans.selectedText}
                    </div>
                    <div className="hc-correct-answer">
                      <FaCheckCircle /> Era: {ans.correctText}
                    </div>
                  </>
                ) : 
                ans.isCorrect ? (
                  <div className="hc-user-answer text-correct">
                    <FaCheckCircle /> {ans.selectedText} <span className="hc-points">(+{ans.pointsEarned})</span>
                  </div>
                ) : 
                (
                  <>
                    <div className="hc-user-answer text-incorrect">
                      <FaTimesCircle /> Elegiste: {ans.selectedText}
                    </div>
                    <div className="hc-correct-answer">
                      <FaCheckCircle /> Era: {ans.correctText}
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Contenedor para los botones de acción final */}
      <motion.div variants={itemVariants} className="results-actions">
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="btn share-btn" 
          onClick={handleShare} 
        >
          <FaShareAlt /> {copied ? "¡Copiado!" : "Compartir"}
        </motion.button>

        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="btn restart-btn" 
          onClick={onRestart} 
        >
          <FaRedo /> Jugar de Nuevo
        </motion.button>
      </motion.div>

    </motion.div>
  );
}