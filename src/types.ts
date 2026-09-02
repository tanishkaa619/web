export interface User {
  id: string;
  email: string;
  role: 'admin';
  createdAt: string;
}

export interface SiteContent {
  id: string;
  welcomeTitle: string;
  welcomeMessage: string;
  giftQuestionTitle: string;
  giftQuestionSubtitle: string;
  giftPageImage?: string;
  giftYesButtonText?: string;
  ourStoryTitle: string;
  partnerNickname: string;
  senderNickname: string;
  anniversaryDate?: string;
  entryPasscode?: string;
  bgMusicEnabled: boolean;
  bgMusicUrl?: string;
  bgMusicTitle?: string;
}

export interface Chapter {
  id: string;
  chapterNumber: string; // e.g. "Chapter 01"
  title: string;
  description: string;
  coverImage: string;
  displayOrder: number;
  createdAt: string;
  updatedAt?: string;
  photoCount?: number;
  audioUrl?: string;
  audioTitle?: string;
}

export interface Photo {
  id: string;
  chapterId: string;
  imageUrl: string; // URL for photo or video
  mediaType?: 'image' | 'video'; // Auto-detected or explicitly set
  title?: string;
  note: string;
  date?: string;
  displayOrder: number;
  likesCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface ChapterDetail extends Chapter {
  photos: Photo[];
}

export interface AuthResponse {
  token: string;
  user: User;
}
