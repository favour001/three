interface Global{
    modelOfSceneList:any,
    chooseModel:any,
    scene:any,
    renderer:any,
    transformControl:any,
    camera:any,
    modelProperty:any,
    baseProperty:any
}

const global:Global = {
    modelOfSceneList:[],
    chooseModel:null,
    scene:null,
    renderer:null,
    transformControl:null,
    camera:null,
    modelProperty:null,
    baseProperty:null
}

export default global