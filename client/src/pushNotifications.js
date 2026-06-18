import axios from 'axios';
import { API_URL } from './config';

const VAPID_PUBLIC_KEY = 'BL-8fFNVT7_6Squ9LcJchJtohMWnyYf_lBppFWNrP6yn-79kDEGGYtzc6h2UtWP0oXzJO0X0B_2BE-ymqYvdj5k';

function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
        .replace(/-/g, '+')
        .replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

export async function subscribeUserToPush(userEmail) {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        console.warn('Push messaging is not supported');
        return;
    }

    try {
        const register = await navigator.serviceWorker.register('/sw.js');

        // Wait for service worker to be ready
        await navigator.serviceWorker.ready;

        if (Notification.permission === 'denied') {
            console.warn('Push notifications are blocked.');
            return;
        }

        let subscription = await register.pushManager.getSubscription();

        if (!subscription) {
            subscription = await register.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
            });
        }

        console.log('Sending subscription to server...');
        await axios.post(`${API_URL}/api/push/subscribe`, {
            subscription,
            userEmail
        });

        console.log('Push Notification Subscribed Successfully');
    } catch (error) {
        console.error('Push Subscription Error:', error);
    }
}
