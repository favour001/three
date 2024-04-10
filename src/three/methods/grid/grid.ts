// import * as THREE from 'three';
// import { GridHelper } from '@/utils/GridHelper'
// var grid1:any = new GridHelper( 500, 50, 0x424242,0x424242 );
// var grid2:any = new GridHelper( 500, 10, 0x616161,0x616161 );
//
// grid1.name = "normalGrid"
// grid2.name = "smallGrid"
//
// let grid = new THREE.Group()
// grid.add(grid1)
// grid.add(grid2)
import { InfiniteGridHelper1 } from '@/utils/InfiniteGridHelper1.js'

const grid = new InfiniteGridHelper1()
export default grid;