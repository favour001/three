import {RGBELoader} from "three/examples/jsm/loaders/RGBELoader";

class Loader{
    rgbeLoader:any
    constructor() {
        this.rgbeLoader = new RGBELoader()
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