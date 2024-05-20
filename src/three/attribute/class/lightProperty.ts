import * as THREE from "three";
import global from '@/utils/global.ts'
import {hexToDec, transformAplhaHex, transformColor} from "@/utils/util.js";
import {HEX_REG} from "@/js/constant.ts";
import * as data from '@/three/data/index.ts'
class LightProperty{
    keyValue: any
    view: any
    editor:any
    data:any
    color = new THREE.Color()
    constructor(type,editor) {
        this.editor = editor
        this.data = data[type]
        this.keyValue = {}

    }
    getValue(view){
        let hex =global.hemisphereLight.color.getHexString()
        let { r, g, b } = hexToDec('#'+hex)
        this.keyValue = {
            r,
            g,
            b,
            hex,
            intensity:global.hemisphereLight.intensity
        }
        let { list } = this.view = view
        this.handleList(list)
    }

    handleList(list){
        list.forEach(item => {
            if(item.field == 'light'){
                this.handleForm(item.form)
            }
        })
    }
    handleForm(form){
        form.forEach(formItem => {
            if (formItem.field == 'color'){
                this.handleColorItem(formItem.items)
            }else if(formItem.field == 'intensity'){
                this.handleIntensityItem(formItem.items)
            }
        })
    }
    handleColorItem(items){
        items.forEach(itemItems => {
            if (itemItems.field == 'rgb'){
                itemItems.value = `rgb(${this.keyValue.r},${this.keyValue.g},${this.keyValue.b})`
            }else {
                itemItems.value = this.keyValue.hex
            }
        })
    }
    handleIntensityItem(items){
        items.forEach(itemItems => {
            itemItems.value = this.keyValue.intensity
        })
    }

    setKeyValue(keyValue){
        for (const key in keyValue) {
            this.keyValue[key] = keyValue[key]
        }
    }

    updateIntensity(value){
        this.keyValue.intensity = value
        // global.ambientLight.intensity = data
        global.hemisphereLight.intensity = value
        this.handleList(this.view.list)
    }

    updateEnvironmentVisible(value){
        this.keyValue.visible = value
        global.ambientLight.visible = value
        this.handleList(this.view.list)
    }

    updateColor(value){
        let _color:any = transformColor(value);
        this.setKeyValue(_color)
        let color = new THREE.Color(`rgb(${value.r}, ${value.g}, ${value.b})`)
        global.hemisphereLight.color = color
        this.handleList(this.view.list)
    }
    updateHex(value){
        if (HEX_REG.test(`#${value}`)){
            let color
            let opacity = (this.color?.aplha ? this.color.aplha : 1) * 100
            if (opacity != 100){
                let aplha_hex = transformAplhaHex(opacity)
                color = transformColor(`#${value}${aplha_hex}`)
            }else {
                color = transformColor(`#${value}`)
            }
            this.setKeyValue(color)
            this.updateColor(this.color)
        }else {
            this.updateColor(this.color)
        }
    }
}

export default LightProperty