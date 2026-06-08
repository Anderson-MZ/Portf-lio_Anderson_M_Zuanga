/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Cpu, Terminal } from 'lucide-react';

interface LoaderProps {
  onComplete: () => void;
}

export default function Loader({ onComplete }: LoaderProps) {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Inicializar sistemas...');

  useEffect(() => {
    const texts = [
      'A ligar à base de dados...',
      'A carregar módulos de hardware...',
      'A mapear protocolos Cisco CCNA...',
      'A inicializar arquitetura MVC...',
      'Sistemas prontos.'
    ];

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 600);
          return 100;
        }
        
        // Update text based on progress thresholds
        const textIdx = Math.min(Math.floor((prev / 100) * texts.length), texts.length - 1);
        setStatusText(texts[textIdx]);
        
        return prev + Math.floor(Math.random() * 15) + 5;
      });
    }, 150);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950 text-white font-mono transition-opacity duration-500">
      {/* Decorative cyber grid lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f29371e_1px,transparent_1px),linear-gradient(to_bottom,#1f29371e_1px,transparent_1px)] bg-[size:32px_32px]"></div>
      
      <div className="relative z-10 flex flex-col items-center max-w-sm px-6 text-center">
        {/* Glowing circuit pulse icon */}
        <div className="relative mb-6 flex items-center justify-center w-16 h-16 rounded-2xl bg-zinc-900 border border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.15)] animate-pulse">
          <Cpu className="w-8 h-8 text-emerald-400" />
          <div className="absolute inset-0 rounded-2xl border border-emerald-400/20 animate-ping"></div>
        </div>

        <h1 className="text-lg font-bold tracking-widest text-zinc-100 uppercase mb-2">
          Anderson M. Zuanga
        </h1>
        <p className="text-xs text-zinc-400 uppercase tracking-wider mb-6">
          Portfólio Tecnológico v2026.1
        </p>

        {/* Real-time Loader Bar */}
        <div className="w-64 h-1.5 bg-zinc-900 rounded-full border border-zinc-800 overflow-hidden mb-4 relative">
          <div 
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-150 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]"
            style={{ width: `${Math.min(progress, 100)}%` }}
          ></div>
        </div>

        {/* Interactive CLI log stream output */}
        <div className="flex items-center gap-2 text-zinc-400 text-[11px] h-6 font-mono border-t border-zinc-900/50 pt-2 w-full justify-center">
          <Terminal className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span className="text-left max-w-xs truncate">{statusText}</span>
          <span className="text-emerald-500 text-xs font-bold font-mono pl-1">{Math.min(progress, 100)}%</span>
        </div>
      </div>
    </div>
  );
}
