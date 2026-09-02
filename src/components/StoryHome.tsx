import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Heart, ArrowRight, Image as ImageIcon, Video } from 'lucide-react';
import { Chapter, SiteContent } from '../types';
import { isVideoMedia } from '../utils/media';

interface StoryHomeProps {
  content: SiteContent | null;
  chapters: Chapter[];
  onSelectChapter: (chapterId: string) => void;
}

export const StoryHome: React.FC<StoryHomeProps> = ({
  content,
  chapters,
  onSelectChapter
}) => {
  const welcomeTitle = content?.welcomeTitle || 'Welcome to our little story 💗';
  const welcomeMessage =
    content?.welcomeMessage ||
    'Some people come into your life unexpectedly... and somehow become your favorite part of it. This is a tiny collection of memories, moments, and all the little things that make me love you. 💕';
  const ourStoryTitle = content?.ourStoryTitle || 'OUR STORY';

  return (
    <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 z-10">
      {/* Top Romantic Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="text-center max-w-3xl mx-auto mb-14 sm:mb-20"
      >
        {/* Cute Scrapbook Header Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-950/80 text-rose-300 text-xs font-semibold uppercase tracking-wider mb-5 shadow-lg border border-rose-500/30 backdrop-blur-md">
          <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
          <span>A Private Digital Love Story</span>
          <Sparkles className="w-3.5 h-3.5 text-pink-400" />
        </div>

        <h1 className="text-3xl sm:text-5xl font-serif font-medium text-rose-50 tracking-tight leading-tight mb-6 drop-shadow-md">
          {welcomeTitle}
        </h1>

        {/* Handwritten / Scrapbook Styled Dark Love Note Card */}
        <div className="relative glass-card rounded-3xl p-6 sm:p-9 shadow-2xl shadow-black/80 border border-rose-500/30 transform -rotate-0.5 hover:rotate-0 transition-transform duration-300 bg-[#190b1c]/90">
          {/* Cute Washi Tape at Top Center */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-28 h-6 bg-rose-900/70 backdrop-blur-xs border border-rose-500/40 rounded-xs shadow-md -rotate-2 select-none opacity-90" />

          {/* Quotes / Note content */}
          <p className="font-handwriting text-2xl sm:text-3xl text-rose-200 font-medium leading-relaxed sm:leading-loose whitespace-pre-line">
            "{welcomeMessage}"
          </p>

          <div className="mt-5 flex items-center justify-center gap-2 text-rose-400 font-sans text-xs font-medium tracking-wide">
            <span>Forever yours</span>
            <span className="text-sm">💗</span>
          </div>
        </div>
      </motion.div>

      {/* Chapters Section Header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="text-center mb-10"
      >
        <div className="flex items-center justify-center gap-3">
          <div className="h-px w-12 sm:w-24 bg-gradient-to-r from-transparent to-rose-500/60" />
          <h2 className="text-sm sm:text-base font-sans font-bold tracking-widest text-rose-300 uppercase">
            {ourStoryTitle}
          </h2>
          <div className="h-px w-12 sm:w-24 bg-gradient-to-l from-transparent to-rose-500/60" />
        </div>
        <p className="font-serif italic text-rose-300/80 text-sm mt-1">
          Click any chapter to step inside our memories
        </p>
      </motion.div>

      {/* Chapter Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mb-16">
        {chapters.map((chapter, index) => {
          const isCoverVideo = isVideoMedia(chapter.coverImage);

          return (
            <motion.div
              key={chapter.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 * index + 0.3, duration: 0.6 }}
              whileHover={{ y: -8, scale: 1.015 }}
              className="group cursor-pointer flex flex-col"
              onClick={() => onSelectChapter(chapter.id)}
            >
              <div className="glass-card rounded-3xl overflow-hidden shadow-xl shadow-black/70 border border-rose-500/25 hover:border-rose-400/60 hover:shadow-2xl hover:shadow-rose-950/80 transition-all duration-300 flex flex-col h-full bg-[#180b1c]/90">
                {/* Cover Image / Video Container */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-950 flex items-center justify-center">
                  {isCoverVideo ? (
                    <video
                      ref={el => {
                        if (el) {
                          el.muted = true;
                          el.play().catch(() => {});
                        }
                      }}
                      src={chapter.coverImage}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="auto"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                    />
                  ) : (
                    <img
                      src={chapter.coverImage}
                      alt={chapter.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                      loading="lazy"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0e0611] via-black/20 to-transparent opacity-85 group-hover:opacity-60 transition-opacity duration-300 pointer-events-none" />

                  {/* Chapter Number Badge */}
                  <div className="absolute top-4 left-4 z-10">
                    <span className="px-3.5 py-1.5 rounded-full bg-[#1c0c20]/90 backdrop-blur-md text-rose-200 font-sans font-bold text-xs shadow-md border border-rose-500/40 tracking-wider">
                      {chapter.chapterNumber || `Chapter 0${index + 1}`}
                    </span>
                  </div>

                  {/* Video / Photo indicator */}
                  <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5">
                    {isCoverVideo && (
                      <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-pink-300 font-sans text-[11px] flex items-center gap-1 border border-pink-500/30">
                        <Video className="w-3 h-3" />
                      </span>
                    )}
                    {typeof chapter.photoCount === 'number' && (
                      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-rose-200 font-sans text-xs border border-white/10">
                        <ImageIcon className="w-3.5 h-3.5 text-rose-400" />
                        <span>{chapter.photoCount} {chapter.photoCount === 1 ? 'memory' : 'memories'}</span>
                      </div>
                    )}
                  </div>

                  {/* Floating Heart reaction on hover */}
                  <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 bg-rose-600 text-white p-2.5 rounded-full shadow-lg z-10">
                    <Heart className="w-4 h-4 fill-white" />
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-serif font-semibold text-rose-100 mb-2.5 group-hover:text-rose-400 transition-colors">
                      {chapter.title}
                    </h3>
                    <p className="text-rose-200/70 text-sm leading-relaxed line-clamp-3 font-sans">
                      {chapter.description}
                    </p>
                  </div>

                  <div className="pt-6 mt-4 border-t border-rose-500/20 flex items-center justify-between">
                    <span className="font-sans text-xs font-semibold text-rose-400 group-hover:text-rose-300 flex items-center gap-1.5 tracking-wide">
                      Open Chapter <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                    <span className="text-xs text-rose-300/60 font-serif italic">
                      Read memories
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Extra Romance Quote Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="text-center pt-8 border-t border-rose-500/20 pb-4 text-rose-300/70"
      >
        <p className="font-handwriting text-2xl text-rose-300 font-semibold mb-1">
          Made with all my heart, just for you 💗
        </p>
        <p className="text-xs font-sans text-rose-400/60">
          Every picture holds a memory, every memory holds my heart.
        </p>
      </motion.div>
    </div>
  );
};
