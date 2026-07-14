import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className = '', hoverEffect = false, ...props }) => {
  return (
    <div
      className={`glass-panel rounded-2xl p-6 transition-all duration-300 ${
        hoverEffect ? 'hover:scale-[1.01] hover:shadow-lg dark:hover:border-slate-400/20' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
