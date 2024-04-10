import Camera from './camera/camera'

import Scene from './scene/scene'
import Renderer from './renderer/renderer.js'
import Grid from './grid/grid'
import centerline from './line/XZCenterLine'
import Transform from './transform/transform'
import AmbientLight from './light/ambientLight'
import HemisphereLight from './light/hemisphereLight'

const camera = new Camera()

const renderer = new Renderer()

const transform = new Transform();

const ambientLight = new AmbientLight()

const hemisphereLight = new HemisphereLight()
export {
    camera,
    Scene,
    renderer,
    Grid,
    centerline,
    transform,
    ambientLight,
    hemisphereLight
}