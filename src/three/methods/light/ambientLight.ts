import * as THREE from "three";
import global from "@/utils/global.ts";

class AmbientLight{
    color = new THREE.Color();
    intensity = 0.75
    ambientLight: THREE.AmbientLight
    create(){
       this.ambientLight = new THREE.AmbientLight(0xD2D2D2,this.intensity);
    }

    destroy(){

        this.ambientLight.dispose()
        global.ambientLight = ''
    }
}

export default AmbientLight;