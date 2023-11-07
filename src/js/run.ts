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

import { setProperty, BaseProperty, ModelProperty } from '@/three/modelProperties/propertyClass/index.ts'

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

    const { flag } = storeToRefs(store) as any

    let width = box?.offsetWidth as number;
    let height = box?.offsetHeight as number;

    global.modelProperty = new ModelProperty();

    global.baseProperty = new BaseProperty();

    global.scene = Scene

    global.renderer = Renderer

    global.renderer.setSize(width,height);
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

    let transform:boolean = false;

    //创建视图指示器渲染器对象
    const viewRenderer = new THREE.WebGLRenderer( { antialias: true } );
    viewRenderer.setSize(72,72)

    const orbit = new OrbitControls(global.camera, global.renderer.domElement)

    global.transformControl = new TransformControls( global.camera, global.renderer.domElement );
    global.transformControl.setSize(0.5);
    global.transformControl.addEventListener( 'dragging-changed', function ( event:any ) {
        orbit.enabled = ! event.value;
        transform = true
    });

    // global.transformControl.addEventListener( 'mouseDown', function ( event:any ) {
    //     console.log(122)
    //     transform = true
    // });
    global.scene.add( global.transformControl );

    //渲染器交互 start
    let mouse = new THREE.Vector2();
    let raycaster = new THREE.Raycaster();

    global.renderer.domElement.addEventListener('pointermove',(event:any) => {
        // console.log(flag.value)
        if (!flag.value){
            let { clientX, clientY } = event
            mouse.x = ( clientX / window.innerWidth ) * 2 - 1;
            mouse.y = - ( clientY / window.innerHeight ) * 2 + 1;

            raycaster.setFromCamera( mouse, global.camera)

            let intersects = raycaster.intersectObjects(global.modelOfSceneList);
            if (intersects.length){
                const currentModel = intersects[0].object;

                if (global.transformControl.object && global.transformControl.object.uuid == currentModel.uuid ){
                    return;
                }
                let size = getModelSize(currentModel);
                let { position, uuid } = currentModel;
                if (global.transformControl.object && global.transformControl.object.uuid == uuid){
                    global.clearLine();
                    return
                }
                if (!global.line){
                    global.line = createLine(size,position)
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
    })


    global.renderer.domElement.addEventListener('mousedown',(event:any) => {
        flag.value = true
        let { clientX, clientY } = event
        mouse.x = ( clientX / window.innerWidth ) * 2 - 1;
        mouse.y = - ( clientY / window.innerHeight ) * 2 + 1;

        raycaster.setFromCamera( mouse, global.camera)
        let intersects = raycaster.intersectObjects(global.modelOfSceneList);

        global.chooseModel = null;

        //选中模型
        if (intersects.length){
            global.chooseModel = intersects[0].object
        }else {
            transform = false;
        }
        console.log(global.chooseModel,global.transformControl.object)
        document.onmousemove = () => {
            global.chooseModel = global.transformControl.object
        }
        document.onmouseup = () => {
            document.onmousemove = null
        }
        // if (global.transformControl.object){
        //     let { uuid } = global.transformControl.object;
        //     if (global.chooseModel && uuid != global.chooseModel.uuid){
        //         global.transformControl.detach()
        //     }
        // }
        // intersects.forEach((item:any) => {
        //     let { object } = item
            // if (global.chooseModel){
            //     store.setIsAddTransform(true)
            //     return;
            // }
            // if (object.name == "X" || object.name == "Y" || object.name == "Z"){
            //     store.setIsAddTransform(true)
            //     return;
            // }
            // if (object.name != "outline"){
            //     global.chooseModel = global.modelOfSceneList.filter((modelItem:any) => { return modelItem.uuid == object.uuid })[0]
            // }
        // })
        // transform = intersects.some((item:any) => item.object.name == 'TransformPlane')
        // hasXYZ = intersects.some((item:any) => {
        //     let { object } = item
        //     if (object.name == "X" || object.name == "Y" || object.name == "Z"){
        //         return true
        //     }
        // })
    })

    global.renderer.domElement.addEventListener('mouseup',() => {
        flag.value = false
        if (global.chooseModel){
            if (global.chooseModel.uuid == globalProperties.selectedModel.key){
                return;
            }
            globalProperties.selectedModel = {
                name:global.chooseModel.name,
                key:global.chooseModel.uuid
            }
            console.log(global.chooseModel)
            setProperty(global.chooseModel)
            global.transformControl.attach(global.chooseModel)
        }else {
            if (transform) return;
            globalProperties.selectedModel = {}
            global.transformControl.detach()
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