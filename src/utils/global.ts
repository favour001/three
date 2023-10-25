interface Global{
    modelOfSceneList:any,
    chooseModel:any,
    scene:any,
    renderer:any,
    transformControl:any,
    camera:any
}

const global:Global = {
    modelOfSceneList:[],
    chooseModel:null,
    scene:null,
    renderer:null,
    transformControl:null,
    camera:null
}

export default global