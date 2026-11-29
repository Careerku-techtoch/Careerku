import React, { useId } from 'react';

export type PlatformId = 'WA' | 'IG' | 'TG' | 'LI' | 'DC' | 'EM' | 'PDF';

interface PlatformLogoProps {
  app: PlatformId;
  size?: number;
}

/**
 * Crisp vector icons for real messaging & social platforms
 * (WhatsApp, Instagram, Telegram, LinkedIn, Discord, Gmail, PDF).
 */
export const PlatformLogo: React.FC<PlatformLogoProps> = ({ app, size = 42 }) => {
  const uid = useId();
  const radius = Math.round(size * 0.27);

  if (app === 'WA') {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          background: 'linear-gradient(145deg, #25D366 0%, #128C7E 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <svg width={size * 0.68} height={size * 0.68} viewBox="0 0 24 24" fill="none">
          <path
            d="M12.03 2C6.51 2 2.03 6.48 2.03 12c0 1.77.46 3.49 1.34 5.01L2 22l5.12-1.34A9.96 9.96 0 0 0 12.03 22c5.52 0 10-4.48 10-10s-4.48-10-10-10Zm0 18.18c-1.53 0-3.03-.41-4.34-1.19l-.31-.18-3.04.8.81-2.96-.2-.32a8.15 8.15 0 0 1-1.26-4.33c0-4.51 3.67-8.18 8.34-8.18 4.51 0 8.18 3.67 8.18 8.18 0 4.51-3.67 8.18-8.18 8.18Zm4.49-6.13c-.25-.12-1.46-.72-1.68-.8-.23-.08-.39-.12-.55.12-.16.25-.64.8-.78.96-.14.16-.29.18-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.22-1.46-1.37-1.7-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.66.31-.23.25-.86.84-.86 2.05s.88 2.38 1 2.54c.12.16 1.74 2.66 4.21 3.72.59.25 1.05.41 1.41.52.59.19 1.13.16 1.55.1.47-.07 1.46-.6 1.66-1.17.21-.57.21-1.07.14-1.17-.06-.1-.23-.16-.47-.29Z"
            fill="#ffffff"
          />
        </svg>
      </div>
    );
  }

  if (app === 'IG') {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          background:
            'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <svg width={size * 0.66} height={size * 0.66} viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="5.2" stroke="#ffffff" strokeWidth="2.2" />
          <circle cx="12" cy="12" r="4.1" stroke="#ffffff" strokeWidth="2.2" />
          <circle cx="17.4" cy="6.6" r="1.35" fill="#ffffff" />
        </svg>
      </div>
    );
  }

  if (app === 'TG') {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          background: 'linear-gradient(180deg, #37AEE2 0%, #1E96C8 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <svg width={size * 0.64} height={size * 0.64} viewBox="0 0 24 24" fill="none">
          <path
            d="M21.2 4.3L3.1 11.3c-1.2.5-1.2 1.2-.2 1.5l4.6 1.4 10.7-6.7c.5-.3 1-.1.6.2l-8.6 7.8-.3 4.8c.5 0 .7-.2 1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.6-1.4Z"
            fill="#ffffff"
          />
        </svg>
      </div>
    );
  }

  if (app === 'LI') {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: '#0A66C2',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none">
          <path
            d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z"
            fill="#ffffff"
          />
        </svg>
      </div>
    );
  }

  if (app === 'DC') {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: '#5865F2',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <svg width={size * 0.66} height={size * 0.66} viewBox="0 0 24 24" fill="none">
          <path
            d="M19.27 5.33A17.2 17.2 0 0 0 15.02 4c-.19.33-.4.77-.55 1.12a15.9 15.9 0 0 0-4.94 0c-.15-.35-.37-.79-.55-1.12-1.48.25-2.9.7-4.26 1.33C2.03 9.35 1.3 13.27 1.66 17.13a17.4 17.4 0 0 0 5.22 2.65c.42-.58.8-1.2 1.12-1.85-.62-.23-1.21-.52-1.77-.85.15-.11.29-.22.43-.34 3.41 1.59 7.11 1.59 10.48 0 .14.12.28.23.43.34-.56.33-1.15.62-1.77.85.32.65.7 1.27 1.12 1.85a17.3 17.3 0 0 0 5.23-2.65c.43-4.48-.73-8.37-2.88-11.8ZM8.68 14.77c-1.02 0-1.86-.94-1.86-2.1s.82-2.1 1.86-2.1c1.05 0 1.88.95 1.86 2.1 0 1.16-.82 2.1-1.86 2.1Zm6.64 0c-1.02 0-1.86-.94-1.86-2.1s.82-2.1 1.86-2.1c1.05 0 1.88.95 1.86 2.1 0 1.16-.81 2.1-1.86 2.1Z"
            fill="#ffffff"
          />
        </svg>
      </div>
    );
  }

  if (app === 'EM') {
    // Authentic multi-color Gmail M icon on crisp white rounded tile
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: '#ffffff',
          border: '1.5px solid #e5e7eb',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <svg width={size * 0.68} height={size * 0.68} viewBox="0 0 24 24" fill="none">
          <path d="M2.5 18.2V8.4L6.8 11.7V19.5H3.8C3.08 19.5 2.5 18.92 2.5 18.2Z" fill="#4285F4" />
          <path d="M17.2 19.5V11.7L21.5 8.4V18.2C21.5 18.92 20.92 19.5 20.2 19.5H17.2Z" fill="#34A853" />
          <path d="M17.2 6.8V11.7L21.5 8.4V6.4C21.5 4.82 19.7 3.92 18.44 4.86L17.2 5.8V6.8Z" fill="#FBBC04" />
          <path d="M6.8 11.7V6.8L12 10.7L17.2 6.8V11.7L12 15.6L6.8 11.7Z" fill="#EA4335" />
          <path d="M2.5 6.4V8.4L6.8 11.7V5.8L5.56 4.86C4.3 3.92 2.5 4.82 2.5 6.4Z" fill="#C5221F" />
        </svg>
      </div>
    );
  }

  // PDF Document Icon
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: `linear-gradient(145deg, #EF4444 0%, #B91C1C 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
      data-uid={uid}
    >
      <svg width={size * 0.64} height={size * 0.64} viewBox="0 0 24 24" fill="none">
        <path
          d="M6 2.5H14L19 7.5V20.5C19 21.3 18.3 22 17.5 22H6.5C5.7 22 5 21.3 5 20.5V4C5 3.2 5.7 2.5 6 2.5Z"
          stroke="#ffffff"
          strokeWidth="2"
          fill="none"
        />
        <path d="M14 2.5V7.5H19" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" />
        <text
          x="12"
          y="16.5"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="6.5"
          fontWeight="800"
          fontFamily="Poppins, sans-serif"
        >
          PDF
        </text>
      </svg>
    </div>
  );
};
