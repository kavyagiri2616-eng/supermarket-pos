import React from 'react';

export default function LoyaltyPoints({ points }) {
  let badgeClass = 'bronze';
  if (points > 500) badgeClass = 'gold';
  else if (points > 200) badgeClass = 'silver';

  return (
    <span className={`loyalty-badge ${badgeClass}`}>
      <span className="star-icon">★</span> {points} pts
    </span>
  );
}
