import { motion } from 'framer-motion';

export function Card({
  children,
  className = '',
  gradientBorder = false,
  animate = false,
  delay = 0,
  onClick,
  asButton = false,
}) {
  const content = (
    <div
      style={{ borderRadius: 'var(--radius, 12px)' }}
      className={`theme-card text-[var(--text)] ${
        gradientBorder ? 'relative overflow-hidden' : ''
      } ${className}`}
    >
      {gradientBorder && (
        <div
          className="theme-stat-top-bar pointer-events-none absolute inset-x-0 top-0"
          aria-hidden="true"
        />
      )}
      {children}
    </div>
  );

  const Wrapper = asButton ? motion.button : motion.div;

  if (animate || asButton) {
    return (
      <Wrapper
        type={asButton ? 'button' : undefined}
        onClick={onClick}
        initial={animate ? { opacity: 0, y: 14 } : false}
        animate={animate ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.34, delay, ease: [0.16, 1, 0.3, 1] }}
        className={asButton ? 'w-full text-left focus:outline-none' : ''}
      >
        {content}
      </Wrapper>
    );
  }

  return content;
}
