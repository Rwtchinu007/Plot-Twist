// Google Analytics: counts visitors of the live website. Local copies and tests are left out
const MEASUREMENT_ID = 'G-K8PYE08W4V'
const LIVE_WEBSITE = 'plot-twist-1ti1.onrender.com'

// The links in our emails open these pages with a secret token in the address, which Google must not see
const PRIVATE_PAGES = [ '/verify-email', '/reset-password' ]

export function startAnalytics() {
    const { hostname, pathname } = window.location
    if (hostname !== LIVE_WEBSITE || PRIVATE_PAGES.some(page => pathname.startsWith(page))) return

    window.dataLayer = window.dataLayer || []
    // Google's script only understands the "arguments" object, not a normal array
    function gtag() { window.dataLayer.push(arguments) }

    // Visitor numbers only, nothing for advertising
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
    gtag('js', new Date())
    gtag('config', MEASUREMENT_ID, { allow_google_signals: false, allow_ad_personalization_signals: false })

    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`
    document.head.append(script)
}
