import * as THREE from 'three';
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";
import { TransformControls } from "@/utils/TransformControls";
import { DragControls } from "three/examples/jsm/controls/DragControls.js";
import { mainStore } from "../../stores/threeState.ts";
import { storeToRefs } from 'pinia';
import stats from "@/three/methods/stats/stats.ts";
import View from "@/three/methods/view/view.ts";
//场景
import Scene from "@/three/methods/scene/scene.ts";
//相机
import MICamera from "@//three/methods/camera/camera.ts";
//网格
import grid from "@/three/methods/grid/grid.ts";
//XZ中线
import centerline from '@/three/methods/line/XZCenterLine.ts';

import { getCurrentInstance } from "vue"

function run(box:HTMLElement){

    const { appContext : { config: { globalProperties : { modelOfSceneList } } } }  = getCurrentInstance() as any;
    //负责调整视图指示器的位置
    let viewPositionDiv = document.getElementsByClassName('view-content')[0] as HTMLElement;
    const store = mainStore()

    const { flag, isAddTransform } = storeToRefs(store) as any

    //选中模型
    let INTERSECTED:any;

    let width = box?.offsetWidth as number;
    let height = box?.offsetHeight as number;

    let scene:any = Scene

    //把创建完的相机存到全局
    store.setScene(scene)

    //添加网格
    scene.add(grid)
    //添加中线
    scene.add(centerline)

    let clock = new THREE.Clock();

    let _camera:any = new MICamera(width,height,45,10000)

    _camera.aspect = width / height
    _camera.create();
    let camera = _camera.camera;
    camera.updateProjectionMatrix();


    //把创建完的相机存到全局
    store.setCamera(camera)

    //创建渲染器对象
    const renderer = new THREE.WebGLRenderer( { antialias: true, logarithmicDepthBuffer: true, } );
    //创建视图指示器渲染器对象
    const viewRenderer = new THREE.WebGLRenderer( { antialias: true } );
    //把创建完的渲染器存到全局
    store.setRenderer(renderer)

    renderer.setSize(width,height);
    viewRenderer.setSize(72,72)

    const orbit = new OrbitControls(camera,renderer.domElement)

    let transformControl = new TransformControls( camera, renderer.domElement );
    transformControl.setSize(0.5);
    transformControl.addEventListener( 'dragging-changed', function ( event ) {
        orbit.enabled = ! event.value;
    });

    transformControl.children[0].name = "TransformGizmo"
    transformControl.children[1].name = "TransformPlane"
    transformControl.name = "transform"
    scene.add( transformControl );
    //把创建完的相机存到全局
    store.setTransform(transformControl)

    //渲染器交互 start
    let mouse = new THREE.Vector2();
    let raycaster = new THREE.Raycaster();
    let line:any = null;

    let selectModel:any;
    let transform:boolean = false;
    let hasXYZ:boolean = false;

    renderer.domElement.addEventListener('pointermove',(event) => {
        if (!flag.value){
            let { clientX, clientY } = event
            mouse.x = ( clientX / window.innerWidth ) * 2 - 1;
            mouse.y = - ( clientY / window.innerHeight ) * 2 + 1;

            raycaster.setFromCamera( mouse, camera)

            let intersects = raycaster.intersectObjects(modelOfSceneList);
            if (intersects.length){
                let size = new THREE.Vector3();
                let box3 = new THREE.Box3();
                const currentModel = intersects[0];
                box3.expandByObject(currentModel.object);
                box3.getSize( size );
                let { position, uuid } = currentModel.object;
                if (transformControl.object && transformControl.object.uuid == uuid){
                    scene.remove(line);
                    line = null;
                    return
                }
                if (!line){
                    const geometry = new THREE.BoxGeometry( size.x, size.y, size.z );
                    const edges = new THREE.EdgesGeometry( geometry );
                    line = new THREE.LineSegments( edges, new THREE.LineBasicMaterial( { color: 0x1E88E5 } ) );
                    line.position.set( position.x, position.y, position.z )
                    line.name = 'outline'
                }
                if (!scene.getObjectByName('outline')){
                    scene.add(line)
                }
            }else {
                if (line) {
                    scene.remove(line);
                    line = null;
                }
            }
        }
    })
    // var dragcontrols = new DragControls(scene.children,camera,renderer.domElement );
    // //拖拽控件对象设置鼠标事件
    // dragcontrols.addEventListener( 'hoveron', function ( event ) {
    //     console.log(event);
    //     //控件对象transformControl与选中的对象object绑定
    //     transformControl.attach( event.object );
    // } );
    // transformControl.setMode('translate');
    // transformControl.setMode('rotate')

    renderer.domElement.addEventListener('mousedown',(event) => {
        if (!flag.value){
            let { clientX, clientY } = event
            mouse.x = ( clientX / window.innerWidth ) * 2 - 1;
            mouse.y = - ( clientY / window.innerHeight ) * 2 + 1;

            raycaster.setFromCamera( mouse, camera)
            let intersects = raycaster.intersectObjects(scene.children);

            selectModel = null;
            transform = false;
            hasXYZ = false;
            store.setIsAddTransform(false)
            //选中模型
            intersects.forEach((item:any) => {
                let { object } = item
                if (selectModel){
                    store.setIsAddTransform(true)
                    return;
                }
                if (object.name == "X" || object.name == "Y" || object.name == "Z"){
                    store.setIsAddTransform(true)
                    return;
                }
                if (object.name != "outline"){
                    selectModel = modelOfSceneList.filter((modelItem:any) => { return modelItem.uuid == object.uuid })[0]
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

    renderer.domElement.addEventListener('mouseup',() => {
        if (!flag.value){
            if (selectModel){
                transformControl.attach(selectModel)
                scene.add( transformControl );
            }else {
                if (isAddTransform.value) return;
                if (transform && hasXYZ) return;
                transformControl.detach()
                scene.remove( transformControl );
                transformControl.detach()
            }
        }
    })

    //视图指示器交互 start
    let _view = new View()
    _view.create(camera, viewPositionDiv)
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

    renderer.autoClear = false;
    //视图指示器交互 end

    renderer.setAnimationLoop(animate);

    function render(){
        renderer.clear();
        renderer.render(scene, camera);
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
        renderer.setSize(width,height);
        camera.aspect = width / height
        camera.updateProjectionMatrix();
        renderer.render( scene, camera );
    })

    box?.appendChild(renderer?.domElement);
    viewPositionDiv?.appendChild(viewRenderer?.domElement);
    box?.appendChild(stats?.domElement);
}

export default run;