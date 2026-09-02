import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Heart, Sparkles } from 'lucide-react';
import { SiteContent } from '../types';
import { romanticAudio } from '../utils/audio';
import originalCatImg from '../assets/images/original_cute_cat_1788067472750.jpg';

interface GiftLandingProps {
  onOpenGift: () => void;
  siteContent?: SiteContent | null;
}

export const GiftLanding: React.FC<GiftLandingProps> = ({ onOpenGift, siteContent }) => {
  const [isOpening, setIsOpening] = useState(false);
  const [noCount, setNoCount] = useState(0);
  const [noPosition, setNoPosition] = useState({ x: 0, y: 0 });

  const triggerHeartsConfetti = () => {
    try {
      // Burst 1: Central celebration
      confetti({
        particleCount: 80,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#e11d48', '#f43f5e', '#fb7185', '#fda4af', '#ffffff', '#ffd700'],
        scalar: 1.2
      });

      // Burst 2: Left & Right cannons
      setTimeout(() => {
        try {
          confetti({
            particleCount: 50,
            angle: 60,
            spread: 60,
            origin: { x: 0.15, y: 0.65 },
            colors: ['#e11d48', '#f43f5e', '#fb7185', '#ffffff']
          });
          confetti({
            particleCount: 50,
            angle: 120,
            spread: 60,
            origin: { x: 0.85, y: 0.65 },
            colors: ['#e11d48', '#f43f5e', '#fb7185', '#ffffff']
          });
        } catch {
          // ignore confetti errors
        }
      }, 150);
    } catch (e) {
      console.warn('Confetti effect skipped', e);
    }
  };

  const handleYesClick = () => {
    if (isOpening) return;
    setIsOpening(true);

    // Auto-start romantic music on first positive interaction
    try {
      if (siteContent?.bgMusicEnabled !== false) {
        romanticAudio.play();
      }
    } catch {
      // ignore audio auto-play block
    }

    triggerHeartsConfetti();

    // Fast & smooth 600ms transition into the scrap book
    setTimeout(() => {
      onOpenGift();
    }, 600);
  };

  const handleNoHoverOrClick = () => {
    setNoCount(prev => prev + 1);
    // Move "NO" button slightly randomly to tease playfully
    const randomX = (Math.random() - 0.5) * 120;
    const randomY = (Math.random() - 0.5) * 60;
    setNoPosition({ x: randomX, y: randomY });
  };

  const getNoButtonText = () => {
    const phrases = [
      'NO',
      'Are you sure? 🥺',
      'Really? 💔',
      'Think again! 🐾',
      'Pleaseee? 🥺',
      'Click YES! ❤️'
    ];
    return phrases[Math.min(noCount, phrases.length - 1)];
  };

  // Calculate YES button growth factor when NO is clicked
  const yesScale = Math.min(1 + noCount * 0.15, 1.6);

  const topBannerText = siteContent?.giftQuestionSubtitle || 'I made this website for my person 💌';
  const headingText = siteContent?.giftQuestionTitle || 'PLS ACCEPT THE GIFT';
  const heroImage =
    siteContent?.giftPageImage && siteContent.giftPageImage.trim() !== ''
      ? siteContent.giftPageImage
      : originalCatImg;
  const yesButtonLabel = siteContent?.giftYesButtonText?.trim() || 'YES';

  return (
    <div className="relative min-h-[92vh] flex flex-col items-center justify-center px-4 py-8 select-none">
      {/* Background Soft Glow */}
      <div className="absolute w-96 h-96 bg-rose-600/15 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Top Banner Tagline */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-5 sm:mb-7 text-center"
      >
        <p className="text-sm sm:text-base font-sans font-semibold text-rose-200/90 tracking-wide inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-rose-950/40 border border-rose-500/20 shadow-lg">
          <span>{topBannerText}</span>
        </p>
      </motion.div>

      {/* Main Browser / Clean Card Frame */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md sm:max-w-lg rounded-3xl bg-[#180b1a] border-2 border-rose-500/30 shadow-2xl shadow-black/90 overflow-hidden relative"
      >
        {/* Clean Browser Header Bar */}
        <div className="bg-[#120514] px-4 py-3 border-b border-rose-500/20 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-pink-500/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-purple-500/80" />
          </div>
          <div className="px-4 py-1 rounded-full bg-black/40 border border-rose-500/15 text-[11px] font-mono text-rose-300/70 tracking-wider">
            love.scrapbook/for-you 💖
          </div>
          <div className="w-8" />
        </div>

        {/* Card Content */}
        <div className="p-6 sm:p-9 flex flex-col items-center text-center">
          {/* Main Title Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-6 uppercase font-sans drop-shadow"
          >
            {headingText}
          </motion.h1>

          {/* Cute Cat Image Container */}
          <div className="relative mb-8 group flex items-center justify-center">
            {/* Animated Floating Hearts */}
            <motion.div
              animate={{ y: [-4, 4, -4], rotate: [-4, 4, -4] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-3 -right-2 text-rose-400 text-2xl z-20 pointer-events-none drop-shadow"
            >
              💖
            </motion.div>
            <motion.div
              animate={{ y: [4, -4, 4], rotate: [4, -4, 4] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
              className="absolute -top-2 -left-3 text-pink-300 text-xl z-20 pointer-events-none drop-shadow"
            >
              💕
            </motion.div>
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -bottom-2 -right-3 text-rose-400 text-lg z-20 pointer-events-none drop-shadow"
            >
              🌸
            </motion.div>

            {/* Pure Original Cat Photo */}
            <motion.div
              animate={
                isOpening
                  ? { scale: [1, 1.15, 1.05], rotate: [0, -3, 3, 0] }
                  : { y: [0, -6, 0] }
              }
              transition={
                isOpening
                  ? { duration: 0.8 }
                  : { duration: 3.5, repeat: Infinity, ease: 'easeInOut' }
              }
              className="w-56 h-56 sm:w-64 sm:h-64 rounded-3xl overflow-hidden shadow-2xl shadow-rose-950/80 border-2 border-rose-400/40 bg-black/40 relative cursor-pointer"
              onClick={handleYesClick}
              title="Click me to accept! 🐾"
            >
              <img
                src={heroImage}
                alt="Cute asking gift avatar"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 ring-1 ring-inset ring-white/15 rounded-3xl pointer-events-none" />
            </motion.div>
          </div>

          {/* Action Buttons: YES / NO */}
          <div className="flex flex-wrap items-center justify-center gap-4 min-h-[56px] w-full relative">
            {/* YES Button */}
            <motion.button
              id="accept-gift-yes-btn"
              onClick={handleYesClick}
              disabled={isOpening}
              animate={{ scale: yesScale }}
              whileHover={{ scale: yesScale * 1.05 }}
              whileTap={{ scale: yesScale * 0.95 }}
              className="px-8 sm:px-10 py-3 sm:py-3.5 rounded-full bg-gradient-to-r from-red-600 via-rose-600 to-red-600 hover:from-red-500 hover:to-rose-500 text-white font-sans font-black text-base sm:text-lg tracking-wider uppercase shadow-xl shadow-red-950 border-2 border-rose-300/40 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 z-20"
            >
              <Heart className="w-5 h-5 fill-white text-white" />
              <span>{yesButtonLabel}</span>
            </motion.button>

            {/* NO Button (Playfully teasing) */}
            <motion.button
              id="accept-gift-no-btn"
              onMouseEnter={handleNoHoverOrClick}
              onClick={handleNoHoverOrClick}
              disabled={isOpening}
              animate={{
                x: noPosition.x,
                y: noPosition.y,
                scale: Math.max(1 - noCount * 0.08, 0.7)
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="px-8 sm:px-10 py-3 sm:py-3.5 rounded-full bg-[#35121c] hover:bg-[#481826] text-rose-200 hover:text-white font-sans font-bold text-base sm:text-lg tracking-wider uppercase shadow-lg border-2 border-rose-500/40 flex items-center justify-center gap-2 cursor-pointer transition-colors active:scale-95"
            >
              <span>{getNoButtonText()}</span>
            </motion.button>
          </div>

          {/* Opening notification */}
          <AnimatePresence>
            {isOpening && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className="mt-6 flex flex-col items-center gap-1.5"
              >
                <div className="flex items-center gap-2 text-rose-300 font-handwriting text-2xl sm:text-3xl font-bold">
                  <Sparkles className="w-5 h-5 text-pink-400 animate-spin" />
                  <span>Opening your gift with love... 💕</span>
                  <Sparkles className="w-5 h-5 text-pink-400 animate-spin" />
                </div>
                <p className="text-xs font-sans text-pink-300/80">
                  *happy kitten purrs & cuddles* 🐾✨
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
