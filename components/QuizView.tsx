
import React, { useState, useMemo } from 'react';
import { Flashcard, QuizQuestion } from '../types';
import { GEORGIAN_STRINGS } from '../constants';

const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

const generateQuiz = (flashcards: Flashcard[]): QuizQuestion[] => {
  if (flashcards.length < 4) return [];

  return shuffleArray(flashcards).map((card, index, allCards) => {
    const correctAnswer = card.answer;
    const otherAnswers = allCards
      .filter((_, i) => i !== index)
      .map(c => c.answer);
    
    const distractors = shuffleArray(otherAnswers).slice(0, 3);
    const options = shuffleArray([correctAnswer, ...distractors]);
    
    return {
      question: card.question,
      options,
      correctAnswer,
    };
  });
};

const QuizGenerator: React.FC<{ flashcards: Flashcard[], onStart: () => void }> = ({ flashcards, onStart }) => {
  const canStart = flashcards.length >= 4;
  return (
    <div className="bg-gray-800/50 p-8 rounded-lg text-center shadow-xl">
      <h2 className="text-3xl font-bold mb-4 text-purple-300">{GEORGIAN_STRINGS.quizTitle}</h2>
      <p className="text-gray-400 mb-6">
        {canStart ? GEORGIAN_STRINGS.quizInstructions(flashcards.length) : GEORGIAN_STRINGS.notEnoughFlashcards}
      </p>
      <button 
        onClick={onStart} 
        disabled={!canStart} 
        className="px-8 py-3 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors text-lg font-semibold"
      >
        {GEORGIAN_STRINGS.startQuiz}
      </button>
    </div>
  );
};

const QuizInProgress: React.FC<{ questions: QuizQuestion[], onFinish: (score: number) => void }> = ({ questions, onFinish }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [isAnswered, setIsAnswered] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];

  const handleAnswerSelect = (answer: string) => {
    if (isAnswered) return;
    setSelectedAnswer(answer);
  };
  
  const handleSubmit = () => {
    if (!selectedAnswer) return;
    setIsAnswered(true);
    if (selectedAnswer === currentQuestion.correctAnswer) {
      setScore(s => s + 1);
    }
  };

  const handleNext = () => {
    setIsAnswered(false);
    setSelectedAnswer(null);
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(i => i + 1);
    } else {
      onFinish(score);
    }
  };

  return (
    <div className="bg-gray-800/50 p-8 rounded-lg shadow-xl w-full max-w-2xl mx-auto">
      <div className="mb-6">
        <p className="text-sm text-gray-400">კითხვა {currentQuestionIndex + 1} / {questions.length}</p>
        <h3 className="text-2xl font-semibold mt-2">{currentQuestion.question}</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {currentQuestion.options.map(option => {
          const isCorrect = option === currentQuestion.correctAnswer;
          const isSelected = option === selectedAnswer;
          let buttonClass = 'bg-gray-700 hover:bg-purple-800';
          if (isAnswered) {
            if (isCorrect) buttonClass = 'bg-green-600';
            else if (isSelected) buttonClass = 'bg-red-600';
            else buttonClass = 'bg-gray-700 opacity-50';
          } else if (isSelected) {
            buttonClass = 'bg-purple-700 ring-2 ring-purple-400';
          }
          return (
            <button key={option} onClick={() => handleAnswerSelect(option)} className={`p-4 rounded-md text-left transition-all duration-200 ${buttonClass}`}>
              {option}
            </button>
          );
        })}
      </div>
      <div className="flex justify-end">
        {!isAnswered ? (
          <button onClick={handleSubmit} disabled={!selectedAnswer} className="px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed">
            {GEORGIAN_STRINGS.submitAnswer}
          </button>
        ) : (
          <button onClick={handleNext} className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
            {currentQuestionIndex < questions.length - 1 ? GEORGIAN_STRINGS.nextQuestion : GEORGIAN_STRINGS.quizResultsTitle}
          </button>
        )}
      </div>
    </div>
  );
};


const QuizResults: React.FC<{ score: number, total: number, onRestart: () => void, onExit: () => void }> = ({ score, total, onRestart, onExit }) => {
  const percentage = Math.round((score / total) * 100);

  return (
    <div className="bg-gray-800/50 p-8 rounded-lg text-center shadow-xl w-full max-w-md mx-auto">
      <h2 className="text-3xl font-bold mb-4 text-purple-300">{GEORGIAN_STRINGS.quizResultsTitle}</h2>
      <p className="text-lg text-gray-300 mb-2">{GEORGIAN_STRINGS.yourScore}</p>
      <p className="text-5xl font-bold text-white mb-4">{percentage}%</p>
      <p className="text-gray-400 mb-8">{GEORGIAN_STRINGS.correctAnswers(score, total)}</p>
      <div className="flex justify-center space-x-4">
        <button onClick={onExit} className="px-6 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 transition-colors">
          {GEORGIAN_STRINGS.backToFlashcards}
        </button>
        <button onClick={onRestart} className="px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors">
          {GEORGIAN_STRINGS.playAgain}
        </button>
      </div>
    </div>
  );
};

enum QuizState {
  NotStarted,
  InProgress,
  Finished
}

interface QuizViewProps {
    flashcards: Flashcard[];
    onGoToFlashcards: () => void;
}

const QuizView: React.FC<QuizViewProps> = ({ flashcards, onGoToFlashcards }) => {
  const [quizState, setQuizState] = useState<QuizState>(QuizState.NotStarted);
  const [score, setScore] = useState(0);
  
  const questions = useMemo(() => generateQuiz(flashcards), [flashcards]);

  const handleStart = () => {
    if (questions.length > 0) {
      setQuizState(QuizState.InProgress);
      setScore(0);
    }
  };

  const handleFinish = (finalScore: number) => {
    setScore(finalScore);
    setQuizState(QuizState.Finished);
  };
  
  const handleRestart = () => {
      setQuizState(QuizState.NotStarted);
  };


  return (
    <div className="flex flex-col items-center justify-center">
      {quizState === QuizState.NotStarted && <QuizGenerator flashcards={flashcards} onStart={handleStart} />}
      {quizState === QuizState.InProgress && <QuizInProgress questions={questions} onFinish={handleFinish} />}
      {quizState === QuizState.Finished && <QuizResults score={score} total={questions.length} onRestart={handleRestart} onExit={onGoToFlashcards} />}
    </div>
  );
};

export default QuizView;