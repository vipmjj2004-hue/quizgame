export type Category = 'korean-history' | 'science' | 'geography' | 'general';

export interface Question {
  id: number;
  category: Category;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface GameResult {
  nickname: string;
  totalScore: number;
  correctCount: number;
  totalCount: number;
  categoryScores: Record<Category, { correct: number; total: number }>;
  timestamp: number;
}
