import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PasscodeLock } from './components/PasscodeLock';
import { GiftLanding } from './components/GiftLanding';
import { StoryHome } from './components/StoryHome';
import { ChapterView } from './components/ChapterView';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { FloatingHearts } from './components/FloatingHearts';
import { HeartCursor } from './components/HeartCursor';
import { RomanticMusicPlayer } from './components/RomanticMusicPlayer';
import { romanticAudio } from './utils/audio';
import { api } from './api';
import { Chapter, SiteContent, User } from './types';
import { Lock, Sparkles, Heart } from 'lucide-react';

type ViewMode = 'landing' | 'home' | 'chapter' | 'admin-login' | 'admin-dashboard';

export default function App() {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    return localStorage.getItem('love_story_unlocked') === 'true' || sessionStorage.getItem('love_story_unlocked') === 'true';
  });
  const [view, setView] = useState<ViewMode>('landing');
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [siteContent, setSiteContent] = useState<SiteContent | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Load public data & check auth on initial mount
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [contentData, chaptersData, authUser] = await Promise.all([
        api.getSiteContent().catch(() => null),
        api.getChapters().catch(() => []),
        api.checkAuth().catch(() => null)
      ]);
      if (contentData) {
        setSiteContent(contentData);
        romanticAudio.setGlobalAudio(
          contentData.bgMusicUrl,
          contentData.bgMusicTitle,
          contentData.bgMusicEnabled
        );
      }
      if (chaptersData) setChapters(chaptersData);
      if (authUser) setCurrentUser(authUser);

      // Check current hash on initial load
      const hash = window.location.hash;
      if (hash === '#admin') {
        setView(authUser ? 'admin-dashboard' : 'admin-login');
      } else if (hash === '#home') {
        setView('home');
      } else if (hash.startsWith('#chapter-')) {
        const chapterId = hash.replace('#chapter-', '');
        setActiveChapterId(chapterId);
        setView('chapter');
      } else {
        setView('landing');
      }
    } catch (err) {
      console.error('Failed to initialize app data', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();

    // Listen to hash changes
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#admin') {
        setView(prev => {
          // Keep admin dashboard if already logged in or current user exists
          return (currentUser || localStorage.getItem('love_story_admin_token')) ? 'admin-dashboard' : 'admin-login';
        });
      } else if (hash === '#home') {
        setView('home');
      } else if (hash.startsWith('#chapter-')) {
        const chapterId = hash.replace('#chapter-', '');
        setActiveChapterId(chapterId);
        setView('chapter');
      } else if (hash === '' || hash === '#landing') {
        setView('landing');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [loadData]);

  // Handlers
  const handleOpenGift = () => {
    setView('home');
    window.location.hash = '#home';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectChapter = (chapterId: string) => {
    setActiveChapterId(chapterId);
    setView('chapter');
    window.location.hash = `#chapter-${chapterId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToStory = () => {
    setActiveChapterId(null);
    setView('home');
    window.location.hash = '#home';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setIsUnlocked(true);
    localStorage.setItem('love_story_unlocked', 'true');
    setView('admin-dashboard');
    window.location.hash = '#admin';
  };

  const handleAdminLogout = () => {
    api.logout();
    setCurrentUser(null);
    setView('landing');
    window.location.hash = '';
  };

  const handleUnlockPasscode = () => {
    setIsUnlocked(true);
    localStorage.setItem('love_story_unlocked', 'true');
    sessionStorage.setItem('love_story_unlocked', 'true');
  };

  const allChapterIds = chapters.map(c => c.id);

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#0c0610] via-[#140a18] to-[#0a040d] text-rose-100 flex flex-col justify-between overflow-x-hidden selection:bg-rose-500 selection:text-white">
      {/* Deep Romantic Ambient Background Lights */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-rose-600/10 rounded-full blur-3xl pointer-events-none -z-0" />
      <div className="fixed bottom-10 right-1/4 w-[500px] h-[500px] bg-pink-600/10 rounded-full blur-3xl pointer-events-none -z-0" />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-rose-950/20 rounded-full blur-[140px] pointer-events-none -z-0" />

      {/* Interactive & Ambient Effects */}
      <FloatingHearts count={22} />
      <HeartCursor enabled={true} />

      {/* Floating Top Floating Utilities (Music Player + Discreet Admin Switch) */}
      <div className="fixed top-4 right-4 z-40 flex items-center gap-2.5">
        <RomanticMusicPlayer />

        {/* Discreet admin icon for quick access */}
        <button
          id="secret-admin-trigger-btn"
          onClick={() => {
            if (currentUser) {
              setView(view === 'admin-dashboard' ? 'home' : 'admin-dashboard');
            } else {
              setView(view === 'admin-login' ? 'home' : 'admin-login');
            }
          }}
          className="p-2.5 rounded-full bg-stone-900/80 hover:bg-stone-800 text-rose-300 hover:text-rose-200 backdrop-blur-md shadow-lg border border-rose-500/30 hover:border-rose-400 transition-all cursor-pointer"
          title={currentUser ? 'Admin Dashboard' : 'Admin Login'}
          aria-label="Admin settings"
        >
          <Lock className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Content View with Animation Transitions */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          {!isUnlocked && view !== 'admin-login' && view !== 'admin-dashboard' ? (
            <motion.div
              key="passcode-lock"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.4 }}
            >
              <PasscodeLock
                onUnlock={handleUnlockPasscode}
                onAdminClick={() => setView('admin-login')}
              />
            </motion.div>
          ) : view === 'landing' ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.5 }}
            >
              <GiftLanding
                siteContent={siteContent}
                onOpenGift={handleOpenGift}
              />
            </motion.div>
          ) : view === 'home' ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.5 }}
            >
              <StoryHome
                content={siteContent}
                chapters={chapters}
                onSelectChapter={handleSelectChapter}
              />
            </motion.div>
          ) : view === 'chapter' && activeChapterId ? (
            <motion.div
              key={`chapter-${activeChapterId}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4 }}
            >
              <ChapterView
                chapterId={activeChapterId}
                onBack={handleBackToStory}
                onSelectNextChapter={handleSelectChapter}
                allChapterIds={allChapterIds}
              />
            </motion.div>
          ) : view === 'admin-login' ? (
            <motion.div
              key="admin-login"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <AdminLogin
                onSuccess={handleAdminLoginSuccess}
                onBackToPublic={() => setView('home')}
              />
            </motion.div>
          ) : view === 'admin-dashboard' && currentUser ? (
            <motion.div
              key="admin-dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <AdminDashboard
                user={currentUser}
                onLogout={handleAdminLogout}
                onPreviewPublic={() => setView('home')}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </main>

      {/* Sweet Footer for Public Pages */}
      {view !== 'admin-dashboard' && view !== 'admin-login' && (
        <footer className="py-8 text-center text-xs text-rose-300/70 z-10 relative">
          <div className="flex items-center justify-center gap-2 font-sans tracking-wide">
            <span>Crafted with endless love for you</span>
            <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500 inline-block animate-pulse shadow-rose-500/50" />
            <span className="text-rose-400/60">• Forever & Always</span>
          </div>
        </footer>
      )}
    </div>
  );
}
