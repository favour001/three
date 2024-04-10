import Property from "./property";
import Object3dProperty from './object3dProperty'
import SceneProperty from './senceProperty'
import LightProperty from "./lightProperty.ts";

const property = new Property();
const object3dProperty = new Object3dProperty();
const sceneProperty = new SceneProperty()

const lightProperty = new LightProperty()
export {
    property,
    object3dProperty,
    sceneProperty,
    lightProperty
}