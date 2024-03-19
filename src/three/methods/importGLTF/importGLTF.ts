import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { load } from '@/utils/util.js'
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

async function loadGLTFORGLB(file){
    let res = await load(file);
    console.log(res)
    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath( './draco/' );
    loader.setDRACOLoader(dracoLoader);
    return new Promise(resolve => {
        loader.parse(res,'',(res:any) => {
            console.log(res)
            resolve(res)
        })
    })
}

export default loadGLTFORGLB;