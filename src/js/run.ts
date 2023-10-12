import * as THREE from 'three';
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";
import { TransformControls } from "three/examples/jsm/controls/TransformControls.js";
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


function run(box:HTMLElement){

    //负责调整视图指示器的位置
    let viewPositionDiv = document.getElementsByClassName('view-content')[0] as HTMLElement;
    const store = mainStore()

    const { flag, isAddTransform } = storeToRefs(store) as any

    let width = box?.offsetWidth as number;
    let height = box?.offsetHeight as number;

    let scene:any = Scene

    //把创建完的相机存到全局
    store.setScene(scene)

    //添加网格
    scene.add(grid)
    //添加中线
    scene.add(centerline)

    // let _sprite:any = new Sprite();
    // let sprite = _sprite.init(randomNumber(100,1000),THREE)
    // scene.add(sprite)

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

    renderer.domElement.addEventListener('pointermove',(event) => {
        if (!flag.value && !isAddTransform.value){
            let { clientX, clientY } = event
            mouse.x = ( clientX / window.innerWidth ) * 2 - 1;
            mouse.y = - ( clientY / window.innerHeight ) * 2 + 1;

            raycaster.setFromCamera( mouse, camera)

            let intersects = raycaster.intersectObjects(scene.children,true);

            let modelList:any = [];
            intersects.forEach((item:any) => {
                if (item.object.name != 'XCenter' &&
                    item.object.name != 'ZCenter' &&
                    item.object.name != 'normalGrid' &&
                    item.object.name != 'smallGrid' &&
                    item.object.name != 'outline'){
                    modelList.push(item)
                }
            })
            if (modelList.length){
                let size = new THREE.Vector3();
                let box3 = new THREE.Box3();
                const currentModel = modelList[0];
                box3.expandByObject(currentModel.object);
                box3.getSize( size );
                let { position } = currentModel.object;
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

    renderer.domElement.addEventListener('click',(event) => {
        if (!flag.value){
            let { clientX, clientY } = event
            mouse.x = ( clientX / window.innerWidth ) * 2 - 1;
            mouse.y = - ( clientY / window.innerHeight ) * 2 + 1;

            raycaster.setFromCamera( mouse, camera)
            scene.updateMatrixWorld();
            let intersects = raycaster.intersectObjects(scene.children,true);
            let modelList:any = [];
            let arrowList:any = [];
            console.log(intersects)
            intersects.forEach((item:any) => {
                if (item.object.name != 'XCenter' &&
                    item.object.name != 'ZCenter' &&
                    item.object.name != 'normalGrid' &&
                    item.object.name != 'smallGrid' &&
                    item.object.name != 'outline' &&
                    item.object.name != 'transform' &&
                    item.object.name != 'TransformGizmo' &&
                    item.object.name != 'TransformPlane' &&
                    item.object.name != 'Z' &&
                    item.object.name != 'X' &&
                    item.object.name != 'Y' &&
                    item.object.name != 'AXIS' &&
                    item.object.name != 'XYZ' &&
                    item.object.name != 'DELTA'){
                    modelList.push(item)
                }
                if (item.object.name == 'Z' ||
                    item.object.name == 'X' ||
                    item.object.name == 'Y'){
                    arrowList.push(item)
                }
            })
            console.log(515154,modelList)
            console.log(transformControl.getRaycaster())
            if (modelList.length){
                if (isAddTransform.value){
                    return;
                }
                const currentModel = modelList[0];
                transformControl.attach(currentModel.object)
                store.setIsAddTransform(true)
                scene.remove(line);
            }else {

                transformControl.detach()
                store.setIsAddTransform(false)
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