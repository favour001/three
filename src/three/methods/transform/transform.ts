import { TransformControls } from "@/utils/TransformControls";
import global from "@/utils/global.ts";

import { store } from '@/stores/useStore.ts'

class Transform{
    constructor() {

    }
    create(camera,renderer,orbit){
        const transformControl = new TransformControls( camera, renderer.domElement );
        transformControl.setSize(0.5);
        transformControl.addEventListener( 'dragging-changed', function ( event:any ) {
            orbit.enabled = ! event.value;
            global.transform = true
        });
        transformControl.addEventListener( 'objectChange',  ( event:any ) => {
            store.setSelectedObject3d(transformControl.object)
        });
        return transformControl
    }
}


export default Transform