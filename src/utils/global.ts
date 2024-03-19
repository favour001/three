interface Global{
    object3Ds:any,
    chooseModel:any,
    scene:any,
    renderer:any,
    transformControl:any,
    camera:any,
    line:any,
    modelProperty:any,
    baseProperty:any,
    clearLine:any,
    transform:boolean,
    flag:boolean,
    events:{},
    actions:{}
}

const global:Global = {
    object3Ds:[],
    chooseModel:null,
    scene:null,
    renderer:null,
    transformControl:null,
    camera:null,
    line:null,
    modelProperty:null,
    baseProperty:null,
    transform:false,
    flag:false,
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