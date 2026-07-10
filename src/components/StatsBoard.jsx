import { FaChartPie, FaAward, FaBrain } from 'react-icons/fa';

export default function StatsBoard({ userAnswers, score }) {
  // 1. Calcular precisión (ignorando las preguntas saltadas)
  const answeredQuestions = userAnswers.filter(ans => !ans.isSkipped);
  const accuracy = answeredQuestions.length > 0 
    ? Math.round((score / answeredQuestions.length) * 100) 
    : 0;

  // 2. Determinar Rango/Título dinámico
  let playerTitle = "Aventurero Novato";
  let titleColor = "#bdc3c7";
  
  if (accuracy >= 90) { playerTitle = "Leyenda del Quiz"; titleColor = "#f1c40f"; } // Oro
  else if (accuracy >= 70) { playerTitle = "Maestro del Saber"; titleColor = "#9b59b6"; } // Púrpura
  else if (accuracy >= 50) { playerTitle = "Mente Brillante"; titleColor = "#3498db"; } // Azul

  // 3. Descubrir la Mejor Categoría
  const categoryStats = {};
  
  answeredQuestions.forEach(ans => {
    if (!ans.category) return;
    if (!categoryStats[ans.category]) {
      categoryStats[ans.category] = { total: 0, correct: 0 };
    }
    categoryStats[ans.category].total += 1;
    if (ans.isCorrect) categoryStats[ans.category].correct += 1;
  });

  // Ordenamos para encontrar la categoría con mayor % de acierto
  const sortedCategories = Object.entries(categoryStats).sort((a, b) => {
    const accA = a[1].correct / a[1].total;
    const accB = b[1].correct / b[1].total;
    return accB - accA; // Descendente
  });

  const bestCategory = sortedCategories.length > 0 && sortedCategories[0][1].correct > 0 
    ? sortedCategories[0][0] 
    : "Aún por definir";

  return (
    <div className="stats-board">
      <h3 className="stats-title"><FaChartPie /> Análisis de Rendimiento</h3>
      
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-value">{accuracy}%</span>
          <span className="stat-label">Precisión Total</span>
        </div>
        
        <div className="stat-card title-card">
          <FaAward className="title-icon" style={{ color: titleColor }} />
          <span className="stat-value" style={{ color: titleColor, fontSize: '1rem' }}>{playerTitle}</span>
          <span className="stat-label">Rango Obtenido</span>
        </div>
        
        <div className="stat-card">
          <FaBrain className="title-icon" style={{ color: '#e74c3c' }} />
          <span className="stat-value" style={{ fontSize: '1rem' }}>{bestCategory}</span>
          <span className="stat-label">Mejor Categoría</span>
        </div>
      </div>
    </div>
  );
}