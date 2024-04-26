import global from "@/utils/global.ts";
import {getModelAttribute} from "@/utils/util.js";
import { createLine, clearLine } from "@/utils/threeUtil.js";
import Raycaster from "@/three/methods/raycaster.ts";
import {store} from "@/stores/useStore";
class SelectObject3d{
    editor:any
    raycaster = new Raycaster()

    constructor(editor) {
        this.editor = editor
        this.onMouseDown = this.onMouseDown.bind(this)
        this.onMouseUp = this.onMouseUp.bind(this)
        this.onPointMove = this.onPointMove.bind(this)
    }
    onMouseDown(event){
        global.isComputeGrid = false
        global.flag = true
        let intersects = this.raycaster.getIntersectsOfModel(event,this.editor.container,this.editor.camera,global.object3Ds)
        global.chooseModel = null;

        //选中模型
        if (intersects.length){

            global.chooseModel = intersects[0].object
            global.clearLine();
        }else {
            global.isTransform = false;
        }
        document.onmousemove = () => {
            global.chooseModel = this.editor.transform.object
        }
        document.onmouseup = () => {
            document.onmousemove = null
        }
        // global.timeRender();
    }
    onMouseUp(){
        global.isComputeGrid = true
        global.flag = false
        if (global.chooseModel){
            if (global.chooseModel.uuid == store.getObject3dUUID){
                return;
            }

            //TODO 待优化
            store.setSelectedObject3d(global.chooseModel)
            // console.log(global.chooseModel)
            // console.log(store.getObject3dUUID)
            // console.log(global.scene)
            this.editor.transform.attach(global.chooseModel)
        }else {
            if (global.isTransform) return;
            //TODO 待优化
            store.setSelectedObject3d(this.editor.scene)
            this.editor.transform.detach()
        }
        // global.timeRender();
    }

    onPointMove(event){
        if (!global.flag){
            let intersects = this.raycaster.getIntersectsOfModel(event,this.editor.container,this.editor.camera,global.object3Ds)

            if (intersects.length){
                const currentModel = intersects[0].object;

                if (this.editor.transform.object && this.editor.transform.object.uuid == currentModel.uuid ){
                    return;
                }
                let { size, center } = getModelAttribute(currentModel);
                let { uuid } = currentModel;
                if (this.editor.transform.object && this.editor.transform.object.uuid == uuid){
                    global.clearLine();
                    return
                }
                if (!global.boxOutline){
                    global.boxOutline = createLine(size,center)
                }
                if (!this.editor.scene.getObjectByName('outline')){
                    this.editor.scene.add(global.boxOutline)
                }
            }else {
                if (global.boxOutline) {
                    clearLine(this.editor.scene,global.boxOutline);
                }
            }
        }
        // global.timeRender();
    }

}

export { SelectObject3d }