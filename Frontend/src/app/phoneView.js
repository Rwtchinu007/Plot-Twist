/*
 * Now and then a phone browser opens the site as if the screen were 980 pixels wide, for example after
 * returning from the Google sign-in. Everything is then tiny until the page is refreshed.
 * This notices it and asks the browser for the right width again.
 */
const RELOADED = 'phone-view-reloaded'

// The "Desktop site" option of a browser removes "Mobi", so that choice is respected
const isPhone = () => /Mobi/.test(navigator.userAgent)

const isTooWide = () => {
    const { width, height } = window.screen
    // Some phones keep reporting the upright width after turning
    const isTurned = window.matchMedia('(orientation: landscape)').matches
    const screenWidth = isTurned ? Math.max(width, height) : Math.min(width, height)
    return document.documentElement.clientWidth > screenWidth * 1.2
}

export function fixPhoneView() {
    if (!isPhone()) return
    if (!isTooWide()) return sessionStorage.removeItem(RELOADED)

    // Browsers only look at this setting again when it changes
    const setting = document.querySelector('meta[name="viewport"]')
    setting.content = `width=${Math.min(window.screen.width, window.screen.height)}, initial-scale=1`

    setTimeout(() => {
        setting.content = 'width=device-width, initial-scale=1.0'
        setTimeout(() => {
            if (!isTooWide()) return
            // Refreshing helps too. Only once, so it can never go on forever
            if (sessionStorage.getItem(RELOADED)) return
            sessionStorage.setItem(RELOADED, 'yes')
            window.location.reload()
        }, 200)
    }, 100)
}

export function watchPhoneView() {
    try {
        fixPhoneView()
        // Also when the browser brings back a page it kept in memory
        window.addEventListener('pageshow', event => { if (event.persisted) fixPhoneView() })
    } catch (error) {
        console.error('Phone view check failed:', error)
    }
}
