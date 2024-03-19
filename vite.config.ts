import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx'
import path from 'path';

import Components from 'unplugin-vue-components/vite';
import { AntDesignVueResolver } from 'unplugin-vue-components/resolvers';

import svgLoader from 'vite-svg-loader'
import topLevelAwait from 'vite-plugin-top-level-await'

export default defineConfig({
    plugins:[
        vue({
            script:{
                defineModel: true
            }
        }),
        vueJsx(),
        svgLoader(),
        Components({
            resolvers:[
                AntDesignVueResolver({
                    importStyle:false
                })
            ]
        }),
        topLevelAwait({
            promiseExportName: '__tla',
            promiseImportName: i => `__tla_${i}`
        })
    ],
    resolve:{
        alias:{
            '@':path.resolve(__dirname,'src')
        }
    }
})
