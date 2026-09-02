import { Chapter, ChapterDetail, Photo, SiteContent, User, AuthResponse } from './types';

const API_BASE = '/api';

const TOKEN_KEY = 'love_story_admin_token';

// In-flight session promise to prevent race conditions during parallel requests
let sessionPromise: Promise<string | null> | null = null;

async function getValidToken(forceRefresh = false): Promise<string | null> {
  const existingToken = localStorage.getItem(TOKEN_KEY);
  if (existingToken && !forceRefresh) {
    return existingToken;
  }

  if (sessionPromise) {
    return sessionPromise;
  }

  sessionPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/session`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        if (data.token) {
          localStorage.setItem(TOKEN_KEY, data.token);
          return data.token;
        }
      }
    } catch (err) {
      console.warn('Could not auto-fetch session token', err);
    } finally {
      sessionPromise = null;
    }
    return localStorage.getItem(TOKEN_KEY);
  })();

  return sessionPromise;
}

async function getAuthHeaders(forceRefresh = false): Promise<HeadersInit> {
  const token = await getValidToken(forceRefresh);
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

export const api = {
  async ensureValidToken(forceRefresh = false): Promise<string | null> {
    return getValidToken(forceRefresh);
  },

  // Site Content & Passcode
  async verifyPasscode(code: string): Promise<{ valid: boolean }> {
    try {
      const res = await fetch(`${API_BASE}/verify-passcode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });
      if (!res.ok) return { valid: false };
      return res.json();
    } catch {
      return { valid: code.trim() === '210406' };
    }
  },

  async getSiteContent(): Promise<SiteContent> {
    const res = await fetch(`${API_BASE}/content`);
    if (!res.ok) throw new Error('Failed to fetch site content');
    return res.json();
  },

  async updateSiteContent(data: Partial<SiteContent>): Promise<SiteContent> {
    let headers = await getAuthHeaders();
    let res = await fetch(`${API_BASE}/content`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(data)
    });

    if (res.status === 401) {
      headers = await getAuthHeaders(true);
      res = await fetch(`${API_BASE}/content`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(data)
      });
    }

    if (!res.ok) throw new Error('Failed to update site content');
    return res.json();
  },

  // Chapters
  async getChapters(): Promise<Chapter[]> {
    const res = await fetch(`${API_BASE}/chapters`);
    if (!res.ok) throw new Error('Failed to fetch chapters');
    return res.json();
  },

  async getChapterById(id: string): Promise<ChapterDetail> {
    const res = await fetch(`${API_BASE}/chapters/${id}`);
    if (!res.ok) throw new Error('Failed to fetch chapter');
    return res.json();
  },

  async createChapter(data: {
    chapterNumber: string;
    title: string;
    description: string;
    coverImage: string;
    audioUrl?: string;
    audioTitle?: string;
  }): Promise<Chapter> {
    let headers = await getAuthHeaders();
    let res = await fetch(`${API_BASE}/chapters`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data)
    });

    if (res.status === 401) {
      headers = await getAuthHeaders(true);
      res = await fetch(`${API_BASE}/chapters`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data)
      });
    }

    if (!res.ok) throw new Error('Failed to create chapter');
    return res.json();
  },

  async updateChapter(id: string, data: Partial<Chapter>): Promise<Chapter> {
    let headers = await getAuthHeaders();
    let res = await fetch(`${API_BASE}/chapters/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(data)
    });

    if (res.status === 401) {
      headers = await getAuthHeaders(true);
      res = await fetch(`${API_BASE}/chapters/${id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(data)
      });
    }

    if (!res.ok) throw new Error('Failed to update chapter');
    return res.json();
  },

  async deleteChapter(id: string): Promise<{ success: boolean }> {
    let headers = await getAuthHeaders();
    let res = await fetch(`${API_BASE}/chapters/${id}`, {
      method: 'DELETE',
      headers
    });

    if (res.status === 401) {
      headers = await getAuthHeaders(true);
      res = await fetch(`${API_BASE}/chapters/${id}`, {
        method: 'DELETE',
        headers
      });
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to delete chapter');
    }
    return res.json();
  },

  async reorderChapters(orderedIds: string[]): Promise<Chapter[]> {
    let headers = await getAuthHeaders();
    let res = await fetch(`${API_BASE}/chapters/reorder`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ orderedIds })
    });

    if (res.status === 401) {
      headers = await getAuthHeaders(true);
      res = await fetch(`${API_BASE}/chapters/reorder`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ orderedIds })
      });
    }

    if (!res.ok) throw new Error('Failed to reorder chapters');
    return res.json();
  },

  // Photos
  async getPhotos(chapterId?: string): Promise<Photo[]> {
    const url = chapterId ? `${API_BASE}/photos?chapterId=${chapterId}` : `${API_BASE}/photos`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch photos');
    return res.json();
  },

  async createPhoto(data: {
    chapterId: string;
    imageUrl: string;
    mediaType?: 'image' | 'video';
    title?: string;
    note: string;
    date?: string;
  }): Promise<Photo> {
    let headers = await getAuthHeaders();
    let res = await fetch(`${API_BASE}/photos`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data)
    });

    if (res.status === 401) {
      headers = await getAuthHeaders(true);
      res = await fetch(`${API_BASE}/photos`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data)
      });
    }

    if (!res.ok) throw new Error('Failed to create photo');
    return res.json();
  },

  async updatePhoto(id: string, data: Partial<Photo>): Promise<Photo> {
    let headers = await getAuthHeaders();
    let res = await fetch(`${API_BASE}/photos/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(data)
    });

    if (res.status === 401) {
      headers = await getAuthHeaders(true);
      res = await fetch(`${API_BASE}/photos/${id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(data)
      });
    }

    if (!res.ok) throw new Error('Failed to update photo');
    return res.json();
  },

  async deletePhoto(id: string): Promise<{ success: boolean }> {
    let headers = await getAuthHeaders();
    let res = await fetch(`${API_BASE}/photos/${id}`, {
      method: 'DELETE',
      headers
    });

    if (res.status === 401) {
      headers = await getAuthHeaders(true);
      res = await fetch(`${API_BASE}/photos/${id}`, {
        method: 'DELETE',
        headers
      });
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to delete photo');
    }
    return res.json();
  },

  async reorderPhotos(chapterId: string, orderedIds: string[]): Promise<Photo[]> {
    let headers = await getAuthHeaders();
    let res = await fetch(`${API_BASE}/photos/reorder`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ chapterId, orderedIds })
    });

    if (res.status === 401) {
      headers = await getAuthHeaders(true);
      res = await fetch(`${API_BASE}/photos/reorder`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ chapterId, orderedIds })
      });
    }

    if (!res.ok) throw new Error('Failed to reorder photos');
    return res.json();
  },

  async likePhoto(id: string): Promise<{ likesCount: number }> {
    const res = await fetch(`${API_BASE}/photos/${id}/like`, {
      method: 'POST'
    });
    if (!res.ok) throw new Error('Failed to like photo');
    return res.json();
  },

  // Media Upload (Photos & Videos)
  async uploadImage(file: File): Promise<{ url: string; filename: string; mediaType?: 'image' | 'video' | 'audio' }> {
    let token = await getValidToken();
    const formData = new FormData();
    formData.append('image', file);

    let res = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: formData
    });

    // Auto-retry once with refreshed token on 401
    if (res.status === 401) {
      token = await getValidToken(true);
      res = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: formData
      });
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(err.error || 'Failed to upload media file');
    }
    return res.json();
  },

  // Audio Upload
  async uploadAudio(file: File): Promise<{ url: string; filename: string; mediaType: 'audio'; originalName: string }> {
    let token = await getValidToken();
    const formData = new FormData();
    formData.append('audio', file);

    let res = await fetch(`${API_BASE}/upload-audio`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: formData
    });

    // Auto-retry once with refreshed token on 401
    if (res.status === 401) {
      token = await getValidToken(true);
      res = await fetch(`${API_BASE}/upload-audio`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: formData
      });
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Audio upload failed' }));
      throw new Error(err.error || 'Failed to upload audio file');
    }
    return res.json();
  },

  async uploadMultipleImages(files: File[]): Promise<Array<{ url: string; filename: string; originalName: string; mediaType?: 'image' | 'video' }>> {
    let token = await getValidToken();
    const formData = new FormData();
    files.forEach(f => formData.append('images', f));

    let res = await fetch(`${API_BASE}/upload-multiple`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: formData
    });

    // Auto-retry once with refreshed token on 401
    if (res.status === 401) {
      token = await getValidToken(true);
      res = await fetch(`${API_BASE}/upload-multiple`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: formData
      });
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Batch upload failed' }));
      throw new Error(err.error || 'Failed to upload media files');
    }
    const data = await res.json();
    return data.files;
  },

  async createPhotosBatch(photos: Array<{
    chapterId: string;
    imageUrl: string;
    mediaType?: 'image' | 'video';
    title?: string;
    note: string;
    date?: string;
  }>): Promise<Photo[]> {
    let headers = await getAuthHeaders();
    let res = await fetch(`${API_BASE}/photos/batch`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ photos })
    });

    if (res.status === 401) {
      headers = await getAuthHeaders(true);
      res = await fetch(`${API_BASE}/photos/batch`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ photos })
      });
    }

    if (!res.ok) throw new Error('Failed to create photos batch');
    return res.json();
  },

  // Auth
  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Login failed' }));
      throw new Error(err.error || 'Invalid email or password');
    }
    const data = await res.json();
    localStorage.setItem(TOKEN_KEY, data.token);
    return data;
  },

  async checkAuth(): Promise<User | null> {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      // Attempt auto-session retrieval
      try {
        const sessionRes = await fetch(`${API_BASE}/auth/session`);
        if (sessionRes.ok) {
          const sessionData = await sessionRes.json();
          if (sessionData.token && sessionData.user) {
            localStorage.setItem(TOKEN_KEY, sessionData.token);
            return sessionData.user;
          }
        }
      } catch {
        return null;
      }
      return null;
    }

    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/auth/me`, { headers });
      if (!res.ok) {
        // Try refreshing token once
        const refreshedToken = await getValidToken(true);
        if (refreshedToken) {
          const retryRes = await fetch(`${API_BASE}/auth/me`, {
            headers: { Authorization: `Bearer ${refreshedToken}` }
          });
          if (retryRes.ok) {
            const retryData = await retryRes.json();
            return retryData.user;
          }
        }
        localStorage.removeItem(TOKEN_KEY);
        return null;
      }
      const data = await res.json();
      return data.user;
    } catch {
      return null;
    }
  },

  async updateProfile(email?: string, password?: string): Promise<{ user: User; message: string }> {
    let headers = await getAuthHeaders();
    let res = await fetch(`${API_BASE}/auth/profile`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ email, password })
    });

    if (res.status === 401) {
      headers = await getAuthHeaders(true);
      res = await fetch(`${API_BASE}/auth/profile`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ email, password })
      });
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Update failed' }));
      throw new Error(err.error || 'Failed to update credentials');
    }
    return res.json();
  },

  async resetDemoData(): Promise<{ success: boolean }> {
    let headers = await getAuthHeaders();
    let res = await fetch(`${API_BASE}/reset-demo`, {
      method: 'POST',
      headers
    });

    if (res.status === 401) {
      headers = await getAuthHeaders(true);
      res = await fetch(`${API_BASE}/reset-demo`, {
        method: 'POST',
        headers
      });
    }

    if (!res.ok) throw new Error('Failed to reset demo data');
    return res.json();
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY);
  }
};
