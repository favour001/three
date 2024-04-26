import * as THREE from 'three';
function addObject3dOfScene(object3Ds,model){
    object3Ds.push(model)
}
function removeModelOfScene(object3Ds,model){
    let currentIndex = object3Ds.findIndex((item) => item.uuid == model.uuid)
    if(currentIndex > -1) object3Ds.splice(currentIndex,1)
    return { currentIndex }
}

function addObject3dOfTree(modelTree,model){
    let treeItem = handleModelChild(model);
    // console.log(modelTree)
    modelTree.push(treeItem);
}

function addFileModelTree(modelTree,model){
    let treeItem = handleModelChild(model);
    modelTree.push(treeItem)
}

function handleTree(tree,modelTree){
    return Array.from(new Set([...tree,...modelTree]))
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

function getModelAttribute(model){
    let box3 = new THREE.Box3();
    box3.setFromObject(model);
    let size = box3.getSize( new THREE.Vector3() );
    let center = box3.getCenter( new THREE.Vector3() );
    return {
        center,
        size
    };
}

//遍历数组对象赋值
function assignValueToSpecificProperties(nestedObj,callback) {
    const that = this
    function traverse(data) {
        if (Array.isArray(data)) {
            // 如果当前数据是数组，遍历数组的每个元素
            data.forEach((item) => {
                traverse(item); // 递归遍历数组元素
            });
        } else if (data && typeof data === 'object') {
            // 如果当前数据是对象，遍历对象的每个属性
            Object.keys(data).forEach((key) => {
                if (key === 'value') {
                    callback.call(that,data)
                } else {
                    traverse(data[key]); // 递归遍历对象属性值
                }
            });
        }
        // 如果当前数据既不是数组也不是对象，不进行操作
    }

    traverse(nestedObj); // 开始遍历并赋值
    return nestedObj; // 返回修改后的对象
}

function transformColor(colorCode){
    let a,opacity;
    if (colorCode.charAt() == '#' && colorCode.length == 9){
        let RGB = hexToDec(colorCode)
        a = parseInt(colorCode.substring(7,9),16)
        opacity = (a / 255).toFixed(2)
        return{
            hex:colorCode.substring(1,7),
            ...RGB.toUpperCase(),
            opacity
        }
    }else {
        let RGB = hexToRgb(colorCode)
        return {
            hex:colorCode.substring(1,7),
            ...RGB.toUpperCase()
        }
    }
}

function transformAplhaHex(opacity){
    return Math.round((opacity / 100) * 255).toString(16).padStart(2, '0')
}

function hexToRgb(hex) {
    // 移除十六进制颜色中的'#'
    hex = hex.slice(hex.startsWith('#') ? 1 : 0);

    // 对于三位缩写的十六进制颜色，重复每个字符以形成六位的颜色代码
    if (hex.length === 3) {
        hex = hex.split('').map(function(h) { return h + h; }).join('');
    }

    // 将十六进制颜色转换为RGB整数值
    var r = parseInt(hex.substr(0, 2), 16);
    var g = parseInt(hex.substr(2, 2), 16);
    var b = parseInt(hex.substr(4, 2), 16);

    return {
        r,g,b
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

function rgbToHex(color) {
    const toHex = (colorValue) => {
        let hex = colorValue.toString(16);
        return hex.length == 1 ? "0" + hex : hex;
    };

    return toHex(color.r) + toHex(color.g) + toHex(color.b);
}

function load(file){
    let reader = new FileReader();
    reader.readAsArrayBuffer(file);
    return new Promise(resolve => {
        reader.addEventListener('load', (event) => {
            console.log(event)
            let result = event.target.result;
            resolve(result)
        })
    })
}


function roundToTwo(num) {
    return Math.round(num * 100) / 100;
}

function uint16ArrayToBase64(uint16Array, width, height) {
    // 创建一个临时canvas
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = width;
    tempCanvas.height = height;

    // 获取canvas的2D渲染上下文
    const ctx = tempCanvas.getContext('2d');

    // 将Uint16Array转换为ImageData
    const imageData = new ImageData(new Uint8ClampedArray(uint16Array.buffer), width, height);

    // 将ImageData绘制到canvas上
    ctx.putImageData(imageData, 0, 0);

    // 使用toDataURL方法将canvas内容转换为base64字符串
    // 可以根据需要选择不同的图像格式，如 'image/png' 或 'image/jpeg'
    const base64String = tempCanvas.toDataURL('image/png');

    return base64String;
}




export {
    assignValueToSpecificProperties,
    addObject3dOfScene,
    removeModelOfScene,
    addObject3dOfTree,
    addFileModelTree,
    handleTree,
    removeModelTree,
    getModelAttribute,
    transformColor,
    transformAplhaHex,
    hexToDec,
    rgbToHex,
    load,
    roundToTwo,
    uint16ArrayToBase64
}