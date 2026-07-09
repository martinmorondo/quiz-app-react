import { useState } from 'react';
import { motion } from 'framer-motion';
// NUEVO: Importamos iconos para el menú
import { FaUser, FaLayerGroup, FaStar, FaPlay, FaSpinner } from 'react-icons/fa';

function decodeHTMLEntities(text) {
  const textArea = document.createElement('textarea');
  textArea.innerHTML = text;
  return textArea.value;
}

export default function Setup({ onStart }) {
  const [category, setCategory] = useState('any');
  const [difficulty, setDifficulty] = useState('any');
  const [playerName, setPlayerName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const avatarUrl = `https://api.dicebear.com/8.x/bottts/svg?seed=${playerName || 'Guest'}`;

  const handleStart = async () => {
    setIsLoading(true);
    setError('');

    let apiUrl = 'https://opentdb.com/api.php?amount=30&type=multiple';
    if (category !== 'any') apiUrl += `&category=${category}`;
    if (difficulty !== 'any') apiUrl += `&difficulty=${difficulty}`;

    try {
      const response = await fetch(apiUrl);
      if (!response.ok) {
        if (response.status === 429) throw new Error("Demasiadas peticiones rápidas. Espera unos segundos.");
        throw new Error(`Error de conexión: ${response.status}`);
      }

      const data = await response.json();
      if (!data.results || data.results.length === 0) throw new Error("No se encontraron preguntas.");

      const formattedQuestions = data.results.map((loadedQuestion) => {
        const questionObj = { question: decodeHTMLEntities(loadedQuestion.question) };
        const answerChoices = [...loadedQuestion.incorrect_answers];
        const correctIndex = Math.floor(Math.random() * 4);
        answerChoices.splice(correctIndex, 0, loadedQuestion.correct_answer);

        questionObj.a = decodeHTMLEntities(answerChoices[0]);
        questionObj.b = decodeHTMLEntities(answerChoices[1]);
        questionObj.c = decodeHTMLEntities(answerChoices[2]);
        questionObj.d = decodeHTMLEntities(answerChoices[3]);

        const letters = ['a', 'b', 'c', 'd'];
        questionObj.correct = letters[correctIndex];

        return questionObj;
      });

      const finalName = playerName.trim() !== '' ? playerName : 'Jugador Anónimo';
      onStart(formattedQuestions, finalName, avatarUrl);

    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  // Variantes de animación para que los elementos entren en cascada
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 } // Cada hijo entra con 0.1s de diferencia
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300 } }
  };

  return (
    <motion.div 
      className="setup-card"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      <motion.div variants={itemVariants} className="profile-section">
        <div className="avatar-wrapper">
          <motion.img 
            key={avatarUrl} 
            initial={{ scale: 0.8, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring' }}
            src={avatarUrl} 
            alt="Avatar del jugador" 
            className="player-avatar"
          />
        </div>
        
        <div className="input-group modern-input">
          <FaUser className="input-icon" />
          <input 
            type="text" 
            placeholder="Ingresa tu apodo..." 
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            disabled={isLoading}
            maxLength={15}
          />
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="settings-section">
        <div className="input-group modern-select">
          <FaLayerGroup className="input-icon" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} disabled={isLoading}>
            <option value="any">Cualquier Categoría</option>
            <option value="9">Conocimiento General</option>
            <option value="18">Computación</option>
            <option value="21">Deportes</option>
            <option value="11">Películas</option>
            <option value="23">Historia</option>
          </select>
        </div>
        
        <div className="input-group modern-select">
          <FaStar className="input-icon" />
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} disabled={isLoading}>
            <option value="any">Dificultad Mixta</option>
            <option value="easy">Fácil</option>
            <option value="medium">Media</option>
            <option value="hard">Difícil</option>
          </select>
        </div>
      </motion.div>

      {error && <motion.div variants={itemVariants} className="error-message">⚠️ {error}</motion.div>}

      <motion.button 
        variants={itemVariants}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="btn start-btn" 
        onClick={handleStart} 
        disabled={isLoading}
      >
        {isLoading ? (
          <><FaSpinner className="spinner-icon" /> Preparando juego...</>
        ) : (
          <><FaPlay /> Empezar Aventura</>
        )}
      </motion.button>
    </motion.div>
  );
}