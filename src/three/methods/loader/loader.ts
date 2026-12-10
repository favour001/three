import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";

class Loader{
    rgbeLoader:any
    constructor() {
        this.rgbeLoader = new HDRLoader()
    }
    HDRILoader(value){
        return new Promise((resolve,inject) => {
            this.rgbeLoader.load(value,texture => {
                resolve(texture)
            },
            undefined,
            error => {
                inject(`Error loading HDR texture:${error}`)
            })
        })

    }
}

export default Loader