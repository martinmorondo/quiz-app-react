import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUser, FaLayerGroup, FaStar, FaPlay, FaSpinner, FaInfoCircle, FaTimes, FaHeart, FaFire, FaLightbulb, FaClock, FaStepForward, FaTrophy, FaDice } from 'react-icons/fa';

export default function Setup({ onStart }) {
  const [category, setCategory] = useState('any');
  const [difficulty, setDifficulty] = useState('any');
  const [playerName, setPlayerName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showRules, setShowRules] = useState(false);
  
  const [highScore, setHighScore] = useState(0);
  // Estado para el saludo dinámico
  const [greeting, setGreeting] = useState('');

  // EFECTO DE INICIO: Lee récord, nombre guardado y calcula la hora
  useEffect(() => {
    // 1. Cargar Récord
    const savedScore = parseInt(localStorage.getItem('quizHighScore')) || 0;
    setHighScore(savedScore);

    // 2. Cargar nombre guardado
    const savedName = localStorage.getItem('quizPlayerName');
    if (savedName) setPlayerName(savedName);

    // 3. Saludo según la hora
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('¡Buenos días! ☀️');
    else if (hour < 20) setGreeting('¡Buenas tardes! ☕');
    else setGreeting('¡Buenas noches! 🌙');
  }, []);

  const avatarUrl = `https://api.dicebear.com/8.x/bottts/svg?seed=${playerName || 'Guest'}`;

  // Función para guardar el nombre en tiempo real
  const handleNameChange = (e) => {
    const newName = e.target.value;
    setPlayerName(newName);
    localStorage.setItem('quizPlayerName', newName);
  };

  // Generador de apodos aleatorios
  const generateRandomName = () => {
    const adjetivos = ['Ninja', 'Titan', 'Mago', 'Genio', 'Lobo', 'Jefe', 'Maestro'];
    const sustantivos = ['Veloz', 'Pro', 'Cosmico', 'Elite', 'Epico', 'Viral'];
    const randomName = `${adjetivos[Math.floor(Math.random() * adjetivos.length)]}${sustantivos[Math.floor(Math.random() * sustantivos.length)]}${Math.floor(Math.random() * 99)}`;
    
    setPlayerName(randomName);
    localStorage.setItem('quizPlayerName', randomName);
  };

  const handleStart = async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/preguntas.json');
      if (!response.ok) throw new Error("No se pudo cargar la base de datos local.");

      let data = await response.json();

      const categoryMap = {
        "9": "Conocimiento General",
        "18": "Computación",
        "21": "Deportes",
        "11": "Películas",
        "23": "Historia"
      };

      if (category !== 'any') {
        const catName = categoryMap[category];
        data = data.filter(q => q.category === catName);
      }

      if (difficulty !== 'any') {
        data = data.filter(q => q.difficulty === difficulty);
      }

      if (data.length === 0) {
        throw new Error("No hay suficientes preguntas para esta combinación. ¡Prueba otra!");
      }

      data = data.sort(() => 0.5 - Math.random());

      const formattedQuestions = data.map((q) => {
        const questionObj = { question: q.question };
        const answerChoices = [...q.incorrect_answers];
        const correctIndex = Math.floor(Math.random() * 4);
        answerChoices.splice(correctIndex, 0, q.correct_answer);

        questionObj.a = answerChoices[0];
        questionObj.b = answerChoices[1];
        questionObj.c = answerChoices[2];
        questionObj.d = answerChoices[3];

        const letters = ['a', 'b', 'c', 'd'];
        questionObj.correct = letters[correctIndex];

        return questionObj;
      });

      const finalQuestions = formattedQuestions.slice(0, 30);
      const finalName = playerName.trim() !== '' ? playerName : 'Jugador Anónimo';
      
      setTimeout(() => {
        onStart(finalQuestions, finalName, avatarUrl);
      }, 600);

    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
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
      style={{ position: 'relative', overflow: 'hidden' }}
    >
      <button className="info-btn" onClick={() => setShowRules(true)} title="Cómo jugar">
        <FaInfoCircle />
      </button>

      <AnimatePresence>
        {showRules && (
          <motion.div 
            className="rules-modal"
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <button className="close-btn" onClick={() => setShowRules(false)}>
              <FaTimes />
            </button>
            
            <h3>📖 ¿Cómo jugar?</h3>
            <p className="rules-intro">¡Bienvenido al Modo Supervivencia! Tu objetivo es llegar lo más lejos posible antes de perder tus corazones.</p>
            
            <ul className="rules-list">
              <li><FaHeart className="rule-icon text-red" /> <strong>Vidas:</strong> Tienes 3 vidas. Cada error te resta una. Si llegas a 0, se acaba el juego.</li>
              <li><FaFire className="rule-icon text-orange" /> <strong>Rachas:</strong> Responde rápido para ganar más puntos. Acierta 3 seguidas para activar el multiplicador x2.</li>
              <li>
                <strong>Comodines (1 uso por partida):</strong>
                <div className="lifeline-explainer">
                  <span><FaLightbulb className="text-yellow" /> <strong>50/50:</strong> Oculta 2 respuestas falsas.</span>
                  <span><FaClock className="text-green" /> <strong>+10s:</strong> Suma 10 segundos a tu reloj.</span>
                  <span><FaStepForward className="text-blue" /> <strong>Saltar:</strong> Evita la pregunta sin perder vida.</span>
                </div>
              </li>
            </ul>

            <button className="btn rule-start-btn" onClick={() => setShowRules(false)}>
              ¡Entendido!
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div variants={itemVariants} className="profile-section">
        {/* Saludo Dinámico */}
        <h3 className="dynamic-greeting">{greeting}</h3>

        <div className="avatar-wrapper">
          <motion.img 
            key={avatarUrl} 
            initial={{ scale: 0.8, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring' }}
            src={avatarUrl} 
            alt="Avatar" 
            className="player-avatar"
          />
        </div>
        
        <div className="input-group modern-input has-action">
          <FaUser className="input-icon" />
          <input 
            type="text" 
            placeholder="Ingresa tu apodo..." 
            value={playerName}
            onChange={handleNameChange}
            disabled={isLoading}
            maxLength={15}
          />
          {/* Botón de Dado Aleatorio */}
          <button 
            className="dice-btn" 
            onClick={generateRandomName} 
            title="Generar apodo al azar"
            disabled={isLoading}
          >
            <FaDice />
          </button>
        </div>

        {highScore > 0 && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="hall-of-fame-badge"
          >
            <FaTrophy className="text-yellow" />
            <span>Récord Personal: <strong>{highScore} pts</strong></span>
          </motion.div>
        )}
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
          <><FaSpinner className="spinner-icon" /> Preparando...</>
        ) : (
          <><FaPlay /> Empezar Aventura</>
        )}
      </motion.button>
    </motion.div>
  );
}