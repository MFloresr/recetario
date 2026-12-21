<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDisplay, useTheme } from 'vuetify'
import DeleteAccountDialog from '@/components/DeleteAccountDialog.vue'
import { hayGuia, iniciarGuia } from '@/guia/guia'
import { ayudaIos, esAndroid, esIos, instalar, puedeInstalar } from '@/pwa/install'
import { useAuthStore } from '@/stores/auth'
import { usePantryStore } from '@/stores/pantry'
import { useMealPlanStore } from '@/stores/mealPlan'
import { useRecipeStore } from '@/stores/recipe'
import { useShoppingListStore } from '@/stores/shoppingList'
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()
const auth = useAuthStore()
const pantry = usePantryStore()
const recipes = useRecipeStore()
const mealPlan = useMealPlanStore()
const shopping = useShoppingListStore()
const theme = useTheme()
const router = useRouter()
const route = useRoute()
const { mdAndUp } = useDisplay()
const borrandoCuenta = ref(false)

const enlaces = [
  {
    nombre: 'home',
    texto: 'Inicio',
    icono: 'mdi-home-variant-outline',
    iconoActivo: 'mdi-home-variant',
  },
  { nombre: 'pantry', texto: 'Despensa', icono: 'mdi-fridge-outline', iconoActivo: 'mdi-fridge' },
  { nombre: 'shopping-list', texto: 'Compra', icono: 'mdi-cart-outline', iconoActivo: 'mdi-cart' },
  {
    nombre: 'favorites',
    texto: 'Mis recetas',
    icono: 'mdi-heart-outline',
    iconoActivo: 'mdi-heart',
  },
  { nombre: 'explore', texto: 'Explorar', icono: 'mdi-earth', iconoActivo: 'mdi-earth' },
  {
    nombre: 'meal-plan',
    texto: 'Dieta',
    icono: 'mdi-calendar-week-outline',
    iconoActivo: 'mdi-calendar-week',
  },
] as const

const mostrarNavegacion = computed(() => auth.autenticado && !route.meta.soloInvitados)
const cargando = computed(() => ui.peticiones > 0)

// El tema elegido por el usuario manda; sin elección se sigue al sistema
watch(
  () => ui.tema,
  (tema) => {
    if (tema) theme.change(tema)
  },
)

function alternarTema() {
  ui.elegirTema(theme.current.value.dark ? 'light' : 'dark')
}

function salir() {
  auth.cerrarSesion()
  pantry.vaciar()
  recipes.vaciar()
  mealPlan.vaciar()
  shopping.vaciar()
  void router.replace({ name: 'login' })
}

function cuentaEliminada() {
  pantry.vaciar()
  recipes.vaciar()
  mealPlan.vaciar()
  shopping.vaciar()
  ui.mostrarAviso('Tu cuenta y tus datos se han eliminado.', 'success')
  void router.replace({ name: 'login' })
}

function sesionCaducada() {
  pantry.vaciar()
  recipes.vaciar()
  mealPlan.vaciar()
  shopping.vaciar()
  ui.mostrarAviso('Tu sesión ha caducado. Vuelve a entrar.', 'info')
  void router.replace({ name: 'login' })
}

onMounted(() => {
  window.addEventListener('recetario:sesion-caducada', sesionCaducada)
  void auth.cargarUsuario()
})
onBeforeUnmount(() => window.removeEventListener('recetario:sesion-caducada', sesionCaducada))
</script>

