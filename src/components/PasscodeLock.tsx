import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Lock, Unlock, Heart, Sparkles, KeyRound, Delete, Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { api } from '../api';

interface PasscodeLockProps {
  onUnlock: () => void;
  onAdminClick?: () => void;
}

export const PasscodeLock: React.FC<PasscodeLockProps> = ({ onUnlock, onAdminClick }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus hidden/direct input on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 60,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#f43f5e', '#ec4899', '#fb7185', '#ffffff', '#ffd700'],
        scalar: 1.1
      });
    } catch {
      // Confetti fallback
    }
  };

  const verifyCode = async (enteredCode: string) => {
    if (verifying || isSuccess) return;
    const clean = enteredCode.trim();
    if (!clean) return;

    setVerifying(true);
    setError(null);

    try {
      const res = await api.verifyPasscode(clean);
      if (res.valid) {
        setIsSuccess(true);
        triggerCelebration();
        setTimeout(() => {
          onUnlock();
        }, 700);
      } else {
        setIsShaking(true);
        setError('Oops! That is not the secret code, try again my love 🥺');
        setTimeout(() => {
          setIsShaking(false);
          setCode('');
          inputRef.current?.focus();
        }, 600);
      }
    } catch {
      // Fallback verification
      if (clean === '210406') {
        setIsSuccess(true);
        triggerCelebration();
        setTimeout(() => {
          onUnlock();
        }, 700);
      } else {
        setIsShaking(true);
        setError('Oops! That is not the secret code, try again my love 🥺');
        setTimeout(() => {
          setIsShaking(false);
          setCode('');
          inputRef.current?.focus();
        }, 600);
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleKeyPress = (num: string) => {
    if (isSuccess || verifying) return;
    if (code.length < 12) {
      const nextCode = code + num;
      setCode(nextCode);
      setError(null);
      // If code reaches 6 digits, auto-verify
      if (nextCode.length === 6) {
        verifyCode(nextCode);
      }
    }
  };

  const handleDelete = () => {
    if (isSuccess || verifying) return;
    setCode(prev => prev.slice(0, -1));
    setError(null);
  };

  const handleClear = () => {
    if (isSuccess || verifying) return;
    setCode('');
    setError(null);
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length > 0) {
      verifyCode(code);
    }
  };

  // 6 Visual Pin Dots
  const pinLength = 6;
  const pinSlots = Array.from({ length: pinLength });

  return (
    <div className="relative min-h-[88vh] flex flex-col items-center justify-center px-4 py-8 select-none">
      {/* Background Ambience */}
      <div className="absolute w-96 h-96 bg-rose-600/15 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Main Lock Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 15 }}
        animate={isShaking ? { x: [-8, 8, -6, 6, -3, 3, 0], opacity: 1, scale: 1, y: 0 } : { opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-sm sm:max-w-md rounded-3xl bg-[#160a19]/95 border-2 border-rose-500/35 shadow-2xl shadow-black/80 backdrop-blur-md overflow-hidden relative p-6 sm:p-8"
      >
        {/* Glowing Top Pill */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-950/60 border border-rose-500/30 text-xs font-sans font-semibold text-rose-300 shadow-inner">
            <KeyRound className="w-3.5 h-3.5 text-rose-400" />
            <span>Private Love Story Access</span>
          </div>
        </div>

        {/* Lock / Unlock Center Icon */}
        <div className="flex justify-center mb-5 relative">
          <motion.div
            animate={
              isSuccess
                ? { scale: [1, 1.25, 1.1], rotate: [0, -10, 10, 0] }
                : { y: [0, -4, 0] }
            }
            transition={
              isSuccess
                ? { duration: 0.6 }
                : { duration: 3, repeat: Infinity, ease: 'easeInOut' }
            }
            className={`w-20 h-20 rounded-3xl flex items-center justify-center border-2 transition-all duration-500 shadow-xl ${
              isSuccess
                ? 'bg-emerald-950/80 border-emerald-400/60 text-emerald-300 shadow-emerald-900/50'
                : 'bg-gradient-to-br from-rose-950/90 via-[#230d27] to-rose-950/90 border-rose-400/50 text-rose-300 shadow-rose-950/80'
            }`}
          >
            {isSuccess ? (
              <Unlock className="w-9 h-9 animate-bounce text-emerald-400" />
            ) : (
              <Lock className="w-9 h-9 text-rose-400 drop-shadow" />
            )}
          </motion.div>

          {/* Decorative floating hearts */}
          <div className="absolute -top-1 right-1/3 text-rose-400 text-lg animate-pulse">
            💖
          </div>
          <div className="absolute -bottom-1 left-1/3 text-pink-300 text-sm animate-pulse [animation-delay:0.5s]">
            ✨
          </div>
        </div>

        {/* Headings */}
        <div className="text-center mb-6 space-y-1.5">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-wide">
            {isSuccess ? 'Welcome, My Love! 💖' : 'Our Secret Code 💌'}
          </h2>
          <p className="text-xs sm:text-sm text-rose-200/80 font-sans max-w-xs mx-auto">
            {isSuccess
              ? 'Opening our special little universe...'
              : 'Please enter our special passcode to unlock this gift'}
          </p>
        </div>

        {/* PIN Display Dots */}
        <div className="flex justify-center items-center gap-3 sm:gap-4 mb-6">
          {pinSlots.map((_, idx) => {
            const hasChar = idx < code.length;
            const char = code[idx];
            return (
              <motion.div
                key={idx}
                animate={hasChar ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                transition={{ duration: 0.15 }}
                className={`w-11 h-12 sm:w-12 sm:h-14 rounded-2xl flex items-center justify-center font-mono font-bold text-lg transition-all duration-200 border-2 ${
                  hasChar
                    ? 'border-rose-400 bg-rose-950/70 text-rose-100 shadow-md shadow-rose-950'
                    : 'border-rose-500/25 bg-[#100512] text-rose-500/30'
                }`}
              >
                {hasChar ? (
                  showCode ? (
                    char
                  ) : (
                    <Heart className="w-5 h-5 fill-rose-500 text-rose-500 animate-pulse" />
                  )
                ) : (
                  <span className="w-2 h-2 rounded-full bg-rose-500/20" />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Hidden Input for Keyboard & Mobile Auto-focus */}
        <form onSubmit={handleSubmit} className="mb-4">
          <input
            ref={inputRef}
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={12}
            value={code}
            onChange={e => {
              const val = e.target.value;
              setCode(val);
              setError(null);
              if (val.length === 6) {
                verifyCode(val);
              }
            }}
            className="sr-only"
            aria-label="Enter passcode"
            autoFocus
          />

          {/* Toggle Show/Hide digits + Clear helper */}
          <div className="flex items-center justify-between px-2 text-xs text-rose-300/80 mb-3">
            <button
              type="button"
              onClick={() => setShowCode(!showCode)}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
            >
              {showCode ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-rose-400" />
                  <span>Hide digits</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 text-rose-400" />
                  <span>Peek digits</span>
                </>
              )}
            </button>

            {code.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                className="text-xs font-semibold text-rose-400 hover:text-rose-200 underline cursor-pointer"
              >
                Clear all
              </button>
            )}
          </div>
        </form>

        {/* On-Screen Tactile Numeric Keypad */}
        <div className="grid grid-cols-3 gap-2 sm:gap-2.5 mb-6">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
            <button
              key={num}
              type="button"
              onClick={() => handleKeyPress(num)}
              disabled={verifying || isSuccess}
              className="h-13 sm:h-14 rounded-2xl bg-[#1d0b21]/90 hover:bg-[#2c1032] active:scale-95 border border-rose-500/25 hover:border-rose-400/60 font-sans font-bold text-lg text-rose-100 shadow-md transition-all cursor-pointer flex items-center justify-center select-none"
            >
              {num}
            </button>
          ))}

          {/* Backspace / Delete */}
          <button
            type="button"
            onClick={handleDelete}
            disabled={verifying || isSuccess || code.length === 0}
            className="h-13 sm:h-14 rounded-2xl bg-rose-950/40 hover:bg-rose-950/70 active:scale-95 border border-rose-500/20 text-rose-300 disabled:opacity-30 font-sans text-sm transition-all cursor-pointer flex items-center justify-center"
            title="Delete"
          >
            <Delete className="w-5 h-5" />
          </button>

          {/* 0 */}
          <button
            type="button"
            onClick={() => handleKeyPress('0')}
            disabled={verifying || isSuccess}
            className="h-13 sm:h-14 rounded-2xl bg-[#1d0b21]/90 hover:bg-[#2c1032] active:scale-95 border border-rose-500/25 hover:border-rose-400/60 font-sans font-bold text-lg text-rose-100 shadow-md transition-all cursor-pointer flex items-center justify-center select-none"
          >
            0
          </button>

          {/* Submit / Unlock Button */}
          <button
            type="button"
            onClick={() => verifyCode(code)}
            disabled={verifying || isSuccess || code.length === 0}
            className="h-13 sm:h-14 rounded-2xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 active:scale-95 border border-pink-300/30 text-white font-sans font-bold text-xs uppercase tracking-wider shadow-lg shadow-rose-950 disabled:opacity-40 transition-all cursor-pointer flex items-center justify-center gap-1"
          >
            {verifying ? (
              <Sparkles className="w-4 h-4 animate-spin text-white" />
            ) : (
              <Unlock className="w-4 h-4" />
            )}
            <span>Open</span>
          </button>
        </div>

        {/* Error Feedback Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-3 rounded-2xl bg-red-950/80 border border-red-500/40 text-red-200 text-xs text-center flex items-center justify-center gap-1.5 mb-2 font-sans"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Discreet admin link */}
        {onAdminClick && (
          <div className="pt-3 border-t border-rose-500/20 text-center">
            <button
              type="button"
              onClick={onAdminClick}
              className="text-[11px] font-sans text-rose-400/60 hover:text-rose-300 transition-colors cursor-pointer"
            >
              Admin Portal
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
