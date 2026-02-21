import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { GameResult, Category } from '../types';

const LEADERBOARD_KEY = 'quiz_leaderboard';

type TabType = 'all' | Category;

interface LeaderboardEntry extends GameResult {
  displayScore: number;
}

// 등급 계산
function getGrade(correctRate: number) {
  if (correctRate >= 90) return { grade: 'S', color: 'text-yellow-400' };
  if (correctRate >= 80) return { grade: 'A', color: 'text-green-400' };
  if (correctRate >= 70) return { grade: 'B', color: 'text-blue-400' };
  if (correctRate >= 60) return { grade: 'C', color: 'text-purple-400' };
  return { grade: 'D', color: 'text-slate-400' };
}

// 순위 메달
function getRankDisplay(rank: number) {
  if (rank === 1) return { emoji: '🥇', color: 'text-yellow-400', bg: 'bg-yellow-500/10' };
  if (rank === 2) return { emoji: '🥈', color: 'text-slate-300', bg: 'bg-slate-500/10' };
  if (rank === 3) return { emoji: '🥉', color: 'text-amber-600', bg: 'bg-amber-500/10' };
  return { emoji: `${rank}`, color: 'text-slate-400', bg: '' };
}

// 시간 포맷
function formatDate(timestamp: number) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return '방금 전';
  if (diffMins < 60) return `${diffMins}분 전`;
  if (diffHours < 24) return `${diffHours}시간 전`;
  if (diffDays < 7) return `${diffDays}일 전`;

  return date.toLocaleDateString('ko-KR', {
    month: 'short',
    day: 'numeric',
  });
}

export default function LeaderboardPage() {
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState<GameResult[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [lastTimestamp, setLastTimestamp] = useState<number | null>(null);

  useEffect(() => {
    const data = localStorage.getItem(LEADERBOARD_KEY);
    if (data) {
      setLeaderboard(JSON.parse(data));
    }

    // 최근 등록 기록 확인
    const lastTs = localStorage.getItem('quiz_last_timestamp');
    if (lastTs) {
      setLastTimestamp(Number(lastTs));
    }
  }, []);

  // 탭별 정렬된 리더보드
  const sortedLeaderboard: LeaderboardEntry[] = leaderboard
    .map((entry) => {
      let displayScore = entry.totalScore;

      // 카테고리 탭인 경우 해당 카테고리 점수로 계산
      if (activeTab !== 'all') {
        const catScore = entry.categoryScores[activeTab];
        if (catScore.total === 0) {
          displayScore = -1; // 해당 카테고리 문제를 풀지 않은 경우
        } else {
          displayScore = catScore.correct * 100;
        }
      }

      return { ...entry, displayScore };
    })
    .filter((entry) => entry.displayScore >= 0) // 해당 카테고리 기록이 있는 것만
    .sort((a, b) => {
      // 점수 내림차순
      if (b.displayScore !== a.displayScore) {
        return b.displayScore - a.displayScore;
      }
      // 동점이면 timestamp 오름차순 (먼저 달성한 사람 우선)
      return a.timestamp - b.timestamp;
    });

  // 리더보드 초기화
  const handleClear = () => {
    if (window.confirm('리더보드를 초기화하시겠습니까?')) {
      localStorage.removeItem(LEADERBOARD_KEY);
      localStorage.removeItem('quiz_last_timestamp');
      setLeaderboard([]);
      setLastTimestamp(null);
    }
  };

  const tabs: { key: TabType; label: string }[] = [
    { key: 'all', label: '전체' },
    { key: 'korean-history', label: '한국사' },
    { key: 'science', label: '과학' },
    { key: 'geography', label: '지리' },
    { key: 'general', label: '일반상식' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-6 sm:py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* 헤더 */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">🏆 리더보드</h1>
          <p className="text-slate-400">최고의 퀴즈 마스터들</p>
        </div>

        {/* 탭 */}
        <div className="flex flex-wrap gap-2 mb-6 justify-center">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`
                px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200
                min-h-[40px]
                ${
                  activeTab === tab.key
                    ? 'bg-blue-500 text-white scale-105'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }
              `}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 리더보드 목록 */}
        {sortedLeaderboard.length === 0 ? (
          <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-8 sm:p-12 text-center">
            <div className="text-5xl sm:text-6xl mb-4">📋</div>
            <p className="text-slate-400 mb-6">아직 기록이 없습니다.</p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors min-h-[48px]"
            >
              퀴즈 도전하기
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedLeaderboard.map((entry, index) => {
              const rank = index + 1;
              const rankDisplay = getRankDisplay(rank);
              const correctRate = Math.round((entry.correctCount / entry.totalCount) * 100);
              const gradeInfo = getGrade(correctRate);
              const isMyRecord = entry.timestamp === lastTimestamp;

              return (
                <div
                  key={`${entry.timestamp}-${index}`}
                  className={`
                    bg-slate-800/50 backdrop-blur rounded-xl p-3 sm:p-4
                    border-2 transition-all duration-200
                    ${isMyRecord ? 'border-yellow-500/50 bg-yellow-500/10' : rank <= 3 ? 'border-slate-600' : 'border-transparent'}
                    ${isMyRecord ? 'animate-pulse-once' : ''}
                  `}
                >
                  <div className="flex items-center gap-3 sm:gap-4">
                    {/* 순위 */}
                    <div
                      className={`
                        w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center
                        text-lg sm:text-xl font-bold flex-shrink-0
                        ${rank <= 3 ? rankDisplay.bg || 'bg-slate-700' : 'bg-slate-800'}
                        ${rankDisplay.color}
                      `}
                    >
                      {rankDisplay.emoji}
                    </div>

                    {/* 정보 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-white font-bold truncate text-sm sm:text-base">
                          {entry.nickname || '익명'}
                        </span>
                        {isMyRecord && (
                          <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs rounded-full">
                            NEW
                          </span>
                        )}
                        <span className={`text-xs sm:text-sm font-bold ${gradeInfo.color}`}>
                          {gradeInfo.grade}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-slate-400">
                        <span>
                          {activeTab === 'all'
                            ? `${entry.correctCount}/${entry.totalCount}`
                            : `${entry.categoryScores[activeTab].correct}/${entry.categoryScores[activeTab].total}`}
                        </span>
                        <span className="hidden sm:inline">·</span>
                        <span className="hidden sm:inline">{correctRate}%</span>
                        <span>·</span>
                        <span>{formatDate(entry.timestamp)}</span>
                      </div>
                    </div>

                    {/* 점수 */}
                    <div className="text-right flex-shrink-0">
                      <p className="text-xl sm:text-2xl font-bold text-yellow-400 tabular-nums">
                        {entry.displayScore}
                      </p>
                      <p className="text-xs text-slate-500">점</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 하단 버튼 */}
        <div className="mt-8 space-y-3">
          <button
            onClick={() => navigate('/')}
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
            🎮 다시 도전
          </button>

          <button
            onClick={() => navigate('/')}
            className="
              w-full py-3 rounded-xl
              bg-slate-700 hover:bg-slate-600
              text-white font-medium
              transition-colors
              min-h-[48px]
            "
          >
            🏠 홈으로
          </button>

          {leaderboard.length > 0 && (
            <button
              onClick={handleClear}
              className="w-full py-3 text-slate-500 hover:text-red-400 transition-colors text-sm min-h-[44px]"
            >
              리더보드 초기화
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
