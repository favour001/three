import Property from "@/three/attribute/class/property.ts";

class Object3dProperty extends Property{
    constructor() {
        super();

    }

    getValue(object3d){
        this.getProperty(object3d)
        let { view } = this.property
        view.list.forEach(item => {
            if (['position','scale','rotation'].includes(item.englishName)){
                let { x, y, z } = object3d[item.englishName];
                item.value.x = x
                item.value.y = y
                item.value.z = z
            }
        })
        return this.property
    }

    setValue(object3d,params){
        let { parentName, prefix, value } = params
        object3d[parentName][prefix] = value
    }
}

export default Object3dProperty