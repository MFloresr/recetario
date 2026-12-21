import { computed, ref } from 'vue'

/**
 * Instalación de Recetario como aplicación. Chrome, Edge y Android avisan con «beforeinstallprompt»
 * (se guarda para lanzarlo desde nuestro botón). Si el navegador no avisa (iPhone, iPad, Chrome a veces, o dentro de otra app)
 * el botón sigue a la vista y enseña los pasos según el dispositivo.
 */
interface EventoInstalacion extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const evento = ref<EventoInstalacion | null>(null)
const instalada = ref(false)
export const esIos = ref(false)
export const esAndroid = ref(false)
/** Enseñar el cuadro con los pasos para iPhone/iPad. */
export const ayudaIos = ref(false)
/** El botón está siempre a la vista, salvo que la app ya esté instalada. */
export const puedeInstalar = computed(() => !instalada.value)

let vigilando = false

/** Se llama una vez, ANTES de montar la aplicación: el navegador avisa muy pronto y solo una vez. */
export function vigilarInstalacion(): void {
  if (vigilando) return
  vigilando = true
  instalada.value =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  esIos.value =
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  esAndroid.value = /android/i.test(navigator.userAgent)
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault() // sin la barrita del navegador: la decisión es de la persona, en nuestro botón
    evento.value = e as EventoInstalacion
  })
  window.addEventListener('appinstalled', () => {
    instalada.value = true
    evento.value = null
  })
}

/** Lanza el cuadro de instalación del navegador o explica cómo hacerlo en este dispositivo. */
export async function instalar(): Promise<void> {
  const e = evento.value
  if (!e) {
    ayudaIos.value = true
    return
  }
  evento.value = null // el aviso solo se puede usar una vez
  await e.prompt()
  await e.userChoice
}

/** Registra el service worker (solo en la versión publicada: en desarrollo estorbaría). */
export function registrarServiceWorker(): void {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
        /* sin service worker la app funciona igual, solo que no abre sin conexión */
      })
    })
  }
}
