import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import './App.css';
import { communityPosts, defaultCollectionItems, marketplaceItems } from './data';
import type { CollectionCategory, CollectionItem, CommunityPost, MarketplaceItem } from './types';

const categories = ['All', 'Photography', 'Art', 'Gaming', 'Comics', 'Music', 'Accessories'];
const conditions = ['All', 'Mint', 'Excellent', 'Good', 'Fair'];
const collectionTabs: CollectionCategory[] = ['Owned', 'Wishlist', 'Selling'];

const loadStoredState = <T,>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') {
    return fallback;
  }

  try {
    const storedValue = window.localStorage.getItem(key);
    return storedValue ? (JSON.parse(storedValue) as T) : fallback;
  } catch {
    return fallback;
  }
};

function App() {
  const [marketplaceSearch, setMarketplaceSearch] = useState('');
  const [marketplaceCategory, setMarketplaceCategory] = useState('All');
  const [marketplaceCondition, setMarketplaceCondition] = useState('All');
  const [marketplaceSort, setMarketplaceSort] = useState('newest');
  const [communitySearch, setCommunitySearch] = useState('');
  const [communityCategory, setCommunityCategory] = useState('All');
  const [collectionSearch, setCollectionSearch] = useState('');
  const [collectionFilter, setCollectionFilter] = useState('All');
  const [collectionSort, setCollectionSort] = useState('newest');
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    typeof window !== 'undefined' && window.localStorage.getItem('collector-hub-theme') === 'dark' ? 'dark' : 'light'
  );
  const [collectionItems, setCollectionItems] = useState<CollectionItem[]>(() =>
    loadStoredState<CollectionItem[]>('collector-hub-collection', defaultCollectionItems)
  );
  const [communityFeed, setCommunityFeed] = useState<CommunityPost[]>(() =>
    loadStoredState<CommunityPost[]>('collector-hub-feed', communityPosts)
  );
  const [wishlist, setWishlist] = useState<number[]>(() =>
    loadStoredState<number[]>('collector-hub-wishlist', [])
  );
  const [toast, setToast] = useState<string>('');

  const marketplaceVisibleItems = useMemo(() => {
    const filtered = marketplaceItems.filter((item) => {
      const matchesSearch = item.title.toLowerCase().includes(marketplaceSearch.toLowerCase());
      const matchesCategory = marketplaceCategory === 'All' || item.category === marketplaceCategory;
      const matchesCondition = marketplaceCondition === 'All' || item.condition === marketplaceCondition;
      return matchesSearch && matchesCategory && matchesCondition;
    });

    filtered.sort((a, b) => {
      if (marketplaceSort === 'price-asc') return a.price - b.price;
      if (marketplaceSort === 'price-desc') return b.price - a.price;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return filtered;
  }, [marketplaceCategory, marketplaceCondition, marketplaceSearch, marketplaceSort]);

  const communityVisiblePosts = useMemo(() => {
    const filtered = communityFeed.filter((post) => {
      const matchesSearch = post.title.toLowerCase().includes(communitySearch.toLowerCase()) || post.caption.toLowerCase().includes(communitySearch.toLowerCase());
      const matchesCategory = communityCategory === 'All' || post.category === communityCategory;
      return matchesSearch && matchesCategory;
    });
    return filtered;
  }, [communityCategory, communityFeed, communitySearch]);

  const collectionVisibleItems = useMemo(() => {
    const filtered = collectionItems.filter((item) => {
      const matchesSearch = item.title.toLowerCase().includes(collectionSearch.toLowerCase());
      const matchesFilter = collectionFilter === 'All' || item.collection === collectionFilter;
      return matchesSearch && matchesFilter;
    });

    filtered.sort((a, b) => {
      if (collectionSort === 'value-desc') return b.estimatedValue - a.estimatedValue;
      if (collectionSort === 'value-asc') return a.estimatedValue - b.estimatedValue;
      return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
    });

    return filtered;
  }, [collectionFilter, collectionItems, collectionSearch, collectionSort]);

  const addCollectionEntry = (item: MarketplaceItem, collection: CollectionCategory) => {
    const existingEntry = collectionItems.find((collectionItem) => collectionItem.title === item.title);

    if (existingEntry?.collection === collection) {
      setToast(`This item is already in your ${collection} collection.`);
      return false;
    }

    if (existingEntry) {
      setCollectionItems((current) =>
        current.filter((collectionItem) => !(collectionItem.title === item.title && collectionItem.collection === existingEntry.collection))
      );
    }

    const newItem: CollectionItem = {
      id: Date.now(),
      title: item.title,
      category: item.category,
      image: item.image,
      addedAt: new Date().toISOString().slice(0, 10),
      estimatedValue: Math.round(item.price * 1.1),
      collection,
    };

    setCollectionItems((current) => [newItem, ...current]);
    return true;
  };

  const addToCollection = (item: MarketplaceItem) => {
    const added = addCollectionEntry(item, 'Owned');
    if (added) {
      setToast(`${item.title} was added to your Owned collection.`);
    }
  };

  const toggleWishlist = (item: MarketplaceItem) => {
    const isWishlisted = wishlist.includes(item.id);

    if (isWishlisted) {
      setWishlist((current) => current.filter((value) => value !== item.id));
      setCollectionItems((current) => current.filter((collectionItem) => !(collectionItem.title === item.title && collectionItem.collection === 'Wishlist')));
      setToast(`${item.title} was removed from your wishlist.`);
      return;
    }

    const added = addCollectionEntry(item, 'Wishlist');
    if (!added) {
      return;
    }

    setWishlist((current) => [...current, item.id]);
    setToast(`${item.title} was added to your wishlist.`);
  };

  const toggleLike = (postId: number) => {
    setCommunityFeed((current) =>
      current.map((post) => (post.id === postId ? { ...post, likes: post.likes + 1 } : post))
    );
    setToast('You liked the post.');
  };

  const toggleSave = (postId: number) => {
    setCommunityFeed((current) =>
      current.map((post) => (post.id === postId ? { ...post, saved: !post.saved } : post))
    );
    setToast('Saved state updated.');
  };

  const moveCollectionItem = (itemId: number, nextCollection: CollectionCategory) => {
    const itemToMove = collectionItems.find((item) => item.id === itemId);
    const marketplaceMatch = marketplaceItems.find((marketplaceItem) => marketplaceItem.title === itemToMove?.title);

    setCollectionItems((current) =>
      current.map((item) => (item.id === itemId ? { ...item, collection: nextCollection } : item))
    );

    if (marketplaceMatch) {
      if (nextCollection === 'Wishlist') {
        setWishlist((current) => (current.includes(marketplaceMatch.id) ? current : [...current, marketplaceMatch.id]));
      } else {
        setWishlist((current) => current.filter((value) => value !== marketplaceMatch.id));
      }
    }

    setToast('Collection updated.');
  };

  const removeCollectionItem = (itemId: number) => {
    const itemToRemove = collectionItems.find((item) => item.id === itemId);
    const marketplaceMatch = marketplaceItems.find((marketplaceItem) => marketplaceItem.title === itemToRemove?.title);

    setCollectionItems((current) => current.filter((item) => item.id !== itemId));

    if (itemToRemove?.collection === 'Wishlist' && marketplaceMatch) {
      setWishlist((current) => current.filter((value) => value !== marketplaceMatch.id));
    }

    setToast('Item removed from your collection.');
  };

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('collector-hub-theme', theme);
  }, [theme]);

  useEffect(() => {
    window.localStorage.setItem('collector-hub-collection', JSON.stringify(collectionItems));
    window.localStorage.setItem('collector-hub-feed', JSON.stringify(communityFeed));
    window.localStorage.setItem('collector-hub-wishlist', JSON.stringify(wishlist));
  }, [collectionItems, communityFeed, wishlist]);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="topbar">
          <div>
            <p className="eyebrow">Collector&apos;s Hub</p>
            <h1>Discover, share, and manage your favorite finds.</h1>
          </div>
          <nav className="nav-links" aria-label="Main navigation">
            <NavLink to="/" end>
              Marketplace
            </NavLink>
            <NavLink to="/community">Community</NavLink>
            <NavLink to="/collection">My Collection</NavLink>
            <button type="button" className="secondary theme-toggle" onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}>
              {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
            </button>
          </nav>
        </header>

        {toast ? <div className="toast">{toast}</div> : null}

        <Routes>
          <Route
            path="/"
            element={
              <MarketplacePage
                items={marketplaceVisibleItems}
                search={marketplaceSearch}
                setSearch={setMarketplaceSearch}
                category={marketplaceCategory}
                setCategory={setMarketplaceCategory}
                condition={marketplaceCondition}
                setCondition={setMarketplaceCondition}
                sort={marketplaceSort}
                setSort={setMarketplaceSort}
                onAddToCollection={addToCollection}
                onToggleWishlist={toggleWishlist}
                wishlist={wishlist}
              />
            }
          />
          <Route
            path="/community"
            element={
              <CommunityPage
                posts={communityVisiblePosts}
                search={communitySearch}
                setSearch={setCommunitySearch}
                category={communityCategory}
                setCategory={setCommunityCategory}
                onLike={toggleLike}
                onSave={toggleSave}
              />
            }
          />
          <Route
            path="/collection"
            element={
              <CollectionPage
                items={collectionVisibleItems}
                search={collectionSearch}
                setSearch={setCollectionSearch}
                filter={collectionFilter}
                setFilter={setCollectionFilter}
                sort={collectionSort}
                setSort={setCollectionSort}
                onMove={moveCollectionItem}
                onRemove={removeCollectionItem}
              />
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

type MarketplacePageProps = {
  items: MarketplaceItem[];
  search: string;
  setSearch: (value: string) => void;
  category: string;
  setCategory: (value: string) => void;
  condition: string;
  setCondition: (value: string) => void;
  sort: string;
  setSort: (value: string) => void;
  onAddToCollection: (item: MarketplaceItem) => void;
  onToggleWishlist: (item: MarketplaceItem) => void;
  wishlist: number[];
};

function MarketplacePage({
  items,
  search,
  setSearch,
  category,
  setCategory,
  condition,
  setCondition,
  sort,
  setSort,
  onAddToCollection,
  onToggleWishlist,
  wishlist,
}: MarketplacePageProps) {
  return (
    <main className="page-grid">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <p className="section-label">Marketplace</p>
            <h2>Browse curated collectibles</h2>
          </div>
          <p className="muted">Discover pieces, compare prices, and grow your collection.</p>
        </div>

        <div className="filters">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search listings" />
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <select value={condition} onChange={(event) => setCondition(event.target.value)}>
            {conditions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        {items.length === 0 ? (
          <div className="empty-state">No listings match your filters. Try widening your search.</div>
        ) : (
          <div className="card-grid">
            {items.map((item) => (
              <article className="card" key={item.id}>
                <div className="image-frame">
                  <img src={item.image} alt={item.title} />
                </div>
                <div className="card-body">
                  <div className="card-topline">
                    <span className="pill">{item.category}</span>
                    <span className="pill subtle">{item.condition}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p className="muted">{item.description}</p>
                  <div className="meta-row">
                    <span>${item.price}</span>
                    <span>{item.seller}</span>
                  </div>
                  <div className="meta-row">
                    <span>{item.location}</span>
                    <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="actions">
                    <button onClick={() => onAddToCollection(item)}>Add to Collection</button>
                    <button className="secondary" onClick={() => onToggleWishlist(item)}>
                      {wishlist.includes(item.id) ? 'Remove Wishlist' : 'Add Wishlist'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

type CommunityPageProps = {
  posts: CommunityPost[];
  search: string;
  setSearch: (value: string) => void;
  category: string;
  setCategory: (value: string) => void;
  onLike: (postId: number) => void;
  onSave: (postId: number) => void;
};

function CommunityPage({ posts, search, setSearch, category, setCategory, onLike, onSave }: CommunityPageProps) {
  return (
    <main className="page-grid">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <p className="section-label">Community Feed</p>
            <h2>See what collectors are sharing</h2>
          </div>
          <p className="muted">Follow stories, engage with the community, and save inspiring finds.</p>
        </div>

        <div className="filters">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search posts" />
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        {posts.length === 0 ? (
          <div className="empty-state">No posts match your search. Try another keyword.</div>
        ) : (
          <div className="feed-list">
            {posts.map((post) => (
              <article className="feed-card" key={post.id}>
                <div className="feed-header">
                  <div className="avatar">{post.avatar}</div>
                  <div>
                    <h3>{post.user}</h3>
                    <p className="muted">{post.title}</p>
                  </div>
                </div>
                <div className="image-frame">
                  <img src={post.image} alt={post.title} />
                </div>
                <div className="card-body">
                  <p>{post.caption}</p>
                  <div className="meta-row">
                    <span>❤ {post.likes}</span>
                    <span>💬 {post.comments}</span>
                  </div>
                  <div className="actions">
                    <button onClick={() => onLike(post.id)}>Like</button>
                    <button className="secondary" onClick={() => onSave(post.id)}>
                      {post.saved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

type CollectionPageProps = {
  items: CollectionItem[];
  search: string;
  setSearch: (value: string) => void;
  filter: string;
  setFilter: (value: string) => void;
  sort: string;
  setSort: (value: string) => void;
  onMove: (itemId: number, nextCollection: CollectionCategory) => void;
  onRemove: (itemId: number) => void;
};

function CollectionPage({ items, search, setSearch, filter, setFilter, sort, setSort, onMove, onRemove }: CollectionPageProps) {
  return (
    <main className="page-grid">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <p className="section-label">My Collection</p>
            <h2>Organize your collector inventory</h2>
          </div>
          <p className="muted">Keep Owned, Wishlist, and Selling items neatly sorted.</p>
        </div>

        <div className="filters">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search collection" />
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="All">All collections</option>
            {collectionTabs.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="newest">Newest</option>
            <option value="value-asc">Value: Low to High</option>
            <option value="value-desc">Value: High to Low</option>
          </select>
        </div>

        {items.length === 0 ? (
          <div className="empty-state">Your collection is empty. Add items from the marketplace to get started.</div>
        ) : (
          <div className="collection-list">
            {items.map((item) => (
              <article className="collection-card" key={item.id}>
                <div className="image-frame">
                  <img src={item.image} alt={item.title} />
                </div>
                <div className="card-body">
                  <div className="card-topline">
                    <span className="pill">{item.collection}</span>
                    <span className="pill subtle">{item.category}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p className="muted">Added {new Date(item.addedAt).toLocaleDateString()}</p>
                  <p className="value">Est. ${item.estimatedValue}</p>
                  <div className="actions">
                    <select defaultValue={item.collection} onChange={(event) => onMove(item.id, event.target.value as CollectionCategory)}>
                      {collectionTabs.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    <button className="secondary" onClick={() => onRemove(item.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
