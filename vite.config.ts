import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx'
import { resolve } from 'path';

import Components from 'unplugin-vue-components/vite';
import { AntDesignVueResolver } from 'unplugin-vue-components/resolvers';

import { createSvgIconsPlugin } from "vite-plugin-svg-icons";
import topLevelAwait from 'vite-plugin-top-level-await'

export default defineConfig({
    plugins:[
        vue({
            script:{
                defineModel: true
            }
        }),
        vueJsx(),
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
        }),
        createSvgIconsPlugin({
            // 指定需要缓存的图标文件夹
            // iconDirs: [resolve(pathSrc, "assets/icons")],
            // iconDirs: [resolve(__dirname, "src/assets/icons")],
            iconDirs: [resolve(process.cwd(), 'src/assets/icons')], // 指定项目内图标路径
            // 指定symbolId格式
            symbolId: "icon-[dir]-[name]",
        })
    ],
    resolve:{
        alias:{
            '@':resolve(__dirname,'src')
        }
    },
    configureWebpack: config => {
        config.plugins.push(
        [
                {
                    test: /\.(frag|vert|glsl)$/,
                    exclude: /node_modules/,
                    use: ['raw-loader', 'glslify-loader'],
                }
            ]

        )

    }
})
