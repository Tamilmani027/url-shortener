import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import './styles/responsive.css'
import axios from 'axios'
import { ToastContainer } from 'react-toastify'
import { Provider } from 'react-redux'
import store from './store/ReduxStore'
import { setupAuthInterceptor } from './utils/authInterceptor'

const configuredApiUrl = (import.meta.env.VITE_API_URL || 'https://url-shortener-wpij.onrender.com').replace(/\/+$/, '');
axios.defaults.baseURL = configuredApiUrl.endsWith('/api') ? configuredApiUrl : `${configuredApiUrl}/api`;

const token = localStorage.getItem('token');
if (token) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

setupAuthInterceptor(store)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <App />
      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </Provider>
  </StrictMode>,
)
