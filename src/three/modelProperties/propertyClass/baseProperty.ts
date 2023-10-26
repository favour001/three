import modelProperty from "@/three/modelProperties";

class BaseProperty{

    setRotation(rotation:any){
        modelProperty.base.rotation.x = rotation.x
        modelProperty.base.rotation.y = rotation.y
        modelProperty.base.rotation.z = rotation.z
    }

    setScale(scale:any){
        modelProperty.base.scale.x = scale.x
        modelProperty.base.scale.y = scale.y
        modelProperty.base.scale.z = scale.z
    }

    setPosition(position:any){
        modelProperty.base.position.x = position.x
        modelProperty.base.position.y = position.y
        modelProperty.base.position.z = position.z
    }
}

export default BaseProperty