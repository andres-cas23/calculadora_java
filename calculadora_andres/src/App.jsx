import React, { useState } from 'react';

export default function App() {
  const [firstNumber, setFirstNumber] = useState('');
  const [secondNumber, setSecondNumber] = useState('');
  const [operation, setOperation] = useState('+');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  // Conversión segura de texto a número
  const parseNumber = (value) => {
    const cleaned = String(value).replace(',', '.');
    const parsed = Number(cleaned);
    // Validación explícita de NaN: retorna 0 si el valor no es un número válido
    // Esto previene errores de tipo y comportamientos inesperados en operaciones
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  // Cálculo principal optimizado
  const calculate = () => {
    const num1 = parseNumber(firstNumber);
    const num2 = parseNumber(secondNumber);
    let calculatedResult = 0;

    try {
      // Validación temprana de división por cero antes del switch
      // Esto reduce el anidamiento del código y mejora la legibilidad (principio de guard clauses)
      if (operation === '/' && num2 === 0) {
        alert('No se puede dividir por cero');
        return;
      }

      switch (operation) {
        case '+':
          calculatedResult = num1 + num2;
          break;
        case '-':
          calculatedResult = num1 - num2;
          break;
        case '*':
          calculatedResult = num1 * num2;
          break;
        case '/':
          calculatedResult = num1 / num2;
          break;
        case '^':
          calculatedResult = Math.pow(num1, num2);
          break;
        case '%':
          calculatedResult = num1 % num2;
          break;
        default:
          // El default ahora tiene una acción explícita (logging) en lugar de return silencioso
          // Esto ayuda en debugging y cumple con buenas prácticas de control de flujo
          console.warn('Operación no válida');
          return;
      }

      setResult(calculatedResult);

      // Se usa función callback para acceder al estado previo del historial
      // Esto evita problemas de race condition cuando múltiples actualizaciones ocurren seguidas
      setHistory((prevHistory) => [
        ...prevHistory,
        {
          num1,
          num2,
          operation,
          result: calculatedResult,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (error) {
      // Se accede a error.message en lugar del objeto completo para mejor logging
      console.error('Error en cálculo:', error.message);
      alert('Ocurrió un error al realizar el cálculo');
    }
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 20, maxWidth: 800, margin: '0 auto' }}>
      <h1>Calculadora React Unificada</h1>

      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 20 }}>
        {/* aria-label proporciona descripción accesible para lectores de pantalla
            Esto cumple con estándares WCAG y es requerido por SonarQube */}
        <input
          type="text"
          value={firstNumber}
          onChange={(e) => setFirstNumber(e.target.value)}
          placeholder="Primer número"
          style={{ padding: 8, fontSize: 16 }}
          aria-label="Primer número"
        />

        {/* aria-label para mejorar accesibilidad del selector de operaciones */}
        <select
          value={operation}
          onChange={(e) => setOperation(e.target.value)}
          style={{ padding: 8, fontSize: 16 }}
          aria-label="Operación matemática"
        >
          <option value="+">+</option>
          <option value="-">-</option>
          <option value="*">×</option>
          <option value="/">÷</option>
          <option value="^">^</option>
          <option value="%">%</option>
        </select>

        {/* aria-label para el segundo input numérico */}
        <input
          type="text"
          value={secondNumber}
          onChange={(e) => setSecondNumber(e.target.value)}
          placeholder="Segundo número"
          style={{ padding: 8, fontSize: 16 }}
          aria-label="Segundo número"
        />

        {/* aria-label describe la acción del botón para tecnologías asistivas */}
        <button 
          onClick={calculate} 
          style={{ padding: '8px 20px', fontSize: 16, cursor: 'pointer' }}
          aria-label="Calcular"
        >
          =
        </button>

        <div style={{ minWidth: 120, fontSize: 18, fontWeight: 'bold' }}>
          {result === null ? '' : `Resultado: ${result}`}
        </div>
      </div>

      <hr />

      <h2>Historial</h2>
      <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
        <button onClick={() => setShowHistory(!showHistory)}>
          {showHistory ? 'Ocultar' : 'Mostrar'} Historial
        </button>
        {history.length > 0 && <button onClick={clearHistory}>Limpiar Historial</button>}
      </div>

      {showHistory && (
        <div style={{ marginTop: 10 }}>
          {history.length > 0 ? (
            <div style={{ background: '#f0f0f0', padding: 15, borderRadius: 5 }}>
              {/* Key combina timestamp con índice para garantizar unicidad
                  Esto previene warnings de React y problemas de renderizado cuando
                  dos operaciones se ejecutan en el mismo milisegundo */}
              {history.map((entry, index) => (
                <div
                  key={`${entry.timestamp}-${index}`}
                  style={{ marginBottom: 8, padding: 8, background: 'white', borderRadius: 3 }}
                >
                  <strong>
                    {entry.num1} {entry.operation} {entry.num2} = {entry.result}
                  </strong>
                  <span style={{ marginLeft: 10, fontSize: 12, color: '#666' }}>
                    ({entry.timestamp})
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p>No hay operaciones en el historial</p>
          )}
        </div>
      )}
    </div>
  );
}