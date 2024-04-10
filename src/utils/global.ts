interface Global{
    default:any,
    action:any,
    event:any,
    object3Ds:any,
    chooseModel:any,
    scene:any,
    renderer:any,
    transformControl:any,
    camera:any,
    line:any,
    ambientLight:any,
    hemisphereLight:any,
    modelProperty:any,
    baseProperty:any,
    clearLine:any,
    transform:boolean,
    flag:boolean,
    isComputeGrid:boolean,
    events:{},
    actions:{}
}

const global:Global = {
    default:{
        rgba:'rgba(45,46,50,1)',
        Hex:'2d2e32',
        opacity:100
    },
    action:{},
    event:{},
    object3Ds:[],
    chooseModel:null,
    scene:null,
    renderer:null,
    transformControl:null,
    camera:null,
    line:null,
    ambientLight:null,
    hemisphereLight:null,
    modelProperty:null,
    baseProperty:null,
    transform:false,
    flag:false,
    isComputeGrid:true,
    clearLine:function () {
        this.scene.remove(this.line)
        this.line = null;
    },
    events:{

    },
    actions:{

    }
}

export default global