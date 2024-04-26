import * as THREE from "three";

function createLine(size,position){
    const geometry = new THREE.BoxGeometry( size.x, size.y, size.z );
    const edges = new THREE.EdgesGeometry( geometry );
    let line = new THREE.LineSegments( edges, new THREE.LineBasicMaterial( { color: 0x1E88E5 } ) );
    line.position.set( position.x, position.y, position.z )
    line.name = 'outline'
    return line
}

function clearLine(scene,line){
    scene.remove(line)
    line = null
}

export { createLine, clearLine }