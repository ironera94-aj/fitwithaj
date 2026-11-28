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
  const baseSurface =
    'rounded-2xl border border-slate-200/80 bg-white/85 backdrop-blur-xl shadow-lg shadow-slate-900/5 dark:border-white/10 dark:bg-white/[0.05] dark:shadow-black/40';

  const content = (
    <div
      className={`${baseSurface} ${
        gradientBorder
          ? 'relative overflow-hidden ring-1 ring-inset ring-white/20 dark:ring-white/10'
          : ''
      } ${className}`}
    >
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
        transition={{ duration: 0.35, delay, ease: [0.16, 1, 0.3, 1] }}
        className={asButton ? 'w-full text-left focus:outline-none' : ''}
      >
        {content}
      </Wrapper>
    );
  }

  return content;
}
