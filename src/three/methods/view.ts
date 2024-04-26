import { ViewHelper } from '@/utils/ViewHelper';

function view(viewRenderer,camera:any,viewContainer){

    const view = new ViewHelper(camera, viewContainer)
    viewRenderer.domElement.addEventListener('mousemove',(event) => {
        event.stopPropagation();
        view.handleMouseMove( event );
        // global.timeRender();
    })

    viewRenderer.domElement.addEventListener('mouseout',(event) => {
        event.stopPropagation();
        view.handleMouseOut( event );
        // global.timeRender();
    })


    viewContainer.addEventListener( 'mousedown', ( event ) => {
        event.stopPropagation();
        view.handleClick( event );
        // global.timeRender();
    });
    return view
}

export default view;