export type OptionState = 'idle' | 'correct' | 'wrong' | 'highlight';

interface OptionButtonProps {
  index: number;
  option: string;
  state: OptionState;
  disabled: boolean;
  onClick: () => void;
}

export default function OptionButton({ index, option, state, disabled, onClick }: OptionButtonProps) {
  const isSelected = state === 'correct' || state === 'wrong';

  const getStyles = () => {
    switch (state) {
      case 'correct':
        return 'bg-green-600 border-green-500 text-white scale-[1.02]';
      case 'wrong':
        return 'bg-red-600 border-red-500 text-white scale-95';
      case 'highlight':
        return 'bg-green-600/50 border-green-500 text-white';
      default:
        return disabled
          ? 'bg-slate-800 border-slate-700 opacity-50'
          : 'bg-slate-700 hover:bg-slate-600 border-slate-600 hover:border-slate-500 hover:scale-[1.01] active:scale-[0.98]';
    }
  };

  const getNumberStyles = () => {
    switch (state) {
      case 'correct':
        return 'bg-green-700';
      case 'wrong':
        return 'bg-red-700';
      case 'highlight':
        return 'bg-green-700';
      default:
        return 'bg-slate-600';
    }
  };

  const getIcon = () => {
    switch (state) {
      case 'correct':
        return '✓';
      case 'wrong':
        return '✗';
      case 'highlight':
        return '✓';
      default:
        return null;
    }
  };

  return (
    <button
      role="radio"
      aria-checked={isSelected}
      aria-label={`선택지 ${index + 1}: ${option}`}
      onClick={onClick}
      disabled={disabled}
      className={`
        w-full p-4 rounded-xl border-2 text-left
        transition-all duration-200 ease-out transform
        min-h-[56px] sm:min-h-[48px]
        ${getStyles()}
        ${disabled ? 'cursor-default' : 'cursor-pointer'}
      `}
    >
      <div className="flex items-center gap-3">
        <span
          className={`
            w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0
            transition-colors duration-200
            ${getNumberStyles()}
          `}
        >
          {index + 1}
        </span>
        <span className="text-white flex-1 break-keep">{option}</span>
        {getIcon() && (
          <span className="text-2xl flex-shrink-0 animate-bounce-once">{getIcon()}</span>
        )}
      </div>
    </button>
  );
}
