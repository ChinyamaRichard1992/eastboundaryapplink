// ============================================
// SERVICE WORKER - PWA Offline Support
// East Boundary School Management System
// ============================================

const CACHE_NAME = 'east-boundary-v1.0.0';
const OFFLINE_URL = '/auth.html';

// Files to cache for offline use
const STATIC_CACHE_URLS = [
  '/',
  '/auth.html',
  '/auth.css',
  '/auth.js',
  '/firebase-config.js',
  '/firebase-service.js',
  '/manifest.json',
  
  // Student Module
  '/student/index.html',
  '/student/script.js',
  '/student/styles.css',
  '/student/paymentsOverview.js',
  
  // Teacher Module
  '/teacher/index.html',
  '/teacher/script.js',
  '/teacher/styles.css',
  
  // Support Staff Module
  '/support-staff/index.html',
  '/support-staff/script.js',
  '/support-staff/styles.css',
  
  // Payment Module
  '/payment/index.html',
  '/payment/script.js',
  '/payment/styles.css',
  
  // Salaries/Payroll Module
  '/salaries/index.html',
  '/salaries/script.js',
  '/salaries/styles.css',
  '/salaries/payroll-engine.js',
  '/salaries/payslip-generator.js',
  '/salaries/email-handler.js',
  '/salaries/reports.js',
  '/salaries/jspdf.umd.min.js',
  '/salaries/html2canvas.min.js'
];

// CDN URLs to cache (external resources)
const CDN_CACHE_URLS = [
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css',
  'https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/9.22.0/firebase-auth-compat.js',
  'https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore-compat.js',
  'https://www.gstatic.com/firebasejs/9.22.0/firebase-storage-compat.js',
  'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js'
];

// ============================================
// INSTALL EVENT - Cache static assets
// ============================================
self.addEventListener('install', (event) => {
  console.log('📦 Service Worker installing...');
  
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE_NAME);
        
        // Cache static files
        console.log('📥 Caching static files...');
        await cache.addAll(STATIC_CACHE_URLS);
        
        // Cache CDN files (allow failures)
        console.log('📥 Caching CDN files...');
        await Promise.allSettled(
          CDN_CACHE_URLS.map(url => 
            cache.add(url).catch(err => console.warn('Failed to cache:', url))
          )
        );
        
        console.log('✅ Service Worker installed successfully');
      } catch (error) {
        console.error('❌ Service Worker installation failed:', error);
      }
    })()
  );
  
  // Force this service worker to become the active one
  self.skipWaiting();
});

// ============================================
// ACTIVATE EVENT - Clean up old caches
// ============================================
self.addEventListener('activate', (event) => {
  console.log('🔄 Service Worker activating...');
  
  event.waitUntil(
    (async () => {
      try {
        // Delete old caches
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames
            .filter(name => name !== CACHE_NAME)
            .map(name => {
              console.log('🗑️ Deleting old cache:', name);
              return caches.delete(name);
            })
        );
        
        console.log('✅ Service Worker activated successfully');
      } catch (error) {
        console.error('❌ Service Worker activation failed:', error);
      }
    })()
  );
  
  // Take control of all pages immediately
  return self.clients.claim();
});

// ============================================
// FETCH EVENT - Serve from cache, fallback to network
// ============================================
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') {
    return;
  }
  
  // Skip Chrome extensions and other non-http(s) requests
  if (!event.request.url.startsWith('http')) {
    return;
  }
  
  event.respondWith(
    (async () => {
      try {
        // Try cache first (Cache-First Strategy)
        const cachedResponse = await caches.match(event.request);
        if (cachedResponse) {
          // Return cached version and update in background
          event.waitUntil(updateCache(event.request));
          return cachedResponse;
        }
        
        // If not in cache, fetch from network
        const networkResponse = await fetch(event.request);
        
        // Cache successful responses (except Firebase API calls)
        if (networkResponse.ok && !event.request.url.includes('firebaseio.com') && 
            !event.request.url.includes('googleapis.com')) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(event.request, networkResponse.clone());
        }
        
        return networkResponse;
        
      } catch (error) {
        console.log('📴 Offline mode - serving cached page');
        
        // If offline and requesting a page, serve offline page
        if (event.request.destination === 'document') {
          const cache = await caches.open(CACHE_NAME);
          return cache.match(OFFLINE_URL);
        }
        
        // For other resources, just fail silently
        throw error;
      }
    })()
  );
});

// ============================================
// BACKGROUND SYNC (future enhancement)
// ============================================
self.addEventListener('sync', (event) => {
  console.log('🔄 Background sync triggered');
  
  if (event.tag === 'sync-data') {
    event.waitUntil(syncData());
  }
});

async function syncData() {
  // This would sync any pending changes to Firestore
  // Firebase already handles this automatically
  console.log('✅ Data sync completed');
}

// ============================================
// UPDATE CACHE IN BACKGROUND
// ============================================
async function updateCache(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response);
    }
  } catch (error) {
    // Fail silently - we're already serving from cache
  }
}

// ============================================
// PUSH NOTIFICATIONS (future enhancement)
// ============================================
self.addEventListener('push', (event) => {
  console.log('📬 Push notification received');
  
  const options = {
    body: event.data ? event.data.text() : 'New update available',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    }
  };
  
  event.waitUntil(
    self.registration.showNotification('East Boundary School', options)
  );
});

// ============================================
// NOTIFICATION CLICK
// ============================================
self.addEventListener('notificationclick', (event) => {
  console.log('🔔 Notification clicked');
  
  event.notification.close();
  
  event.waitUntil(
    clients.openWindow('/')
  );
});

// ============================================
// MESSAGE FROM CLIENT
// ============================================
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(
      caches.keys().then(names => {
        return Promise.all(names.map(name => caches.delete(name)));
      })
    );
  }
});

console.log('✅ Service Worker script loaded');
