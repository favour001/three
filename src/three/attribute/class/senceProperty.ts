import * as THREE from "three";
import Loader from '@/three/methods/loader/loader.ts'
import { transformAplhaHex, transformColor } from '@/utils/util.js'
import {HEX_REG} from "@/js/constant.ts";
import * as data from '@/three/data/index.ts'
const loader = new Loader()
const euler = new THREE.Euler( 0, 1, 0, 'XYZ')
class SceneProperty{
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
        this.data = data[type]
        this.editor = editor
    }

    init(){
        const opacity = this.data['scene.backgroudColor.opacity'].value/100
        const hex = new THREE.Color(`#`+this.data['scene.backgroudColor.hex'].value)
        const hemisphereLightSkyColor = new THREE.Color(`#`+this.data['scene.hemisphereLight.skyColor.hex'].value)
        const hemisphereLightGroundColor = new THREE.Color(`#`+this.data['scene.hemisphereLight.groundColor.hex'].value)
        const hemisphereLightIntensity = this.data['scene.hemisphereLight.intensity.number'].value
        const ambientLightColor = new THREE.Color(`#`+this.data['scene.ambientLight.color.hex'].value)
        const ambientLightIntensity = this.data['scene.ambientLight.intensity.number'].value
        this.editor.renderer.setClearColor(hex,opacity)
        this.editor.hemisphereLight.skyColor = hemisphereLightSkyColor
        this.editor.hemisphereLight.groundColor = hemisphereLightGroundColor
        this.editor.hemisphereLight.intensity = hemisphereLightIntensity
        this.editor.ambientLight.color = ambientLightColor
        this.editor.ambientLight.intensity = ambientLightIntensity
    }
    updateColor(value,object3d){
        switch (object3d.code) {
            case 'scene.backgroudColor.rgba':
                this.updateSceneBackgroundColorRGBA(value,object3d.code)
                break;
            case 'light.color.rgb':
            // lightProperty.updateColor(res)
                break;
        }
    }

    updateInput(value,object3d){
        console.log(value,object3d)
        switch (object3d.code) {
            case 'scene.backgroudColor.hex':
                this.updateSceneBackgroundColorHex(value,object3d.code)
                break;
            case 'light.color.rgb':
                // lightProperty.updateColor(res)
                break;
        }
    }

    updateNumber(value,object3d){
        console.log(value,object3d)
        switch (object3d.code) {
            case 'scene.backgroudColor.opacity':
                this.updateSceneBackgroundColorOpacity(value,object3d.code)
                break;
            case 'scene.hdriRotate.rotateY':
                this.updateSceneHDRIRotation(value,object3d.code)
                break;
        }
    }

    updateUpload(value,object3d){
        switch (object3d.code) {
            case 'scene.hdri':
                this.updateSceneHDRI(value,object3d.code)
                break;
            case 'light.color.rgb':
                // lightProperty.updateColor(res)
                break;
        }
    }

    updateSlider(value,object3d){
        switch (object3d.code) {
            case 'scene.hdriRotate.rotateY':
                this.updateSceneHDRIRotation(value,object3d.code)
                break;
            case 'light.color.rgb':
                // lightProperty.updateColor(res)
                break;
        }
    }

    updateRadio(value,object3d){
        switch (object3d.code) {
            case 'scene.hdri':
                this.updateSceneHDRI(value,object3d.code)
                break;
            case 'light.color.rgb':
                // lightProperty.updateColor(res)
                break;
        }
    }

    updateSceneBackgroundColorOpacity(value,code){
        console.log(value,code)
        let aplha_hex = transformAplhaHex(value)
        let hex = this.data['scene.backgroudColor.hex'].value
        let color = transformColor(`#${hex}${aplha_hex}`)
        this.data[code].value = value
        this.data['scene.backgroudColor.rgba'] = `rgba(${color.r},${color.g},${color.b},${color.opacity})`
    }

    updateSceneBackgroundColorRGBA(value,code){
        let color:any = transformColor(value);
        let rgb = new THREE.Color(`rgb(${color.r},${color.g},${color.b})`);
        let opacity = (color.opacity || 1)
        this.data[code].value = `rgba(${color.r},${color.g},${color.b},${opacity})`
        this.data['scene.backgroudColor.opacity'].value = opacity * 100
        this.data['scene.backgroudColor.hex'].value = color.hex
        this.data['scene.backgroudColor.hex']._value = color.hex
        this.editor.renderer.setClearColor(rgb,opacity)
    }

    updateSceneBackgroundColorHex(value,code){
        let color
        if (value.indexOf('#') < 0){
            value = `#${value}`
        }
        if (HEX_REG.test(value)){
            color = transformColor(value)
            this.data[code].value = color.hex
            this.data[code]._value = color.hex
            if (color?.opacity){
                this.data['scene.backgroudColor.opacity'].value = color.opacity * 100
                this.data['scene.backgroudColor.rgba'].value = `rgba(${color.r},${color.g},${color.b},${color.opacity})`
            }else {
                let opacity = this.data['scene.backgroudColor.opacity'].value / 100
                this.data['scene.backgroudColor.rgba'].value = `rgba(${color.r},${color.g},${color.b},${opacity})`
            }
        }else {
            this.data[code].value = this.data[code]._value
        }
    }
    async updateSceneHDRI(value,code){
        let hdrTexture = await loader.HDRILoader(value)
        const pmremGenerator = new THREE.PMREMGenerator( this.editor.renderer );
        pmremGenerator.compileEquirectangularShader();
        const envMap = pmremGenerator.fromEquirectangular( hdrTexture ).texture;
        this.editor.scene.background = envMap;
        this.editor.scene.environment = envMap;

        let renderer = new THREE.WebGLRenderer();
        renderer.setSize(hdrTexture.image.width,hdrTexture.image.height,false)
        let scene = new THREE.Scene()
        let camera = new THREE.OrthographicCamera(-1,1,1,-1,0,1)
        let material = new THREE.MeshBasicMaterial({ map: hdrTexture })
        let geometry = new THREE.PlaneGeometry( 1, 1 );
        let mesh = new THREE.Mesh(geometry,material)
        scene.add(mesh)
        renderer.render(scene,camera)
        let hdrImage = renderer.domElement.toDataURL("image/png")
        this.data[code].image.value = hdrImage
        this.data[code].texture.value = hdrTexture

        hdrTexture.dispose()
        renderer = null
        material = null
        geometry = null
        scene = null
        camera = null
        mesh = null
    }

    updateSceneHDRIRotation(value,code){
        euler.y = THREE.MathUtils.degToRad(value)
        this.editor.scene.environmentRotation = euler
        this.editor.scene.backgroundRotation = euler
        this.data[code].value = value
    }
}

export default SceneProperty