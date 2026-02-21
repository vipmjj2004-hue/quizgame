interface FeedbackBoxProps {
  isCorrect: boolean;
  explanation: string;
  comboCount: number;
  bonusPoints: number;
}

export default function FeedbackBox({ isCorrect, explanation, comboCount, bonusPoints }: FeedbackBoxProps) {
  return (
    <div
      className={`
        rounded-2xl p-6 mb-6
        ${isCorrect ? 'bg-green-900/30 border border-green-700/50' : 'bg-red-900/30 border border-red-700/50'}
      `}
    >
      {/* 정답/오답 메시지 */}
      <div className="flex items-center gap-3 mb-4">
        <span className="text-3xl">{isCorrect ? '🎉' : '😢'}</span>
        <div>
          <h3 className={`text-xl font-bold ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>
            {isCorrect ? '정답입니다!' : '오답입니다'}
          </h3>
          {isCorrect && comboCount >= 2 && (
            <p className="text-yellow-400 text-sm font-semibold">
              🔥 {comboCount}연속 정답! +{bonusPoints}점 보너스
            </p>
          )}
        </div>
      </div>

      {/* 해설 */}
      <div className="flex items-start gap-3 pt-4 border-t border-slate-700">
        <span className="text-2xl">💡</span>
        <div>
          <h4 className="text-blue-300 font-bold mb-2">해설</h4>
          <p className="text-slate-300 leading-relaxed">{explanation}</p>
        </div>
      </div>
    </div>
  );
}
