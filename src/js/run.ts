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
import MICamera from "@//three/methods/camera/camera.ts";
//网格
import grid from "@/three/methods/grid/grid.ts";
//XZ中线
import centerline from '@/three/methods/line/XZCenterLine.ts';

import modelProperty from '@/three/modelProperties/index.ts'

import { getModelSize } from '@/utils/util.js'

import {getCurrentInstance, inject} from "vue"

function run(box:HTMLElement){

    const { appContext : { config: { globalProperties : { modelOfSceneList } } } }  = getCurrentInstance() as any;
    //负责调整视图指示器的位置
    let viewPositionDiv = document.getElementsByClassName('view-content')[0] as HTMLElement;

    let globalProperties = inject('globalProperties') as any;

    const store = mainStore()

    const { flag, isAddTransform } = storeToRefs(store) as any

    let width = box?.offsetWidth as number;
    let height = box?.offsetHeight as number;

    let scene:any = Scene

    let renderer:any = Renderer

    //把创建完的场景存到全局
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
    // const renderer = new THREE.WebGLRenderer( { antialias: true, logarithmicDepthBuffer: true, } );
    //创建视图指示器渲染器对象
    const viewRenderer = new THREE.WebGLRenderer( { antialias: true } );
    //把创建完的渲染器存到全局
    store.setRenderer(renderer)

    renderer.setSize(width,height);
    viewRenderer.setSize(72,72)

    const orbit = new OrbitControls(camera,renderer.domElement)

    let transformControl = new TransformControls( camera, renderer.domElement );
    transformControl.setSize(0.5);
    transformControl.addEventListener( 'dragging-changed', function ( event:any ) {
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
                const currentModel = intersects[0].object;
                let size = getModelSize(currentModel);
                let { position, uuid } = currentModel;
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
                if (selectModel.uuid == globalProperties.selectedModel.key){
                    return;
                }

                globalProperties.selectedModel = {
                    name:selectModel.name,
                    key:selectModel.uuid
                }
                console.log(globalProperties)
                try{
                    let name = selectModel.name.split('_')[0];
                    let size = getModelSize(selectModel);
                    console.log(size)
                    modelProperty[name]['shape']['size']['x'] = size.x
                    modelProperty[name]['shape']['size']['y'] = size.y
                    modelProperty[name]['shape']['size']['z'] = size.z
                }catch (e){
                    console.log("你点击的不是系统自带的模型")
                }finally{
                    for (let key in modelProperty['base']){
                        if (key == 'rotation' || key == 'scale' || key == 'position'){
                            modelProperty['base'][key]['x'] = selectModel[key].x
                            modelProperty['base'][key]['y'] = selectModel[key].y
                            modelProperty['base'][key]['z'] = selectModel[key].z

                        }
                    }
                }
                transformControl.attach(selectModel)
                scene.add( transformControl );
            }else {
                if (isAddTransform.value) return;
                if (transform && hasXYZ) return;
                if (JSON.stringify(globalProperties.selectedModel) != '{}') globalProperties.selectedModel = {}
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