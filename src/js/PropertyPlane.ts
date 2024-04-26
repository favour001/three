import * as PROPERTY from '@/three/attribute/class/index.ts'
import {store} from "@/stores/useStore.ts";
class PropertyPlane{
    property:any
    object3dProperty:any
    sceneProperty:any
    lightProperty:any
    fogProperty:any
    constructor(editor) {
        this.property = new PROPERTY.Property()
        this.object3dProperty = new PROPERTY.Object3dProperty()
        this.sceneProperty = new PROPERTY.SceneProperty('scene',editor)
        // this.lightProperty = new PROPERTY.LightProperty('scene',renderer)
        // this.fogProperty = new PROPERTY.FogProperty('scene',renderer)
        //初始化为场景属性
        store.setSelectedObject3d(editor.scene,this)
    }
}

export default PropertyPlane