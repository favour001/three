import * as THREE from "three";
import Property from "@/three/attribute/class/property.ts";
import { hexToDec, transformAplhaHex, transformColor } from '@/utils/util.js'
import global from '@/utils/global.ts'
import {HEX_REG} from "@/js/constant.ts";
let color = new THREE.Color()
class SceneProperty extends Property{
    from:any
    keyValue:any
    _view:any
    constructor() {
        super();
    }

    get view(){
        return this._view;
    }
    getValue(object3d){
        this.getProperty(object3d)
        this._view = this.property.view

        this.getBackgroundColor()
        return this.property
    }

    setValue(name,params){

        console.log(name,params)
    }

    getBackgroundColor(){
        let aplha = global.renderer.getClearAlpha()
        global.renderer.getClearColor(color)
        let hex = color.getHexString()
        let { r, g, b } = hexToDec('#'+hex)
         this.keyValue = {
            r,g,b,aplha,hex
        }
        this.handleBackgroundColor(this._view.form, this.keyValue)
    }

    handleBackgroundColor(form,color){
        let aplha = color?.aplha ? color.aplha : 1;
        form.forEach(item => {
            item.items.forEach(items => {
                if(items.field == 'rgba'){
                    items.value = `rgba(${color.r},${color.g},${color.b},${aplha})`
                }else if(items.field == 'hex'){
                    items.value = color.hex
                }else {
                    items.value = aplha * 100
                }
            })
        })
    }

    setColor(color){
        for (const key in color) {
             this.keyValue[key] = color[key]
        }
    }

    setBackgroundColor(color){
        let rgb = `rgb(${color.r},${color.g},${color.b})`;
        let alpha = color?.aplha ? color.aplha : 1
        this.setColor(color)
        global.renderer.setClearColor(rgb,alpha)
        this.handleBackgroundColor(this._view.form,color)
    }

    updateOpacity(value){
        let aplha_hex = transformAplhaHex(value)
        let color = transformColor(`#${ this.keyValue.hex}${aplha_hex}`)
        this.setColor(color)
        this.setBackgroundColor( this.keyValue)
    }

    updateHex(value){
        if (HEX_REG.test(`#${value}`)){
            let color
            let opacity = ( this.keyValue?.aplha ?  this.keyValue.aplha : 1) * 100
            if (opacity != 100){
                let aplha_hex = transformAplhaHex(opacity)
                color = transformColor(`#${value}${aplha_hex}`)
            }else {
                color = transformColor(`#${value}`)
            }
            this.setColor(color)
            this.setBackgroundColor( this.keyValue)
        }else {
            this.setBackgroundColor( this.keyValue)
        }
    }
}

export default SceneProperty