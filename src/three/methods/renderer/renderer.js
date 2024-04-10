import * as THREE from "three";
import global from "@/utils/global.ts";
import Raycaster from '../raycaster/raycaster.ts'
import { property } from "@/three/attribute/class/index.ts";
import {getModelAttribute} from "@/utils/util.js";
import {createLine} from "@/utils/threeUtil.js";
import WebGL from 'three/examples/jsm/capabilities/WebGL.js'
// import WebGPU from 'three/examples/jsm/capabilities/WebGPU.js'
// import WebGPURenderer from 'three/examples/jsm/renderers/webgpu/WebGPURenderer.js'
import {store} from "@/stores/useStore";
class Renderer{
    renderer
    raycaster = new Raycaster()
    constructor() {
        this.onMouseDown = this.onMouseDown.bind(this)
        this.onMouseUp = this.onMouseUp.bind(this)
        this.onPointMove = this.onPointMove.bind(this)
    }

    create(){
        // if (WebGPU.isAvailable() === false){
        //     document.body.appendChild(WebGPU.getErrorMessage())
        //     throw new Error('No WebGPU support')
        // }
        if ( WebGL.isWebGLAvailable() === false) {

            const warning = WebGL.getWebGLErrorMessage();
            document.getElementById( 'app' ).appendChild( warning );

        }
        this.renderer = this.initGLRenderer()
        this.renderer.setClearColor(0x2d2e32,1)
        this.bind();
        return this.renderer
    }

    initGPURenderer(){
        let renderer = new WebGPURenderer({ alpha: true, antialias: true })
        renderer.setPixelRatio( window.devicePixelRatio );
        return renderer
    }

    initGLRenderer(){
        let renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
        renderer.setPixelRatio( window.devicePixelRatio );
        return renderer
    }

    onMouseDown(event){
        global.isComputeGrid = false
        global.flag = true
        let intersects = this.raycaster.getIntersectsOfModel(event,window,global.camera,global.object3Ds)
        global.chooseModel = null;

        //选中模型
        if (intersects.length){

            global.chooseModel = intersects[0].object
            global.clearLine();
        }else {
            global.transform = false;
        }
        document.onmousemove = () => {
            global.chooseModel = global.transformControl.object
        }
        document.onmouseup = () => {
            document.onmousemove = null
        }
    }
    onMouseUp(event){
        global.isComputeGrid = true
        global.flag = false
        if (global.chooseModel){
            if (global.chooseModel.uuid == store.getObject3dUUID){
                return;
            }

            //TODO 待优化
            store.setSelectedObject3d(global.chooseModel)
            console.log(global.chooseModel)
            console.log(store.getObject3dUUID)
            console.log(global.scene)
            global.transformControl.attach(global.chooseModel)
        }else {
            if (global.transform) return;
            //TODO 待优化
            store.setSelectedObject3d(global.scene)
            global.transformControl.detach()
        }
    }

    onPointMove(event){
        if (!global.flag){
            let intersects = this.raycaster.getIntersectsOfModel(event,window,global.camera,global.object3Ds)

            if (intersects.length){
                const currentModel = intersects[0].object;

                if (global.transformControl.object && global.transformControl.object.uuid == currentModel.uuid ){
                    return;
                }
                let { size, center } = getModelAttribute(currentModel);
                let { uuid } = currentModel;
                if (global.transformControl.object && global.transformControl.object.uuid == uuid){
                    global.clearLine();
                    return
                }
                if (!global.line){
                    global.line = createLine(size,center)
                }
                if (!global.scene.getObjectByName('outline')){
                    global.scene.add(global.line)
                }
            }else {
                if (global.line) {
                    global.clearLine();
                }
            }
        }
    }

    bind(){
        this.renderer.domElement.addEventListener('mousedown', this.onMouseDown, false);
        this.renderer.domElement.addEventListener('mouseup', this.onMouseUp, false);
        this.renderer.domElement.addEventListener('pointermove', this.onPointMove, false);
    }

    destroy(){
        this.renderer.domElement.removeEventListener('mouseup', this.onMouseUp, false);
        this.renderer.domElement.removeEventListener('mousedown', this.onMouseDown, false);
        this.renderer.domElement.addEventListener('pointermove', this.onPointMove, false);

    }
}

export default Renderer;