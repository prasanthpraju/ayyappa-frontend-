
export interface CommunityMedia {
  id: number;
  documentId?: string;
  url: string;
  mime: string;
  name?: string;
  alternativeText?: string | null;
}

export interface CommunityAuthor {
  id: number;
  fullName: string;
  avatarUrl?: string | null;
}

export interface CommunityPost {
  id: number;
  documentId: string;
  caption: string;
  createdAt: string;
  author: CommunityAuthor;
  media: CommunityMedia[];
  likeCount: number;
  likedByMe: boolean;
  shareCount: number;
}

export interface CommunityAdvertisement {
  id: number;
  documentId: string;
  title: string;
  media: CommunityMedia[];
  targetUrl?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  publishedAt?: string | null;
}
