import * as PROPERTY from '@/three/attribute/class/index.ts';
import { store } from '@/stores/useStore.ts';

class PropertyPlane {
    editor: any;
    property: any;
    object3dProperty: any;
    sceneProperty: any;
    lightProperty: any;
    fogProperty: any;

    constructor(editor: any) {
        this.editor = editor;
        this.property = new PROPERTY.Property();
        this.object3dProperty = new PROPERTY.Object3dProperty();
        this.sceneProperty = new PROPERTY.SceneProperty('scene', editor);
        this.lightProperty = new PROPERTY.LightProperty('light', editor);
    }

    init() {
        store.setSelectedObject3d(this.editor.scene, this);
        this.sceneProperty.init();
    }

    updateColor(value: any, object3d: any) {
        const type = object3d.code.split('.')[0];
        this[`${type}Property`]?.updateColor?.(value, object3d);
    }

    updateInput(value: any, object3d: any) {
        const type = object3d.code.split('.')[0];
        this[`${type}Property`]?.updateInput?.(value, object3d);
    }

    updateNumber(value: any, object3d: any) {
        const type = object3d.code.split('.')[0];
        this[`${type}Property`]?.updateNumber?.(value, object3d);
    }

    updateSlider(value: any, object3d: any) {
        const type = object3d.code.split('.')[0];
        this[`${type}Property`]?.updateSlider?.(value, object3d);
    }

    updateRadio(value: any, object3d: any) {
        const type = object3d.code.split('.')[0];
        this[`${type}Property`]?.updateRadio?.(value, object3d);
    }

    updateSelect(value: any, object3d: any) {
        const type = object3d.code.split('.')[0];
        this[`${type}Property`]?.updateSelect?.(value, object3d);
    }

    updateUpload(value: any, object3d: any) {
        const type = object3d.code.split('.')[0];
        this[`${type}Property`]?.updateUpload?.(value, object3d);
    }
}

export default PropertyPlane;
