import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Image as ImageIcon,
  MessageSquareHeart,
  Settings,
  Plus,
  Trash2,
  Edit2,
  Upload,
  ArrowUp,
  ArrowDown,
  Eye,
  LogOut,
  Save,
  Check,
  AlertCircle,
  RefreshCw,
  Heart,
  Calendar,
  Sparkles,
  ExternalLink,
  Images,
  FolderHeart,
  Video,
  Play,
  Film,
  Music,
  Lock,
  Unlock,
  KeyRound,
  EyeOff
} from 'lucide-react';
import { api } from '../../api';
import { Chapter, Photo, SiteContent, User } from '../../types';
import { ImageUploadZone } from './ImageUploadZone';
import { AudioUploadZone } from './AudioUploadZone';
import { BatchPhotoUploader } from './BatchPhotoUploader';
import { isVideoMedia } from '../../utils/media';
import { romanticAudio } from '../../utils/audio';
import originalCatImg from '../../assets/images/original_cute_cat_1788067472750.jpg';

interface AdminDashboardProps {
  user: User;
  onLogout: () => void;
  onPreviewPublic: () => void;
}

type TabType = 'content' | 'chapters' | 'photos' | 'music' | 'settings';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  onLogout,
  onPreviewPublic
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('content');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Data
  const [siteContent, setSiteContent] = useState<SiteContent | null>(null);
  const [showPasscodeInAdmin, setShowPasscodeInAdmin] = useState(false);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [selectedChapterFilter, setSelectedChapterFilter] = useState<string>('all');

  // Chapter Edit/Create Modal State
  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);
  const [isChapterModalOpen, setIsChapterModalOpen] = useState(false);
  const [chapterForm, setChapterForm] = useState<{
    chapterNumber: string;
    title: string;
    description: string;
    coverImage: string;
    audioUrl?: string;
    audioTitle?: string;
  }>({
    chapterNumber: '',
    title: '',
    description: '',
    coverImage: '',
    audioUrl: '',
    audioTitle: ''
  });

  // Photo Edit/Create Modal State
  const [editingPhoto, setEditingPhoto] = useState<Photo | null>(null);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [batchPresetChapterId, setBatchPresetChapterId] = useState<string | undefined>(undefined);
  const [photoForm, setPhotoForm] = useState<{
    chapterId: string;
    imageUrl: string;
    mediaType?: 'image' | 'video';
    title: string;
    note: string;
    date: string;
  }>({
    chapterId: '',
    imageUrl: '',
    mediaType: 'image',
    title: '',
    note: '',
    date: ''
  });

  // Settings State
  const [newEmail, setNewEmail] = useState(user.email);
  const [newPassword, setNewPassword] = useState('');

  // In-App Confirmation Dialog State (replacing iframe-blocked window.confirm)
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    isDestructive?: boolean;
    onConfirm: () => void | Promise<void>;
  } | null>(null);

  const loadAllData = async () => {
    try {
      setLoading(true);
      const [contentData, chaptersData, photosData] = await Promise.all([
        api.getSiteContent(),
        api.getChapters(),
        api.getPhotos()
      ]);
      setSiteContent(contentData);
      setChapters(chaptersData);
      setPhotos(photosData);
    } catch (err) {
      console.error('Failed to load admin data', err);
      showStatus('error', 'Failed to load data from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const showStatus = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  // ----------------------------------------
  // SITE CONTENT HANDLERS
  // ----------------------------------------
  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteContent) return;
    try {
      setSaving(true);
      const updated = await api.updateSiteContent(siteContent);
      setSiteContent(updated);
      
      // Update global continuous audio immediately
      romanticAudio.setGlobalAudio(
        updated.bgMusicUrl || '',
        updated.bgMusicTitle || 'Until I Found You',
        updated.bgMusicEnabled !== false
      );

      showStatus('success', '✨ Site settings & soundtrack updated successfully!');
    } catch (err: any) {
      showStatus('error', err.message || 'Failed to update content');
    } finally {
      setSaving(false);
    }
  };

  // ----------------------------------------
  // CHAPTER HANDLERS
  // ----------------------------------------
  const openCreateChapterModal = () => {
    setEditingChapter(null);
    setChapterForm({
      chapterNumber: `Chapter ${String(chapters.length + 1).padStart(2, '0')}`,
      title: '',
      description: '',
      coverImage: '',
      audioUrl: '',
      audioTitle: ''
    });
    setIsChapterModalOpen(true);
  };

  const openEditChapterModal = (chapter: Chapter) => {
    setEditingChapter(chapter);
    setChapterForm({
      chapterNumber: chapter.chapterNumber,
      title: chapter.title,
      description: chapter.description,
      coverImage: chapter.coverImage,
      audioUrl: chapter.audioUrl || '',
      audioTitle: chapter.audioTitle || ''
    });
    setIsChapterModalOpen(true);
  };

  const handleSaveChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapterForm.title) {
      showStatus('error', 'Chapter title is required.');
      return;
    }

    try {
      setSaving(true);
      if (editingChapter) {
        await api.updateChapter(editingChapter.id, chapterForm);
        showStatus('success', `Updated "${chapterForm.title}" 💖`);
      } else {
        await api.createChapter(chapterForm);
        showStatus('success', `Created new chapter "${chapterForm.title}" ✨`);
      }
      setIsChapterModalOpen(false);
      await loadAllData();
    } catch (err: any) {
      showStatus('error', err.message || 'Failed to save chapter');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteChapter = (id: string, title: string) => {
    setConfirmDialog({
      isOpen: true,
      title: `Delete "${title}"?`,
      message: `Are you sure you want to delete chapter "${title}"? All pictures and love notes inside this chapter will also be permanently deleted from the scrapbook.`,
      confirmLabel: 'Delete Chapter',
      isDestructive: true,
      onConfirm: async () => {
        try {
          setLoading(true);
          await api.deleteChapter(id);
          showStatus('success', `Deleted chapter "${title}"`);
          await loadAllData();
        } catch (err: any) {
          showStatus('error', err.message || 'Failed to delete chapter');
        } finally {
          setLoading(false);
          setConfirmDialog(null);
        }
      }
    });
  };

  const handleMoveChapter = async (index: number, direction: 'up' | 'down') => {
    const newChapters = [...chapters];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newChapters.length) return;

    const temp = newChapters[index];
    newChapters[index] = newChapters[targetIndex];
    newChapters[targetIndex] = temp;

    setChapters(newChapters);
    try {
      await api.reorderChapters(newChapters.map(c => c.id));
      showStatus('success', 'Chapter order updated ✨');
    } catch (err: any) {
      showStatus('error', 'Failed to save reorder');
      await loadAllData();
    }
  };

  // ----------------------------------------
  // PHOTO & VIDEO HANDLERS
  // ----------------------------------------
  const openCreatePhotoModal = (presetChapterId?: string) => {
    setEditingPhoto(null);
    setPhotoForm({
      chapterId: presetChapterId || (chapters[0]?.id ?? ''),
      imageUrl: '',
      mediaType: 'image',
      title: '',
      note: '',
      date: ''
    });
    setIsPhotoModalOpen(true);
  };

  const openEditPhotoModal = (photo: Photo) => {
    setEditingPhoto(photo);
    setPhotoForm({
      chapterId: photo.chapterId,
      imageUrl: photo.imageUrl,
      mediaType: photo.mediaType || (isVideoMedia(photo.imageUrl) ? 'video' : 'image'),
      title: photo.title || '',
      note: photo.note,
      date: photo.date || ''
    });
    setIsPhotoModalOpen(true);
  };

  const openBatchUploader = (presetChapterId?: string) => {
    setBatchPresetChapterId(presetChapterId || (selectedChapterFilter !== 'all' ? selectedChapterFilter : chapters[0]?.id));
    setIsBatchModalOpen(true);
  };

  const handleSavePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoForm.chapterId) {
      showStatus('error', 'Please choose a chapter for this memory.');
      return;
    }
    if (!photoForm.imageUrl) {
      showStatus('error', 'Please choose a photo or video from your device.');
      return;
    }
    if (!photoForm.note) {
      showStatus('error', 'Please write a sweet romantic note or caption.');
      return;
    }

    try {
      setSaving(true);
      if (editingPhoto) {
        await api.updatePhoto(editingPhoto.id, photoForm);
        showStatus('success', 'Memory updated 💕');
      } else {
        await api.createPhoto(photoForm);
        showStatus('success', 'New memory added to scrapbook 📸🎬');
      }
      setIsPhotoModalOpen(false);
      await loadAllData();
    } catch (err: any) {
      showStatus('error', err.message || 'Failed to save memory');
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePhoto = (id: string, title?: string) => {
    setConfirmDialog({
      isOpen: true,
      title: title ? `Delete "${title}"?` : 'Delete Memory?',
      message: 'Are you sure you want to delete this memory from the scrapbook?',
      confirmLabel: 'Delete Memory',
      isDestructive: true,
      onConfirm: async () => {
        try {
          setLoading(true);
          await api.deletePhoto(id);
          showStatus('success', 'Memory deleted from scrapbook.');
          await loadAllData();
        } catch (err: any) {
          showStatus('error', err.message || 'Failed to delete photo');
        } finally {
          setLoading(false);
          setConfirmDialog(null);
        }
      }
    });
  };

  const handleMovePhoto = async (photo: Photo, direction: 'up' | 'down') => {
    const chapterPhotos = photos.filter(p => p.chapterId === photo.chapterId);
    const index = chapterPhotos.findIndex(p => p.id === photo.id);
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= chapterPhotos.length) return;

    const newPhotos = [...chapterPhotos];
    const temp = newPhotos[index];
    newPhotos[index] = newPhotos[targetIndex];
    newPhotos[targetIndex] = temp;

    try {
      await api.reorderPhotos(photo.chapterId, newPhotos.map(p => p.id));
      showStatus('success', 'Photo order saved ✨');
      await loadAllData();
    } catch (err: any) {
      showStatus('error', 'Failed to save photo order');
    }
  };

  // ----------------------------------------
  // SETTINGS & ACCOUNT HANDLERS
  // ----------------------------------------
  const handleUpdateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await api.updateProfile(newEmail, newPassword || undefined);
      showStatus('success', 'Admin profile updated! 🔒');
      setNewPassword('');
    } catch (err: any) {
      showStatus('error', err.message || 'Failed to update account');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDemo = () => {
    setConfirmDialog({
      isOpen: true,
      title: 'Reset to Demo Data?',
      message: 'Reset all chapters, photos and messages back to the original demo scrapbook? Any custom additions will be reset.',
      confirmLabel: 'Reset Everything',
      isDestructive: true,
      onConfirm: async () => {
        try {
          setLoading(true);
          await api.resetDemoData();
          showStatus('success', 'Reset to demo scrapbook data!');
          await loadAllData();
        } catch (err: any) {
          showStatus('error', err.message || 'Failed to reset');
        } finally {
          setLoading(false);
          setConfirmDialog(null);
        }
      }
    });
  };

  const filteredPhotos =
    selectedChapterFilter === 'all'
      ? photos
      : photos.filter(p => p.chapterId === selectedChapterFilter);

  return (
    <div className="min-h-screen pb-16 z-10 relative max-w-6xl mx-auto px-4 sm:px-6 pt-6">
      {/* Top Admin Navbar */}
      <header className="glass-card rounded-3xl p-4 sm:p-5 mb-8 shadow-md border border-rose-200/80 flex flex-wrap items-center justify-between gap-4 bg-white/90">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-rose-500 rounded-2xl flex items-center justify-center text-white shadow-md shadow-rose-300/40">
            <Heart className="w-5 h-5 fill-white" />
          </div>
          <div>
            <h1 className="font-serif font-bold text-lg text-rose-950">
              Scrapbook Admin Studio
            </h1>
            <p className="text-xs text-stone-600 font-sans">
              Signed in as <span className="font-semibold text-rose-700">{user.email}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            id="admin-preview-site-btn"
            onClick={onPreviewPublic}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-100 hover:bg-rose-200 text-rose-900 font-sans text-xs font-semibold transition-all border border-rose-300/60 cursor-pointer shadow-xs"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview Boyfriend View</span>
          </button>

          <button
            id="admin-logout-btn"
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-stone-100 hover:bg-rose-50 text-stone-700 hover:text-rose-700 font-sans text-xs font-medium transition-all border border-stone-200 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Status Toast Alert */}
      <AnimatePresence>
        {statusMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`mb-6 p-4 rounded-2xl text-xs font-semibold flex items-center gap-2.5 shadow-md ${
              statusMessage.type === 'success'
                ? 'bg-rose-500 text-white shadow-rose-200'
                : 'bg-red-600 text-white'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <Check className="w-4 h-4" />
            ) : (
              <AlertCircle className="w-4 h-4" />
            )}
            <span>{statusMessage.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 border-b border-rose-200 pb-3">
        <button
          onClick={() => setActiveTab('content')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-sans text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'content'
              ? 'bg-rose-500 text-white shadow-md shadow-rose-300/50'
              : 'bg-white/80 text-stone-600 hover:bg-white hover:text-rose-700 border border-rose-100'
          }`}
        >
          <MessageSquareHeart className="w-4 h-4" />
          <span>First Page & Story Love Note 💌</span>
        </button>

        <button
          onClick={() => setActiveTab('chapters')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-sans text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'chapters'
              ? 'bg-rose-500 text-white shadow-md shadow-rose-300/50'
              : 'bg-white/80 text-stone-600 hover:bg-white hover:text-rose-700 border border-rose-100'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Chapters ({chapters.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('photos')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-sans text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'photos'
              ? 'bg-rose-500 text-white shadow-md shadow-rose-300/50'
              : 'bg-white/80 text-stone-600 hover:bg-white hover:text-rose-700 border border-rose-100'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          <span>Photos, Videos & Notes ({photos.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('music')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-sans text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'music'
              ? 'bg-rose-500 text-white shadow-md shadow-rose-300/50'
              : 'bg-white/80 text-stone-600 hover:bg-white hover:text-rose-700 border border-rose-100'
          }`}
        >
          <Music className="w-4 h-4" />
          <span>Website Music 🎵</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-sans text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-rose-500 text-white shadow-md shadow-rose-300/50'
              : 'bg-white/80 text-stone-600 hover:bg-white hover:text-rose-700 border border-rose-100'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Account & Reset</span>
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center text-rose-600">
          <div className="w-10 h-10 rounded-full border-3 border-rose-200 border-t-rose-500 animate-spin mx-auto mb-3" />
          <p className="font-handwriting text-xl">Loading studio data...</p>
        </div>
      ) : (
        <>
          {/* ================================================== */}
          {/* TAB 1: SITE CONTENT & WELCOME MESSAGE */}
          {/* ================================================== */}
          {activeTab === 'content' && siteContent && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              {/* SECTION 0: WEBSITE ENTRY PASSCODE (SECRET GATE CODE) */}
              <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-xl border-2 border-rose-300/80 bg-gradient-to-br from-rose-50/60 via-white to-pink-50/40">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-rose-100">
                  <div>
                    <h2 className="text-xl font-serif font-bold text-rose-950 flex items-center gap-2">
                      <KeyRound className="w-5 h-5 text-rose-600" />
                      <span>First Screen: Secret Website Passcode 🔐</span>
                    </h2>
                    <p className="text-xs text-stone-600 font-sans mt-1">
                      Visitors must enter this secret code before entering the website. Default code is <strong className="font-mono text-rose-900">210406</strong>. (The passcode is kept private and not displayed on the entry page).
                    </p>
                  </div>
                  <span className="px-3.5 py-1 rounded-full bg-rose-200/80 text-rose-900 text-xs font-bold font-sans">
                    Gate 1 Passcode
                  </span>
                </div>

                <div className="max-w-xl space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-rose-900 mb-1">
                      Website Access Passcode (Secret Code)
                    </label>
                    <div className="relative flex items-center">
                      <input
                        type={showPasscodeInAdmin ? 'text' : 'password'}
                        value={siteContent.entryPasscode || ''}
                        onChange={e =>
                          setSiteContent({
                            ...siteContent,
                            entryPasscode: e.target.value
                          })
                        }
                        placeholder="210406"
                        className="w-full px-4 py-3 bg-white border-2 border-rose-200 focus:border-rose-500 rounded-2xl text-base font-mono font-bold text-rose-950 tracking-widest transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasscodeInAdmin(!showPasscodeInAdmin)}
                        className="absolute right-3 p-2 text-stone-400 hover:text-rose-600 transition-colors cursor-pointer"
                        title={showPasscodeInAdmin ? 'Hide passcode' : 'Show passcode'}
                      >
                        {showPasscodeInAdmin ? (
                          <EyeOff className="w-4 h-4 text-rose-600" />
                        ) : (
                          <Eye className="w-4 h-4 text-stone-500" />
                        )}
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
                      <p className="text-[11px] text-stone-600 font-sans">
                        💡 Set any code (e.g. anniversary date, birthday, special numbers, or custom word).
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setSiteContent({
                            ...siteContent,
                            entryPasscode: '210406'
                          })
                        }
                        className="text-xs font-sans font-semibold text-rose-600 hover:text-rose-800 underline cursor-pointer"
                      >
                        Reset to default (210406)
                      </button>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleSaveContent}
                      disabled={saving}
                      className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-sans text-xs font-semibold shadow-md shadow-rose-300/40 transition-all cursor-pointer disabled:opacity-60 active:scale-95"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{saving ? 'Saving...' : 'Save Passcode & Content'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* SECTION 1: FIRST PAGE (CHOOSING / GIFT LANDING) */}
              <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-xl border border-rose-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-rose-100">
                  <div>
                    <h2 className="text-xl font-serif font-bold text-rose-950 flex items-center gap-2">
                      <span>First Page: Choosing / Gift Landing 🎁</span>
                    </h2>
                    <p className="text-xs text-stone-600 font-sans mt-0.5">
                      Customize the text, title, and picture displayed on the very first start page.
                    </p>
                  </div>
                  <span className="px-3.5 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold font-sans">
                    Page 1 Settings
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Form Fields for Page 1 */}
                  <div className="lg:col-span-7 space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-rose-900 mb-1">
                        Top Banner Tagline (Above the card)
                      </label>
                      <input
                        type="text"
                        value={siteContent.giftQuestionSubtitle || ''}
                        onChange={e =>
                          setSiteContent({ ...siteContent, giftQuestionSubtitle: e.target.value })
                        }
                        placeholder="I made this website for my person 💌"
                        className="w-full px-4 py-2.5 bg-rose-50/40 border border-rose-200 rounded-xl text-sm font-sans"
                      />
                      <p className="text-[11px] text-stone-600 mt-1">
                        Displayed in the glowing pill badge right above the main card.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-rose-900 mb-1">
                        Main Title / Question Text
                      </label>
                      <input
                        type="text"
                        value={siteContent.giftQuestionTitle || ''}
                        onChange={e =>
                          setSiteContent({ ...siteContent, giftQuestionTitle: e.target.value })
                        }
                        placeholder="PLS ACCEPT THE GIFT"
                        className="w-full px-4 py-2.5 bg-rose-50/40 border border-rose-200 rounded-xl text-sm font-sans font-bold text-rose-950 uppercase"
                      />
                      <p className="text-[11px] text-stone-600 mt-1">
                        The bold headline displayed above the kitten picture.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-rose-900 mb-1">
                        "YES" Button Label
                      </label>
                      <input
                        type="text"
                        value={siteContent.giftYesButtonText || ''}
                        onChange={e =>
                          setSiteContent({ ...siteContent, giftYesButtonText: e.target.value })
                        }
                        placeholder="YES"
                        className="w-full px-4 py-2.5 bg-rose-50/40 border border-rose-200 rounded-xl text-sm font-sans font-bold"
                      />
                    </div>

                    {/* Image Upload for Page 1 Picture */}
                    <div className="pt-2">
                      <ImageUploadZone
                        label="First Page Picture (Cat or Custom Photo)"
                        value={siteContent.giftPageImage || ''}
                        onChange={(url) =>
                          setSiteContent(prev => prev ? ({ ...prev, giftPageImage: url }) : null)
                        }
                        placeholderText="Click or drop a picture from your device to change start page image"
                        aspectRatio="square"
                      />
                      {siteContent.giftPageImage && siteContent.giftPageImage.trim() !== '' && (
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-xs text-rose-700 font-medium">
                            ✓ Custom picture active
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setSiteContent(prev => prev ? ({ ...prev, giftPageImage: '' }) : null)
                            }
                            className="text-xs font-semibold text-rose-600 hover:text-rose-800 underline cursor-pointer"
                          >
                            Reset to Original Cute Kitten Photo 🐾
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Live Mini Preview of Page 1 */}
                  <div className="lg:col-span-5 flex flex-col items-center justify-center p-5 rounded-3xl bg-[#180b1a] border border-rose-500/30 text-white shadow-inner">
                    <span className="text-[11px] font-mono text-rose-300/80 mb-3 uppercase tracking-wider">
                      ✦ Live Start Page Preview ✦
                    </span>
                    
                    <div className="w-full max-w-[260px] flex flex-col items-center text-center">
                      <div className="mb-2 px-2.5 py-0.5 rounded-full bg-rose-950/60 border border-rose-500/20 text-[10px] text-rose-200 truncate max-w-full">
                        {siteContent.giftQuestionSubtitle || 'I made this website for my person 💌'}
                      </div>

                      <h4 className="text-sm font-extrabold uppercase text-white mb-2 leading-tight">
                        {siteContent.giftQuestionTitle || 'PLS ACCEPT THE GIFT'}
                      </h4>

                      <div className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-rose-400/40 shadow-md bg-black/40 mb-3 relative">
                        <img
                          src={siteContent.giftPageImage && siteContent.giftPageImage.trim() !== '' ? siteContent.giftPageImage : originalCatImg}
                          alt="First page preview"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="px-4 py-1 rounded-full bg-red-600 text-white text-xs font-black uppercase shadow-md border border-rose-300/40">
                          {siteContent.giftYesButtonText || 'YES'}
                        </span>
                        <span className="px-4 py-1 rounded-full bg-[#35121c] text-rose-200 text-xs font-bold uppercase border border-rose-500/30">
                          NO
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 1 Save Button */}
                <div className="mt-6 pt-4 border-t border-rose-100 flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveContent}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-sans text-xs font-semibold shadow-md shadow-rose-300/40 transition-all cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Saving...' : 'Save First Page Settings'}</span>
                  </button>
                </div>
              </div>

              {/* SECTION 2: PAGE 2 (STORY HOME & ROMANTIC MESSAGE) */}
              <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-xl border border-rose-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-rose-100">
                  <div>
                    <h2 className="text-xl font-serif font-bold text-rose-950">
                      Story Home & Love Note (Page 2) 💌
                    </h2>
                    <p className="text-xs text-stone-600 font-sans mt-0.5">
                      Customize the story title, sweet message note, and nicknames displayed inside the scrapbook.
                    </p>
                  </div>
                  <span className="px-3.5 py-1 rounded-full bg-pink-100 text-pink-800 text-xs font-bold font-sans">
                    Page 2 Settings
                  </span>
                </div>

                <form onSubmit={handleSaveContent} className="space-y-6">
                  {/* Story Home Headline */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                      Story Home Headline (Page 2 Title)
                    </label>
                    <input
                      type="text"
                      value={siteContent.welcomeTitle || ''}
                      onChange={e =>
                        setSiteContent({ ...siteContent, welcomeTitle: e.target.value })
                      }
                      placeholder="Welcome to our little story 💗"
                      className="w-full px-4 py-2.5 bg-rose-50/40 border border-rose-200 rounded-xl text-sm font-serif text-rose-950 font-medium"
                    />
                  </div>

                  {/* Customizable Romantic Love Message Note */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                      Customizable Romantic Love Message Note
                    </label>
                    <textarea
                      rows={5}
                      value={siteContent.welcomeMessage || ''}
                      onChange={e =>
                        setSiteContent({ ...siteContent, welcomeMessage: e.target.value })
                      }
                      placeholder="Write your heartfelt message here..."
                      className="w-full p-4 bg-rose-50/30 border border-rose-200 rounded-2xl text-base font-handwriting text-rose-900 leading-relaxed focus:bg-white focus:ring-2 focus:ring-rose-400 focus:outline-none"
                    />
                    <p className="text-xs text-stone-600 mt-1">
                      This displays in a decorative scrapbook washi-taped note on the main story page.
                    </p>
                  </div>

                  {/* Nicknames & Anniversary */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                        Partner's Nickname
                      </label>
                      <input
                        type="text"
                        value={siteContent.partnerNickname || ''}
                        onChange={e =>
                          setSiteContent({ ...siteContent, partnerNickname: e.target.value })
                        }
                        placeholder="My Favorite Person"
                        className="w-full px-4 py-2.5 bg-rose-50/40 border border-rose-200 rounded-xl text-sm font-sans"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                        Your Signature / Nickname
                      </label>
                      <input
                        type="text"
                        value={siteContent.senderNickname || ''}
                        onChange={e =>
                          setSiteContent({ ...siteContent, senderNickname: e.target.value })
                        }
                        placeholder="With all my love"
                        className="w-full px-4 py-2.5 bg-rose-50/40 border border-rose-200 rounded-xl text-sm font-sans"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                        Anniversary Date (Optional)
                      </label>
                      <input
                        type="text"
                        value={siteContent.anniversaryDate || ''}
                        onChange={e =>
                          setSiteContent({ ...siteContent, anniversaryDate: e.target.value })
                        }
                        placeholder="e.g. October 14, 2023"
                        className="w-full px-4 py-2.5 bg-rose-50/40 border border-rose-200 rounded-xl text-sm font-sans"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t border-rose-100">
                    <button
                      type="submit"
                      disabled={saving}
                      className="flex items-center gap-2 px-8 py-3.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-sans text-xs font-semibold shadow-lg shadow-rose-300/40 transition-all cursor-pointer disabled:opacity-60"
                    >
                      <Save className="w-4 h-4" />
                      <span>{saving ? 'Saving all settings...' : 'Save Page 2 Story Settings'}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* SECTION 3: WHOLE SITE BACKGROUND MUSIC 🎵 */}
              <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-xl border border-rose-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-rose-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-500 text-white flex items-center justify-center shadow-md">
                      <Music className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-xl font-serif font-bold text-rose-950">
                        Whole Site Background Music 🎵
                      </h2>
                      <p className="text-xs text-stone-600 font-sans mt-0.5">
                        Upload your favorite romantic song from your computer or phone to play across the entire scrapbook.
                      </p>
                    </div>
                  </div>
                  <span className="px-3.5 py-1 rounded-full bg-purple-100 text-purple-900 text-xs font-bold font-sans">
                    Audio Soundtrack
                  </span>
                </div>

                <div className="space-y-6">
                  {/* Enable/Disable Toggle */}
                  <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-200/60 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-rose-950">
                        Background Music Player
                      </h4>
                      <p className="text-xs text-stone-600 font-sans mt-0.5">
                        Shows the romantic music toggle button on all pages so your partner can listen while browsing.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={siteContent.bgMusicEnabled !== false}
                        onChange={e =>
                          setSiteContent({
                            ...siteContent,
                            bgMusicEnabled: e.target.checked
                          })
                        }
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-500"></div>
                    </label>
                  </div>

                  {/* Audio Upload Zone */}
                  <AudioUploadZone
                    label="Whole Site Background Song / Audio File"
                    audioUrl={siteContent.bgMusicUrl || ''}
                    audioTitle={siteContent.bgMusicTitle || ''}
                    onAudioChange={(url, title) =>
                      setSiteContent({
                        ...siteContent,
                        bgMusicUrl: url,
                        bgMusicTitle: title || ''
                      })
                    }
                    description="Upload your personal song file (.mp3, .m4a, .wav) or paste an audio URL. If no custom file is uploaded, the app plays our sweet built-in music-box chime."
                    placeholderTitle="e.g. Stephen Sanchez - Until I Found You 💖"
                  />

                  <div className="flex justify-end pt-4 border-t border-rose-100">
                    <button
                      type="button"
                      onClick={handleSaveContent}
                      disabled={saving}
                      className="flex items-center gap-2 px-8 py-3.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-sans text-xs font-semibold shadow-lg shadow-rose-300/40 transition-all cursor-pointer disabled:opacity-60"
                    >
                      <Save className="w-4 h-4" />
                      <span>{saving ? 'Saving...' : 'Save Audio & Music Settings'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ================================================== */}
          {/* TAB 2: CHAPTERS MANAGEMENT */}
          {/* ================================================== */}
          {activeTab === 'chapters' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-serif font-bold text-rose-950">
                    Story Chapters ({chapters.length})
                  </h2>
                  <p className="text-xs text-stone-600 font-sans">
                    Create, edit, reorder, or delete story chapters.
                  </p>
                </div>

                <button
                  id="admin-add-chapter-btn"
                  onClick={openCreateChapterModal}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-sans text-xs font-semibold shadow-md shadow-rose-300/40 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Chapter</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {chapters.map((chap, idx) => (
                  <div
                    key={chap.id}
                    className="glass-card rounded-3xl overflow-hidden border border-rose-200 shadow-md flex flex-col bg-white"
                  >
                    <div className="relative aspect-[16/9] bg-rose-100 overflow-hidden">
                      <img
                        src={chap.coverImage}
                        alt={chap.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/90 text-rose-900 text-xs font-bold shadow-xs">
                        {chap.chapterNumber}
                      </span>
                      <div className="absolute top-3 right-3 flex items-center gap-1.5">
                        {chap.audioUrl && (
                          <span
                            className="px-2.5 py-1 rounded-full bg-pink-600/90 text-white text-xs font-sans flex items-center gap-1 shadow-xs"
                            title={`Audio: ${chap.audioTitle || 'Custom soundtrack'}`}
                          >
                            <Music className="w-3 h-3" />
                            <span>Song</span>
                          </span>
                        )}
                        <span className="px-2.5 py-1 rounded-full bg-black/50 text-white text-xs font-sans">
                          {chap.photoCount || 0} photos
                        </span>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-serif font-bold text-lg text-rose-950 mb-1.5">
                          {chap.title}
                        </h3>
                        <p className="text-stone-600 text-xs line-clamp-2 leading-relaxed">
                          {chap.description}
                        </p>
                      </div>

                      <div className="pt-4 mt-4 border-t border-rose-100 flex items-center justify-between">
                        {/* Order Buttons */}
                        <div className="flex items-center gap-1">
                          <button
                            disabled={idx === 0}
                            onClick={() => handleMoveChapter(idx, 'up')}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 disabled:opacity-30 cursor-pointer"
                            title="Move Chapter Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            disabled={idx === chapters.length - 1}
                            onClick={() => handleMoveChapter(idx, 'down')}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 disabled:opacity-30 cursor-pointer"
                            title="Move Chapter Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openBatchUploader(chap.id)}
                            className="p-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-rose-700 font-sans text-xs font-semibold flex items-center gap-1.5 cursor-pointer border border-pink-200/60"
                            title="Upload multiple photos from files into this chapter"
                          >
                            <Images className="w-3.5 h-3.5" />
                            <span>Add Photos</span>
                          </button>
                          <button
                            onClick={() => openEditChapterModal(chap)}
                            className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-sans text-xs font-medium flex items-center gap-1 cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleDeleteChapter(chap.id, chap.title)}
                            className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                            title="Delete Chapter"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ================================================== */}
          {/* TAB 3: PHOTOS & SCRAPBOOK NOTES */}
          {/* ================================================== */}
          {activeTab === 'photos' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-serif font-bold text-rose-950">
                    Photos & Love Notes ({photos.length})
                  </h2>
                  <p className="text-xs text-stone-600 font-sans">
                    Upload pictures directly from your files, write romantic notes, and organize into chapters.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Chapter Filter Dropdown */}
                  <select
                    value={selectedChapterFilter}
                    onChange={e => setSelectedChapterFilter(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl bg-white border border-rose-200 text-xs font-sans font-medium text-stone-700"
                  >
                    <option value="all">All Chapters ({photos.length})</option>
                    {chapters.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.chapterNumber} - {c.title}
                      </option>
                    ))}
                  </select>

                  {/* Batch Upload Button */}
                  <button
                    id="admin-batch-upload-btn"
                    onClick={() => openBatchUploader()}
                    className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full bg-rose-100 hover:bg-rose-200 text-rose-900 font-sans text-xs font-semibold shadow-xs transition-all cursor-pointer border border-rose-300/80"
                  >
                    <Images className="w-4 h-4 text-rose-600" />
                    <span>Upload Multiple Photos</span>
                  </button>

                  {/* Single Photo Button */}
                  <button
                    id="admin-add-photo-btn"
                    onClick={() =>
                      openCreatePhotoModal(
                        selectedChapterFilter !== 'all' ? selectedChapterFilter : undefined
                      )
                    }
                    className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-sans text-xs font-semibold shadow-md shadow-rose-300/40 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Single Photo</span>
                  </button>
                </div>
              </div>

              {/* Photos List Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPhotos.map((photo, idx) => {
                  const chap = chapters.find(c => c.id === photo.chapterId);
                  const isVideo = isVideoMedia(photo.imageUrl, photo.mediaType);
                  return (
                    <div
                      key={photo.id}
                      className="glass-card rounded-3xl overflow-hidden border border-rose-200 shadow-md flex flex-col bg-white"
                    >
                      <div className="relative aspect-[4/3] bg-stone-900 overflow-hidden flex items-center justify-center">
                        {isVideo ? (
                          <div className="w-full h-full relative flex items-center justify-center bg-stone-950">
                            <video
                              src={photo.imageUrl}
                              className="w-full h-full object-cover"
                              autoPlay
                              muted
                              loop
                              playsInline
                              preload="auto"
                            />
                            <div className="absolute inset-0 bg-black/20 pointer-events-none" />
                            <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/75 text-pink-300 text-[10px] font-sans font-semibold flex items-center gap-1 border border-pink-500/30">
                              <Video className="w-3 h-3 text-pink-400 animate-pulse" />
                              <span>Playing Video</span>
                            </span>
                          </div>
                        ) : (
                          <img
                            src={photo.imageUrl}
                            alt={photo.title || 'Memory'}
                            className="w-full h-full object-cover"
                          />
                        )}
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-rose-900 text-xs font-bold shadow-xs z-10">
                          {chap?.chapterNumber || 'Chapter'}
                        </span>
                        {photo.date && (
                          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/50 text-white text-xs font-sans z-10">
                            {photo.date}
                          </span>
                        )}
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          {photo.title && (
                            <h4 className="font-serif font-bold text-base text-rose-950 mb-1 flex items-center gap-1.5">
                              {isVideo && <Video className="w-3.5 h-3.5 text-pink-500 shrink-0" />}
                              <span>{photo.title}</span>
                            </h4>
                          )}
                          <p className="font-handwriting text-xl text-rose-900 line-clamp-3 leading-snug">
                            "{photo.note}"
                          </p>
                        </div>

                        <div className="pt-4 mt-4 border-t border-rose-100 flex items-center justify-between">
                          {/* Reorder Buttons */}
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleMovePhoto(photo, 'up')}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                              title="Move Memory Up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleMovePhoto(photo, 'down')}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                              title="Move Memory Down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Edit / Delete */}
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openEditPhotoModal(photo)}
                              className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-sans text-xs font-medium flex items-center gap-1 cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => handleDeletePhoto(photo.id, photo.title)}
                              className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                              title="Delete Memory"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* ================================================== */}
          {/* TAB 4: WEBSITE MUSIC & SOUNDTRACK */}
          {/* ================================================== */}
          {activeTab === 'music' && siteContent && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="glass-card rounded-3xl p-6 sm:p-8 border border-rose-200 bg-white shadow-xl space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-rose-100">
                  <div>
                    <h2 className="text-xl font-serif font-bold text-rose-950 flex items-center gap-2">
                      <Music className="w-5 h-5 text-rose-600" />
                      <span>Whole Website Background Music 🎵</span>
                    </h2>
                    <p className="text-xs text-stone-600 font-sans mt-1">
                      One continuous romantic soundtrack that keeps playing smoothly as your partner explores the entire website (Welcome page, chapters, gallery, and notes).
                    </p>
                  </div>
                  <span className="px-4 py-1.5 rounded-full bg-rose-100 text-rose-900 text-xs font-bold font-sans">
                    Continuous Playback
                  </span>
                </div>

                {/* Enable / Disable Toggle */}
                <div className="flex items-center justify-between p-4 rounded-2xl bg-rose-50/50 border border-rose-200">
                  <div>
                    <h4 className="text-sm font-serif font-bold text-rose-950">
                      Enable Background Music Player
                    </h4>
                    <p className="text-xs text-stone-600 font-sans mt-0.5">
                      Shows the romantic music player widget so music starts on interaction and can be paused or stopped anytime.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={siteContent.bgMusicEnabled !== false}
                      onChange={e =>
                        setSiteContent({
                          ...siteContent,
                          bgMusicEnabled: e.target.checked
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-12 h-6 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-500"></div>
                  </label>
                </div>

                {/* Audio Upload & Presets Zone */}
                <AudioUploadZone
                  label="Select or Upload Song of Your Choice"
                  audioUrl={siteContent.bgMusicUrl || ''}
                  audioTitle={siteContent.bgMusicTitle || ''}
                  onAudioChange={(url, title) =>
                    setSiteContent({
                      ...siteContent,
                      bgMusicUrl: url,
                      bgMusicTitle: title || ''
                    })
                  }
                  description="Upload any song file (.mp3, .wav, .m4a, .aac, .ogg) from your device, choose one of our romantic melodies below, or paste a link. Your chosen song will play non-stop across all pages!"
                  placeholderTitle="e.g. Stephen Sanchez - Until I Found You 💖"
                />

                {/* Save Button */}
                <div className="flex items-center justify-between pt-4 border-t border-rose-100">
                  <div className="text-xs text-stone-500 font-sans">
                    💡 Tip: Changes apply immediately across the entire site when saved.
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveContent}
                    disabled={saving}
                    className="flex items-center gap-2 px-8 py-3.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-sans text-xs font-semibold shadow-lg shadow-rose-300/40 transition-all cursor-pointer disabled:opacity-60 active:scale-95"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Saving...' : 'Save & Update Website Music'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ================================================== */}
          {/* TAB 5: SETTINGS & ACCOUNT */}
          {/* ================================================== */}
          {activeTab === 'settings' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              {/* Website Access Passcode */}
              {siteContent && (
                <div className="glass-card rounded-3xl p-6 sm:p-8 border border-rose-200 bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-rose-100">
                    <div>
                      <h2 className="text-xl font-serif font-bold text-rose-950 flex items-center gap-2">
                        <KeyRound className="w-5 h-5 text-rose-600" />
                        <span>Website Entry Passcode 🔐</span>
                      </h2>
                      <p className="text-xs text-stone-600 font-sans mt-0.5">
                        The secret passcode your partner enters to unlock the site. (Default: <strong>210406</strong>).
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4 max-w-lg">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                        Current Entry Passcode
                      </label>
                      <div className="relative flex items-center">
                        <input
                          type={showPasscodeInAdmin ? 'text' : 'password'}
                          value={siteContent.entryPasscode || ''}
                          onChange={e =>
                            setSiteContent({
                              ...siteContent,
                              entryPasscode: e.target.value
                            })
                          }
                          placeholder="210406"
                          className="w-full px-4 py-2.5 bg-rose-50/40 border border-rose-200 rounded-xl text-sm font-mono font-bold text-rose-950 tracking-wider"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPasscodeInAdmin(!showPasscodeInAdmin)}
                          className="absolute right-3 p-1.5 text-stone-400 hover:text-rose-600 transition-colors cursor-pointer"
                        >
                          {showPasscodeInAdmin ? (
                            <EyeOff className="w-4 h-4 text-rose-600" />
                          ) : (
                            <Eye className="w-4 h-4 text-stone-500" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={handleSaveContent}
                        disabled={saving}
                        className="px-6 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-sans text-xs font-semibold shadow-md transition-all cursor-pointer disabled:opacity-60"
                      >
                        {saving ? 'Saving...' : 'Update Passcode'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSiteContent({ ...siteContent, entryPasscode: '210406' });
                        }}
                        className="text-xs font-sans text-stone-500 hover:text-rose-700 underline cursor-pointer"
                      >
                        Reset to 210406
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Account Credentials */}
              <div className="glass-card rounded-3xl p-6 sm:p-8 border border-rose-200 bg-white">
                <h2 className="text-xl font-serif font-bold text-rose-950 mb-2">
                  Admin Credentials 🔒
                </h2>
                <p className="text-xs text-stone-600 font-sans mb-6">
                  Update your admin login email or password.
                </p>

                <form onSubmit={handleUpdateAccount} className="space-y-4 max-w-lg">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                      Admin Email
                    </label>
                    <input
                      type="email"
                      value={newEmail}
                      onChange={e => setNewEmail(e.target.value)}
                      required
                      className="w-full px-4 py-2.5 bg-rose-50/40 border border-rose-200 rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                      New Password (leave blank to keep current)
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder="Enter new password (min 6 chars)"
                      className="w-full px-4 py-2.5 bg-rose-50/40 border border-rose-200 rounded-xl text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-sans text-xs font-semibold shadow-md transition-all cursor-pointer"
                  >
                    {saving ? 'Updating...' : 'Update Credentials'}
                  </button>
                </form>
              </div>

              {/* Reset to Seed Data */}
              <div className="glass-card rounded-3xl p-6 sm:p-8 border border-red-200 bg-red-50/30">
                <h2 className="text-lg font-serif font-bold text-red-950 mb-1">
                  Reset Scrapbook Demo Data ⚠️
                </h2>
                <p className="text-xs text-stone-600 font-sans mb-4">
                  Reset all chapters, photos and love notes to the original romantic template data.
                </p>

                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white font-sans text-xs font-semibold shadow-md transition-all cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reset Demo Scrapbook</span>
                </button>
              </div>
            </motion.div>
          )}
        </>
      )}

      {/* ================================================== */}
      {/* CHAPTER MODAL (CREATE / EDIT) */}
      {/* ================================================== */}
      <AnimatePresence>
        {isChapterModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-rose-200 max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-xl font-serif font-bold text-rose-950 mb-4">
                {editingChapter ? 'Edit Chapter 💗' : 'Create New Chapter ✨'}
              </h3>

              <form onSubmit={handleSaveChapter} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Chapter Number (e.g. Chapter 01)
                  </label>
                  <input
                    type="text"
                    value={chapterForm.chapterNumber}
                    onChange={e => setChapterForm({ ...chapterForm, chapterNumber: e.target.value })}
                    placeholder="Chapter 01"
                    className="w-full px-4 py-2.5 border border-rose-200 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Chapter Title *
                  </label>
                  <input
                    type="text"
                    value={chapterForm.title}
                    onChange={e => setChapterForm({ ...chapterForm, title: e.target.value })}
                    placeholder="How It All Started 💗"
                    required
                    className="w-full px-4 py-2.5 border border-rose-200 rounded-xl text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={chapterForm.description}
                    onChange={e =>
                      setChapterForm({ ...chapterForm, description: e.target.value })
                    }
                    placeholder="Write a sweet summary of this chapter's theme..."
                    className="w-full p-3 border border-rose-200 rounded-xl text-sm"
                  />
                </div>

                {/* Direct File System Image Upload for Chapter Cover */}
                <ImageUploadZone
                  label="Chapter Cover Picture"
                  value={chapterForm.coverImage}
                  onChange={(url) => setChapterForm(prev => ({ ...prev, coverImage: url }))}
                  placeholderText="Click or drop cover picture from your files"
                  aspectRatio="landscape"
                />

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => setIsChapterModalOpen(false)}
                    className="px-5 py-2.5 rounded-full text-xs font-medium text-stone-600 hover:bg-stone-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-sans text-xs font-semibold shadow-md cursor-pointer"
                  >
                    {saving ? 'Saving...' : 'Save Chapter'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================================================== */}
      {/* PHOTO / VIDEO MODAL (CREATE / EDIT) */}
      {/* ================================================== */}
      <AnimatePresence>
        {isPhotoModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-rose-200 max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-xl font-serif font-bold text-rose-950 mb-4 flex items-center gap-2">
                <span>{editingPhoto ? 'Edit Memory 📸🎬' : 'Add New Photo or Video Memory 💖'}</span>
              </h3>

              <form onSubmit={handleSavePhoto} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Assign to Chapter *
                  </label>
                  <select
                    value={photoForm.chapterId}
                    onChange={e => setPhotoForm({ ...photoForm, chapterId: e.target.value })}
                    required
                    className="w-full px-4 py-2.5 border border-rose-200 rounded-xl text-sm font-medium"
                  >
                    <option value="">Select Chapter</option>
                    {chapters.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.chapterNumber} - {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Direct File System Media Upload for Photo / Video */}
                <ImageUploadZone
                  label="Memory Photo or Video (from your device)"
                  required
                  value={photoForm.imageUrl}
                  mediaType={photoForm.mediaType}
                  onChange={(url, mediaType) =>
                    setPhotoForm(prev => ({
                      ...prev,
                      imageUrl: url,
                      mediaType: mediaType || prev.mediaType || 'image'
                    }))
                  }
                  placeholderText="Click to pick a photo or video from your device, or drag & drop"
                  aspectRatio="landscape"
                />

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Memory Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={photoForm.title}
                    onChange={e => setPhotoForm({ ...photoForm, title: e.target.value })}
                    placeholder="e.g. Our First Date Stroll ☕ or Beach Sunset Clip 🌅"
                    className="w-full px-4 py-2.5 border border-rose-200 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Date / Occasion Badge (Optional)
                  </label>
                  <input
                    type="text"
                    value={photoForm.date}
                    onChange={e => setPhotoForm({ ...photoForm, date: e.target.value })}
                    placeholder="e.g. Summer Getaway, June 14th"
                    className="w-full px-4 py-2.5 border border-rose-200 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Romantic Note / Caption *
                  </label>
                  <textarea
                    rows={4}
                    value={photoForm.note}
                    onChange={e => setPhotoForm({ ...photoForm, note: e.target.value })}
                    placeholder="Write a sweet personal love note about this moment..."
                    required
                    className="w-full p-3 border border-rose-200 rounded-xl text-base font-handwriting text-rose-900 leading-relaxed"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => setIsPhotoModalOpen(false)}
                    className="px-5 py-2.5 rounded-full text-xs font-medium text-stone-600 hover:bg-stone-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-sans text-xs font-semibold shadow-md cursor-pointer"
                  >
                    {saving ? 'Saving...' : 'Save Memory'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================================================== */}
      {/* BATCH PHOTO UPLOADER MODAL */}
      {/* ================================================== */}
      <BatchPhotoUploader
        chapters={chapters}
        defaultChapterId={batchPresetChapterId}
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        onSuccess={() => {
          showStatus('success', '✨ All pictures uploaded and added to scrapbook successfully!');
          loadAllData();
        }}
      />

      {/* ================================================== */}
      {/* IN-APP CONFIRMATION MODAL (Reliable in sandboxed iframes) */}
      {/* ================================================== */}
      <AnimatePresence>
        {confirmDialog && confirmDialog.isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md select-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              className="bg-[#1c0c20] text-rose-100 rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-rose-500/35 overflow-hidden relative"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-start gap-4 mb-4">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${
                    confirmDialog.isDestructive
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  }`}
                >
                  {confirmDialog.isDestructive ? (
                    <Trash2 className="w-6 h-6 text-red-400" />
                  ) : (
                    <AlertCircle className="w-6 h-6 text-rose-400" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-serif font-bold text-rose-50 mb-1">
                    {confirmDialog.title}
                  </h3>
                  <p className="text-xs text-rose-200/80 leading-relaxed font-sans">
                    {confirmDialog.message}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-rose-500/20">
                <button
                  type="button"
                  onClick={() => setConfirmDialog(null)}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-rose-300 hover:text-rose-100 hover:bg-[#2e1434] transition-colors cursor-pointer border border-rose-500/25"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await confirmDialog.onConfirm();
                  }}
                  className={`px-5 py-2 rounded-full text-xs font-semibold text-white shadow-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                    confirmDialog.isDestructive
                      ? 'bg-red-600 hover:bg-red-500 shadow-red-950 border border-red-400/40'
                      : 'bg-rose-600 hover:bg-rose-500 shadow-rose-950 border border-rose-400/40'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{confirmDialog.confirmLabel}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
