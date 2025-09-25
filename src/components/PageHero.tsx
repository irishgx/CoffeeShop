import React from 'react';
import type { ReactNode } from 'react';

interface PageHeroProps {
  title?: string;
  subtitle?: string;
  imageUrl: string;
  imagePosition?: string;
  height?: string;
  overlayOpacity?: number;
  children?: ReactNode;
}

const PageHero: React.FC<PageHeroProps> = ({
  title,
  subtitle,
  imageUrl,
  imagePosition = 'center',
  height = 'h-96 md:h-[32rem]',
  overlayOpacity = 40,
  children
}) => {
  return (
    <section
      className={`relative ${height} flex items-center justify-center w-full mb-16`}
      style={{
        backgroundImage: `url(${imageUrl})`,
        backgroundPosition: imagePosition,
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
        backgroundAttachment: 'fixed'
      }}
    >
      <div 
        className="absolute inset-0" 
        style={{ backgroundColor: `rgba(0, 0, 0, ${overlayOpacity / 100})` }} 
      />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {children || (
          <div className="text-center">
            {title && (
              <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 drop-shadow-md">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-xl md:text-2xl text-amber-100 drop-shadow-sm">
                {subtitle}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default PageHero;
