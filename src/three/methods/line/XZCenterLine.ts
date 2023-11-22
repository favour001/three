import * as THREE from "three";

const materialX = new THREE.LineBasicMaterial({ color: 0xE53935 });
const materialZ = new THREE.LineBasicMaterial({ color: 0x1565C0 });

let pointsX = [];
let pointsZ = [];
pointsX.push(new THREE.Vector3(-250, 0, 0));
pointsX.push(new THREE.Vector3(250, 0, 0));

pointsZ.push(new THREE.Vector3(0, 0, -250));
pointsZ.push(new THREE.Vector3(0, 0, 250));

let geometryX = new THREE.BufferGeometry().setFromPoints(pointsX);
let geometryZ = new THREE.BufferGeometry().setFromPoints(pointsZ);

let lineX = new THREE.LineSegments(geometryX,materialX);
let lineZ = new THREE.LineSegments(geometryZ, materialZ);

lineX.name = "XCenter"
lineZ.name = "ZCenter"

let line:any = new THREE.Group();
line.add(lineX);
line.add(lineZ);

export default line