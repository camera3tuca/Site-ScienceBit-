import React from 'react';

interface ScienceBitLogoProps {
  variant?: 'light' | 'dark' | 'auto';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  className?: string;
}

export const ScienceBitLogo: React.FC<ScienceBitLogoProps> = ({
  variant = 'auto',
  size = 'md',
  showSubtitle = true,
  className = '',
}) => {
  const sizeConfig = {
    sm: {
      mainText: 'text-lg sm:text-xl',
      subText: 'text-[8px] sm:text-[9px]',
      lineWidth: 'h-[2px]',
      tracking: 'tracking-[0.34em]',
      gap: 'gap-2',
      marginTop: 'mt-1',
    },
    md: {
      mainText: 'text-2xl sm:text-3xl',
      subText: 'text-[10px] sm:text-[11px]',
      lineWidth: 'h-[2.5px]',
      tracking: 'tracking-[0.36em]',
      gap: 'gap-2.5',
      marginTop: 'mt-1.5',
    },
    lg: {
      mainText: 'text-3xl sm:text-4xl',
      subText: 'text-xs sm:text-sm',
      lineWidth: 'h-[3px]',
      tracking: 'tracking-[0.38em]',
      gap: 'gap-3',
      marginTop: 'mt-2',
    },
    xl: {
      mainText: 'text-4xl sm:text-6xl',
      subText: 'text-sm sm:text-base',
      lineWidth: 'h-[3.5px]',
      tracking: 'tracking-[0.4em]',
      gap: 'gap-4',
      marginTop: 'mt-2.5',
    },
  }[size];

  const textColor = {
    dark: 'text-white',
    light: 'text-slate-900',
    auto: 'text-slate-900 dark:text-white',
  }[variant];

  const subTextColor = {
    dark: 'text-slate-200',
    light: 'text-slate-600',
    auto: 'text-slate-600 dark:text-slate-200',
  }[variant];

  return (
    <div className={`inline-flex flex-col items-stretch select-none font-sans ${className}`}>
      {/* Official Brand Wordmark: ScienceBit (no space) */}
      <div className={`font-black tracking-tight leading-none ${sizeConfig.mainText} flex items-baseline justify-center whitespace-nowrap`}>
        <span className={textColor}>Science</span>
        <span className="text-[#0066FF]">Bit</span>
      </div>

      {/* Official Subtitle: ——— C O M P U T E R ——— */}
      {showSubtitle && (
        <div className={`flex items-center justify-center ${sizeConfig.gap} ${sizeConfig.marginTop} w-full`}>
          <span className={`bg-[#0066FF] rounded-full flex-1 min-w-4 ${sizeConfig.lineWidth}`} />
          <span
            className={`font-bold uppercase ${sizeConfig.subText} ${sizeConfig.tracking} ${subTextColor} whitespace-nowrap pl-[0.34em]`}
          >
            COMPUTER
          </span>
          <span className={`bg-[#0066FF] rounded-full flex-1 min-w-4 ${sizeConfig.lineWidth}`} />
        </div>
      )}
    </div>
  );
};
