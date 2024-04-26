interface Global{
    editor:any,
    propertyPlane:any
    action:any,
    event:any,
    object3Ds:any,
    chooseModel:any,
    timeRender:any,
    clearLine:any,
    flag:boolean,
    isComputeGrid:boolean,
    isTransform:boolean,
    boxOutline:any,
    events:{},
    actions:{}
}

const global:Global = {
    editor:null,
    propertyPlane:null,
    action:{},
    event:{},
    object3Ds:[],
    chooseModel:null,
    flag:false,
    isComputeGrid:true,
    isTransform:false,
    boxOutline:null,
    timeRender:null,
    events:{

    },
    actions:{

    }
}

export default global