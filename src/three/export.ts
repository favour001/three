import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js"
function exportModel(scene:any,type:string){
    const exporter = new GLTFExporter();
    const options = {
        trs: true,      // 是否保留位置、旋转、缩放信息
        // animations: this.modelAnimation, // 导出的动画
        binary: type == 'glb' ? true : false,  // 是否以二进制格式输出
        embedImages: true,//是否嵌入贴图
        includeCustomExtensions: true,
    }
    exporter.parse(scene, function (result) {
        if (result instanceof ArrayBuffer) {
            // 将结果保存为GLB二进制文件
            saveArrayBuffer(result, `${new Date().toLocaleString()}.glb`);

        } else {
            // 将结果保存为GLTF JSON文件
            saveString(JSON.stringify(result), `${new Date().toLocaleString()}.gltf`);
        }
        function saveArrayBuffer(buffer:any, filename:string) {
            // 将二进制数据保存为文件
            const blob = new Blob([buffer], { type: 'application/octet-stream' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.click();
            URL.revokeObjectURL(url);
        }
        function saveString(text:any, filename:string) {
            // 将字符串数据保存为文件
            const blob = new Blob([text], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.click();
            URL.revokeObjectURL(url);
        }
    }, (err) => {
        console.log(err)
    }, options);
}

export default exportModel;