import * as THREE from "three";
import Property from "@/three/attribute/class/property.ts";
import Loader from '@/three/methods/loader/loader.ts'
import { hexToDec, transformAplhaHex, transformColor, assignValueToSpecificProperties } from '@/utils/util.js'
import global from '@/utils/global.ts'
import {HEX_REG} from "@/js/constant.ts";
import * as value from '@/three/value/index.ts'
let color = new THREE.Color()
const loader = new Loader()
const euler = new THREE.Euler( 0, 1, 0, 'XYZ')
class SceneProperty extends Property{
    r:number = 0
    g:number = 0
    b:number = 0
    opacity:number = 1
    hex:string = ''
    hdri:string = ''
    rotateY:number = 0
    hdrTexture:any
    hdrImage:any
    _view:any
    data:any
    editor:any
    constructor(type,editor) {
        super();
        this.data = value[type]
        this.editor = editor
        this.editor.renderer.setClearColor(color.set(`#`+this.data['scene.backgroudcolor.hex'].value),(this.data['scene.backgroudcolor.opacity'].value/100))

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

    getBackgroundColor(){
        let opacity = this.editor.renderer.getClearAlpha()
        this.editor.renderer.getClearColor(color)
        let hex = color.getHexString()
        let { r, g, b } = hexToDec('#'+hex)

        console.log(opacity,hex,r, g, b)
        // this.setValue({r, g, b, opacity, hex })
        // assignValueToSpecificProperties.call(this,this._view.form,this.handleValue)
    }

    handleValue(item){
        // console.log(item)
        if(item.field == 'rgba'){
            item.value = `rgba(${this.r},${this.g},${this.b},${this.opacity})`
            return
        }else if (item.field == 'opacity'){
            item.value = this.opacity * 100
            return
        }else if (item.field == 'hdri'){
            item.value = this.hdrImage
            item.loading = false
            return
        }
        item.value = this[item.field]
    }

    setValue(color){
        this.r = color.r;
        this.g = color.g;
        this.b = color.b;
        this.opacity = (color.opacity || 1);
        this.hex = color.hex;
    }

    setBackgroundColor(color){
        let rgb = `rgb(${color.r},${color.g},${color.b})`;
        let opacity = (color.opacity || 1)
        this.setValue(color)
        this.editor.renderer.setClearColor(rgb,opacity)
        assignValueToSpecificProperties.call(this,this._view.form,this.handleValue)
    }

    updateOpacity(value){
        let aplha_hex = transformAplhaHex(value)
        let color = transformColor(`#${this.hex}${aplha_hex}`)
        this.setBackgroundColor(color)
    }

    updateColor(value){
        let color:any = transformColor(value);
        this.setBackgroundColor(color)
    }

    updateHex(value){
        if (HEX_REG.test(`#${value}`)){
            let color
            let opacity = (this.opacity || 1) * 100
            if (opacity != 100){
                let aplha_hex = transformAplhaHex(opacity)
                color = transformColor(`#${value}${aplha_hex}`)
            }else {
                color = transformColor(`#${value}`)
            }

            // this.setValue(color)
            this.setBackgroundColor( color)
        }else {
            assignValueToSpecificProperties.call(this,this._view.form,this.handleValue)
        }
    }
    async updateLoad(value){
        this.hdrTexture = await loader.HDRILoader(value)
        const pmremGenerator = new THREE.PMREMGenerator( this.editor.renderer );
        pmremGenerator.compileEquirectangularShader();
        const envMap = pmremGenerator.fromEquirectangular( this.hdrTexture ).texture;
        this.editor.scene.background = envMap;
        this.editor.scene.environment = envMap;
        // this.hdrTexture.dispose();
        // pmremGenerator.dispose();
        console.log(this.hdrTexture.image.data.buffer)

        let renderer = new THREE.WebGLRenderer();
        renderer.setSize(this.hdrTexture.image.width,this.hdrTexture.image.height,false)
        let scene = new THREE.Scene()
        let camera = new THREE.OrthographicCamera(-1,1,1,-1,0,1)
        let material = new THREE.MeshBasicMaterial({ map: this.hdrTexture })
        let geometry = new THREE.PlaneGeometry( 1, 1 );
        let mesh = new THREE.Mesh(geometry,material)
        scene.add(mesh)
        renderer.render(scene,camera)
        this.hdrImage = renderer.domElement.toDataURL("image/png")
        assignValueToSpecificProperties.call(this,this._view.form,this.handleValue)
        this.hdrTexture.dispose()
        renderer = null
        material = null
        geometry = null
        scene = null
        camera = null
        mesh = null
    }

    updateEnvironmentRotation(value){
        euler.y = THREE.MathUtils.degToRad(value)
        this.editor.scene.environmentRotation = euler
        this.editor.scene.backgroundRotation = euler
        this.rotateY = value
        assignValueToSpecificProperties.call(this,this._view.form,this.handleValue)

    }
}

export default SceneProperty