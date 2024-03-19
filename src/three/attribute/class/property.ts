import * as attribute from '../index.ts'
class Property{
    property:any;
    constructor() {
        this.property = ''
    }
    getProperty(object3D){
        switch (object3D.type){
            case 'renderer':
                break;
            case 'Scene':
                this.property = attribute['default'].scene
                break;
            case 'camera':
                break;
            default:
                this.property = attribute['default'].object3d
                break;
        }
        return this.property
    }
    setProperty(object3DName){
        switch (object3DName){
            case 'renderer':
                break;
            case 'scene':
                break;
            case 'camera':
                break;
            default:
                break;
        }
    }
}

export default Property