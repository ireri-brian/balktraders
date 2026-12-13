/* eslint-disable import/no-named-as-default-member */
/* eslint-disable import/no-named-as-default */
import React from 'react';
import { createRoot } from 'react-dom/client';

import App from 'App/app.jsx';
import initStore from 'App/initStore';
import { bootstrapEmbeddedAuth, clearTokens, getStoredToken, setEmbeddedMode, storeTokens } from 'Services/oauth';
// eslint-disable-next-line
import registerServiceWorker from 'Utils/PWA';

import AppNotificationMessages from './App/Containers/app-notification-messages.jsx';

if (
    !!window?.localStorage.getItem?.('debug_service_worker') || // To enable local service worker related development
    !window.location.hostname.startsWith('localhost')
) {
    registerServiceWorker();
}

if (window.self !== window.top) {
    setEmbeddedMode();
    bootstrapEmbeddedAuth();

    let reload_pending = false;
    const reloadTrader = () => {
        if (reload_pending) return;
        reload_pending = true;
        window.location.reload();
    };

    window.addEventListener('storage', event => {
        if (event.key === 'active_loginid') {
            reloadTrader();
            return;
        }

        if (event.key !== 'auth_info') return;
        const had_token = !!getStoredToken();
        if (!event.newValue) {
            clearTokens();
            reloadTrader();
        } else if (bootstrapEmbeddedAuth() && !had_token) {
            reloadTrader();
        }
    });
}

const initApp = async () => {
    // Read ?token= from URL before store init so client-store finds it on boot
    const token = new URLSearchParams(window.location.search).get('token');
    if (token) {
        storeTokens(token);
        setEmbeddedMode();
    } else {
        bootstrapEmbeddedAuth();
    }

    // For simplified authentication, we don't need to pass accounts to initStore
    // The authentication will be handled by temp-auth.js and client-store.js
    // initStore is now async to perform whoami check before WebSocket connection
    const root_store = await initStore(AppNotificationMessages);

    const wrapper = document.getElementById('derivatives_trader');
    if (wrapper) {
        const root = createRoot(wrapper);
        root.render(<App root_store={root_store} />);
    }
};

initApp();
