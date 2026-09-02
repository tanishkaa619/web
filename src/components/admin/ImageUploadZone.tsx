import React, { useState, useRef, useEffect } from 'react';
import { UploadCloud, Image as ImageIcon, Video, X, Link, Check, RefreshCw, AlertCircle, Play } from 'lucide-react';
import { api } from '../../api';
import { isVideoMedia, registerBlobMedia } from '../../utils/media';

interface ImageUploadZoneProps {
  value: string;
  onChange: (url: string, mediaType?: 'image' | 'video') => void;
  label?: string;
  required?: boolean;
  aspectRatio?: 'landscape' | 'square' | 'any';
  placeholderText?: string;
  acceptMediaType?: 'all' | 'image' | 'video';
}

export const ImageUploadZone: React.FC<ImageUploadZoneProps> = ({
  value,
  onChange,
  label = 'Photo or Video',
  required = false,
  aspectRatio = 'landscape',
  placeholderText = 'Drop your photo or video here, or browse from your device',
  acceptMediaType = 'all'
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [customUrl, setCustomUrl] = useState('');
  const [localFileName, setLocalFileName] = useState<string | null>(null);
  const [localMediaType, setLocalMediaType] = useState<'image' | 'video' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isCurrentVideo = localMediaType === 'video' || isVideoMedia(value, localMediaType || undefined);

  const handleFile = async (file: File) => {
    const isImage = file.type.startsWith('image/') || /\.(jpg|jpeg|png|gif|webp|heic|bmp|svg)$/i.test(file.name);
    const isVideo = file.type.startsWith('video/') || /\.(mp4|mov|webm|m4v|ogg|ogv|avi|mkv|3gp)$/i.test(file.name);

    if (acceptMediaType === 'image' && !isImage) {
      setError('Please select an image file (PNG, JPG, WEBP, GIF)');
      return;
    }

    if (acceptMediaType === 'video' && !isVideo) {
      setError('Please select a video file (MP4, MOV, WEBM)');
      return;
    }

    if (!isImage && !isVideo) {
      setError('Please select a valid photo or video file (JPG, PNG, MP4, MOV, WEBM, etc.)');
      return;
    }

    const detectedType: 'image' | 'video' = isVideo ? 'video' : 'image';
    setLocalMediaType(detectedType);

    try {
      setError(null);
      setUploading(true);
      setLocalFileName(file.name);

      // Create instant object URL preview & register
      const previewUrl = URL.createObjectURL(file);
      registerBlobMedia(previewUrl, detectedType);
      onChange(previewUrl, detectedType);

      // Upload to server
      const res = await api.uploadImage(file);
      const finalType = res.mediaType === 'video' ? 'video' : detectedType;
      setLocalMediaType(finalType);
      onChange(res.url, finalType);
    } catch (err: any) {
      console.error('File upload error', err);
      // Fallback: If server upload had an issue, read as Base64 so the user's selected file still works
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onChange(reader.result, detectedType);
        }
      };
      reader.readAsDataURL(file);
      setError(err.message ? `Upload warning: ${err.message}` : null);
    } finally {
      setUploading(false);
    }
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
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (customUrl.trim()) {
      const url = customUrl.trim();
      const detected = isVideoMedia(url) ? 'video' : 'image';
      onChange(url, detected);
      setShowUrlInput(false);
      setLocalFileName(null);
      setError(null);
    }
  };

  const handleClearMedia = () => {
    onChange('');
    setLocalFileName(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const acceptMimes =
    acceptMediaType === 'image'
      ? 'image/*'
      : acceptMediaType === 'video'
      ? 'video/*'
      : 'image/*,video/*';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
          {isCurrentVideo ? (
            <Video className="w-3.5 h-3.5 text-rose-500" />
          ) : (
            <ImageIcon className="w-3.5 h-3.5 text-rose-500" />
          )}
          <span>{label}</span> {required && <span className="text-rose-500">*</span>}
        </label>
        <button
          type="button"
          onClick={() => setShowUrlInput(!showUrlInput)}
          className="text-xs text-rose-600 hover:text-rose-700 font-sans flex items-center gap-1 cursor-pointer"
        >
          <Link className="w-3 h-3" />
          <span>{showUrlInput ? 'Switch to file upload' : 'Paste web link (optional)'}</span>
        </button>
      </div>

      {/* URL Input Toggle Mode */}
      {showUrlInput ? (
        <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-200 space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={customUrl || (value && !value.startsWith('blob:') && !value.startsWith('data:') ? value : '')}
              onChange={e => setCustomUrl(e.target.value)}
              placeholder="Paste photo or video link (e.g. https://...)"
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-rose-200 bg-white text-xs font-sans"
            />
            <button
              type="button"
              onClick={handleApplyUrl}
              className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              Use Link
            </button>
          </div>
          <p className="text-[11px] text-stone-500">
            Tip: You can upload photos (PNG, JPG) or videos (MP4, MOV, WEBM) directly from your device.
          </p>
        </div>
      ) : (
        /* Primary File System Upload Dropzone */
        <div>
          {value ? (
            /* Selected / Uploaded Preview */
            <div className="relative rounded-2xl overflow-hidden border-2 border-rose-200 bg-rose-50 group shadow-xs">
              <div
                className={`relative w-full ${
                  aspectRatio === 'square' ? 'aspect-square' : 'aspect-[16/10]'
                } max-h-64 bg-stone-900 flex items-center justify-center overflow-hidden`}
              >
                {isCurrentVideo ? (
                  <video
                    src={value}
                    controls
                    playsInline
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <img
                    src={value}
                    alt="Uploaded preview"
                    className="w-full h-full object-cover"
                  />
                )}

                {/* Media Type Badge */}
                <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-sans font-semibold flex items-center gap-1.5 pointer-events-none">
                  {isCurrentVideo ? (
                    <>
                      <Video className="w-3 h-3 text-pink-400" />
                      <span>Video Memory 🎬</span>
                    </>
                  ) : (
                    <>
                      <ImageIcon className="w-3 h-3 text-pink-400" />
                      <span>Photo Memory 🖼️</span>
                    </>
                  )}
                </div>

                {uploading && (
                  <div className="absolute inset-0 bg-black/70 backdrop-blur-xs flex flex-col items-center justify-center text-white p-4 z-20">
                    <RefreshCw className="w-8 h-8 animate-spin text-rose-300 mb-2" />
                    <span className="text-xs font-semibold font-sans">
                      Uploading your {isCurrentVideo ? 'video' : 'photo'}... 💖
                    </span>
                  </div>
                )}
              </div>

              {/* Action Toolbar on Preview */}
              <div className="p-3 bg-white/95 border-t border-rose-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 overflow-hidden">
                  <div className="w-6 h-6 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs font-sans text-stone-700 truncate max-w-[200px] sm:max-w-xs font-medium">
                    {localFileName || (isCurrentVideo ? 'Selected Video File' : 'Selected Photo File')}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-medium transition-all cursor-pointer"
                  >
                    Change File
                  </button>
                  <button
                    type="button"
                    onClick={handleClearMedia}
                    className="p-1.5 rounded-lg bg-stone-100 hover:bg-red-50 hover:text-red-600 text-stone-500 transition-all cursor-pointer"
                    title="Remove media"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Empty Dropzone State */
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
              <div className="flex items-center justify-center gap-2 mb-3">
                <div className="w-12 h-12 rounded-2xl bg-white shadow-xs border border-rose-200/60 flex items-center justify-center text-rose-500 group-hover:scale-105 transition-transform">
                  <UploadCloud className="w-6 h-6 animate-pulse" />
                </div>
                <div className="w-10 h-10 rounded-2xl bg-pink-100/80 border border-pink-200/60 flex items-center justify-center text-rose-600">
                  <Video className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-sm font-semibold text-rose-950 font-sans">
                  Click to choose a photo or video from your device
                </p>
                <p className="text-xs text-stone-500 font-sans">
                  {placeholderText}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 text-[10px] font-semibold">
                    Photos: JPG, PNG, WEBP, GIF, HEIC
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-pink-100 text-pink-700 text-[10px] font-semibold">
                    Videos: MP4, MOV, WEBM (Up to 100MB)
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Hidden HTML File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept={acceptMimes}
            onChange={handleInputChange}
            className="hidden"
          />
        </div>
      )}

      {error && (
        <div className="flex items-center gap-1.5 text-xs text-amber-800 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

