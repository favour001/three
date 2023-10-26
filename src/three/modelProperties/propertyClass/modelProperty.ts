import modelProperty from "@/three/modelProperties";

class ModelProperty{
    setSize(name:string,size:any){
        modelProperty[name]['shape']['size']['x'] = size.x
        modelProperty[name]['shape']['size']['y'] = size.y
        modelProperty[name]['shape']['size']['z'] = size.z
    }
}

export default ModelProperty