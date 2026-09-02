import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { User, SiteContent, Chapter, Photo } from '../src/types';

interface DatabaseSchema {
  users: Array<User & { passwordHash: string }>;
  siteContent: SiteContent;
  chapters: Chapter[];
  photos: Photo[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const INITIAL_PASSWORD_PLAIN = 'loveisintheair123';
const INITIAL_ADMIN_EMAIL = 'admin@love.story';

function getInitialData(): DatabaseSchema {
  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(INITIAL_PASSWORD_PLAIN, salt);

  const initialChapters: Chapter[] = [
    {
      id: 'chap-1',
      chapterNumber: 'Chapter 01',
      title: 'How It All Started 💗',
      description: 'From that first nervous smile and endless conversations to the moment I realized you were becoming my entire world.',
      coverImage: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1200&q=80',
      displayOrder: 1,
      createdAt: new Date().toISOString()
    },
    {
      id: 'chap-2',
      chapterNumber: 'Chapter 02',
      title: 'My Favorite Memories 🥺',
      description: 'Sunset strolls, late-night car rides, laughing until our stomachs hurt, and the cozy silent moments where time stood still.',
      coverImage: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?auto=format&fit=crop&w=1200&q=80',
      displayOrder: 2,
      createdAt: new Date().toISOString()
    },
    {
      id: 'chap-3',
      chapterNumber: 'Chapter 03',
      title: 'Us & Our Little Universe 💕',
      description: 'The goofy inside jokes, forehead kisses, quiet promises, and the endless reasons why my heart chooses you every single day.',
      coverImage: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1200&q=80',
      displayOrder: 3,
      createdAt: new Date().toISOString()
    }
  ];

  const initialPhotos: Photo[] = [
    // Chapter 1 Photos
    {
      id: 'photo-1-1',
      chapterId: 'chap-1',
      imageUrl: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1200&q=80',
      title: 'The First Spark ✨',
      note: 'I remember the very first day we talked. My heart wouldn\'t stop racing every time my phone lit up with your name.',
      date: 'Our First Conversation',
      displayOrder: 1,
      likesCount: 12,
      createdAt: new Date().toISOString()
    },
    {
      id: 'photo-1-2',
      chapterId: 'chap-1',
      imageUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
      title: 'Our First Date Stroll ☕',
      note: 'We pretended we were just getting coffee, but we ended up walking around and talking for 4 straight hours without realizing the time.',
      date: 'First Date',
      displayOrder: 2,
      likesCount: 15,
      createdAt: new Date().toISOString()
    },
    {
      id: 'photo-1-3',
      chapterId: 'chap-1',
      imageUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80',
      title: 'The Moment I Knew 💫',
      note: 'You looked at me with that gentle, warm smile while telling a silly story, and right then I thought: "I am going to fall so deeply in love with this human."',
      date: 'A Golden Afternoon',
      displayOrder: 3,
      likesCount: 24,
      createdAt: new Date().toISOString()
    },

    // Chapter 2 Photos
    {
      id: 'photo-2-1',
      chapterId: 'chap-2',
      imageUrl: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?auto=format&fit=crop&w=1200&q=80',
      title: 'Sunset by the Ocean 🌅',
      note: 'The sky was painted in pink and gold, but all I could look at was you holding my hand and making me feel safer than ever before.',
      date: 'Summer Getaway',
      displayOrder: 1,
      likesCount: 19,
      createdAt: new Date().toISOString()
    },
    {
      id: 'photo-2-2',
      chapterId: 'chap-2',
      imageUrl: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80',
      title: 'Our Spontaneous Road Trip 🚗',
      note: 'Blasting our favorite playlist with the windows down, eating snacks at 1 AM, and singing terribly out of tune with you.',
      date: 'Midnight Escapes',
      displayOrder: 2,
      likesCount: 18,
      createdAt: new Date().toISOString()
    },
    {
      id: 'photo-2-3',
      chapterId: 'chap-2',
      imageUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=80',
      title: 'Rainy Day Cuddles & Movie Night 🌧️',
      note: 'Wrapped under three blankets, sharing hot chocolate, and barely watching the movie because we were busy whispering and laughing.',
      date: 'Cozy Rainy Sunday',
      displayOrder: 3,
      likesCount: 22,
      createdAt: new Date().toISOString()
    },
    {
      id: 'photo-2-4',
      chapterId: 'chap-2',
      imageUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=1200&q=80',
      title: 'Your Contagious Laugh 😂💗',
      note: 'I captured this exact candid frame when you couldn\'t stop laughing. It is still my absolute favorite photograph of you in the world.',
      date: 'Random Sunny Saturday',
      displayOrder: 4,
      likesCount: 29,
      createdAt: new Date().toISOString()
    },

    // Chapter 3 Photos
    {
      id: 'photo-3-1',
      chapterId: 'chap-3',
      imageUrl: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1200&q=80',
      title: 'My Safe Place 🏡❤️',
      note: 'In a loud, busy world, being in your arms is the only place where everything feels quiet, warm, and wonderfully at peace.',
      date: 'Every Single Day',
      displayOrder: 1,
      likesCount: 35,
      createdAt: new Date().toISOString()
    },
    {
      id: 'photo-3-2',
      chapterId: 'chap-3',
      imageUrl: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80',
      title: 'To a Thousand More Adventures 🥂✨',
      note: 'No matter where life takes us, as long as I have your hand in mine, I know we can conquer anything. I love you more than words can hold.',
      date: 'Always & Forever',
      displayOrder: 2,
      likesCount: 42,
      createdAt: new Date().toISOString()
    }
  ];

  return {
    users: [
      {
        id: 'usr-admin-1',
        email: INITIAL_ADMIN_EMAIL,
        role: 'admin',
        passwordHash,
        createdAt: new Date().toISOString()
      }
    ],
    siteContent: {
      id: 'content-main',
      welcomeTitle: 'Welcome to our little story 💗',
      welcomeMessage:
        'Some people come into your life unexpectedly... and somehow become your favorite part of it. This is a tiny collection of memories, moments, and all the little things that make me love you. 💕',
      giftQuestionTitle: 'PLS ACCEPT THE GIFT',
      giftQuestionSubtitle: 'I made this website for my person 💌',
      giftPageImage: '',
      giftYesButtonText: 'YES',
      ourStoryTitle: 'OUR STORY',
      partnerNickname: 'My Favorite Person',
      senderNickname: 'With all my love',
      anniversaryDate: '',
      entryPasscode: '210406',
      bgMusicEnabled: true,
      bgMusicUrl: '',
      bgMusicTitle: ''
    },
    chapters: initialChapters,
    photos: initialPhotos
  };
}

function detectMediaType(url: string, explicitType?: 'image' | 'video'): 'image' | 'video' {
  if (explicitType === 'video' || explicitType === 'image') return explicitType;
  if (!url) return 'image';
  const cleanUrl = url.toLowerCase().split('?')[0];
  if (
    cleanUrl.endsWith('.mp4') ||
    cleanUrl.endsWith('.webm') ||
    cleanUrl.endsWith('.mov') ||
    cleanUrl.endsWith('.ogg') ||
    cleanUrl.endsWith('.m4v') ||
    cleanUrl.endsWith('.avi') ||
    cleanUrl.endsWith('.mkv') ||
    cleanUrl.startsWith('data:video/')
  ) {
    return 'video';
  }
  return 'image';
}

class Database {
  private data: DatabaseSchema;

  constructor() {
    this.ensureDir();
    this.data = this.read();
  }

  private ensureDir() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const uploadsDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
  }

  private read(): DatabaseSchema {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed.users && parsed.siteContent && parsed.chapters && parsed.photos) {
          if (!parsed.siteContent.entryPasscode) {
            parsed.siteContent.entryPasscode = '210406';
          }
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error reading db.json, re-initializing seed data', e);
    }
    const initial = getInitialData();
    this.writeDirect(initial);
    return initial;
  }

