/* eslint-disable no-restricted-globals */
/* eslint-disable no-undef */
self.addEventListener('push', function (event) {
    const data = event.data.json();
    const options = {
        body: data.body,
        icon: '/logo192.png',
        badge: '/logo192.png',
        data: {
            url: data.url
        }
    };

    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});

self.addEventListener('notificationclick', function (event) {
    event.notification.close();

    // Normalize the URL
    const targetUrl = new URL(event.notification.data.url || '/', self.location.origin).href;

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true })
            .then(function (clientList) {
                // Check if there's already a tab open with this URL
                for (let i = 0; i < clientList.length; i++) {
                    const client = clientList[i];
                    // Check if the client matches the target URL, or is generally the app
                    if (client.url === targetUrl || (client.url.startsWith(self.location.origin) && 'focus' in client)) {
                        // If the exact URL matches, focus it
                        // If not exact but same origin, maybe navigate it? 
                        // For now, let's simple focus if exact match or just focus the app and navigate
                        if (client.url !== targetUrl) {
                            client.navigate(targetUrl);
                        }
                        return client.focus();
                    }
                }
                // If not open, open a new window
                if (clients.openWindow) {
                    return clients.openWindow(targetUrl);
                }
            })
    );
});
