import * as THREE from 'three';
function createBoxWithRoundedEdges(width, height, depth, radius0, smoothness) {
    let shape = new THREE.Shape();
    let eps = 0.00001;
    let radius = radius0 - eps;
    shape.absarc(eps, eps, eps, -Math.PI / 2, -Math.PI, true);
    shape.absarc(eps, height - radius * 2, eps, Math.PI, Math.PI / 2, true);
    shape.absarc(width - radius * 2, height - radius * 2, eps, Math.PI / 2, 0, true);
    shape.absarc(width - radius * 2, eps, eps, 0, -Math.PI / 2, true);
    let geometry = new THREE.ExtrudeGeometry(shape, {
        // amount: depth - radius0 * 2,
        bevelEnabled: true,
        bevelSegments: smoothness * 2,
        steps: 1,
        bevelSize: radius,
        bevelThickness: radius0,
        curveSegments: smoothness
    });

    geometry.center();

    return geometry;
}

function addModelOfScene(modelOfSceneList,model){
    modelOfSceneList.push(model)
}
function removeModelOfScene(modelOfSceneList,model){
    console.log(model)
    let currentIndex = modelOfSceneList.findIndex((item) => item.uuid == model.uuid)
    if(currentIndex > -1) modelOfSceneList.splice(currentIndex,1)
    return { currentIndex }
}

export { createBoxWithRoundedEdges, addModelOfScene, removeModelOfScene }