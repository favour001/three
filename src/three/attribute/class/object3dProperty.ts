import Property from "@/three/attribute/class/property.ts";
import { assignValueToSpecificProperties } from '@/utils/util.js'
class Object3dProperty extends Property{
    position:any
    scale:any
    rotation:any
    _view:any
    object3d:any
    constructor() {
        super();
        this.position = {}
        this.scale = {}
        this.rotation = {}
    }

    getValue(object3d){
        this.getProperty(object3d)
        this._view = this.property.view;
        this.object3d = object3d
        assignValueToSpecificProperties.call(this,this._view.list,this.handleValue)
        return this.property
    }

    handleValue(item){
        if (item._parent){
            this[item._parent][item.field] = this.object3d[item._parent][item.field]
            item.value = this.object3d[item._parent][item.field]
        }
    }

    // handleList(){
    //     this._view.list.forEach(item => {
    //         if (item.field == 'base'){
    //             this.handleForm(item)
    //         }
    //     })
    // }
    // handleForm(item){
    //     item.form.forEach(formItem => {
    //         this.handleValue(formItem,this.object3d[formItem.field])
    //     })
    // }

    // handleValue(formItem,values){
    //     formItem.items.forEach(propItem => {
    //         if (propItem.field == 'x'){
    //             propItem.value = values.x
    //         }else if(propItem.field == 'y'){
    //             propItem.value = values.y
    //         }else {
    //             propItem.value = values.z
    //         }
    //     })
    // }

    setValue(object3d,params){
        let { parentName, prefix, value } = params
        object3d[parentName][prefix] = value
    }

    updateNumber(value,field){
        this.object3d[field][value.prefix] = value.value
        assignValueToSpecificProperties.call(this,this._view.list,this.handleValue)
    }
}

export default Object3dProperty