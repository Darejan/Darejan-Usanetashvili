
import React, { useState, useEffect } from 'react';
import { View, Flashcard } from './types';
import { GEORGIAN_STRINGS } from './constants';
import { PRE_GENERATED_FLASHCARDS } from './data';
import Header from './components/Header';
import FlashcardView from './components/FlashcardView';
import QuizView from './components/QuizView';
import ChatAssistant from './components/ChatAssistant';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.Flashcards);
  const [flashcards, setFlashcards] = useState<Flashcard[]>(() => {
    try {
      const savedFlashcards = localStorage.getItem('flashcards');
      if (savedFlashcards) {
        const parsed = JSON.parse(savedFlashcards);
        // Use saved data only if it's a non-empty array
        if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
        }
      }
      // If localStorage is empty, invalid, or doesn't exist, initialize with pre-generated cards
      return PRE_GENERATED_FLASHCARDS.map((card, index) => ({
        ...card,
        id: `pre-gen-${index}`
      }));
    } catch (error) {
      console.error("Failed to load flashcards from localStorage, initializing with default set.", error);
      // Fallback to pre-generated cards on any error
      return PRE_GENERATED_FLASHCARDS.map((card, index) => ({
        ...card,
        id: `pre-gen-${index}`
      }));
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('flashcards', JSON.stringify(flashcards));
    } catch (error) {
      console.error("Failed to save flashcards to localStorage", error);
    }
  }, [flashcards]);

  const addFlashcard = (card: Omit<Flashcard, 'id'>) => {
    setFlashcards(prev => [...prev, { ...card, id: Date.now().toString() }]);
  };

  const updateFlashcard = (updatedCard: Flashcard) => {
    setFlashcards(prev => prev.map(card => card.id === updatedCard.id ? updatedCard : card));
  };

  const deleteFlashcard = (id: string) => {
    setFlashcards(prev => prev.filter(card => card.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1e0a3d] to-[#1d1d3a] text-gray-200">
      <Header currentView={currentView} setCurrentView={setCurrentView} />
      <main className="container mx-auto px-4 py-8">
        {currentView === View.Flashcards ? (
          <FlashcardView 
            flashcards={flashcards} 
            onAdd={addFlashcard}
            onUpdate={updateFlashcard}
            onDelete={deleteFlashcard}
          />
        ) : (
          <QuizView 
            flashcards={flashcards} 
            onGoToFlashcards={() => setCurrentView(View.Flashcards)} 
          />
        )}
      </main>
      <ChatAssistant />
      <footer className="text-center py-4 text-xs text-gray-500">
        <p>{GEORGIAN_STRINGS.footer}</p>
      </footer>
    </div>
  );
};

export default App;