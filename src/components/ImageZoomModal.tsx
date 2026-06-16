/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, ZoomIn } from 'lucide-react';

interface ImageZoomProps {
  src: string;
  onClose: () => void;
  alt?: string;
}

const ImageZoomModal: React.FC<ImageZoomProps> = ({ src, onClose, alt = "Enlarged view" }) => {
  return (
    <div 
      className="fixed inset-0 z-[9999] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out animate-fade-in"
      onClick={onClose}
    >
      <button 
        onClick={onClose}
        className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 text-xs font-black flex items-center gap-1 hover:scale-105 transition-all focus:outline-hidden"
        title="Close Preview (关闭预览)"
      >
        <X className="w-5 h-5 text-white" />
        <span className="sr-only">Close</span>
      </button>

      <div 
        className="relative max-w-5xl max-h-[90vh] rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-slate-900 cursor-zoom-out animate-zoom-in"
        onClick={onClose}
      >
        <img 
          src={src} 
          alt={alt} 
          className="max-w-full max-h-[85vh] object-contain select-none cursor-zoom-out"
          referrerPolicy="no-referrer"
          onClick={onClose}
        />
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/70 to-transparent p-4 flex items-center justify-between text-white/70 text-xs font-sans pointer-events-none">
          <div className="flex items-center gap-2">
            <ZoomIn className="w-4 h-4 text-emerald-400" />
            <span>Click/Tap anywhere to close • 点击任意位置退出</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageZoomModal;
