import React, { useState } from 'react';
import { Flashcard } from '../types';
import { GEORGIAN_STRINGS } from '../constants';
import { PlusIcon, PencilIcon, TrashIcon } from './Icons';

interface FlashcardFormProps {
    onSave: (card: Omit<Flashcard, 'id'> | Flashcard) => void;
    onCancel: () => void;
    cardToEdit?: Flashcard | null;
}

const FlashcardForm: React.FC<FlashcardFormProps> = ({ onSave, onCancel, cardToEdit }) => {
    const [question, setQuestion] = useState(cardToEdit?.question || '');
    const [answer, setAnswer] = useState(cardToEdit?.answer || '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (question.trim() && answer.trim()) {
            onSave({ ...(cardToEdit || {}), question, answer } as Flashcard);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50">
            <div className="bg-gray-800 rounded-lg p-8 w-full max-w-lg shadow-2xl border border-purple-700/50">
                <h3 className="text-2xl font-bold mb-6 text-purple-300">{cardToEdit ? GEORGIAN_STRINGS.editFlashcard : GEORGIAN_STRINGS.addFlashcard}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">{GEORGIAN_STRINGS.question}</label>
                        <textarea value={question} onChange={(e) => setQuestion(e.target.value)} rows={3} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">{GEORGIAN_STRINGS.answer}</label>
                        <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={3} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500" required />
                    </div>
                    <div className="flex justify-end space-x-4 pt-4">
                        <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-md transition-colors">{GEORGIAN_STRINGS.cancel}</button>
                        <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md transition-colors">{GEORGIAN_STRINGS.save}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


interface FlashcardItemProps {
    card: Flashcard;
    onEdit: (card: Flashcard) => void;
    onDelete: (id: string) => void;
}

const FlashcardItem: React.FC<FlashcardItemProps> = ({ card, onEdit, onDelete }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div className="h-64 w-full [perspective:1000px]">
        <div 
          className={`relative w-full h-full rounded-xl shadow-lg transition-transform duration-500 [transform-style:preserve-3d] ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`}
          onClick={() => setIsFlipped(!isFlipped)}
        >
          {/* Front of card */}
          <div className="absolute w-full h-full [backface-visibility:hidden] bg-gray-800 border border-purple-700/50 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <p className="text-sm text-purple-400 font-semibold mb-2">{GEORGIAN_STRINGS.question}</p>
                <p className="text-gray-200">{card.question}</p>
              </div>
              <div className="flex justify-end space-x-2 self-end">
                <button onClick={(e) => { e.stopPropagation(); onEdit(card); }} className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-full transition-colors"><PencilIcon className="w-5 h-5" /></button>
                <button onClick={(e) => { e.stopPropagation(); onDelete(card.id); }} className="p-2 text-gray-400 hover:text-red-500 hover:bg-gray-700 rounded-full transition-colors"><TrashIcon className="w-5 h-5" /></button>
              </div>
          </div>
          {/* Back of card */}
          <div className="absolute w-full h-full [backface-visibility:hidden] bg-purple-900 border border-purple-600 rounded-xl p-6 flex flex-col justify-between [transform:rotateY(180deg)]">
            <div>
              <p className="text-sm text-purple-300 font-semibold mb-2">{GEORGIAN_STRINGS.answer}</p>
              <p className="text-gray-200">{card.answer}</p>
            </div>
            <div className="self-end text-xs text-purple-400">Click to flip back</div>
          </div>
        </div>
    </div>
  );
};

interface FlashcardViewProps {
  flashcards: Flashcard[];
  onAdd: (card: Omit<Flashcard, 'id'>) => void;
  onUpdate: (card: Flashcard) => void;
  onDelete: (id: string) => void;
}

const FlashcardView: React.FC<FlashcardViewProps> = ({ flashcards, onAdd, onUpdate, onDelete }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [cardToEdit, setCardToEdit] = useState<Flashcard | null>(null);

  const handleAddClick = () => {
    setCardToEdit(null);
    setIsFormOpen(true);
  };

  const handleEditClick = (card: Flashcard) => {
    setCardToEdit(card);
    setIsFormOpen(true);
  };

  const handleSave = (card: Omit<Flashcard, 'id'> | Flashcard) => {
    if ('id' in card) {
        onUpdate(card as Flashcard);
    } else {
        onAdd(card);
    }
    setIsFormOpen(false);
    setCardToEdit(null);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white">{GEORGIAN_STRINGS.flashcardsTitle}</h2>
        <button onClick={handleAddClick} className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors shadow-lg">
          <PlusIcon className="w-5 h-5" />
          {GEORGIAN_STRINGS.addFlashcard}
        </button>
      </div>

      {flashcards.length === 0 ? (
        <div className="text-center py-16 px-6 bg-gray-800/50 rounded-lg">
          <p className="text-gray-400">{GEORGIAN_STRINGS.emptyFlashcards}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {flashcards.map(card => (
            <FlashcardItem key={card.id} card={card} onEdit={handleEditClick} onDelete={onDelete} />
          ))}
        </div>
      )}

      {isFormOpen && (
        <FlashcardForm 
            onSave={handleSave} 
            onCancel={() => setIsFormOpen(false)} 
            cardToEdit={cardToEdit}
        />
      )}
    </div>
  );
};

export default FlashcardView;