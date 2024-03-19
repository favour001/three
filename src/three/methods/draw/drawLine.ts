import Draw from './draw.ts'
import global from "@/utils/global.ts";
import * as THREE from "three";
import {camera, renderer} from "@/three/methods";
import {addObject3dOfScene, addObject3dOfTree, getModelAttribute} from "@/utils/util.js";
const randomNumber = (min:number,max:number):number => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

class DrawLine extends Draw{
    private pointsArray = []
    private points = []
    private mouse = true
    private pointNumber = 0
    private line
    private globalProperties: {
        treeData:[] | undefined
    }
    private group = new THREE.Group()
    constructor(globalProperties) {
        super();
        this.globalProperties = globalProperties
        this.group.name = 'vritual_line_group'
        this.onMouseDown = this.onMouseDown.bind(this)
        this.onMouseMove = this.onMouseMove.bind(this)
        global.renderer.domElement.addEventListener('mousedown', this.onMouseDown, false);
        global.renderer.domElement.addEventListener('mousemove', this.onMouseMove, false);
    }

    onMouseDown(event) {

        let intersects = this.getIntersects(event);
        console.log(event)
        if (event.button === 0) {
            if (!this.mouse){

                global.renderer.domElement.addEventListener('mousemove', this.onMouseMove, false);

                /* 依据 windwo_mouse 标识避免事件的重复添加 */
                this.mouse = true;

            }
            console.log(intersects)
            // vertices.push(intersects)
            let pointsGeometry = new THREE.SphereGeometry();


            const pointsMaterial = new THREE.MeshBasicMaterial({color: 0x00e6b0});
            const point = new THREE.Mesh(pointsGeometry, pointsMaterial)
            point.position.copy(intersects)
            this.points.push(point)
            this.pointsArray.push(point);

            /* 创建线段 */
            var lineGeometry = new THREE.BufferGeometry();
            var lineMaterial = new THREE.LineBasicMaterial({color: 0x2589ff});

            if (this.pointsArray.length >= 2) {

                lineGeometry.setFromPoints([this.pointsArray[0].position.clone(),this.pointsArray[1].position.clone()]);

                let line = new THREE.Line(lineGeometry, lineMaterial);
                this.pointsArray.shift();
                this.group.add(line)

            }
            this.group.add(point)

            if (!global.scene.getObjectByName('vritual_line_group')){
                global.scene.add(this.group);
            }

            this.pointNumber++

        }


        /* 鼠标右键按下时 回退到上一步的点，并中断绘制 */
        if (event.button === 2) {
            console.log(1212121212)
            /* 移除事件之后，要设置为 false 为了避免事件的重复添加 */
            this.mouse = false;

            /* 鼠标左键未点击时线段的移动状态 */
            if (global.scene.getObjectByName('line_move')) {

                global.scene.remove(global.scene.getObjectByName('line_move'));

            }

            if (this.pointNumber == 1){
                /* 删除数组中的元素，否则的话再次重绘会链接之前的点接着重绘 */
                global.scene.remove(this.pointsArray[0])
            }

            console.log(global.scene.getObjectByName('vritual_line_group'))

            if (global.scene.getObjectByName('vritual_line_group')) global.scene.remove(global.scene.getObjectByName('vritual_line_group'))

            this.line = this.createLine();

            this.line.updateMatrix()
            global.scene.add(this.line)

            console.log(this.line.position)

            addObject3dOfScene(global.object3Ds,this.line)
            addObject3dOfTree(this.globalProperties.treeData[0].children,this.line)

            // console.log(global.scene)

            global.chooseModel = this.line

            global.transformControl.attach(global.chooseModel)

            this.reset()

            this.destroy();

            camera.enableCamera()

            renderer.bind();

        }
    }

    createLine(){
        let points = []
        this.points.forEach(item => {
            let { x, y, z } = item.position
            points.push(x,y,z)
        })
        console.log(points)
        // const vertices = new Float32Array(points)

        var lineGeometry = new THREE.BufferGeometry();
        var lineMaterial = new THREE.LineBasicMaterial({color: 0x2589ff});

        lineGeometry.attributes.position = new THREE.Float32BufferAttribute(points, 3)


        let line = new THREE.Line(lineGeometry, lineMaterial);

        let {size,center} = getModelAttribute(line);
        // lineGeometry.computeTangents()
        // console.log(lineGeometry.computeTangents())
        line.name = `line_${randomNumber(100,1000)}`
        line.geometry.computeBoundingBox ()


        line.geometry.center();


        let group = new THREE.Object3D();
        group.position.set(0, 0, 0); //世界原点坐标
        group.add(line);
        line.position.set(center.x,center.y, center.z);

        return line
    }

    onMouseMove(event) {
        let intersects = this.getIntersects(event);
        /* 鼠标左键未点击时线段的移动状态 */
        if (global.scene.getObjectByName('line_move')) {

            global.scene.remove(global.scene.getObjectByName('line_move'));

        }
        /* 创建线段 */
        var lineGeometry = new THREE.BufferGeometry();
        var lineMaterial = new THREE.LineBasicMaterial({color: 0x2589ff});

        if (this.pointsArray.length > 0) {
            var mouseVector3 = new THREE.Vector3(intersects.x, 0, intersects.z);

            lineGeometry.setFromPoints([this.pointsArray[0].position.clone(),mouseVector3]);


            var line = new THREE.Line(lineGeometry, lineMaterial);
            line.name = 'line_move';

            global.scene.add(line);


        }
    }

    destroy(){
        global.renderer.domElement.removeEventListener('mousemove', this.onMouseMove, false);
        global.renderer.domElement.removeEventListener('mousedown', this.onMouseDown, false);

    }

    reset(){
        this.group = null;
        this.line = null;
        this.pointNumber = 0;
        this.pointsArray = []
    }
}

export default DrawLine;