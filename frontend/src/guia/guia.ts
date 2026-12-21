/**
 * Guías paso a paso de Recetario con Driver.js: una por pantalla, la lanza el botón «Guía» de la barra superior.
 * Driver.js se descarga solo al pulsar. Solo se enseñan los pasos cuyo elemento está en pantalla.
 */
type Lado = 'top' | 'bottom' | 'left' | 'right'
type Objetivo = string | (() => Element | null)
interface Paso {
  el: Objetivo
  titulo: string
  texto: string
  lado?: Lado
}

const visible = (e: Element | null): e is HTMLElement => !!e && (e as HTMLElement).getClientRects().length > 0
const todos = (s: string) => [...document.querySelectorAll(s)]
/** Un campo de Vuetify por el texto de su etiqueta. */
const campo = (texto: string): Objetivo => () =>
  todos('.v-input').find((i) => i.querySelector('label')?.textContent?.trim().startsWith(texto)) ?? null
const tarjeta = (n: number): Objetivo => () => todos('main .v-card')[n] ?? null
const titulo = (id: string): Objetivo => () => document.getElementById(id)?.parentElement ?? null

const MENU: Paso = {
  el: () => todos('.v-navigation-drawer, .v-bottom-navigation').find(visible) ?? null,
  titulo: 'Tus apartados',
  texto: 'Inicio para buscar recetas, tu Despensa, la lista de la Compra, Mis recetas guardadas, Explorar platos del mundo y la Dieta semanal.',
  lado: 'right',
}
const TEMA: Paso = { el: '[aria-label="Cambiar entre tema claro y oscuro"]', titulo: 'Claro u oscuro', texto: 'Cambia el aspecto de la app. Se recuerda en este dispositivo.', lado: 'bottom' }
const CUENTA: Paso = { el: '[aria-label="Mi cuenta"]', titulo: 'Tu cuenta', texto: 'Privacidad, cerrar sesión y borrar tu cuenta con todos tus datos.', lado: 'bottom' }
const INSTALAR: Paso = { el: '[data-guia="instalar"]', titulo: 'Instálala como app', texto: 'Ábrela desde la pantalla de inicio, a pantalla completa. Este paso solo aparece si tu dispositivo permite instalarla.', lado: 'bottom' }
const CABECERA = [MENU, INSTALAR, TEMA, CUENTA]

