import './styles.css';

const app = document.querySelector('#app');
if (!(app instanceof HTMLElement)) {
    throw new Error('Widget root #app was not found.');
}

const shell = document.createElement('div');
shell.className = 'widget-shell';

const heading = document.createElement('h1');
heading.className = 'widget-heading';
heading.textContent = "Studio Two";

const footer = document.createElement('footer');
footer.className = 'widget-footer';
footer.textContent = 'Keep this footer';

shell.append(heading, footer);
app.replaceChildren(shell);

// The static widget has no instrument action to broadcast, but accepts relevant
// instrument context from the broker without echoing it back.
function initFdc3() {
    if (typeof window.fdc3 === 'undefined') return;

    try {
        window.fdc3.addContextListener('fdc3.instrument', (context) => {
            try {
                const ticker = context?.id?.ticker;
                if (typeof ticker !== 'string' || ticker.trim().length === 0) return;
                const normalizedTicker = ticker.trim();
                if (app.dataset.instrumentTicker === normalizedTicker) return;
                app.dataset.instrumentTicker = normalizedTicker;
            } catch {
                // Keep the widget usable if incoming context is malformed.
            }
        });
    } catch {
        // FDC3 may be unavailable in preview or standalone mode.
    }
}

initFdc3();

// Keep CSS-driven theme tokens in sync with OS and platform theme changes.
const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
function syncThemeMode() {
    const platformTheme = document.documentElement.getAttribute('data-theme');
    app.dataset.themeMode = platformTheme || (darkModeQuery.matches ? 'dark' : 'light');
}

darkModeQuery.addEventListener('change', syncThemeMode);
const themeObserver = new MutationObserver(syncThemeMode);
themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
});
syncThemeMode();
