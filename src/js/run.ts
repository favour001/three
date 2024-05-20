//编辑器
import Editor from './Editor.ts'
//全局
import global from '@/utils/global.ts'
//属性
import PropertyPlane from './PropertyPlane.ts'
import {SelectObject3d} from "@/three/methods/selectObject3d.ts";
function run(container:HTMLElement,viewContainer:HTMLElement){
    const editor = new Editor(container,viewContainer)
    const propertyPlane = new PropertyPlane(editor)
    const selectObject3d = new SelectObject3d(editor,propertyPlane)
    editor.init()
    propertyPlane.init()
    selectObject3d.bind()
    // editor.load()
    global.editor = editor
    global.propertyPlane = propertyPlane
    global.selectObject3d = selectObject3d
}

export default run;