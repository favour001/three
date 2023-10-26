import ModelProperty from './modelProperty'

import BaseProperty from './baseProperty'
import global from "@/utils/global.ts";
import {getModelSize} from "@/utils/util.js";

function setProperty(model:any){
    try{
        let name = model.name.split('_')[0];
        console.log(model)
        let size = getModelSize(model);
        console.log(name,size)
        global.modelProperty.setSize(name,size)
    }catch (e){
        console.log("你点击的不是系统自带的模型")
    }finally{
        global.baseProperty.setPosition(model.position)
        global.baseProperty.setRotation(model.rotation)
        global.baseProperty.setScale(model.scale)
    }
}


export {
    setProperty,
    ModelProperty,
    BaseProperty
}