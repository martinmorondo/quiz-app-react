import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaTrophy, FaMedal, FaStar, FaHistory, FaRedo, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';

export default function Results({ score, points, totalQuestions, userAnswers, onRestart, player }) { 
  const [highScore, setHighScore] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);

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

  // Animaciones en cascada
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
      
      {/* Cabecera con Avatar y Mensaje */}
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
      
      {/* Puntuación Principal */}
      <motion.div variants={itemVariants} className="score-showcase">
        <h1 className="huge-points">{points} <span className="pts-label">pts</span></h1>
        <div className="correct-count">
          <FaCheckCircle style={{ color: '#2ecc71' }} /> {score} de {userAnswers.length} correctas
        </div>
      </motion.div>
      
      {/* Récord Histórico */}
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

      {/* Historial Detallado */}
      <motion.div variants={itemVariants} className="history-section">
        <h3 className="history-title"><FaHistory /> Resumen de la Partida</h3>
        
        <div className="history-container">
          {userAnswers.map((ans, index) => (
            <div 
              key={index} 
              // NUEVA LÓGICA DE CLASES: Agregamos 'skipped' si usó el comodín
              className={`history-card ${ans.isSkipped ? 'skipped' : ans.isCorrect ? 'correct' : 'incorrect'}`}
            >
              <div className="hc-question">
                <span className="hc-number">{index + 1}</span> {ans.question}
              </div>
              
              <div className="hc-answers">
                {/* SI FUE SALTADA */}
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
                /* SI ES CORRECTA */
                ans.isCorrect ? (
                  <div className="hc-user-answer text-correct">
                    <FaCheckCircle /> {ans.selectedText} <span className="hc-points">(+{ans.pointsEarned})</span>
                  </div>
                ) : 
                /* SI ES INCORRECTA */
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

      {/* Botón de Reinicio */}
      <motion.button 
        variants={itemVariants}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="btn restart-btn" 
        onClick={onRestart} 
      >
        <FaRedo /> Jugar de Nuevo
      </motion.button>

    </motion.div>
  );
}