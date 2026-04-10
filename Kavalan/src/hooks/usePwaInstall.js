import { useEffect, useMemo, useState } from 'react'

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [isInstalled, setIsInstalled] = useState(false)

  useEffect(() => {
    const onBeforeInstallPrompt = (event) => {
      event.preventDefault()
      setDeferredPrompt(event)
    }
    const onAppInstalled = () => {
      setIsInstalled(true)
      setDeferredPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.addEventListener('appinstalled', onAppInstalled)

    const displayModeStandalone =
      window.matchMedia?.('(display-mode: standalone)')?.matches ?? false
    const iOSSafariStandalone = window.navigator?.standalone === true
    if (displayModeStandalone || iOSSafariStandalone) setIsInstalled(true)

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
      window.removeEventListener('appinstalled', onAppInstalled)
    }
  }, [])

  const canInstall = !!deferredPrompt && !isInstalled

  return useMemo(
    () => ({
      canInstall,
      isInstalled,
      async promptInstall() {
        if (!deferredPrompt) return false
        deferredPrompt.prompt()
        const choice = await deferredPrompt.userChoice
        setDeferredPrompt(null)
        return choice?.outcome === 'accepted'
      },
    }),
    [canInstall, deferredPrompt, isInstalled],
  )
}

