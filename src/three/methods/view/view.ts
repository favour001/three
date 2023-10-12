import { ViewHelper } from '@/utils/ViewHelper';

class View{
    private view:any
    constructor() {
    }

    create(camera:any,container:any){
        this.view = new ViewHelper(camera, container);
    }

    getView(){
        return this.view
    }
}

export default View;