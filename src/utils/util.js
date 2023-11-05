import * as THREE from 'three';
function createBoxWithRoundedEdges(width, height, depth, radius0, smoothness) {
    let shape = new THREE.Shape();
    let eps = 0;
    let radius = radius0 - eps;
    shape.absarc(eps, eps, eps, -Math.PI / 2, -Math.PI, true);
    shape.absarc(eps, height - radius * 2, eps, Math.PI, Math.PI / 2, true);
    shape.absarc(width - radius * 2, height - radius * 2, eps, Math.PI / 2, 0, true);
    shape.absarc(width - radius * 2, eps, eps, 0, -Math.PI / 2, true);
    let geometry = new THREE.ExtrudeGeometry(shape, {
        // amount: depth - radius0 * 2,
        depth: depth - radius0 * 2,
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
    let currentIndex = modelOfSceneList.findIndex((item) => item.uuid == model.uuid)
    if(currentIndex > -1) modelOfSceneList.splice(currentIndex,1)
    return { currentIndex }
}

function addModelTree(modelTree,model){
    let treeItem = handleModelChild(model);
    modelTree.push(treeItem);
}

function addFileModelTree(modelTree,model,file){
    let treeItem = handleModelChild(model);
    // modelTree.push({
    //     title:file.name,
    //     key:file.name,
    //     children:[treeItem]
    // })
    modelTree.push(treeItem)
}

function handleTree(tree,modelTree){
    tree.children = modelTree
    console.log(tree,modelTree)
}

function handleModelChild(modelChilds){
    let treeItem = {}
    if (modelChilds.children.length){
        treeItem = {
            title:modelChilds.name,
            key:modelChilds.uuid,
            children:[]
        }
        modelChilds.children.forEach(item => {
            treeItem.children.push(handleModelChild(item))
        })
    }else {
        // if (!modelChilds.name) return
        treeItem = {
            title:modelChilds.name ? modelChilds.name : modelChilds.uuid,
            key:modelChilds.uuid
        }
    }
    return treeItem
}

function removeModelTree(modelTree,removeIndex){
    if (removeIndex > -1) modelTree.splice(removeIndex,1)
}

function getModelSize(model){
    let size = new THREE.Vector3();
    let box3 = new THREE.Box3();
    box3.setFromObject(model);
    box3.getSize( size );
    return size;
}

function updateCubeSize(width, height, depth){
    let eps = 0.00001;

}

function transformColor(colorCode){
    let a,aplha;
    if (colorCode.charAt() == '#' && colorCode.length == 9){
        let RGB = hexToDec(colorCode)
        a = parseInt(colorCode.substring(7,9),16)
        aplha = (a / 255).toFixed(2)
        return{
            hex:colorCode.substring(1,7),
            ...RGB,
            aplha
        }
    }else {
        let RGB = hexToDec(colorCode)
        return {
            hex:colorCode.substring(1,7),
            ...RGB
        }
    }
}

function hexToDec(colorCode){
    let r = parseInt(colorCode.substring(1,3),16)
    let g = parseInt(colorCode.substring(3,5),16)
    let b = parseInt(colorCode.substring(5,7),16)
    return {
        r,g,b
    }
}

function load(file){
    let reader = new FileReader();
    reader.readAsArrayBuffer(file);
    return new Promise(resolve => {
        reader.addEventListener('load', (event) => {
            let result = event.target.result;
            resolve(result)
        })
    })

}

export {
    createBoxWithRoundedEdges,
    addModelOfScene,
    removeModelOfScene,
    addModelTree,
    addFileModelTree,
    handleTree,
    removeModelTree,
    getModelSize,
    transformColor,
    load
}