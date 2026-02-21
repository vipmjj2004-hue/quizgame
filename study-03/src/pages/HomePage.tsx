import { useNavigate } from 'react-router-dom';
import type { Category } from '../types';

interface CategoryCard {
  id: Category | 'all';
  name: string;
  emoji: string;
  count: number;
  color: string;
}

const categories: CategoryCard[] = [
  {
    id: 'korean-history',
    name: '한국사',
    emoji: '🏛️',
    count: 10,
    color: 'from-red-500 to-orange-500',
  },
  {
    id: 'science',
    name: '과학',
    emoji: '🔬',
    count: 10,
    color: 'from-blue-500 to-cyan-500',
  },
  {
    id: 'geography',
    name: '지리',
    emoji: '🌍',
    count: 10,
    color: 'from-green-500 to-emerald-500',
  },
  {
    id: 'general',
    name: '일반상식',
    emoji: '💡',
    count: 10,
    color: 'from-purple-500 to-pink-500',
  },
];

export default function HomePage() {
  const navigate = useNavigate();

  const handleCategoryClick = (categoryId: Category | 'all') => {
    navigate(`/quiz?category=${categoryId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-8 sm:py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* 타이틀 */}
        <div className="text-center mb-8 sm:mb-12 animate-fade-in">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-3 sm:mb-4">
            🧠 상식 퀴즈
          </h1>
          <p className="text-slate-400 text-base sm:text-lg">
            다양한 분야의 상식을 테스트해보세요!
          </p>
        </div>

        {/* 카테고리 카드 그리드 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {categories.map((category, index) => (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category.id)}
              aria-label={`${category.name} 카테고리, ${category.count}문제`}
              className={`
                relative overflow-hidden rounded-2xl p-5 sm:p-6
                bg-gradient-to-br ${category.color}
                transform transition-all duration-300
                hover:scale-105 hover:shadow-2xl
                active:scale-[0.98]
                focus:outline-none focus:ring-4 focus:ring-white/30
                min-h-[140px] sm:min-h-[160px]
                animate-fade-in
              `}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center justify-between h-full">
                <div className="text-left">
                  <span className="text-4xl sm:text-5xl mb-2 sm:mb-3 block">{category.emoji}</span>
                  <h2 className="text-xl sm:text-2xl font-bold text-white mb-1">
                    {category.name}
                  </h2>
                  <p className="text-white/80 text-sm">
                    {category.count}문제
                  </p>
                </div>
                <div className="text-white/20 text-6xl sm:text-8xl font-bold">
                  {category.count}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* 전체 도전 버튼 */}
        <button
          onClick={() => handleCategoryClick('all')}
          aria-label="전체 도전, 40문제"
          className="
            w-full py-5 sm:py-6 rounded-2xl
            bg-gradient-to-r from-yellow-500 via-amber-500 to-orange-500
            text-white text-xl sm:text-2xl font-bold
            transform transition-all duration-300
            hover:scale-[1.02] hover:shadow-2xl
            active:scale-[0.98]
            focus:outline-none focus:ring-4 focus:ring-yellow-500/50
            min-h-[64px] sm:min-h-[72px]
            animate-fade-in
          "
          style={{ animationDelay: '400ms' }}
        >
          🏆 전체 도전 (40문제)
        </button>

        {/* 리더보드 링크 */}
        <div className="mt-6 sm:mt-8 text-center animate-fade-in" style={{ animationDelay: '500ms' }}>
          <button
            onClick={() => navigate('/leaderboard')}
            className="
              text-slate-400 hover:text-white
              transition-colors duration-200
              underline underline-offset-4
              min-h-[44px] px-4 py-2
            "
          >
            📊 리더보드 보기
          </button>
        </div>
      </div>
    </div>
  );
}
