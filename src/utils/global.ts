interface Global{
    modelOfSceneList:any,
    chooseModel:any,
    scene:any,
    renderer:any,
    transformControl:any,
    camera:any,
    line:any,
    modelProperty:any,
    baseProperty:any,
    clearLine:any
}

const global:Global = {
    modelOfSceneList:[],
    chooseModel:null,
    scene:null,
    renderer:null,
    transformControl:null,
    camera:null,
    line:null,
    modelProperty:null,
    baseProperty:null,
    clearLine:function () {
        this.scene.remove(this.line)
        this.line = null;
    }
}

export default global