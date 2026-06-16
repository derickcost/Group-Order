/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { X, Check, Copy, ArrowRight, Smartphone } from 'lucide-react';
import { useState } from 'react';

interface TngQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  qrCodeUrl: string;
  organizerName: string;
  organizerPhone: string;
}

export default function TngQrModal({
  isOpen,
  onClose,
  amount,
  qrCodeUrl,
  organizerName,
  organizerPhone,
}: TngQrModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(organizerPhone);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQr = async () => {
    try {
      const response = await fetch(qrCodeUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `TNG_QR_${organizerName.replace(/\s+/g, '_')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch {
      window.open(qrCodeUrl, '_blank');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="relative z-10 w-full max-w-md max-h-[96vh] sm:max-h-[90vh] flex flex-col overflow-hidden bg-white shadow-2xl rounded-2xl border border-slate-100"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-5 py-3.5 sm:px-6 sm:py-5 text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-sans font-semibold text-sm sm:text-base md:text-lg flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-blue-200" />
                  Scan TNG QR Code
                </h3>
                <p className="text-[9px] sm:text-xs text-blue-100 mt-0.5">Pay Organizer via Touch 'n Go eWallet</p>
              </div>
              <button
                onClick={onClose}
                className="rounded-full p-1.5 text-white/80 hover:text-white hover:bg-white/10 transition-colors focus:outline-hidden"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-3.5 sm:p-6 flex flex-col items-center overflow-y-auto flex-1">
              {/* Amount Display */}
              <div className="w-full text-center bg-blue-50/70 border border-blue-100/50 rounded-xl py-2 px-3 sm:py-2.5 sm:px-4 mb-3 sm:mb-4 shrink-0">
                <span className="text-[9px] sm:text-xs text-slate-500 font-medium uppercase tracking-wider block leading-none mb-1">Total Payment Due</span>
                <span className="font-sans text-xl sm:text-2xl md:text-3xl font-extrabold text-blue-700">RM {amount.toFixed(2)}</span>
              </div>

              {/* QR Image Frame */}
              <div className="relative w-36 h-36 sm:w-44 sm:h-44 bg-slate-50 p-2 sm:p-3 rounded-2xl border-2 border-dashed border-blue-200 shadow-inner flex items-center justify-center group mb-2 shrink-0">
                <img
                  src={qrCodeUrl}
                  alt="Organizer Touch 'n Go QR Code"
                  className="w-full h-full object-contain rounded-xl"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Download QR Code Button */}
              <button
                onClick={handleDownloadQr}
                type="button"
                className="mb-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 font-bold text-[11px] sm:text-xs rounded-xl border border-slate-200 transition-colors shadow-3xs cursor-pointer font-sans"
              >
                📥 Download QR Code Picture (下载收款图片)
              </button>

              {/* Prominent Phone Payment Support */}
              <div className="w-full bg-amber-50 border border-amber-100 rounded-xl p-3 text-[11px] sm:text-xs text-amber-900 flex items-center justify-between gap-2.5 mb-3.5 shrink-0 text-left font-sans">
                <div className="flex-1 min-w-0">
                  <span className="text-[9.5px] font-black text-amber-800 uppercase block tracking-wider font-sans">Option: Search Phone Number to Pay inside TNG</span>
                  <div className="flex items-center gap-1.5 mt-0.5 font-sans">
                    <span className="font-extrabold text-xs sm:text-sm text-slate-800 font-mono select-all leading-none">{organizerPhone}</span>
                    <span className="text-[9.5px] text-slate-400 font-bold">({organizerName})</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-[10px] rounded-lg shrink-0 transition-colors shadow-3xs cursor-pointer font-sans"
                >
                  {copied ? "Copied!" : "📋 Copy"}
                </button>
              </div>

              {/* Instructions */}
              <div className="w-full space-y-2 sm:space-y-3 mb-4 sm:mb-5 text-xs">
                <div className="flex items-start gap-2.5 sm:gap-3">
                  <div className="flex h-4.5 w-4.5 sm:h-5 sm:w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-black text-[10px] sm:text-xs font-mono">
                    1
                  </div>
                  <p className="text-slate-600 leading-relaxed text-[11px] sm:text-xs text-left">
                    Open your <strong>Touch 'n Go eWallet</strong> app and tap <strong>Scan</strong>.
                  </p>
                </div>

                <div className="flex items-start gap-2.5 sm:gap-3">
                  <div className="flex h-4.5 w-4.5 sm:h-5 sm:w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-black text-[10px] sm:text-xs font-mono">
                    2
                  </div>
                  <p className="text-slate-600 leading-relaxed text-[11px] sm:text-xs text-left">
                    Scan code (TNG app supports scanning imported QR pictures from gallery), or search phone number above.
                  </p>
                </div>

                <div className="flex items-start gap-2.5 sm:gap-3">
                  <div className="flex h-4.5 w-4.5 sm:h-5 sm:w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-make text-[10px] sm:text-xs font-mono">
                    3
                  </div>
                  <p className="text-slate-600 leading-relaxed text-[11px] sm:text-xs text-left">
                    Key in exactly <strong className="text-blue-700 font-semibold font-mono">RM {amount.toFixed(2)}</strong> as payment amount.
                  </p>
                </div>

                <div className="flex items-start gap-2.5 sm:gap-3">
                  <div className="flex h-4.5 w-4.5 sm:h-5 sm:w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-black text-[10px] sm:text-xs font-mono">
                    4
                  </div>
                  <p className="text-slate-600 leading-relaxed text-[11px] sm:text-xs text-left">
                    Save a screenshot of the <strong>payment slip</strong> and upload it on the next step.
                  </p>
                </div>
              </div>

              {/* Organizer Info Row */}
              <div className="w-full border-t border-slate-100 pt-3.5 mt-auto flex items-center justify-between text-[11px] sm:text-xs shrink-0">
                <div className="text-left">
                  <span className="text-slate-400 block text-[9px] sm:text-[10px] uppercase font-bold tracking-wider">Organizer</span>
                  <span className="text-slate-700 font-semibold">{organizerName}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block text-[9px] sm:text-[10px] uppercase font-bold tracking-wider">TNG/DuitNow Phone</span>
                  <button
                    onClick={handleCopyPhone}
                    className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-700 hover:underline font-semibold font-mono focus:outline-hidden"
                  >
                    {organizerPhone}
                    {copied ? (
                      <Check className="w-3 h-3 text-emerald-500" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Button */}
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex justify-end shrink-0">
              <button
                onClick={onClose}
                className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-all shadow-md shadow-blue-200 hover:shadow-indigo-100 flex items-center justify-center gap-2"
              >
                Next <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
