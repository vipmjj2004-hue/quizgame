import { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { GameResult, Category } from '../types';

const categoryNames: Record<Category, string> = {
  'korean-history': '한국사',
  science: '과학',
  geography: '지리',
  general: '일반상식',
};

const categoryEmojis: Record<Category, string> = {
  'korean-history': '🏛️',
  science: '🔬',
  geography: '🌍',
  general: '💡',
};

const LEADERBOARD_KEY = 'quiz_leaderboard';
const MAX_LEADERBOARD_SIZE = 100;

// 카운트업 애니메이션 훅
function useCountUp(end: number, duration: number = 1200) {
  const [count, setCount] = useState(0);
  const startTime = useRef<number | null>(null);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    const animate = (timestamp: number) => {
      if (!startTime.current) {
        startTime.current = timestamp;
      }

      const progress = Math.min((timestamp - startTime.current) / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3); // cubic ease-out
      setCount(Math.round(end * easeOut));

      if (progress < 1) {
        rafId.current = requestAnimationFrame(animate);
      }
    };

    rafId.current = requestAnimationFrame(animate);

    return () => {
      if (rafId.current) {
        cancelAnimationFrame(rafId.current);
      }
    };
  }, [end, duration]);

  return count;
}

export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result as GameResult | undefined;

  const [showModal, setShowModal] = useState(false);
  const [nickname, setNickname] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 결과가 없으면 홈으로 리다이렉트
  useEffect(() => {
    if (!result) {
      navigate('/', { replace: true });
    }
  }, [result, navigate]);

  // 모달 포커스 트랩
  useEffect(() => {
    if (showModal && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showModal]);

  // ESC 키로 모달 닫기
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showModal) {
        setShowModal(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showModal]);

  // 점수 카운트업 애니메이션
  const animatedScore = useCountUp(result?.totalScore || 0, 1200);

  // 등급 계산
  const getGrade = useCallback(() => {
    if (!result) return { grade: 'D', color: 'text-slate-400', emoji: '📚' };
    const correctRate = Math.round((result.correctCount / result.totalCount) * 100);
    if (correctRate >= 90) return { grade: 'S', color: 'text-yellow-400', emoji: '🏆' };
    if (correctRate >= 80) return { grade: 'A', color: 'text-green-400', emoji: '🥇' };
    if (correctRate >= 70) return { grade: 'B', color: 'text-blue-400', emoji: '🥈' };
    if (correctRate >= 60) return { grade: 'C', color: 'text-purple-400', emoji: '🥉' };
    return { grade: 'D', color: 'text-slate-400', emoji: '📚' };
  }, [result]);

  // 리더보드에 저장
  const saveToLeaderboard = () => {
    if (!nickname.trim() || !result) return;

    setIsSubmitting(true);

    const resultWithNickname: GameResult = {
      ...result,
      nickname: nickname.trim(),
    };

    // 기존 리더보드 불러오기
    const existing = localStorage.getItem(LEADERBOARD_KEY);
    let leaderboard: GameResult[] = existing ? JSON.parse(existing) : [];

    // 새 결과 추가
    leaderboard.push(resultWithNickname);

    // 점수 내림차순, 동점이면 timestamp 오름차순
    leaderboard.sort((a, b) => {
      if (b.totalScore !== a.totalScore) {
        return b.totalScore - a.totalScore;
      }
      return a.timestamp - b.timestamp;
    });

    // 최대 100개 유지
    if (leaderboard.length > MAX_LEADERBOARD_SIZE) {
      leaderboard = leaderboard.slice(0, MAX_LEADERBOARD_SIZE);
    }

    // 저장
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(leaderboard));

    // 최근 등록 기록 저장 (하이라이트용)
    localStorage.setItem('quiz_last_timestamp', String(resultWithNickname.timestamp));

    // 리더보드로 이동
    navigate('/leaderboard');
  };

  if (!result) {
    return null;
  }

  const correctRate = Math.round((result.correctCount / result.totalCount) * 100);
  const gradeInfo = getGrade();

  // 카테고리별 성적
  const categoryStats = (Object.keys(categoryNames) as Category[])
    .filter((cat) => result.categoryScores[cat].total > 0)
    .map((cat) => {
      const stats = result.categoryScores[cat];
      const rate = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
      return {
        category: cat,
        name: categoryNames[cat],
        emoji: categoryEmojis[cat],
        correct: stats.correct,
        total: stats.total,
        rate,
      };
    });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-6 sm:py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* 결과 헤더 */}
        <div className="text-center mb-6 sm:mb-8 animate-fade-in">
          <div className="text-6xl sm:text-7xl mb-4">{gradeInfo.emoji}</div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">퀴즈 완료!</h1>
          <p className="text-slate-400">수고하셨습니다</p>
        </div>

        {/* 점수 카드 */}
        <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 sm:p-8 mb-6 text-center animate-fade-in">
          <div className="mb-6">
            <p className="text-slate-400 text-sm mb-2">최종 점수</p>
            <p className="text-5xl sm:text-6xl font-bold text-yellow-400 tabular-nums">
              {animatedScore}
            </p>
          </div>

          <div className="flex justify-center items-center gap-6 sm:gap-8 flex-wrap">
            {/* 등급 */}
            <div>
              <p className="text-slate-400 text-xs sm:text-sm mb-1">등급</p>
              <p className={`text-3xl sm:text-4xl font-bold ${gradeInfo.color}`}>
                {gradeInfo.grade}
              </p>
            </div>

            {/* 정답률 */}
            <div>
              <p className="text-slate-400 text-xs sm:text-sm mb-1">정답률</p>
              <p className="text-3xl sm:text-4xl font-bold text-white">{correctRate}%</p>
            </div>

            {/* 정답 수 */}
            <div>
              <p className="text-slate-400 text-xs sm:text-sm mb-1">정답</p>
              <p className="text-3xl sm:text-4xl font-bold text-green-400">
                {result.correctCount}
                <span className="text-base sm:text-lg text-slate-400">/{result.totalCount}</span>
              </p>
            </div>
          </div>
        </div>

        {/* 카테고리별 성적 */}
        {categoryStats.length > 0 && (
          <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-4 sm:p-6 mb-6 animate-fade-in">
            <h2 className="text-base sm:text-lg font-bold text-white mb-4">📊 카테고리별 성적</h2>
            <div className="space-y-3">
              {categoryStats.map((stat) => (
                <div
                  key={stat.category}
                  className="flex items-center justify-between bg-slate-700/50 rounded-xl p-3 sm:p-4"
                >
                  <div className="flex items-center gap-2 sm:gap-3">
                    <span className="text-xl sm:text-2xl">{stat.emoji}</span>
                    <span className="text-white font-medium text-sm sm:text-base">{stat.name}</span>
                  </div>
                  <div className="flex items-center gap-3 sm:gap-4">
                    <span className="text-slate-300 text-sm sm:text-base">
                      {stat.correct} / {stat.total}
                    </span>
                    <span
                      className={`
                        font-bold min-w-[2.5rem] sm:min-w-[3rem] text-right text-sm sm:text-base
                        ${stat.rate >= 80 ? 'text-green-400' : stat.rate >= 60 ? 'text-yellow-400' : 'text-red-400'}
                      `}
                    >
                      {stat.rate}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 버튼들 */}
        <div className="space-y-3 animate-fade-in">
          <button
            onClick={() => setShowModal(true)}
            className="
              w-full py-4 rounded-xl
              bg-gradient-to-r from-yellow-500 to-orange-500
              text-white text-lg font-bold
              transform transition-all duration-200
              hover:scale-[1.02] hover:shadow-xl active:scale-[0.98]
              focus:outline-none focus:ring-4 focus:ring-yellow-500/50
              min-h-[56px]
            "
          >
            🏆 리더보드에 등록
          </button>

          <button
            onClick={() => navigate('/')}
            className="
              w-full py-4 rounded-xl
              bg-slate-700 hover:bg-slate-600
              text-white text-lg font-bold
              transition-all duration-200
              focus:outline-none focus:ring-4 focus:ring-slate-500/50
              min-h-[56px]
            "
          >
            🔄 다시 하기
          </button>

          <button
            onClick={() => navigate('/leaderboard')}
            className="w-full py-3 text-slate-400 hover:text-white transition-colors min-h-[48px]"
          >
            리더보드 보기
          </button>
        </div>
      </div>

      {/* 닉네임 입력 모달 */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            className="bg-slate-800 rounded-2xl p-6 w-full max-w-md animate-scale-in"
          >
            <h2 id="modal-title" className="text-xl font-bold text-white mb-4">
              🏆 리더보드 등록
            </h2>
            <p className="text-slate-400 mb-4">닉네임을 입력해주세요 (최대 10자)</p>

            <input
              ref={inputRef}
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value.slice(0, 10))}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && nickname.trim()) {
                  saveToLeaderboard();
                }
              }}
              placeholder="닉네임"
              maxLength={10}
              aria-label="닉네임 입력"
              className="
                w-full px-4 py-3 rounded-xl
                bg-slate-700 border-2 border-slate-600
                text-white placeholder-slate-400
                focus:outline-none focus:border-blue-500
                mb-4 min-h-[48px]
              "
            />

            <div className="flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="
                  flex-1 py-3 rounded-xl
                  bg-slate-700 hover:bg-slate-600
                  text-white font-medium
                  transition-colors min-h-[48px]
                "
              >
                취소
              </button>
              <button
                onClick={saveToLeaderboard}
                disabled={!nickname.trim() || isSubmitting}
                className="
                  flex-1 py-3 rounded-xl
                  bg-gradient-to-r from-blue-500 to-purple-500
                  text-white font-bold
                  transition-all duration-200
                  hover:scale-[1.02] active:scale-[0.98]
                  disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
                  min-h-[48px]
                "
              >
                {isSubmitting ? '등록 중...' : '등록'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
