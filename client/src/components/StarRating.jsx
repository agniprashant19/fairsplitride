import { Star } from 'lucide-react';

export default function StarRating({ value = 0, onChange = null, size = 'md' }) {
  const iconClass = size === 'sm' ? 'h-4 w-4' : 'h-6 w-6';

  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        return (
          <button
            key={star}
            type="button"
            disabled={!onChange}
            onClick={() => onChange && onChange(star)}
            className={`${onChange ? 'cursor-pointer hover:scale-105 transition-transform' : 'cursor-default'}`}
            aria-label={`${star} star`}
          >
            <Star
              className={`${iconClass} ${
                filled ? 'fill-yellow-400 text-yellow-500' : 'fill-neutral-100 text-neutral-300'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
