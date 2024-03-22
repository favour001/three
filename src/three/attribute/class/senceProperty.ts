import * as THREE from "three";
import Property from "@/three/attribute/class/property.ts";
import { transformColor, transformAplhaHex, hexToDec } from '@/utils/util.js'
import global from '@/utils/global.ts'
let color = new THREE.Color()
class SceneProperty extends Property{
    constructor() {
        super();

    }
    getValue(object3d){
        this.getProperty(object3d)

        let { view } = this.property
        console.log(this.property)
        view.list.forEach(item => {
            if (item.englishName == 'backgroundcolor'){
                this.getBackgroundcolor(global.renderer,item.value)
            }

        })
        return this.property
    }

    setValue(name,params){
        // let { parentName, prefix, value } = params
        // object3d[parentName][prefix] = value
        // this.property
        console.log(name,params)
    }

    getBackgroundcolor(renderer,value){
        let aplha = renderer.getClearAlpha()
        renderer.getClearColor(color)
        let hex = color.getHexString()
        let { r, g, b } = hexToDec('#'+hex)
        value.rgba = `rgba(${r},${g},${b},${aplha})`
        value.Hex = hex
        value.opacity = aplha * 100
    }

}

export default SceneProperty