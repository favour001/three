import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import Stats from "three/examples/jsm/libs/stats.module.js"
//系统
import renderer from '@/three/methods/renderer'
import scene from '@/three/methods/scene'
import camera from '@/three/methods/camera.ts'
import transform from '@/three/methods/transform.ts'
import view from "@/three/methods/view.ts";
import hemisphereLight from '@/three/methods/hemisphereLight.ts'
import ambientLight from '@/three/methods/ambientLight.ts'
import viewRenderer from '@/three/methods/viewRenderer.ts'

//自定义的类
import { InfiniteGridHelper } from '@/three/methods/InfiniteGridHelper.js'

class Editor{
    container:HTMLElement
    viewContainer:HTMLElement
    renderer:THREE.WebGLRenderer
    scene:THREE.Scene
    camera:THREE.PerspectiveCamera
    orbitControl:OrbitControls
    hemisphereLight:THREE.HemisphereLight
    ambientLight: THREE.AmbientLight
    clock:THREE.Clock
    viewRenderer:THREE.WebGLRenderer
    stats:Stats
    view:any
    transform:any
    selectObject3d:any
    infiniteGridHelper:any
    constructor(container,viewContainer) {
        this.container = container
        this.viewContainer = viewContainer
        this.renderer = renderer();
        this.scene = scene();
        this.camera = camera(container.offsetWidth,container.offsetHeight)

        this.orbitControl = new OrbitControls(this.camera, this.renderer.domElement)
        console.log(this.orbitControl)
        this.transform = transform(this.renderer,this.camera,this.orbitControl)
        this.infiniteGridHelper = new InfiniteGridHelper()
        this.viewRenderer = viewRenderer()
        this.view = view(this.viewRenderer,this.camera,viewContainer)
        this.stats = new Stats()
        this.hemisphereLight = hemisphereLight()
        this.ambientLight = ambientLight()

        this.clock = new THREE.Clock();
    }

    init(){

        this.scene.add(this.transform)

        this.renderer.setSize(this.container.offsetWidth,this.container.offsetHeight)

        this.scene.add(this.ambientLight)

        this.scene.add(this.hemisphereLight)

        this.infiniteGridHelper.setGridScale(this.camera,this.orbitControl)
        this.infiniteGridHelper.setOrientation('XZ')
        this.scene.add(this.infiniteGridHelper)

        this.orbitControl.addEventListener("change", ()=>{
            // global.timeRender();
            this.infiniteGridHelper.setGridScale(this.camera,this.orbitControl)
        })

        this.renderer.setAnimationLoop(this.animate.bind(this))

        window.addEventListener("resize", () => {
            let width = this.container?.offsetWidth as number;
            let height = this.container?.offsetHeight as number;
            this.renderer.setSize(width,height);
            this.camera.aspect = width / height
            this.camera.updateProjectionMatrix();
            this.renderer.render( this.scene, this.camera );
            // global.timeRender();
        })
        this.container?.appendChild(this.renderer?.domElement);
        this.viewContainer?.appendChild(this.viewRenderer?.domElement);
        this.container?.appendChild(this.stats?.domElement);
    }

    animate(){
        // if (renderEnabled){
        this.orbitControl.update()
        const delta = this.clock.getDelta();
        if (this.view.animating){
            this.view.update(delta)
        }
        this.render();
        // }
    }

    render(){
        this.renderer.clear();
        this.renderer.render(this.scene, this.camera);

        this.stats.update();
        this.view.render(this.viewRenderer)
    }
}

export default Editor