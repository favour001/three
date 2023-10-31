
import { createApp, reactive } from 'vue'
import layout from '@/pages/layout.vue';

// Vuetify
import 'vuetify/styles'
import './style.scss'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import { aliases, mdi } from "vuetify/iconsets/mdi-svg";

//Antd
import Antd from 'ant-design-vue';

import { createPinia } from 'pinia';

const vuetify= createVuetify({
    theme: {
        defaultTheme: 'dark'
    },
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

const globalProperties = reactive<any>({
    treeData:[
        {
            title: '场景',
            key: 'scene',
            // children:[
            //     {
            //         title: '正方形',
            //         key: 'cube',
            //     },
            //     {
            //         title: '球形',
            //         key: 'square',
            //     }
            // ]
        }
    ],
    modelTree: [],
    removeIndex:0,
    selectedModel: {},
})
app.provide('globalProperties', globalProperties)

app.use(pinia)
app.use(Antd)
app.use(vuetify).mount('#app')

