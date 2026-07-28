export type CollectionCategory = 'Owned' | 'Wishlist' | 'Selling';

export interface MarketplaceItem {
  id: number;
  title: string;
  category: string;
  condition: 'Mint' | 'Excellent' | 'Good' | 'Fair';
  price: number;
  seller: string;
  location: string;
  image: string;
  description: string;
  createdAt: string;
}

export interface CommunityPost {
  id: number;
  user: string;
  avatar: string;
  title: string;
  caption: string;
  category: string;
  image: string;
  likes: number;
  comments: number;
  saved: boolean;
  createdAt: string;
}

export interface CollectionItem {
  id: number;
  title: string;
  category: string;
  image: string;
  addedAt: string;
  estimatedValue: number;
  collection: CollectionCategory;
}
