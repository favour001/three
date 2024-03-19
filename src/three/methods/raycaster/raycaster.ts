import * as THREE from 'three'
class Raycaster{
    private mouse = new THREE.Vector2()
    private raycaster = new THREE.Raycaster();

    getIntersectsOfModel(event,container,camera,monitorObjects){
        let { clientX, clientY } = event
        let x = ( clientX / container.innerWidth ) * 2 - 1;
        let y = - ( clientY / container.innerHeight ) * 2 + 1;
        this.mouse.set(x,y);
        this.raycaster.setFromCamera(this.mouse,camera);
        return this.raycaster.intersectObjects(monitorObjects);
    }
    getIntersectsOfPlane(event,container,camera){
        let { clientX, clientY } = event
        let x = ( clientX / container.innerWidth ) * 2 - 1;
        let y = - ( clientY / container.innerHeight ) * 2 + 1;
        this.mouse.set(x,y);
        let normal = new THREE.Vector3(0, 1, 0);
        // 创建平面
        let VirtualPlane = new THREE.Plane(normal, 0);
        this.raycaster.setFromCamera(this.mouse,camera);
        // 获取射线
        let ray = this.raycaster.ray;

        // 计算相机到射线的对象，可能有多个对象，返回一个数组，按照距离相机远近排列
        return ray.intersectPlane(VirtualPlane,new THREE.Vector3());
    }

}

export default Raycaster