  private writeDirect(data: DatabaseSchema) {
    this.ensureDir();
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  }

  private persist() {
    this.writeDirect(this.data);
  }

  // Users & Auth
  getPrimaryAdmin() {
    const admin = this.data.users.find(u => u.role === 'admin') || this.data.users[0];
    if (!admin) return null;
    const { passwordHash, ...safeUser } = admin;
    return safeUser;
  }

  findUserByEmail(email: string) {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserById(id: string) {
    const user = this.data.users.find(u => u.id === id);
    if (!user) return null;
    const { passwordHash, ...safeUser } = user;
    return safeUser;
  }

  updateAdminCredentials(userId: string, newEmail?: string, newPasswordPlain?: string) {
    const user = this.data.users.find(u => u.id === userId);
    if (!user) return null;
    if (newEmail) {
      user.email = newEmail.trim();
    }
    if (newPasswordPlain && newPasswordPlain.length >= 6) {
      const salt = bcrypt.genSaltSync(10);
      user.passwordHash = bcrypt.hashSync(newPasswordPlain, salt);
    }
    this.persist();
    const { passwordHash, ...safeUser } = user;
    return safeUser;
  }

  // Site Content
  getSiteContent(): SiteContent {
    return this.data.siteContent;
  }

  updateSiteContent(patch: Partial<SiteContent>): SiteContent {
    this.data.siteContent = {
      ...this.data.siteContent,
      ...patch
    };
    this.persist();
    return this.data.siteContent;
  }

  verifyPasscode(inputCode: string): boolean {
    const cleanEntered = (inputCode || '').toString().trim();
    const current = (this.data.siteContent?.entryPasscode || '210406').toString().trim();
    return cleanEntered.toLowerCase() === current.toLowerCase();
  }

  // Chapters
  getChapters() {
    return [...this.data.chapters]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map(chap => ({
        ...chap,
        photoCount: this.data.photos.filter(p => p.chapterId === chap.id).length
      }));
  }

  getChapterById(id: string) {
    const chapter = this.data.chapters.find(c => c.id === id);
    if (!chapter) return null;
    const photos = this.data.photos
      .filter(p => p.chapterId === id)
      .sort((a, b) => a.displayOrder - b.displayOrder);
    return {
      ...chapter,
      photoCount: photos.length,
      photos
    };
  }

  createChapter(params: {
    chapterNumber: string;
    title: string;
    description: string;
    coverImage: string;
    audioUrl?: string;
    audioTitle?: string;
  }): Chapter {
    const maxOrder = this.data.chapters.reduce((max, c) => Math.max(max, c.displayOrder || 0), 0);
    const newChap: Chapter = {
      id: `chap-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      chapterNumber: params.chapterNumber || `Chapter ${String(this.data.chapters.length + 1).padStart(2, '0')}`,
      title: params.title.trim(),
      description: params.description.trim(),
      coverImage: params.coverImage.trim() || 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1200&q=80',
      audioUrl: params.audioUrl?.trim() || '',
      audioTitle: params.audioTitle?.trim() || '',
      displayOrder: maxOrder + 1,
      createdAt: new Date().toISOString()
    };
    this.data.chapters.push(newChap);
    this.persist();
    return newChap;
  }

  updateChapter(id: string, params: Partial<Chapter>): Chapter | null {
    const index = this.data.chapters.findIndex(c => c.id === id);
    if (index === -1) return null;
    this.data.chapters[index] = {
      ...this.data.chapters[index],
      ...params,
      updatedAt: new Date().toISOString()
    };
    this.persist();
    return this.data.chapters[index];
  }

  deleteChapter(id: string): boolean {
    const index = this.data.chapters.findIndex(c => c.id === id);
    if (index === -1) return false;
    this.data.chapters.splice(index, 1);
    // Delete all photos in chapter
    this.data.photos = this.data.photos.filter(p => p.chapterId !== id);
    this.persist();
    return true;
  }

  reorderChapters(orderedIds: string[]): Chapter[] {
    orderedIds.forEach((id, index) => {
      const chap = this.data.chapters.find(c => c.id === id);
      if (chap) {
        chap.displayOrder = index + 1;
      }
    });
    this.persist();
    return this.getChapters();
  }

  // Photos
  getPhotos(chapterId?: string): Photo[] {
    let list = this.data.photos;
    if (chapterId) {
      list = list.filter(p => p.chapterId === chapterId);
    }
    return [...list].sort((a, b) => a.displayOrder - b.displayOrder);
  }

  getPhotoById(id: string): Photo | null {
    return this.data.photos.find(p => p.id === id) || null;
  }

  createPhoto(params: {
    chapterId: string;
    imageUrl: string;
    mediaType?: 'image' | 'video';
    title?: string;
    note: string;
    date?: string;
  }): Photo {
    const siblingPhotos = this.data.photos.filter(p => p.chapterId === params.chapterId);
    const maxOrder = siblingPhotos.reduce((max, p) => Math.max(max, p.displayOrder || 0), 0);
    const url = params.imageUrl.trim();
    const mediaType = detectMediaType(url, params.mediaType);
    const newPhoto: Photo = {
      id: `photo-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      chapterId: params.chapterId,
      imageUrl: url,
      mediaType,
      title: params.title?.trim() || '',
      note: params.note.trim(),
      date: params.date?.trim() || '',
      displayOrder: maxOrder + 1,
      likesCount: 1,
      createdAt: new Date().toISOString()
    };
    this.data.photos.push(newPhoto);
    this.persist();
    return newPhoto;
  }

  createPhotosBatch(items: Array<{
    chapterId: string;
    imageUrl: string;
    mediaType?: 'image' | 'video';
    title?: string;
    note: string;
    date?: string;
  }>): Photo[] {
    const created: Photo[] = [];
    for (const item of items) {
      created.push(this.createPhoto(item));
    }
    return created;
  }

  updatePhoto(id: string, params: Partial<Photo>): Photo | null {
    const index = this.data.photos.findIndex(p => p.id === id);
    if (index === -1) return null;
    const existing = this.data.photos[index];
    const newUrl = params.imageUrl ? params.imageUrl.trim() : existing.imageUrl;
    const mediaType = params.mediaType || (params.imageUrl ? detectMediaType(newUrl) : existing.mediaType);

    this.data.photos[index] = {
      ...existing,
      ...params,
      imageUrl: newUrl,
      mediaType,
      updatedAt: new Date().toISOString()
    };
    this.persist();
    return this.data.photos[index];
  }

  deletePhoto(id: string): boolean {
    const index = this.data.photos.findIndex(p => p.id === id);
    if (index === -1) return false;
    this.data.photos.splice(index, 1);
    this.persist();
    return true;
  }

  reorderPhotos(chapterId: string, orderedIds: string[]): Photo[] {
    orderedIds.forEach((id, index) => {
      const photo = this.data.photos.find(p => p.id === id && p.chapterId === chapterId);
      if (photo) {
        photo.displayOrder = index + 1;
      }
    });
    this.persist();
    return this.getPhotos(chapterId);
  }

  likePhoto(id: string): number {
    const photo = this.data.photos.find(p => p.id === id);
    if (!photo) return 0;
    photo.likesCount = (photo.likesCount || 0) + 1;
    this.persist();
    return photo.likesCount;
  }

  resetToDefault() {
    this.data = getInitialData();
    this.persist();
    return true;
  }
}

export const db = new Database();
