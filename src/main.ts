
import { createApp } from 'vue'
import layout from '@/pages/layout.vue';

// Vuetify
import 'vuetify/styles'
import './style.css'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import {aliases} from "vuetify/iconsets/mdi-svg";
import { mdi } from 'vuetify/iconsets/mdi';
import { createPinia } from 'pinia';

const vuetify= createVuetify({
    components,
    directives,
    icons: {
        defaultSet: 'mdi',
        aliases,
        sets: {
            mdi,
        },
    },
})

const pinia = createPinia()

const app = createApp(layout)

app.config.globalProperties.modelOfSceneList = [];

app.use(pinia)
app.use(vuetify).mount('#app')

