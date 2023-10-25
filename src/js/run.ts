import * as THREE from 'three';
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";
import { TransformControls } from "@/utils/TransformControls";
import { mainStore } from "../../stores/threeState.ts";
import { storeToRefs } from 'pinia';
import stats from "@/three/methods/stats/stats.ts";
import View from "@/three/methods/view/view.ts";
//场景
import Scene from "@/three/methods/scene/scene.ts";
//渲染器
import Renderer from "@/three/methods/renderer/renderer.ts";
//相机
import Camera from "@/three/methods/camera/camera.ts";
//网格
import grid from "@/three/methods/grid/grid.ts";
//XZ中线
import centerline from '@/three/methods/line/XZCenterLine.ts';

import modelProperty from '@/three/modelProperties/index.ts'
//普通工具
import { getModelSize } from '@/utils/util.js'
//three的公共方法
import { createLine } from '@/utils/threeUtil.js'
//全局
import global from '@/utils/global.ts'
import { inject } from "vue"

function run(box:HTMLElement){

    //负责调整视图指示器的位置
    let viewPositionDiv = document.getElementsByClassName('view-content')[0] as HTMLElement;

    let globalProperties = inject('globalProperties') as any;

    const store = mainStore()

    const { flag, isAddTransform } = storeToRefs(store) as any

    let width = box?.offsetWidth as number;
    let height = box?.offsetHeight as number;

    global.scene = Scene

    global.renderer = Renderer
    //添加网格
    global.scene.add(grid)
    //添加中线
    global.scene.add(centerline)

    let clock = new THREE.Clock();

    let _camera:any = new Camera(width,height,45,10000)

    _camera.aspect = width / height
    _camera.create();
    global.camera = _camera.camera;
    global.camera.updateProjectionMatrix();
    //把创建完的相机存到全局



    //创建视图指示器渲染器对象
    const viewRenderer = new THREE.WebGLRenderer( { antialias: true } );
    // //把创建完的渲染器存到全局
    // store.setRenderer(renderer)

    global.renderer.setSize(width,height);
    viewRenderer.setSize(72,72)

    const orbit = new OrbitControls(global.camera, global.renderer.domElement)

    global.transformControl = new TransformControls( global.camera, global.renderer.domElement );
    global.transformControl.setSize(0.5);
    global.transformControl.addEventListener( 'dragging-changed', function ( event:any ) {
        orbit.enabled = ! event.value;
    });

    global.transformControl.children[0].name = "TransformGizmo"
    global.transformControl.children[1].name = "TransformPlane"
    global.transformControl.name = "transform"
    global.scene.add( global.transformControl );

    //渲染器交互 start
    let mouse = new THREE.Vector2();
    let raycaster = new THREE.Raycaster();
    let line:any = null;

    // let selectModel:any;
    let transform:boolean = false;
    let hasXYZ:boolean = false;

    global.renderer.domElement.addEventListener('pointermove',(event:any) => {
        if (!flag.value){
            let { clientX, clientY } = event
            mouse.x = ( clientX / window.innerWidth ) * 2 - 1;
            mouse.y = - ( clientY / window.innerHeight ) * 2 + 1;

            raycaster.setFromCamera( mouse, global.camera)

            let intersects = raycaster.intersectObjects(global.modelOfSceneList);
            if (intersects.length){
                const currentModel = intersects[0].object;
                let size = getModelSize(currentModel);
                let { position, uuid } = currentModel;
                if (global.transformControl.object && global.transformControl.object.uuid == uuid){
                    global.scene.remove(line);
                    line = null;
                    return
                }
                if (!line){
                    line = createLine(size,position)
                }
                if (!global.scene.getObjectByName('outline')){
                    global.scene.add(line)
                }
            }else {
                if (line) {
                    global.scene.remove(line);
                    line = null;
                }
            }
        }
    })

    global.renderer.domElement.addEventListener('mousedown',(event:any) => {
        if (!flag.value){
            let { clientX, clientY } = event
            mouse.x = ( clientX / window.innerWidth ) * 2 - 1;
            mouse.y = - ( clientY / window.innerHeight ) * 2 + 1;

            raycaster.setFromCamera( mouse, global.camera)
            let intersects = raycaster.intersectObjects(global.scene.children);

            global.chooseModel = null;
            transform = false;
            hasXYZ = false;
            store.setIsAddTransform(false)
            //选中模型
            intersects.forEach((item:any) => {
                let { object } = item
                if (global.chooseModel){
                    store.setIsAddTransform(true)
                    return;
                }
                if (object.name == "X" || object.name == "Y" || object.name == "Z"){
                    store.setIsAddTransform(true)
                    return;
                }
                if (object.name != "outline"){
                    global.chooseModel = global.modelOfSceneList.filter((modelItem:any) => { return modelItem.uuid == object.uuid })[0]
                }
            })
            transform = intersects.some((item:any) => item.object.name == 'TransformPlane')
            hasXYZ = intersects.some((item:any) => {
                let { object } = item
                if (object.name == "X" || object.name == "Y" || object.name == "Z"){
                    return true
                }
            })
        }
    })

    global.renderer.domElement.addEventListener('mouseup',() => {

        if (!flag.value){
            if (global.chooseModel){

                if (global.chooseModel.uuid == globalProperties.selectedModel.key){
                    return;
                }
                globalProperties.selectedModel = {
                    name:global.chooseModel.name,
                    key:global.chooseModel.uuid
                }
                try{
                    let name = global.chooseModel.name.split('_')[0];
                    let size = getModelSize(global.chooseModel);
                    modelProperty[name]['shape']['size']['x'] = size.x
                    modelProperty[name]['shape']['size']['y'] = size.y
                    modelProperty[name]['shape']['size']['z'] = size.z
                }catch (e){
                    console.log("你点击的不是系统自带的模型")
                }finally{
                    for (let key in modelProperty['base']){
                        if (key == 'rotation' || key == 'scale' || key == 'position'){
                            modelProperty['base'][key]['x'] = global.chooseModel[key].x
                            modelProperty['base'][key]['y'] = global.chooseModel[key].y
                            modelProperty['base'][key]['z'] = global.chooseModel[key].z

                        }
                    }
                }
                global.transformControl.attach(global.chooseModel)
                // global.scene.add( global.transformControl );
            }else {
                if (isAddTransform.value) return;
                if (transform && hasXYZ) return;
                if (JSON.stringify(globalProperties.selectedModel) != '{}') globalProperties.selectedModel = {}
                global.transformControl.detach()
                // global.scene.remove( global.transformControl );
            }
        }
    })

    //视图指示器交互 start
    let _view = new View()
    _view.create(global.camera, viewPositionDiv)
    let view = _view.getView()

    viewRenderer.domElement.addEventListener('mousemove',(event) => {
        event.stopPropagation();
        view.handleMouseMove( event );
    })

    viewRenderer.domElement.addEventListener('mouseout',(event) => {
        event.stopPropagation();
        view.handleMouseOut( event );
    })


    viewPositionDiv.addEventListener( 'mousedown', ( event ) => {
        event.stopPropagation();
        view.handleClick( event );
    } );

    global.renderer.autoClear = false;
    //视图指示器交互 end

    global.renderer.setAnimationLoop(animate);

    function render(){
        global.renderer.clear();
        global.renderer.render(global.scene, global.camera);
        stats.update();
        view.render(viewRenderer)
    }

    function animate(){
        orbit.update()
        const delta = clock.getDelta();
        if (view.animating){
            view.update(delta)
        }
        render();
    }

    window.addEventListener("resize", () => {
        width = box?.offsetWidth as number;
        height = box?.offsetHeight as number;
        global.renderer.setSize(width,height);
        global.camera.aspect = width / height
        global.camera.updateProjectionMatrix();
        global.renderer.render( global.scene, global.camera );
    })

    box?.appendChild(global.renderer?.domElement);
    viewPositionDiv?.appendChild(viewRenderer?.domElement);
    box?.appendChild(stats?.domElement);
}

export default run;