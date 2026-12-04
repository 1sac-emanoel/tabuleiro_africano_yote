import type { ButtonHTMLAttributes } from 'react';

const styles = {
  primary: 'bg-[#6e2f14] text-amber-50 hover:bg-[#8a3c1b]',
  secondary: 'border-2 border-[#6e2f14] text-[#6e2f14] hover:bg-[#6e2f14]/10',
};

export function Button({ variant = 'primary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof styles }) {
  return (
    <button
      type="button"
      className={`min-h-12 rounded-xl px-5 font-bold transition-colors focus-visible:outline-4 focus-visible:outline-amber-500 ${styles[variant]} ${className}`}
      {...props}
    />
  );
}
