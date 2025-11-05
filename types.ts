
export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export enum View {
  Flashcards = 'FLASHCARDS',
  Quiz = 'QUIZ',
}
