import { useState, useCallback } from 'react';
import HomePage from './pages/HomePage';
import LoadingPage from './pages/LoadingPage';
import ResultPage from './pages/ResultPage';
import { calculateNumerology } from './utils/numerology';
import type { NumerologyResult } from './utils/numerology';
import './index.css';

type Page = 'home' | 'loading' | 'result';

function App() {
  const [page, setPage] = useState<Page>('home');
  const [result, setResult] = useState<NumerologyResult | null>(null);

  const handleSubmit = useCallback((year: number, month: number, day: number) => {
    setResult(calculateNumerology(year, month, day));
    setPage('loading');
  }, []);

  const handleLoadingComplete = useCallback(() => {
    setPage('result');
  }, []);

  const handleReset = useCallback(() => {
    setResult(null);
    setPage('home');
  }, []);

  return (
    <>
      {page === 'home' && <HomePage onSubmit={handleSubmit} />}
      {page === 'loading' && <LoadingPage onComplete={handleLoadingComplete} />}
      {page === 'result' && result && <ResultPage result={result} onReset={handleReset} />}
    </>
  );
}

export default App;
