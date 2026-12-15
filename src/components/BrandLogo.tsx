import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: number;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = 'w-8 h-8',
  size
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 120 120"
    width={size}
    height={size}
    fill="none"
    role="img"
    aria-label="Símbolo Rota Segura"
    className={`shrink-0 ${className}`}
  >
    <defs>
      <linearGradient id="rs-bg" x1="16" y1="12" x2="104" y2="108" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2D1441" />
        <stop offset="100%" stopColor="#140A1E" />
      </linearGradient>
      <linearGradient id="rs-ring" x1="10" y1="10" x2="110" y2="110" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#E9D5FF" />
        <stop offset="55%" stopColor="#C084FC" />
        <stop offset="100%" stopColor="#F472B6" />
      </linearGradient>
      <linearGradient id="rs-trail" x1="30" y1="98" x2="96" y2="68" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F472B6" />
        <stop offset="100%" stopColor="#E9D5FF" />
      </linearGradient>
    </defs>

    {/* Fundo ameixa profundo + anel lavanda-rosa */}
    <circle cx="60" cy="60" r="56" fill="url(#rs-bg)" stroke="url(#rs-ring)" strokeWidth="4.5" />

    {/* Trilha luminosa do caminho */}
    <path
      d="M28 97C46 92 78 86 90 77C97 72 93 65 79 65"
      stroke="url(#rs-trail)"
      strokeWidth="4.5"
      strokeLinecap="round"
    />
    <path
      d="M34 95C52 90 74 84 84 77"
      stroke="#FFFBFD"
      strokeWidth="2.5"
      strokeLinecap="round"
      opacity="0.9"
    />

    {/* Pino de localização */}
    <path
      d="M60 19C42.88 19 29 32.88 29 50C29 69.2 51.5 85.8 58.2 90.4C59.3 91.15 60.7 91.15 61.8 90.4C68.5 85.8 91 69.2 91 50C91 32.88 77.12 19 60 19Z"
      fill="#FFFBFD"
    />

    {/* Recorte interno do pino com silhueta feminina */}
    <circle cx="60" cy="49" r="21.5" fill="url(#rs-bg)" />
    <path
      d="M49 67.5C51.8 62.6 54.4 59.5 55.2 55.2C53 54.3 51.6 52.4 51.4 49.9C48.6 50.8 45.7 52.4 43.2 55.3C44.9 47.9 49.8 43.4 56.8 42.1C59.9 38.2 63.4 35.1 67.4 33.4C66.9 36.1 67.8 38.8 69.6 40.9C72 43.6 74.1 45.8 74.7 46.8C75 47.4 74.7 48.2 73.7 48.5L72.6 48.9C73.4 50.3 73.4 51.6 72.5 52.4C73.2 53.3 73 54.5 72.2 55.2C72.2 56.8 71.1 57.8 68.7 57.9C66.1 58 64.1 57.4 62.6 56.6C62.2 60.4 63.6 64 66.4 67.8C64.4 69.2 62.2 70.1 60 70.5C56.1 70.5 52.1 69.5 49 67.5Z"
      fill="#FFFBFD"
    />
    <path
      d="M43.2 55.3C46.5 49.4 52.4 45.7 59.8 44.3C62.5 41.2 64.5 38.1 65.8 35"
      stroke="url(#rs-ring)"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);
