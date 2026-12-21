import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import vuetify from './plugins/vuetify'
import { registrarServiceWorker, vigilarInstalacion } from './pwa/install'

vigilarInstalacion() // antes de montar: el aviso de instalación puede llegar muy pronto
registrarServiceWorker()

createApp(App).use(createPinia()).use(router).use(vuetify).mount('#app')
