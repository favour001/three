import * as THREE from 'three';
import global from '@/utils/global.ts'
function getIntersects(event){
    var raycaster = new THREE.Raycaster();
    var mouse = new THREE.Vector2();

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    var normal = new THREE.Vector3(0, 1, 0);
    /* 创建平面 */
    var planeGround = new THREE.Plane(normal, 0);

    /* 从相机发出一条射线经过鼠标点击的位置 */
    raycaster.setFromCamera(mouse, global.camera);

    /* 获取射线 */
    var ray = raycaster.ray;

    /* 计算相机到射线的对象，可能有多个对象，返回一个数组，按照距离相机远近排列 */
    var intersects = ray.intersectPlane(planeGround);

    /* 返回向量 */
    return intersects;

}

function onMouseDown(event){
    console.log(12,this)
    /* 获取相机发出的射线与 Plane 相交点*/
    var intersects = getIntersects(event);

    /* 存放网格的三维坐标 */
    var vector3_x, vector3_z;

    /* 鼠标左键按下时，创建点和线段 */
    if (event.button === 0) {

        if (!this.draw){

            window.addEventListener('mousemove', this.onMouseMove, false);

            /* 依据 windwo_mouse 标识避免事件的重复添加 */
            this.draw = true;

        }

        /* 判断交点是否在 x(-100, 100) ，z(-100, 100)(平面)之间 */
        if (Math.abs(intersects.x) < length / 2 && Math.abs(intersects.z) < length / 2){

            /* 若交点此时在平面之内则创建点（Points） */
            var pointsGeometry = new THREE.BufferGeometry();
            pointsGeometry.vertices.push(intersects);

            var pointsMaterial = new THREE.PointsMaterial({color:0xff0000, size: 3});
            var points = new THREE.Points(pointsGeometry, pointsMaterial);

            this.pointsArray.push(points);

            /* 创建线段 */
            var lineGeometry = new THREE.BufferGeometry();
            var lineMaterial = new THREE.LineBasicMaterial({color: 0x00ff00});

            if (this.pointsArray.length >= 2) {

                lineGeometry.vertices.push(this.pointsArray[0].geometry.vertices[0], this.pointsArray[1].geometry.vertices[0]);

                var line = new THREE.Line(lineGeometry, lineMaterial);
                this.pointsArray.shift();
                global.scene.add(line);

            }

            global.scene.add(points);

        }

    }

}
function onMouseMove(){

}

global.renderer.domElement.addEventListener('mousedown', this.onMouseDown, false);