import * as PROPERTY from '@/three/attribute/class/index.ts'
import {store} from "@/stores/useStore.ts";
class PropertyPlane{
    editor:any
    property:any
    object3dProperty:any
    sceneProperty:any
    lightProperty:any
    fogProperty:any
    constructor(editor) {
        this.editor = editor
        this.property = new PROPERTY.Property()
        this.object3dProperty = new PROPERTY.Object3dProperty()
        this.sceneProperty = new PROPERTY.SceneProperty('scene',editor)
        this.lightProperty = new PROPERTY.LightProperty('light',editor)
        // this.fogProperty = new PROPERTY.FogProperty('scene',renderer)


    }

    init(){
        //初始化为场景属性
        store.setSelectedObject3d(this.editor.scene,this)
        this.sceneProperty.init()
    }

    updateColor(value,object3d){
        const type = object3d.code.split('.')[0]
        this[`${type}Property`].updateColor(value,object3d)
    }

    updateInput(value,object3d){
        const type = object3d.code.split('.')[0]
        this[`${type}Property`].updateInput(value,object3d)
    }

    updateNumber(value,object3d){
        const type = object3d.code.split('.')[0]
        this[`${type}Property`].updateNumber(value,object3d)
    }

    updateSlider(value,object3d){
        const type = object3d.code.split('.')[0]
        this[`${type}Property`].updateSlider(value,object3d)
    }

    updateRadio(value,object3d){
        const type = object3d.code.split('.')[0]
        this[`${type}Property`].updateRadio(value,object3d)
    }

    updateUpload(value,object3d){
        const type = object3d.code.split('.')[0]
        this[`${type}Property`].updateUpload(value,object3d)
    }
}

export default PropertyPlane