<template>
  <v-app>
    <v-app-bar flat color="surface" border="b">
      <v-app-bar-title class="font-weight-bold text-primary">
        <v-icon icon="mdi-chef-hat" class="mr-1" aria-hidden="true" />Recetario
      </v-app-bar-title>
      <v-btn
        v-if="auth.autenticado && hayGuia(route.name)"
        icon="mdi-help-circle-outline"
        aria-label="Guía paso a paso de esta pantalla"
        data-guia="guia"
        @click="iniciarGuia(route.name)"
      />
      <v-btn
        v-if="puedeInstalar"
        icon="mdi-download-outline"
        aria-label="Instalar Recetario como app"
        data-guia="instalar"
        @click="instalar"
      />
      <v-btn
        icon="mdi-theme-light-dark"
        aria-label="Cambiar entre tema claro y oscuro"
        @click="alternarTema"
      />
      <v-menu v-if="auth.autenticado">
        <template #activator="{ props }">
          <v-btn v-bind="props" icon="mdi-account-circle-outline" aria-label="Mi cuenta" />
        </template>
        <v-list>
          <v-list-item :title="auth.user?.username ?? 'Mi cuenta'" :subtitle="auth.user?.email" />
          <v-divider />
          <v-list-item
            prepend-icon="mdi-shield-lock-outline"
            title="Privacidad"
            :to="{ name: 'privacy' }"
          />
          <v-list-item prepend-icon="mdi-logout" title="Cerrar sesión" @click="salir" />
          <v-list-item
            prepend-icon="mdi-account-remove-outline"
            title="Eliminar mi cuenta"
            base-color="error"
            @click="borrandoCuenta = true"
          />
        </v-list>
      </v-menu>
      <v-progress-linear
        v-if="cargando"
        indeterminate
        color="primary"
        absolute
        location="bottom"
        aria-label="Cargando"
      />
    </v-app-bar>

    <v-navigation-drawer v-if="mostrarNavegacion && mdAndUp" permanent>
      <v-list nav class="mt-2">
        <v-list-item
          v-for="e in enlaces"
          :key="e.nombre"
          :to="{ name: e.nombre }"
          :prepend-icon="e.icono"
          :title="e.texto"
          rounded="xl"
          color="primary"
        >
          <template v-if="e.nombre === 'shopping-list' && shopping.pendientes" #append>
            <v-badge :content="shopping.pendientes" color="primary" inline />
          </template>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>

    <v-main>
      <router-view />
    </v-main>

    <v-bottom-navigation v-if="mostrarNavegacion && !mdAndUp" grow color="primary" :elevation="3">
      <v-btn v-for="e in enlaces" :key="e.nombre" :to="{ name: e.nombre }" :aria-label="e.texto">
        <v-badge
          v-if="e.nombre === 'shopping-list' && shopping.pendientes"
          :content="shopping.pendientes"
          color="primary"
        >
          <v-icon :icon="e.icono" />
        </v-badge>
        <v-icon v-else :icon="e.icono" />
        <span>{{ e.texto }}</span>
      </v-btn>
    </v-bottom-navigation>

    <DeleteAccountDialog v-model="borrandoCuenta" @eliminada="cuentaEliminada" />

    <v-dialog v-model="ayudaIos" max-width="420">
      <v-card rounded="xl" class="pa-2">
        <v-card-title class="text-wrap">Instala Recetario como app</v-card-title>
        <v-card-text>
          <ol v-if="esIos" class="pl-5">
            <li>Abre esta página en <strong>Safari</strong>.</li>
            <li>Pulsa <strong>Compartir</strong> (el cuadrado con la flecha hacia arriba).</li>
            <li>Elige <strong>«Añadir a pantalla de inicio»</strong> y confirma.</li>
          </ol>
          <ol v-else-if="esAndroid" class="pl-5">
            <li>Abre esta página en <strong>Chrome</strong> (no desde dentro de WhatsApp, Instagram u otra app).</li>
            <li>Pulsa el menú <strong>⋮</strong> de arriba a la derecha.</li>
            <li>Elige <strong>«Instalar aplicación»</strong> o <strong>«Añadir a la pantalla de inicio»</strong>.</li>
          </ol>
          <ol v-else class="pl-5">
            <li>Usa <strong>Chrome</strong> o <strong>Edge</strong>.</li>
            <li>Pulsa el icono de instalar que sale a la derecha de la barra de direcciones, o el menú <strong>⋮</strong> y <strong>«Instalar…»</strong>.</li>
          </ol>
          <p class="mt-3 text-body-2">Se abrirá como una app, a pantalla completa.</p>
        </v-card-text>
        <v-card-actions><v-spacer /><v-btn color="primary" variant="flat" @click="ayudaIos = false">Entendido</v-btn></v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar
      v-model="ui.aviso.visible"
      :color="ui.aviso.color"
      location="bottom"
      timeout="4000"
      :class="{ 'mb-14': !mdAndUp && mostrarNavegacion }"
    >
      {{ ui.aviso.texto }}
    </v-snackbar>
  </v-app>
</template>

<style>
/* Fondo suave mientras carga una foto o cuando una receta no la tiene */
.foto-receta {
  background-color: rgba(var(--v-theme-on-surface), 0.06);
}
/* Globo de la guía paso a paso (Driver.js): usa los colores del tema activo */
.driver-popover.guia-recetario {
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  border: 1px solid rgba(var(--v-theme-on-surface), 0.15);
  border-radius: 16px;
  padding: 16px 18px;
  max-width: min(340px, calc(100vw - 24px));
}
.driver-popover.guia-recetario .driver-popover-title { font-size: 1.1rem; font-weight: 800; }
.driver-popover.guia-recetario .driver-popover-description { color: rgb(var(--v-theme-on-surface)); opacity: 0.85; line-height: 1.5; }
.driver-popover.guia-recetario .driver-popover-arrow-side-top { border-top-color: rgb(var(--v-theme-surface)); }
.driver-popover.guia-recetario .driver-popover-arrow-side-bottom { border-bottom-color: rgb(var(--v-theme-surface)); }
.driver-popover.guia-recetario .driver-popover-arrow-side-left { border-left-color: rgb(var(--v-theme-surface)); }
.driver-popover.guia-recetario .driver-popover-arrow-side-right { border-right-color: rgb(var(--v-theme-surface)); }
.driver-popover.guia-recetario .driver-popover-progress-text { color: rgb(var(--v-theme-on-surface)); opacity: 0.7; }
.driver-popover.guia-recetario .driver-popover-footer button {
  min-height: 44px; padding: 0 16px; border-radius: 999px; border: 1px solid rgba(var(--v-theme-on-surface), 0.2);
  background: rgb(var(--v-theme-surface)); color: rgb(var(--v-theme-on-surface)); text-shadow: none; font-weight: 600;
}
.driver-popover.guia-recetario .driver-popover-footer .driver-popover-next-btn { background: rgb(var(--v-theme-primary)); color: rgb(var(--v-theme-on-primary)); border-color: rgb(var(--v-theme-primary)); }
.driver-popover.guia-recetario .driver-popover-close-btn { color: rgb(var(--v-theme-on-surface)); min-width: 44px; min-height: 44px; }
/* Son seis apartados: con el ancho mínimo de Vuetify (80 px) se salían de la pantalla */
.v-bottom-navigation .v-bottom-navigation__content > .v-btn {
  min-width: 0;
  flex: 1 1 0;
  padding-inline: 2px;
  font-size: 0.7rem;
  letter-spacing: 0;
  text-align: center;
}
</style>
