import Editor from './Editor.ts';
import global from '@/utils/global.ts';
import PropertyPlane from './PropertyPlane.ts';
import { SelectObject3d } from '@/three/methods/selectObject3d.ts';

async function run(container: HTMLElement, viewContainer: HTMLElement) {
    const editor = new Editor(container, viewContainer);
    const propertyPlane = new PropertyPlane(editor);
    const selectObject3d = new SelectObject3d(editor, propertyPlane);

    global.editor = editor;
    global.scene = editor.scene;
    global.transformControl = editor.transform;
    global.propertyPlane = propertyPlane;
    global.selectObject3d = selectObject3d;

    await editor.init();
    propertyPlane.init();
    selectObject3d.bind();
}

export default run;
