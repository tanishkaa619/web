import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Heart,
  ChevronLeft,
  ChevronRight,
  X,
  Calendar,
  Sparkles,
  ArrowRight,
  Video,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Music
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ChapterDetail, Photo } from '../types';
import { api } from '../api';
import { isVideoMedia } from '../utils/media';
import { romanticAudio, AudioState } from '../utils/audio';

// Dedicated Video Preview Component with Autoplay Assurance
const VideoCardPreview: React.FC<{ src: string; title?: string }> = ({ src, title }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    
    // Attempt play immediately
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Autoplay fallback
      });
    }
  }, [src]);

  return (
    <div
      className="w-full h-full relative flex items-center justify-center bg-stone-950 overflow-hidden group/vid"
      onMouseEnter={() => {
        videoRef.current?.play().catch(() => {});
      }}
      onClick={(e) => {
        // Toggle play if clicked on thumbnail
        if (videoRef.current) {
          if (videoRef.current.paused) {
            videoRef.current.play().catch(() => {});
          }
        }
      }}
    >
      <video
        ref={el => {
          videoRef.current = el;
          if (el) {
            el.muted = true;
            el.play().catch(() => {});
          }
        }}
        src={src}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
      {/* Subtle Dark Vignette & Play Indicator */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />
      
      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center pointer-events-none">
        <div className="w-11 h-11 rounded-full bg-rose-600/90 text-white flex items-center justify-center shadow-lg shadow-rose-950/80 group-hover:scale-110 transition-transform border border-rose-300/40">
          <Play className="w-4 h-4 fill-white ml-0.5" />
        </div>
      </div>

      {/* Video Badge */}
      <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md text-rose-200 text-[11px] font-sans font-semibold flex items-center gap-1.5 border border-pink-500/30 z-10 pointer-events-none">
        <Video className="w-3 h-3 text-pink-400 animate-pulse" />
        <span>Video Memory</span>
      </div>
    </div>
  );
};

interface ChapterViewProps {
  chapterId: string;
  onBack: () => void;
  onSelectNextChapter?: (nextChapterId: string) => void;
  allChapterIds?: string[];
}

