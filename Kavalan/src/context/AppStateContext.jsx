/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const AppStateContext = createContext(null)

export function AppStateProvider({ children }) {
  const [language, setLanguage] = useState('en')
  const [isBrowserOnline, setIsBrowserOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  )
  const [offlineForced, setOfflineForced] = useState(false)

  useEffect(() => {
    const onOnline = () => setIsBrowserOnline(true)
    const onOffline = () => setIsBrowserOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      toggleLanguage: () => setLanguage((prev) => (prev === 'en' ? 'ta' : 'en')),
      isOfflineMode: offlineForced || !isBrowserOnline,
      isBrowserOnline,
      offlineForced,
      toggleOfflineMode: () => setOfflineForced((prev) => !prev),
    }),
    [isBrowserOnline, language, offlineForced],
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState() {
  const context = useContext(AppStateContext)
  if (!context) {
    throw new Error('useAppState must be used inside AppStateProvider')
  }
  return context
}
