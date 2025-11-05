
import React from 'react';
import { View } from '../types';
import { GEORGIAN_STRINGS } from '../constants';
import { BookOpenIcon, QuestionMarkCircleIcon } from './Icons';

interface HeaderProps {
  currentView: View;
  setCurrentView: (view: View) => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView }) => {
  const navItemClasses = "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200";
  const activeClasses = "bg-purple-600 text-white shadow-lg";
  const inactiveClasses = "text-gray-300 hover:bg-purple-800 hover:text-white";

  return (
    <header className="bg-gray-900 bg-opacity-50 backdrop-blur-sm sticky top-0 z-40 shadow-xl shadow-black/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-white tracking-wider">{GEORGIAN_STRINGS.appName}</h1>
          </div>
          <nav className="flex space-x-2 bg-gray-800 p-1 rounded-lg">
            <button
              onClick={() => setCurrentView(View.Flashcards)}
              className={`${navItemClasses} ${currentView === View.Flashcards ? activeClasses : inactiveClasses}`}
            >
              <BookOpenIcon className="w-5 h-5"/>
              {GEORGIAN_STRINGS.navFlashcards}
            </button>
            <button
              onClick={() => setCurrentView(View.Quiz)}
              className={`${navItemClasses} ${currentView === View.Quiz ? activeClasses : inactiveClasses}`}
            >
              <QuestionMarkCircleIcon className="w-5 h-5"/>
              {GEORGIAN_STRINGS.navQuiz}
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
