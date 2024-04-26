import * as attribute from '../index.ts'
class Property{
    property:any;
    constructor() {
        this.property = ''
    }

    getProperty(type){
        switch (type){
            case 'renderer':
                break;
            case 'Scene':
                this.property = attribute['scene']
                break;
            case 'camera':
                break;
            default:
                this.property = attribute['object3d']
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