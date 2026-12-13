import React from 'react';
import { FONT_SANS } from '../fonts';

interface PhoneFrameProps {
  darkStatus?: boolean;
  screenBg: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export const PhoneFrame: React.FC<PhoneFrameProps> = ({
  darkStatus = false,
  screenBg,
  children,
  style,
}) => {
  const statusColor = darkStatus ? '#F4EFE6' : '#1F1D1A';

  return (
    <div
      style={{
        width: 676,
        height: 1290,
        borderRadius: 68,
        padding: 16,
        background: 'linear-gradient(145deg, #2D2A27 0%, #191715 55%, #2B2724 100%)',
        boxShadow:
          '0 42px 90px rgba(26, 20, 14, 0.28), 0 10px 28px rgba(26, 20, 14, 0.16), inset 0 1px 2px rgba(255,255,255,0.22)',
        position: 'relative',
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {/* Inner screen */}
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 54,
          backgroundColor: screenBg,
          overflow: 'hidden',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Top status bar with punch-hole camera */}
        <div
          style={{
            height: 54,
            padding: '16px 34px 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'relative',
            zIndex: 20,
            flexShrink: 0,
          }}
        >
          <span
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 20,
              color: statusColor,
              letterSpacing: 0.4,
            }}
          >
            12:30
          </span>

          {/* Punch-hole camera */}
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: 99,
              backgroundColor: '#12100E',
              position: 'absolute',
              left: '50%',
              top: 16,
              transform: 'translateX(-50%)',
              boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.06)',
            }}
          />

          {/* Signal & battery icons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <svg width="24" height="16" viewBox="0 0 24 16" fill="none">
              <rect x="1" y="10" width="3.5" height="5" rx="1" fill={statusColor} />
              <rect x="6.5" y="7" width="3.5" height="8" rx="1" fill={statusColor} />
              <rect x="12" y="4" width="3.5" height="11" rx="1" fill={statusColor} />
              <rect x="17.5" y="1" width="3.5" height="14" rx="1" fill={statusColor} />
            </svg>
            <div
              style={{
                width: 34,
                height: 16,
                borderRadius: 5,
                border: `2px solid ${statusColor}`,
                padding: 2,
                display: 'flex',
                alignItems: 'center',
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  width: '82%',
                  height: '100%',
                  borderRadius: 2,
                  backgroundColor: statusColor,
                }}
              />
            </div>
          </div>
        </div>

        {/* Main screen viewport */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          {children}
        </div>

        {/* Android gesture bar */}
        <div
          style={{
            height: 28,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            backgroundColor: screenBg,
          }}
        >
          <div
            style={{
              width: 170,
              height: 6,
              borderRadius: 99,
              backgroundColor: darkStatus
                ? 'rgba(244,239,230,0.32)'
                : 'rgba(31,29,26,0.22)',
            }}
          />
        </div>
      </div>
    </div>
  );
};
