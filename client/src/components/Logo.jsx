import React from 'react';
import logoImg from '../assets/oruvia-logo.png';

export default function Logo({ variant = 'full', size = 'md', className = '' }) {
  // Sizes: 'sm', 'md', 'lg', 'xl'
  const sizeHeights = {
    sm: '24px',
    md: '32px',
    lg: '40px',
    xl: '56px',
  };

  const height = sizeHeights[size] || sizeHeights.md;

  if (variant === 'icon') {
    return (
      <div
        className={className}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          borderRadius: '50%',
          height: height,
          width: height,
          aspectRatio: '1/1',
        }}
      >
        <img
          src={logoImg}
          alt="ORUVIA"
          style={{
            height: '100%',
            width: '100%',
            objectFit: 'cover',
            transform: 'scale(1.25)',
            objectPosition: 'left center',
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <img
        src={logoImg}
        alt="ORUVIA - Make everyday easier"
        style={{
          height: height,
          width: 'auto',
          objectFit: 'contain',
          display: 'block',
          transition: 'all 0.2s ease',
        }}
      />
    </div>
  );
}
