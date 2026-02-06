
/**
 * PURPOSE: Global Cinematic Background System.
 * RESPONSIBILITY: Centralized background rendering with tab-specific SVG/CSS variations.
 * PERFORMANCE: Uses low-complexity SVG and hardware-accelerated CSS animations.
 */
import React, { useMemo } from 'react';
// Fixed: Using wildcard import to resolve 'no exported member' TypeScript error for useLocation
import * as RouterDom from 'react-router-dom';
const { useLocation } = RouterDom;

const BackgroundSystem: React.FC = () => {
  const location = useLocation();

  const activeTheme = useMemo(() => {
    const path = location.pathname;
    if (path === '/') return 'overview';
    if (path === '/tickets') return 'command';
    if (path === '/technicians') return 'tech';
    if (path === '/customers') return 'data';
    if (path === '/ai-alerts') return 'ai';
    if (path === '/audit') return 'void';
    return 'default';
  }, [location.pathname]);

  return (
    <div className="cosmic-canvas">
      {/* Persistent Base Layers */}
      <div className="stars-base"></div>
      <div className="stars-mid"></div>

      {/* Tab-Specific Layer Container */}
      <div className="absolute inset-0 transition-opacity duration-1000">
        
        {/* OVERVIEW: Solar Arcs & Energy Flow */}
        {activeTheme === 'overview' && (
          <svg className="absolute inset-0 w-full h-full opacity-[0.08]" viewBox="0 0 1000 1000">
            <circle cx="500" cy="500" r="300" fill="none" stroke="url(#solarGrad)" strokeWidth="0.5" />
            <circle cx="500" cy="500" r="450" fill="none" stroke="url(#solarGrad)" strokeWidth="0.5" strokeDasharray="5,10" />
            <g style={{ animation: 'orbit-rotate 60s linear infinite', transformOrigin: 'center' }}>
              <circle cx="800" cy="500" r="2" fill="#f97316" />
            </g>
            <defs>
              <linearGradient id="solarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f97316" />
                <stop offset="100%" stopColor="transparent" />
              </linearGradient>
            </defs>
          </svg>
        )}

        {/* COMMAND CENTER: Star Grid / Network propagation */}
        {activeTheme === 'command' && (
          <svg className="absolute inset-0 w-full h-full opacity-[0.05]" viewBox="0 0 100 100">
            <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="0.1" fill="white" />
              <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" strokeWidth="0.05" />
            </pattern>
            <rect width="100" height="100" fill="url(#grid)" />
          </svg>
        )}

        {/* TECH OVERSIGHT: Constellation Mapping */}
        {activeTheme === 'tech' && (
          <div className="absolute inset-0 opacity-[0.1]">
            {[...Array(12)].map((_, i) => (
              <div 
                key={i}
                className="absolute rounded-full bg-white blur-[1px]"
                style={{
                  width: '2px',
                  height: '2px',
                  top: `${Math.random() * 100}%`,
                  left: `${Math.random() * 100}%`,
                  animation: `pulse-calm ${5 + Math.random() * 5}s infinite ${Math.random() * 2}s`
                }}
              />
            ))}
          </div>
        )}

        {/* DATA INTELLIGENCE: Nebula Cloud */}
        {activeTheme === 'data' && (
          <div className="absolute inset-0 opacity-[0.12]">
            <div className="absolute top-[20%] left-[30%] w-[60%] h-[60%] bg-orange-500 rounded-full blur-[120px] opacity-20 animate-pulse-slow"></div>
            <div className="absolute bottom-[20%] right-[30%] w-[50%] h-[50%] bg-blue-500 rounded-full blur-[100px] opacity-10 animate-pulse-slow"></div>
          </div>
        )}

        {/* AI INTELLIGENCE: Event Horizon Distortion */}
        {activeTheme === 'ai' && (
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.08]">
            <div className="w-[800px] h-[800px] border border-orange-500 rounded-full opacity-20 animate-ping"></div>
            <div className="absolute w-[600px] h-[600px] bg-gradient-to-t from-orange-500/10 to-transparent rounded-full blur-[80px]"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BackgroundSystem;
