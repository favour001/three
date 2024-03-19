import Property from "@/three/attribute/class/property.ts";

class SenceProperty extends Property{
    constructor() {
        super();

    }
    getValue(object3d){
        this.getProperty(object3d)
        // console.log(object3d,this.property)
        // for (const key in this.property) {
        //     if (key == 'type') continue;
        //     let { x, y, z } = object3d[key];
        //     this.property[key]['XYZ']['x'] = x;
        //     this.property[key]['XYZ']['y'] = y;
        //     this.property[key]['XYZ']['z'] = z;
        // }
        console.log(this.property)
        return this.property
    }

}

export default SenceProperty