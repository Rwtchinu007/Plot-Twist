import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './app/App.jsx'
import { Provider } from 'react-redux'
import { store } from './app/app.store.js'
import { watchPhoneView } from './app/phoneView.js'
import { startAnalytics } from './app/analytics.js'

watchPhoneView()
startAnalytics()


createRoot(document.getElementById('root')).render(

  <Provider store={store} >
    <App />
  </Provider>

)
