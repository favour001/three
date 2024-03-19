import * as THREE from 'three';
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";
import { TransformControls } from "@/utils/TransformControls";
import { mainStore } from "@/stores/threeState.ts";
// import { storeToRefs } from 'pinia';
import stats from "@/three/methods/stats/stats.ts";
import View from "@/three/methods/view/view.ts";

import { camera, Scene, renderer, Grid, centerline, perspectiveCamera } from '@/three/methods/index.js'

import { setProperty } from '@/three/attribute/class/index.ts'

//普通工具
// import { getModelAttribute} from '@/utils/util.js'
//three的公共方法
// import { createLine } from '@/utils/threeUtil.js'
//全局
import global from '@/utils/global.ts'
import { inject } from "vue"
import {addObject3dOfScene, addObject3dOfTree} from "@/utils/util.js";

function run(box:HTMLElement){

    //负责调整视图指示器的位置
    let viewPositionDiv = document.getElementsByClassName('view-content')[0] as HTMLElement;

    let globalProperties = inject('globalProperties') as any;

    // const store = mainStore()

    // const { flag } = storeToRefs(store) as any

    let width = box?.offsetWidth as number;
    let height = box?.offsetHeight as number;

    // global.modelProperty = new ModelProperty();
    //
    // global.baseProperty = new BaseProperty();

    global.scene = Scene

    global.renderer = renderer.create(globalProperties);

    global.renderer.setSize(width,height);
    //添加网格
    global.scene.add(Grid)
    //添加中线
    global.scene.add(centerline)

    let ambientLight = new THREE.AmbientLight(0xD2D2D2,0.75); //设置环境光
    global.scene.add(ambientLight); //将环境光添加到场景中
    let DirectionalLight =  new THREE.DirectionalLight(0xD2D2D2,0.75)
    // let pointLight = new THREE.PointLight(0xffffff, 1, 0);
    DirectionalLight.position.set(200, 300, 300); //设置点光源位置
    global.scene.add(DirectionalLight); //将点光源添加至场景

    let clock = new THREE.Clock();

    camera.aspect = width / height
    global.camera = camera.create(width,height,45,10000);
    global.camera.updateProjectionMatrix();

    //把创建完的相机存到全局

    //初始化树
    // globalProperties.treeData = []
    // globalProperties.objectKey = global.scene.uuid

    // let _perspectiveCamera = perspectiveCamera.create(20,10)
    // addObject3dOfScene(global.object3Ds,_perspectiveCamera)
    // addObject3dOfTree(globalProperties.treeData[0].children,_perspectiveCamera)
    // global.scene.add(_perspectiveCamera)


    // let transform:boolean = false;

    //创建视图指示器渲染器对象
    const viewRenderer = new THREE.WebGLRenderer( { antialias: true } );
    viewRenderer.setPixelRatio( window.devicePixelRatio );
    viewRenderer.setSize(72,72)

    const orbit = new OrbitControls(global.camera, global.renderer.domElement)

    global.transformControl = new TransformControls( global.camera, global.renderer.domElement );
    global.transformControl.setSize(0.5);
    global.transformControl.addEventListener( 'dragging-changed', function ( event:any ) {
        orbit.enabled = ! event.value;
        global.transform = true
    });

    global.scene.add( global.transformControl );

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