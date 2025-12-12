// Service Worker for Music Player Pro PWA
const CACHE_NAME = 'music-player-pro-v1.0.0';
const urlsToCache = [
  '/',
  '/index.html',
  '/style.css',
  '/script.js',
  '/database.js',
  '/sample-music.js',
  '/manifest.json',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css'
];

// Install event - cache resources
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
      .catch(error => {
        console.error('Cache installation failed:', error);
      })
  );
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Return cached version or fetch from network
        if (response) {
          return response;
        }
        
        return fetch(event.request).then(response => {
          // Check if we received a valid response
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }

          // Clone the response
          const responseToCache = response.clone();

          caches.open(CACHE_NAME)
            .then(cache => {
              cache.put(event.request, responseToCache);
            });

          return response;
        });
      })
      .catch(() => {
        // Return offline page for navigation requests
        if (event.request.destination === 'document') {
          return caches.match('/index.html');
        }
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Background sync for playlist data
self.addEventListener('sync', event => {
  if (event.tag === 'playlist-sync') {
    event.waitUntil(syncPlaylistData());
  }
});

async function syncPlaylistData() {
  try {
    // Sync playlist data when online
    console.log('Syncing playlist data...');
    
    // Get stored playlist data
    const cache = await caches.open(CACHE_NAME);
    const playlistData = await getStoredPlaylistData();
    
    if (playlistData) {
      // Simulate cloud sync
      console.log('Playlist data synced successfully');
    }
  } catch (error) {
    console.error('Playlist sync failed:', error);
  }
}

async function getStoredPlaylistData() {
  // This would typically get data from IndexedDB
  return new Promise(resolve => {
    // Simulate getting playlist data
    setTimeout(() => {
      resolve({ synced: true, timestamp: Date.now() });
    }, 1000);
  });
}

// Push notifications (for future features)
self.addEventListener('push', event => {
  const options = {
    body: event.data ? event.data.text() : 'New music recommendation available!',
    icon: '/icon-192x192.png',
    badge: '/badge-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'Listen Now',
        icon: '/icon-play.png'
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/icon-close.png'
      }
    ]
  };

  event.waitUntil(
    self.registration.showNotification('Music Player Pro', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', event => {
  event.notification.close();

  if (event.action === 'explore') {
    // Open the app and navigate to music
    event.waitUntil(
      clients.openWindow('/')
    );
  } else if (event.action === 'close') {
    // Just close the notification
    return;
  } else {
    // Default action - open the app
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// Share target (for sharing music to the app)
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SHARE_TARGET') {
    // Handle shared content
    console.log('Received shared content:', event.data);
    
    // Store shared data for the app to process
    event.waitUntil(
      caches.open(CACHE_NAME).then(cache => {
        return cache.put('/shared-data', new Response(JSON.stringify(event.data)));
      })
    );
  }
});

// Periodic background sync (for premium features)
self.addEventListener('periodicsync', event => {
  if (event.tag === 'music-recommendations') {
    event.waitUntil(fetchMusicRecommendations());
  }
});

async function fetchMusicRecommendations() {
  try {
    // Fetch AI-powered music recommendations
    console.log('Fetching music recommendations...');
    
    // This would typically call an AI service
    const recommendations = await generateMockRecommendations();
    
    // Store recommendations for the app
    const cache = await caches.open(CACHE_NAME);
    await cache.put('/recommendations', new Response(JSON.stringify(recommendations)));
    
    console.log('Music recommendations updated');
  } catch (error) {
    console.error('Failed to fetch recommendations:', error);
  }
}

function generateMockRecommendations() {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        recommendations: [
          { title: 'Chill Vibes Mix', genre: 'Lofi' },
          { title: 'Electronic Energy', genre: 'Electronic' },
          { title: 'Acoustic Sessions', genre: 'Acoustic' }
        ],
        timestamp: Date.now()
      });
    }, 1000);
  });
}

console.log('Music Player Pro Service Worker loaded');