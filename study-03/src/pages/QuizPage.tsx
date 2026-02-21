import { useState, useMemo, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { questions } from '../data/questions';
import type { Question, Category, GameResult } from '../types';
import ProgressBar from '../components/ProgressBar';
import OptionButton from '../components/OptionButton';
import type { OptionState } from '../components/OptionButton';
import FeedbackBox from '../components/FeedbackBox';

const categoryNames: Record<Category, string> = {
  'korean-history': '한국사',
  science: '과학',
  geography: '지리',
  general: '일반상식',
};

interface ShuffledQuestion extends Omit<Question, 'options' | 'answerIndex'> {
  options: string[];
  answerIndex: number;
  originalQuestion: Question;
}

interface AnswerResult {
  questionId: number;
  category: Category;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  points: number;
}

// Fisher-Yates 셔플 알고리즘
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// 문제와 선택지를 셔플
function shuffleQuestions(questionList: Question[]): ShuffledQuestion[] {
  const shuffledList = shuffleArray(questionList);

  return shuffledList.map((q) => {
    const optionsWithIndex = q.options.map((opt, idx) => ({ opt, isAnswer: idx === q.answerIndex }));
    const shuffledOptions = shuffleArray(optionsWithIndex);
    const newAnswerIndex = shuffledOptions.findIndex((o) => o.isAnswer);

    return {
      id: q.id,
      category: q.category,
      question: q.question,
      explanation: q.explanation,
      options: shuffledOptions.map((o) => o.opt),
      answerIndex: newAnswerIndex,
      originalQuestion: q,
    };
  });
}

// 콤보 보너스 계산
function getComboMultiplier(comboCount: number): number {
  if (comboCount >= 4) return 1.5;
  if (comboCount === 3) return 1.2;
  if (comboCount === 2) return 1.1;
  return 1.0;
}

export default function QuizPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const category = searchParams.get('category') || 'all';

  // 상태 관리
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [comboCount, setComboCount] = useState(0);
  const [results, setResults] = useState<AnswerResult[]>([]);
  const [lastBonusPoints, setLastBonusPoints] = useState(0);
  const [fadeIn, setFadeIn] = useState(true);

  // 문제 필터링 및 셔플
  const shuffledQuestions = useMemo(() => {
    const filtered =
      category === 'all' ? questions : questions.filter((q) => q.category === category);
    return shuffleQuestions(filtered);
  }, [category]);

  const currentQuestion = shuffledQuestions[currentIndex];
  const isLastQuestion = currentIndex === shuffledQuestions.length - 1;
  const totalQuestions = shuffledQuestions.length;

  // 유효하지 않은 카테고리 처리
  useEffect(() => {
    if (shuffledQuestions.length === 0) {
      navigate('/');
    }
  }, [shuffledQuestions, navigate]);

  // 선택지 상태 결정
  const getOptionState = useCallback((index: number): OptionState => {
    if (selectedIndex === null) return 'idle';

    if (index === currentQuestion?.answerIndex) {
      return 'correct';
    }

    if (index === selectedIndex && selectedIndex !== currentQuestion?.answerIndex) {
      return 'wrong';
    }

    return 'idle';
  }, [selectedIndex, currentQuestion?.answerIndex]);

  // 보기 선택 핸들러
  const handleOptionClick = (index: number) => {
    if (selectedIndex !== null || !currentQuestion) return;

    setSelectedIndex(index);
    setShowFeedback(true);

    const isCorrect = index === currentQuestion.answerIndex;
    let earnedPoints = 0;
    let newComboCount = comboCount;
    let bonusPoints = 0;

    if (isCorrect) {
      newComboCount = comboCount + 1;
      const multiplier = getComboMultiplier(newComboCount);
      earnedPoints = Math.round(100 * multiplier);
      bonusPoints = earnedPoints - 100;
      setComboCount(newComboCount);
      setScore((prev) => prev + earnedPoints);
      setLastBonusPoints(bonusPoints);
    } else {
      setComboCount(0);
      setLastBonusPoints(0);
    }

    setResults((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        category: currentQuestion.category,
        selectedIndex: index,
        correctIndex: currentQuestion.answerIndex,
        isCorrect,
        points: earnedPoints,
      },
    ]);
  };

  // 다음 문제 / 결과 보기 핸들러
  const handleNext = () => {
    if (isLastQuestion) {
      const categoryScores: Record<Category, { correct: number; total: number }> = {
        'korean-history': { correct: 0, total: 0 },
        science: { correct: 0, total: 0 },
        geography: { correct: 0, total: 0 },
        general: { correct: 0, total: 0 },
      };

      results.forEach((r) => {
        categoryScores[r.category].total++;
        if (r.isCorrect) {
          categoryScores[r.category].correct++;
        }
      });

      const correctCount = results.filter((r) => r.isCorrect).length;

      const gameResult: GameResult = {
        nickname: '',
        totalScore: score,
        correctCount,
        totalCount: totalQuestions,
        categoryScores,
        timestamp: Date.now(),
      };

      navigate('/result', { state: { result: gameResult } });
    } else {
      // Fade out -> change question -> fade in
      setFadeIn(false);
      setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
        setSelectedIndex(null);
        setShowFeedback(false);
        setFadeIn(true);
      }, 150);
    }
  };

  // 문제를 불러올 수 없는 경우
  if (shuffledQuestions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-6xl mb-4">😢</div>
          <h1 className="text-2xl font-bold text-white mb-2">문제를 불러올 수 없습니다</h1>
          <p className="text-slate-400 mb-6">잠시 후 다시 시도해주세요.</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors min-h-[48px]"
          >
            홈으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return null;
  }

  const isCorrect = selectedIndex !== null && selectedIndex === currentQuestion.answerIndex;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-6 sm:py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* 헤더 */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-slate-400 text-sm">
              {category === 'all' ? '전체 도전' : categoryNames[category as Category]}
            </span>
            <span className="text-slate-400 text-sm">
              문제 {currentIndex + 1} / {totalQuestions}
            </span>
          </div>

          <ProgressBar
            value={currentIndex + 1}
            max={totalQuestions}
            label={`퀴즈 진행률: ${currentIndex + 1}/${totalQuestions} 문제`}
          />

          {/* 점수 & 콤보 표시 */}
          <div className="flex justify-between items-center mt-4">
            <div className="flex items-center gap-4">
              <div className="text-white">
                <span className="text-slate-400 text-xs sm:text-sm">점수</span>
                <p className="text-xl sm:text-2xl font-bold text-yellow-400">{score}</p>
              </div>
            </div>
            {comboCount >= 2 && (
              <div className="flex items-center gap-2 bg-orange-500/20 px-3 sm:px-4 py-2 rounded-full animate-pulse">
                <span className="text-orange-400 font-bold text-sm sm:text-base">
                  🔥 {comboCount} 콤보!
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 문제 카드 - Fade 트랜지션 */}
        <div
          className={`
            bg-slate-800/50 backdrop-blur rounded-2xl p-4 sm:p-6 mb-6
            transition-all duration-150 ease-out
            ${fadeIn ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}
          `}
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="px-3 py-1 bg-slate-700 rounded-full text-xs text-slate-300">
              {categoryNames[currentQuestion.category]}
            </span>
          </div>

          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-white mb-6 sm:mb-8 leading-relaxed break-keep">
            {currentQuestion.question}
          </h2>

          {/* 선택지 */}
          <div className="space-y-3" role="radiogroup" aria-label="답안 선택">
            {currentQuestion.options.map((option, index) => (
              <OptionButton
                key={index}
                index={index}
                option={option}
                state={getOptionState(index)}
                disabled={selectedIndex !== null}
                onClick={() => handleOptionClick(index)}
              />
            ))}
          </div>
        </div>

        {/* 피드백 */}
        {showFeedback && (
          <div className="animate-fade-in">
            <FeedbackBox
              isCorrect={isCorrect}
              explanation={currentQuestion.explanation}
              comboCount={comboCount}
              bonusPoints={lastBonusPoints}
            />
          </div>
        )}

        {/* 다음 버튼 */}
        {selectedIndex !== null && (
          <button
            onClick={handleNext}
            className="
              w-full py-4 rounded-xl
              bg-gradient-to-r from-blue-500 to-purple-500
              text-white text-lg font-bold
              transform transition-all duration-200
              hover:scale-[1.02] hover:shadow-xl active:scale-[0.98]
              focus:outline-none focus:ring-4 focus:ring-blue-500/50
              min-h-[56px]
            "
          >
            {isLastQuestion ? '결과 보기' : '다음 문제'}
          </button>
        )}

        {/* 홈으로 버튼 */}
        <button
          onClick={() => navigate('/')}
          className="w-full mt-4 py-3 text-slate-400 hover:text-white transition-colors min-h-[48px]"
        >
          홈으로 돌아가기
        </button>
      </div>
    </div>
  );
}
