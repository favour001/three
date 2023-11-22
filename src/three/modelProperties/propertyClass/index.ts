import ModelProperty from './modelProperty'

import BaseProperty from './baseProperty'
import global from "@/utils/global.ts";
import {getModelAttribute} from "@/utils/util.js";

function setProperty(model:any){
    let {size,center} = getModelAttribute(model);
    try{
        let name = model.name.split('_')[0];
        global.modelProperty.setSize(name,size)
    }catch (e){
        console.log("你点击的不是系统自带的模型")
    }finally{
        global.baseProperty.setPosition(center)
        global.baseProperty.setRotation(model.rotation)
        global.baseProperty.setScale(model.scale)
    }
}

export {
    setProperty,
    ModelProperty,
    BaseProperty
}