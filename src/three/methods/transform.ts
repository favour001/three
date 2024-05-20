import { TransformControls } from "@/utils/TransformControls";
import global from "@/utils/global.ts";

import { store } from '@/stores/useStore.ts'

function transform(renderer,camera,orbitControl){
    const transformControl = new TransformControls( camera, renderer.domElement );
    transformControl.setSize(0.5);
    transformControl.addEventListener( 'dragging-changed', function ( event:any ) {
        orbitControl.enabled = ! event.value;
        global.isTransform = true
    });
    transformControl.addEventListener( 'objectChange',  ( ) => {
        store.setSelectedObject3d(transformControl.object)
    });
    return transformControl
}


export default transform