export const ChapterView: React.FC<ChapterViewProps> = ({
  chapterId,
  onBack,
  onSelectNextChapter,
  allChapterIds = []
}) => {
  const [chapter, setChapter] = useState<ChapterDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const [likedPhotos, setLikedPhotos] = useState<Record<string, boolean>>({});
  const [photoLikes, setPhotoLikes] = useState<Record<string, number>>({});
  const [audioState, setAudioState] = useState<AudioState>(romanticAudio.getState());

  useEffect(() => {
    const unsub = romanticAudio.subscribe(setAudioState);
    return () => unsub();
  }, []);

  const loadChapter = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getChapterById(chapterId);
      setChapter(data);

      // Initialize like counts
      const likesMap: Record<string, number> = {};
      data.photos.forEach(p => {
        likesMap[p.id] = p.likesCount || 0;
      });
      setPhotoLikes(likesMap);
    } catch (err) {
      console.error('Failed to load chapter', err);
    } finally {
      setLoading(false);
    }
  }, [chapterId]);

  useEffect(() => {
    loadChapter();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    return () => {
      // Exit chapter audio when leaving chapter view
      romanticAudio.exitChapter();
    };
  }, [loadChapter]);

  const handleLike = async (e: React.MouseEvent, photoId: string) => {
    e.stopPropagation();
    const isLiked = likedPhotos[photoId];

    // Optimistic update
    setLikedPhotos(prev => ({ ...prev, [photoId]: !isLiked }));
    setPhotoLikes(prev => ({
      ...prev,
      [photoId]: (prev[photoId] || 0) + (isLiked ? -1 : 1)
    }));

    if (!isLiked) {
      // Small sparkle burst
      const rect = (e.target as HTMLElement).getBoundingClientRect();
      const x = (rect.left + rect.width / 2) / window.innerWidth;
      const y = (rect.top + rect.height / 2) / window.innerHeight;

      confetti({
        particleCount: 18,
        spread: 45,
        origin: { x, y },
        colors: ['#fa3860', '#ff6b87', '#ffa3b3', '#ffffff']
      });

      try {
        await api.likePhoto(photoId);
      } catch (err) {
        console.error('Failed to save like', err);
      }
    }
  };

  const handleNextPhoto = useCallback(() => {
    if (!chapter || selectedPhotoIndex === null) return;
    setSelectedPhotoIndex((selectedPhotoIndex + 1) % chapter.photos.length);
  }, [chapter, selectedPhotoIndex]);

  const handlePrevPhoto = useCallback(() => {
    if (!chapter || selectedPhotoIndex === null) return;
    setSelectedPhotoIndex(
      (selectedPhotoIndex - 1 + chapter.photos.length) % chapter.photos.length
    );
  }, [chapter, selectedPhotoIndex]);

  // Keyboard navigation for Lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedPhotoIndex === null) return;
      if (e.key === 'Escape') setSelectedPhotoIndex(null);
      if (e.key === 'ArrowRight') handleNextPhoto();
      if (e.key === 'ArrowLeft') handlePrevPhoto();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedPhotoIndex, handleNextPhoto, handlePrevPhoto]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-rose-400">
        <div className="w-12 h-12 rounded-full border-3 border-rose-950 border-t-rose-500 animate-spin" />
        <p className="font-handwriting text-3xl animate-pulse text-rose-300">Loading our memories... 💗</p>
      </div>
    );
  }

  if (!chapter) {
    return (
      <div className="text-center py-20">
        <p className="text-rose-300 mb-4">Chapter not found.</p>
        <button
          onClick={onBack}
          className="px-6 py-2.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-sans text-sm font-semibold cursor-pointer shadow-lg"
        >
          Return to Story
        </button>
      </div>
    );
  }

  const currentPhoto =
    selectedPhotoIndex !== null && chapter.photos[selectedPhotoIndex]
      ? chapter.photos[selectedPhotoIndex]
      : null;

  // Calculate Next Chapter ID
  const currentIndex = allChapterIds.indexOf(chapterId);
  const nextChapterId =
    currentIndex >= 0 && currentIndex < allChapterIds.length - 1
      ? allChapterIds[currentIndex + 1]
      : null;

  return (
    <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 z-10">
      {/* Back Navigation Bar */}
      <div className="flex items-center justify-between mb-8">
        <button
          id="chapter-back-btn"
          onClick={onBack}
          className="group flex items-center gap-2 px-4 py-2 rounded-full bg-[#1c0c20]/90 backdrop-blur-md hover:bg-[#28122c] text-rose-200 text-xs font-semibold shadow-md border border-rose-500/30 transition-all hover:shadow-rose-950/60 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform text-rose-400" />
          <span>Back to All Chapters</span>
        </button>

        <span className="text-xs font-sans font-medium text-rose-300 bg-rose-950/80 border border-rose-500/30 px-3.5 py-1 rounded-full shadow-md">
          {chapter.photos.length} {chapter.photos.length === 1 ? 'memory' : 'memories'} captured
        </span>
      </div>

      {/* Romantic Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="glass-card rounded-3xl p-6 sm:p-10 mb-12 shadow-2xl shadow-black/80 border border-rose-500/30 relative overflow-hidden bg-[#180b1c]/90"
      >
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gradient-to-r from-rose-600 to-pink-600 text-white text-xs font-bold uppercase tracking-wider mb-4 shadow-md">
            <span>{chapter.chapterNumber || 'Chapter'}</span>
            <Sparkles className="w-3 h-3 text-rose-200" />
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-semibold text-rose-50 tracking-tight leading-tight mb-4 drop-shadow-md">
            {chapter.title}
          </h1>

          <p className="text-rose-200/80 sm:text-lg font-sans leading-relaxed mb-6">
            {chapter.description}
          </p>

          {/* Continuous Website Soundtrack Badge & Controls */}
          <div className="inline-flex items-center gap-3.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-pink-950/90 via-[#230d27] to-rose-950/90 border border-pink-500/40 shadow-xl backdrop-blur-md">
            <button
              type="button"
              id="chapter-soundtrack-toggle-btn"
              onClick={() => romanticAudio.toggle()}
              className="w-9 h-9 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-400 hover:to-pink-400 text-white flex items-center justify-center shadow-md shadow-rose-950 cursor-pointer active:scale-95 transition-all shrink-0 border border-pink-300/40"
              title={audioState.isPlaying ? 'Pause music' : 'Play music'}
              aria-label={audioState.isPlaying ? 'Pause music' : 'Play music'}
            >
              {audioState.isPlaying ? (
                <Pause className="w-4 h-4 fill-white" />
              ) : (
                <Play className="w-4 h-4 fill-white ml-0.5" />
              )}
            </button>
            <div className="flex flex-col text-left">
              <span className="text-[10px] font-bold uppercase tracking-wider text-pink-300 flex items-center gap-1.5">
                <Music className="w-3 h-3 text-pink-400" />
                <span>{audioState.isPlaying ? 'Now Playing Soundtrack' : 'Soundtrack (Paused)'}</span>
              </span>
              <span className="text-xs font-serif font-medium text-rose-100 max-w-[200px] sm:max-w-xs truncate">
                {audioState.currentTitle}
              </span>
            </div>

            {audioState.isPlaying && (
              <div className="flex items-center gap-1 h-3.5 px-1.5 shrink-0">
                <span className="w-0.5 h-3 bg-pink-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-0.5 h-4 bg-pink-300 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-0.5 h-2.5 bg-rose-400 rounded-full animate-bounce" />
              </div>
            )}
          </div>
        </div>

        {/* Subtle decorative background heart glow */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-rose-600/15 rounded-full blur-3xl -z-0 pointer-events-none" />
      </motion.div>

      {/* Photos & Videos Gallery */}
      {chapter.photos.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center my-8 bg-[#180b1c]/80 border-rose-500/25">
          <Heart className="w-10 h-10 text-rose-400 mx-auto mb-3" />
          <p className="font-handwriting text-3xl text-rose-300">
            No memories added to this chapter yet!
          </p>
          <p className="text-xs text-rose-400/70 mt-1 font-sans">
            Add photos or videos from the Admin Studio to fill this scrapbook with love.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-16">
          {chapter.photos.map((photo, index) => {
            const isLiked = likedPhotos[photo.id];
            const likes = photoLikes[photo.id] || 0;
            const isVideo = isVideoMedia(photo.imageUrl, photo.mediaType);

            return (
              <motion.div
                key={photo.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.08, duration: 0.5 }}
                whileHover={{ y: -6 }}
                onClick={() => setSelectedPhotoIndex(index)}
                className="group cursor-pointer flex flex-col glass-card rounded-3xl overflow-hidden shadow-xl shadow-black/80 hover:shadow-2xl hover:shadow-rose-950/90 border border-rose-500/25 hover:border-rose-400/60 transition-all duration-300 bg-[#180b1c]/90"
              >
                {/* Photo / Video Scrapbook Frame */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-950 flex items-center justify-center">
                  {isVideo ? (
                    <VideoCardPreview src={photo.imageUrl} title={photo.title} />
                  ) : (
                    <img
                      src={photo.imageUrl}
                      alt={photo.title || 'Memory photo'}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-106"
                      loading="lazy"
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4 text-white pointer-events-none z-10">
                    <span className="text-xs font-sans font-medium tracking-wide text-rose-200">
                      Click to expand {isVideo ? '🎬' : '🔍'}
                    </span>
                  </div>

                  {/* Date Badge */}
                  {photo.date && (
                    <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#1b0b1e]/90 backdrop-blur-md text-rose-200 font-sans text-xs font-semibold shadow-md flex items-center gap-1.5 border border-rose-500/30 z-10">
                      <Calendar className="w-3 h-3 text-rose-400" />
                      <span>{photo.date}</span>
                    </div>
                  )}

                  {/* Like Button */}
                  <button
                    onClick={e => handleLike(e, photo.id)}
                    aria-label="Heart this memory"
                    className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all duration-200 shadow-lg z-20 cursor-pointer ${
                      isLiked
                        ? 'bg-rose-600 text-white scale-110 shadow-rose-950'
                        : 'bg-[#1b0b1e]/85 hover:bg-[#29102c] text-rose-300 hover:text-rose-100 border border-rose-500/30'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 transition-transform active:scale-125 ${
                        isLiked ? 'fill-white text-white' : ''
                      }`}
                    />
                  </button>
                </div>

                {/* Scrapbook Note Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {photo.title && (
                      <h3 className="font-serif font-semibold text-lg text-rose-100 mb-2 group-hover:text-rose-400 transition-colors flex items-center gap-1.5">
                        {isVideo && <Video className="w-3.5 h-3.5 text-pink-400 shrink-0" />}
                        <span>{photo.title}</span>
                      </h3>
                    )}
                    <p className="font-handwriting text-2xl sm:text-2xl text-rose-200/90 font-medium leading-snug whitespace-pre-line">
                      "{photo.note}"
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-rose-500/20 flex items-center justify-between text-xs text-rose-300/70 font-sans">
                    <span className="flex items-center gap-1 text-rose-400 font-semibold">
                      <Heart className="w-3.5 h-3.5 fill-rose-500" />
                      <span>{likes} {likes === 1 ? 'love' : 'loves'}</span>
                    </span>
                    <span className="text-rose-400 group-hover:text-rose-300 group-hover:underline font-medium">
                      {isVideo ? 'Play full video →' : 'View full memory →'}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* End of Chapter Romantic Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card rounded-3xl p-8 sm:p-10 text-center shadow-2xl shadow-black/80 border border-rose-500/30 my-10 max-w-2xl mx-auto bg-[#180b1c]/90"
      >
        <div className="w-14 h-14 bg-rose-950/80 border border-rose-500/30 rounded-full flex items-center justify-center mx-auto mb-4 text-rose-400 shadow-inner">
          <Heart className="w-7 h-7 fill-rose-500 text-rose-500 animate-pulse" />
        </div>

        <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-rose-100 mb-2">
          You reached the end of this chapter 🥺💕
        </h2>

        <p className="font-handwriting text-2xl text-rose-300 font-medium mb-6">
          Thank you for every smile, every hug, and every second with you.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={onBack}
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#241026] text-rose-200 hover:bg-[#321535] border border-rose-500/30 font-sans font-semibold text-xs tracking-wide shadow-md transition-all cursor-pointer"
          >
            Back to All Chapters
          </button>

          {nextChapterId && onSelectNextChapter && (
            <button
              onClick={() => onSelectNextChapter(nextChapterId)}
              className="w-full sm:w-auto px-7 py-3 rounded-full bg-gradient-to-r from-rose-600 via-rose-500 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-sans font-semibold text-xs tracking-wide shadow-lg shadow-rose-950 transition-all flex items-center justify-center gap-2 cursor-pointer border border-rose-400/30"
            >
              <span>Next Chapter</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </motion.div>

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {selectedPhotoIndex !== null && currentPhoto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-xl select-none">
            {/* Close Button */}
            <button
              onClick={() => setSelectedPhotoIndex(null)}
              className="absolute top-4 right-4 z-50 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all backdrop-blur-md cursor-pointer border border-white/15 shadow-lg"
              aria-label="Close modal"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Left Prev Arrow */}
            {chapter.photos.length > 1 && (
              <button
                onClick={e => {
                  e.stopPropagation();
                  handlePrevPhoto();
                }}
                className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 z-50 p-3 sm:p-4 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all backdrop-blur-md cursor-pointer border border-white/15 shadow-lg"
                aria-label="Previous memory"
              >
                <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7" />
              </button>
            )}

            {/* Right Next Arrow */}
            {chapter.photos.length > 1 && (
              <button
                onClick={e => {
                  e.stopPropagation();
                  handleNextPhoto();
                }}
                className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 z-50 p-3 sm:p-4 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all backdrop-blur-md cursor-pointer border border-white/15 shadow-lg"
                aria-label="Next memory"
              >
                <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7" />
              </button>
            )}

            {/* Modal Content */}
            <motion.div
              key={currentPhoto.id}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.3 }}
              className="max-w-4xl w-full max-h-[92vh] flex flex-col md:flex-row bg-[#180b1c] rounded-3xl overflow-hidden shadow-2xl border border-rose-500/40 z-10"
              onClick={e => e.stopPropagation()}
            >
              {/* Photo / Video Area */}
              <div className="md:w-3/5 bg-black flex items-center justify-center relative overflow-hidden min-h-[300px] md:min-h-[500px]">
                {isVideoMedia(currentPhoto.imageUrl, currentPhoto.mediaType) ? (
                  <video
                    key={currentPhoto.id}
                    src={currentPhoto.imageUrl}
                    controls
                    autoPlay
                    playsInline
                    loop
                    preload="auto"
                    className="max-w-full max-h-[70vh] md:max-h-[85vh] object-contain"
                  />
                ) : (
                  <img
                    src={currentPhoto.imageUrl}
                    alt={currentPhoto.title || 'Memory photo'}
                    className="max-w-full max-h-[70vh] md:max-h-[85vh] object-contain"
                  />
                )}
              </div>

              {/* Scrapbook Note Area */}
              <div className="md:w-2/5 p-6 sm:p-8 flex flex-col justify-between bg-[#1f0d23] overflow-y-auto max-h-[40vh] md:max-h-full border-t md:border-t-0 md:border-l border-rose-500/20">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="text-xs font-sans font-bold text-rose-400 uppercase tracking-widest">
                      Memory {selectedPhotoIndex + 1} of {chapter.photos.length}
                    </span>

                    {currentPhoto.date && (
                      <span className="flex items-center gap-1 text-xs text-rose-300 font-sans font-medium bg-rose-950/80 px-2.5 py-1 rounded-full border border-rose-500/30">
                        <Calendar className="w-3 h-3 text-rose-400" />
                        {currentPhoto.date}
                      </span>
                    )}
                  </div>

                  {currentPhoto.title && (
                    <h3 className="text-2xl font-serif font-bold text-rose-100 mb-3 leading-snug flex items-center gap-2">
                      {isVideoMedia(currentPhoto.imageUrl, currentPhoto.mediaType) && (
                        <Video className="w-5 h-5 text-pink-400 shrink-0" />
                      )}
                      <span>{currentPhoto.title}</span>
                    </h3>
                  )}

                  <div className="bg-[#140717]/80 p-5 rounded-2xl border border-rose-500/30 shadow-inner">
                    <p className="font-handwriting text-2xl sm:text-3xl text-rose-200 leading-relaxed font-medium whitespace-pre-line">
                      "{currentPhoto.note}"
                    </p>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-rose-500/25 flex items-center justify-between">
                  <button
                    onClick={e => handleLike(e, currentPhoto.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full font-sans text-xs font-semibold transition-all shadow-md cursor-pointer ${
                      likedPhotos[currentPhoto.id]
                        ? 'bg-rose-600 text-white shadow-rose-950'
                        : 'bg-[#2a112d] hover:bg-[#38153d] text-rose-200 border border-rose-500/30'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        likedPhotos[currentPhoto.id] ? 'fill-white' : ''
                      }`}
                    />
                    <span>
                      {likedPhotos[currentPhoto.id] ? 'Loved' : 'Love this'} (
                      {photoLikes[currentPhoto.id] || 0})
                    </span>
                  </button>

                  <span className="text-xs text-rose-400/70 font-serif italic">
                    Forever & Always 💗
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
