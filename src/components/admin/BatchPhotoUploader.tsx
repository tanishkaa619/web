import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UploadCloud, X, Plus, Check, RefreshCw, AlertCircle, Images, Video, Calendar, FileText, Film } from 'lucide-react';
import { api } from '../../api';
import { Chapter } from '../../types';
import { isVideoMedia } from '../../utils/media';

interface BatchPhotoItem {
  id: string;
  file: File;
  previewUrl: string;
  uploadedUrl?: string;
  mediaType: 'image' | 'video';
  title: string;
  note: string;
  date: string;
  status: 'pending' | 'uploading' | 'done' | 'error';
  error?: string;
}

interface BatchPhotoUploaderProps {
  chapters: Chapter[];
  defaultChapterId?: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const BatchPhotoUploader: React.FC<BatchPhotoUploaderProps> = ({
  chapters,
  defaultChapterId,
  isOpen,
  onClose,
  onSuccess
}) => {
  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    defaultChapterId || (chapters[0]?.id ?? '')
  );
  const [items, setItems] = useState<BatchPhotoItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFiles = (fileList: FileList | File[]) => {
    const validFiles = Array.from(fileList).filter(f => {
      const isImage = f.type.startsWith('image/') || /\.(jpg|jpeg|png|gif|webp|heic|bmp|svg)$/i.test(f.name);
      const isVideo = f.type.startsWith('video/') || /\.(mp4|mov|webm|m4v|ogg|ogv|avi|mkv|3gp)$/i.test(f.name);
      return isImage || isVideo;
    });

    if (validFiles.length === 0) {
      setGeneralError('Please select valid photo (JPG, PNG, WEBP) or video (MP4, MOV, WEBM) files.');
      return;
    }

    setGeneralError(null);
    const newItems: BatchPhotoItem[] = validFiles.map((file, idx) => {
      const isVideo = file.type.startsWith('video/') || /\.(mp4|mov|webm|m4v|ogg|ogv|avi|mkv|3gp)$/i.test(file.name);
      return {
        id: `${Date.now()}-${idx}-${Math.random()}`,
        file,
        previewUrl: URL.createObjectURL(file),
        mediaType: isVideo ? 'video' : 'image',
        title: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '),
        note: isVideo ? 'A sweet video moment with you 🎬💗' : 'One of my favorite memories with you 💗',
        date: '',
        status: 'pending'
      };
    });

    setItems(prev => [...prev, ...newItems]);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleRemoveItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const handleUpdateItem = (id: string, field: 'title' | 'note' | 'date', val: string) => {
    setItems(prev =>
      prev.map(item => (item.id === id ? { ...item, [field]: val } : item))
    );
  };

  const handleUploadAll = async () => {
    if (!selectedChapterId) {
      setGeneralError('Please select a chapter first.');
      return;
    }
    if (items.length === 0) {
      setGeneralError('Please add at least one photo or video.');
      return;
    }

    try {
      setIsProcessing(true);
      setGeneralError(null);

      // Step 1: Upload all files in batch
      const filesToUpload = items.map(i => i.file);
      const uploadResults = await api.uploadMultipleImages(filesToUpload);

      // Step 2: Create photo/video memory records
      const photosPayload = items.map((item, idx) => ({
        chapterId: selectedChapterId,
        imageUrl: uploadResults[idx]?.url || item.previewUrl,
        mediaType: uploadResults[idx]?.mediaType || item.mediaType,
        title: item.title.trim() || undefined,
        note: item.note.trim() || (item.mediaType === 'video' ? 'A video memory 🎬💖' : 'A cherished memory 💖'),
        date: item.date.trim() || undefined
      }));

      await api.createPhotosBatch(photosPayload);
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Batch upload failed', err);
      setGeneralError(err.message || 'Failed to upload media. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const videoCount = items.filter(i => i.mediaType === 'video').length;
  const photoCount = items.filter(i => i.mediaType === 'image').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-rose-200 max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-rose-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-rose-950">
                Upload Multiple Photos & Videos 📸🎬
              </h3>
              <p className="text-xs text-stone-500 font-sans">
                Select pictures and video clips from your computer or phone to add to a chapter.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto py-5 space-y-6">
          {/* Chapter Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
              Choose Destination Chapter *
            </label>
            <select
              value={selectedChapterId}
              onChange={e => setSelectedChapterId(e.target.value)}
              className="w-full px-4 py-2.5 bg-rose-50/40 border border-rose-200 rounded-xl text-sm font-medium text-stone-800"
            >
              {chapters.map(c => (
                <option key={c.id} value={c.id}>
                  {c.chapterNumber} - {c.title}
                </option>
              ))}
            </select>
          </div>

          {/* Drag & Drop Multi-File Zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center ${
              isDragging
                ? 'border-rose-500 bg-rose-100/60 scale-[1.01]'
                : 'border-rose-300 hover:border-rose-400 bg-rose-50/40 hover:bg-rose-50/70'
            }`}
          >
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="w-10 h-10 rounded-2xl bg-white shadow-xs border border-rose-200/60 flex items-center justify-center text-rose-500">
                <Images className="w-5 h-5" />
              </div>
              <div className="w-10 h-10 rounded-2xl bg-pink-100/80 border border-pink-200/60 flex items-center justify-center text-rose-600">
                <Video className="w-5 h-5" />
              </div>
            </div>
            <p className="text-sm font-semibold text-rose-950 font-sans">
              Click to browse multiple photos & videos or drag & drop them here
            </p>
            <p className="text-xs text-stone-500 font-sans mt-0.5">
              Select any combination of images (JPG, PNG, WEBP) and videos (MP4, MOV, WEBM up to 100MB)
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/*"
            onChange={e => e.target.files && handleFiles(e.target.files)}
            className="hidden"
          />

          {generalError && (
            <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{generalError}</span>
            </div>
          )}

          {/* Selected Media List */}
          {items.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-serif font-bold text-sm text-stone-800">
                  Selected Files ({items.length})
                  {photoCount > 0 && <span className="text-xs font-sans text-stone-500 font-normal ml-2">{photoCount} photo{photoCount !== 1 ? 's' : ''}</span>}
                  {videoCount > 0 && <span className="text-xs font-sans text-rose-600 font-semibold ml-2">{videoCount} video{videoCount !== 1 ? 's' : ''}</span>}
                </h4>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs text-rose-600 hover:text-rose-700 font-sans font-medium flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add More Files</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {items.map(item => (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl border border-rose-200 bg-white shadow-xs flex flex-col gap-2 relative group"
                  >
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-red-600 transition-colors z-10 cursor-pointer"
                      title="Remove"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>

                    <div className="aspect-[16/10] rounded-xl overflow-hidden bg-stone-900 border border-rose-100 relative flex items-center justify-center">
                      {item.mediaType === 'video' ? (
                        <video
                          src={item.previewUrl}
                          className="w-full h-full object-contain"
                          controls
                          playsInline
                        />
                      ) : (
                        <img
                          src={item.previewUrl}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                      )}

                      {/* Badge */}
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-sans font-semibold flex items-center gap-1 pointer-events-none">
                        {item.mediaType === 'video' ? (
                          <>
                            <Video className="w-3 h-3 text-pink-400" />
                            <span>Video Clip</span>
                          </>
                        ) : (
                          <>
                            <Images className="w-3 h-3 text-pink-400" />
                            <span>Photo</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 pt-1">
                      <input
                        type="text"
                        value={item.title}
                        onChange={e => handleUpdateItem(item.id, 'title', e.target.value)}
                        placeholder="Memory title (e.g. Sunset date)"
                        className="w-full px-2.5 py-1.5 border border-rose-200 rounded-lg text-xs font-medium"
                      />
                      <input
                        type="text"
                        value={item.date}
                        onChange={e => handleUpdateItem(item.id, 'date', e.target.value)}
                        placeholder="Date/Badge (e.g. May 2024)"
                        className="w-full px-2.5 py-1.5 border border-rose-200 rounded-lg text-xs"
                      />
                      <textarea
                        rows={2}
                        value={item.note}
                        onChange={e => handleUpdateItem(item.id, 'note', e.target.value)}
                        placeholder="Love note or caption..."
                        className="w-full p-2 border border-rose-200 rounded-lg text-xs font-handwriting text-rose-950 resize-none text-base"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-rose-100">
          <span className="text-xs text-stone-500 font-sans">
            {items.length} file{items.length !== 1 ? 's' : ''} ready ({photoCount} photo{photoCount !== 1 ? 's' : ''}, {videoCount} video{videoCount !== 1 ? 's' : ''})
          </span>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="px-5 py-2.5 rounded-full text-xs font-medium text-stone-600 hover:bg-stone-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUploadAll}
              disabled={isProcessing || items.length === 0}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-sans text-xs font-semibold shadow-md disabled:opacity-50 transition-all cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Uploading {items.length} Files...</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Save All to Scrapbook</span>
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