const GUIAS: Record<string, Paso[]> = {
  home: [
    { el: tarjeta(0), titulo: 'Dime qué tienes', texto: 'Escribe los ingredientes que hay en casa (o añádelos desde tu despensa) y Recetario busca recetas que puedas cocinar.', lado: 'bottom' },
    { el: campo('Categoría'), titulo: 'Afina la búsqueda', texto: 'Filtra por categoría, por cuántos ingredientes te faltan o por nombre del plato.', lado: 'bottom' },
    { el: 'section[aria-label="Resultados"]', titulo: 'Las recetas', texto: 'Cada una te dice qué ingredientes tienes y cuáles te faltan. Toca una para ver los pasos y guardarla.', lado: 'top' },
    ...CABECERA,
  ],
  pantry: [
    { el: tarjeta(0), titulo: 'Añade lo que tienes', texto: 'Apunta los ingredientes de tu despensa. Con ellos Recetario sabe qué recetas puedes cocinar.', lado: 'bottom' },
    { el: campo('Buscar en mi despensa'), titulo: 'Búscalos rápido', texto: 'Filtra tu despensa escribiendo unas letras.', lado: 'bottom' },
    { el: tarjeta(1), titulo: 'Agrupados por tipo', texto: 'Cada ingrediente tiene su cantidad. Toca el lápiz para cambiarla o la papelera para quitarlo.', lado: 'top' },
    ...CABECERA,
  ],
  'shopping-list': [
    { el: campo('Añadir a la lista'), titulo: 'Apunta lo que falta', texto: 'Añade a mano lo que necesitas comprar. También puedes mandar a la lista los ingredientes que te faltan de una receta.', lado: 'bottom' },
    { el: tarjeta(1), titulo: 'Tu lista', texto: 'Marca lo que ya has comprado y quita lo que sobra. El número del menú te recuerda cuántas cosas quedan.', lado: 'top' },
    ...CABECERA,
  ],
  favorites: [
    { el: 'main .favorite-card', titulo: 'Tus recetas guardadas', texto: 'Aquí están las recetas que guardaste, con tus notas. Toca el corazón para quitarla.', lado: 'top' },
    { el: campo('Mis notas'), titulo: 'Tus notas', texto: 'Apunta tus trucos: menos sal, 5 minutos más de horno…', lado: 'top' },
    ...CABECERA,
  ],
  explore: [
    { el: campo('Buscar plato'), titulo: 'Busca un plato', texto: 'Escribe el nombre de un plato de cualquier parte del mundo.', lado: 'bottom' },
    { el: campo('País'), titulo: 'Filtra por país, comida o dieta', texto: 'Por ejemplo, un plato peruano vegetariano para la cena.', lado: 'bottom' },
    { el: 'main .v-card.v-card--link, main .v-card[role="button"]', titulo: 'Los platos', texto: 'Toca uno para ver los ingredientes y la preparación.', lado: 'top' },
    ...CABECERA,
  ],
  'meal-plan': [
    { el: () => todos('main .v-expansion-panel')[0] ?? null, titulo: 'Tu dieta semanal', texto: 'Cuéntanos tu objetivo, el tipo de dieta y qué alimentos quieres evitar; la IA te prepara la semana. Puedes aprovechar lo que ya tienes en la despensa.', lado: 'bottom' },
    { el: campo('Dietas guardadas'), titulo: 'Tus dietas guardadas', texto: 'Cambia entre las dietas que ya creaste.', lado: 'bottom' },
    { el: 'main .dia-hoy', titulo: 'Hoy', texto: 'El día de hoy aparece resaltado, con sus comidas.', lado: 'top' },
    ...CABECERA,
  ],
  recipe: [
    { el: 'main h1', titulo: 'La receta', texto: 'Tiempo, dificultad y un resumen de lo que lleva.', lado: 'bottom' },
    { el: titulo('titulo-ingredientes'), titulo: 'Ingredientes', texto: 'Los que ya tienes aparecen marcados; los que faltan puedes mandarlos a la lista de la compra.', lado: 'top' },
    { el: titulo('titulo-pasos'), titulo: 'Preparación', texto: 'Los pasos, uno a uno. Algunos tienen un temporizador para no perder la cuenta.', lado: 'top' },
    ...CABECERA,
  ],
  privacy: [],
}

export const hayGuia = (nombre: unknown) => typeof nombre === 'string' && (GUIAS[nombre]?.length ?? 0) > 0

const COLORES = ['--v-theme-surface', '--v-theme-on-surface', '--v-theme-primary', '--v-theme-on-primary']

export async function iniciarGuia(nombre: unknown): Promise<void> {
  if (!hayGuia(nombre)) return
  const [{ driver }] = await Promise.all([import('driver.js'), import('driver.js/dist/driver.css')])
  const pasos = GUIAS[nombre as string]
    .map((p) => ({ p, elemento: typeof p.el === 'string' ? document.querySelector(p.el) : p.el() }))
    .filter((x) => visible(x.elemento))
    .map(({ p, elemento }) => ({ element: elemento as Element, popover: { title: p.titulo, description: p.texto, side: p.lado ?? 'bottom', align: 'center' as const } }))
  if (pasos.length === 0) return

  // Las variables del tema de Vuetify viven en .v-theme--*; se copian a <body>, donde cuelga el globo
  const app = document.querySelector('.v-application') ?? document.documentElement
  const estilos = getComputedStyle(app)
  for (const c of COLORES) document.body.style.setProperty(c, estilos.getPropertyValue(c))
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches
  driver({
    steps: pasos,
    showProgress: true,
    progressText: '{{current}} de {{total}}',
    nextBtnText: 'Siguiente',
    prevBtnText: 'Anterior',
    doneBtnText: 'Entendido',
    closeBtnLabel: 'Cerrar la guía',
    popoverClass: 'guia-recetario',
    animate: !sinMovimiento,
    smoothScroll: !sinMovimiento,
    stagePadding: 6,
    stageRadius: 14,
    overlayOpacity: 0.62,
    onDestroyed: () => {
      for (const c of COLORES) document.body.style.removeProperty(c)
    },
  }).drive()
}
