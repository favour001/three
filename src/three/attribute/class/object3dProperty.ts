import Property from "@/three/attribute/class/property.ts";

class Object3dProperty extends Property{
    constructor() {
        super();

    }

    getValue(object3d){
        console.log(object3d,this.property)
        this.getProperty(object3d)
        for (const key in this.property) {
          if (key == 'type') continue;
          let { x, y, z } = object3d[key];
          this.property[key]['XYZ']['x'] = x;
          this.property[key]['XYZ']['y'] = y;
          this.property[key]['XYZ']['z'] = z;
        }
        return this.property
    }

    setValue(object3d,params){
        // console.log(params)
        let { parentName, prefix, value } = params
        object3d[parentName][prefix] = value
    }
}

export default Object3dProperty