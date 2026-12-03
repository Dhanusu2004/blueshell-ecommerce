import { FaStar, FaStarHalfAlt } from 'react-icons/fa';

export default function RatingStars({ rating, size = 14 }) {
  const full = Math.floor(rating || 0);
  const half = rating && rating - full >= 0.25 && rating - full < 0.75;
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (i <= full) {
      stars.push(<FaStar key={i} className="text-yellow-400" size={size} />);
    } else if (i === full + 0.5 && half) {
      stars.push(<FaStarHalfAlt key={i} className="text-yellow-400" size={size} />);
    } else {
      stars.push(<FaStar key={i} className="text-gray-300" size={size} />);
    }
  }
  return (
    <span className="inline-flex items-center gap-0.5">
      {stars}
      <span className="ml-1 text-xs text-gray-500 font-medium">{(rating || 0).toFixed(1)}</span>
    </span>
  );
}
