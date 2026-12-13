import React from 'react';
import { FONT_SANS } from '../fonts';

interface Phone3DRigProps {
  rotateX: number;
  rotateY: number;
  rotateZ?: number;
  scale?: number;
  translateX?: number;
  translateY?: number;
  screenBg: string;
  darkStatus?: boolean;
  sheenProgress?: number; // 0..1 sweeping glass reflection
  children: React.ReactNode;
  popOutLayer?: React.ReactNode; // Rendered in preserve-3d above the screen glass!
}

const EXTRUSION_LAYERS = [-3, -6, -9, -12, -15, -18, -21, -24];

export const Phone3DRig: React.FC<Phone3DRigProps> = ({
  rotateX,
  rotateY,
  rotateZ = 0,
  scale = 1,
  translateX = 0,
  translateY = 0,
  screenBg,
  darkStatus = true,
  sheenProgress = 0.5,
  children,
  popOutLayer,
}) => {
  const statusColor = darkStatus ? '#F4EFE6' : '#1F1D1A';

  return (
    <div
      style={{
        width: 676,
        height: 1300,
        perspective: 1550,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: 676,
          height: 1300,
          position: 'relative',
          transformStyle: 'preserve-3d',
          transform: `translate3d(${translateX}px, ${translateY}px, 0px) scale(${scale}) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`,
        }}
      >
        {/* Deep 3D floor shadow plane behind chassis */}
        <div
          style={{
            position: 'absolute',
            inset: 28,
            borderRadius: 72,
            backgroundColor: 'rgba(0, 0, 0, 0.72)',
            filter: 'blur(42px)',
            transform: 'translateZ(-75px) translateY(36px)',
          }}
        />

        {/* Solid 3D extruded titanium side thickness layers */}
        {EXTRUSION_LAYERS.map((z, idx) => (
          <div
            key={z}
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 68,
              background:
                idx % 2 === 0
                  ? 'linear-gradient(135deg, #3D3732 0%, #1C1917 50%, #4A423B 100%)'
                  : '#25211E',
              border: '1px solid rgba(245, 222, 195, 0.14)',
              transform: `translateZ(${z}px)`,
            }}
          />
        ))}

        {/* Front titanium bezel face */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 68,
            padding: 16,
            background:
              'linear-gradient(145deg, #47403A 0%, #1B1917 45%, #342E29 100%)',
            boxShadow:
              'inset 0 1.5px 3px rgba(255, 240, 220, 0.35), inset 0 -2px 4px rgba(0,0,0,0.7)',
            boxSizing: 'border-box',
            transform: 'translateZ(0px)',
          }}
        >
          {/* Glass Screen */}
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
            {/* Status Bar */}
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

              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 99,
                  backgroundColor: '#0E0D0C',
                  position: 'absolute',
                  left: '50%',
                  top: 16,
                  transform: 'translateX(-50%)',
                  boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.08)',
                }}
              />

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
                      width: '84%',
                      height: '100%',
                      borderRadius: 2,
                      backgroundColor: statusColor,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Screen Content */}
            <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
              {children}
            </div>

            {/* Bottom Gesture Pill */}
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
                    ? 'rgba(244,239,230,0.34)'
                    : 'rgba(31,29,26,0.22)',
                }}
              />
            </div>

            {/* Dynamic Specular Glass Sheen Overlay */}
            <div
              style={{
                position: 'absolute',
                top: -300,
                bottom: -300,
                width: 280,
                left: `${-45 + sheenProgress * 190}%`,
                transform: 'rotate(24deg)',
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,248,238,0.11) 50%, rgba(255,255,255,0) 100%)',
                pointerEvents: 'none',
                zIndex: 40,
              }}
            />
          </div>
        </div>

        {/* True 3D Z-Axis Floating UI Pop-Out Layer! */}
        {popOutLayer ? (
          <div
            style={{
              position: 'absolute',
              inset: 16,
              transformStyle: 'preserve-3d',
              pointerEvents: 'none',
            }}
          >
            {popOutLayer}
          </div>
        ) : null}
      </div>
    </div>
  );
};
