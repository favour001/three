import * as THREE from 'three';
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";
import stats from "@/three/methods/stats/stats.ts";
import View from "@/three/methods/view/view.ts";

import { camera, Scene, renderer, Grid, ambientLight, hemisphereLight, transform } from '@/three/methods/index.js'

//全局
import global from '@/utils/global.ts'

import { store } from '@/stores/useStore.ts'

import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'

function run(box:HTMLElement){

    //负责调整视图指示器的位置
    let viewPositionDiv = document.getElementsByClassName('view-content')[0] as HTMLElement;

    let width = box?.offsetWidth as number;
    let height = box?.offsetHeight as number;

    global.scene = Scene

    global.renderer = renderer.create();

    global.renderer.setSize(width,height);


    //添加中线
    // global.scene.add(centerline)

    ambientLight.create()
    global.ambientLight = ambientLight.ambientLight
    global.scene.add(global.ambientLight); //将环境光添加到场景中场景

    hemisphereLight.create()
    global.hemisphereLight = hemisphereLight.hemisphereLight
    global.scene.add(global.hemisphereLight); //将环境光添加到场景中场景
    let clock = new THREE.Clock();

    //把创建完的相机存到全局
    camera.aspect = width / height
    global.camera = camera.create(width,height,45,10000.0);
    global.camera.updateProjectionMatrix();
    const orbit = new OrbitControls(global.camera, global.renderer.domElement)


    // const iResolution = new THREE.Vector2(
    //     width * 1.0, height * 1.0
    // )
    //
    // const iMouse = new THREE.Vector4(0,0,0,0)


    //云朵
    const shader = new THREE.ShaderMaterial({
        side:THREE.DoubleSide,
        vertexShader:`
        uniform float rotation;
        uniform vec2 center;
        #include <common>
        #include <uv_pars_vertex>
        #include <fog_pars_vertex>
        #include <logdepthbuf_pars_vertex>
        #include <clipping_planes_pars_vertex>
        
        varying vec2 vUv;
        
        void main() {
        
          vUv = uv;
        
         vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
         vec2 scale;
         scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
         scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
        
         vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
         vec2 rotatedPosition;
         rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
         rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
         mvPosition.xy += rotatedPosition;
         gl_Position = projectionMatrix * mvPosition;
         #include <logdepthbuf_vertex>
         #include <clipping_planes_vertex>
         #include <fog_vertex>
        }`,
        fragmentShader:`
            

uniform sampler2D uTxtShape;
uniform sampler2D uTxtCloudNoise;
uniform float uTime;

uniform float uFac1;
uniform float uFac2;
uniform float uTimeFactor1;
uniform float uTimeFactor2;
uniform float uDisplStrenght1;
uniform float uDisplStrenght2;

varying vec2 vUv;

vec4 gammaCorrect(vec4 color, float gamma){
  return pow(color, vec4(1.0 / gamma));
}

vec4 levelRange(vec4 color, float minInput, float maxInput){
  return min(max(color - vec4(minInput), vec4(0.0)) / (vec4(maxInput) - vec4(minInput)), vec4(1.0));
}

vec4 levels(vec4 color, float minInput, float gamma, float maxInput){
  return gammaCorrect(levelRange(color, minInput, maxInput), gamma);
}

vec3 mod289(vec3 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 mod289(vec4 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 permute(vec4 x) {
     return mod289(((x*34.0)+1.0)*x);
}

vec4 taylorInvSqrt(vec4 r)
{
  return 1.79284291400159 - 0.85373472095314 * r;
}

float snoise(vec3 v)
  {
  const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
  const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);

// First corner
  vec3 i  = floor(v + dot(v, C.yyy) );
  vec3 x0 =   v - i + dot(i, C.xxx) ;

// Other corners
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min( g.xyz, l.zxy );
  vec3 i2 = max( g.xyz, l.zxy );

  //   x0 = x0 - 0.0 + 0.0 * C.xxx;
  //   x1 = x0 - i1  + 1.0 * C.xxx;
  //   x2 = x0 - i2  + 2.0 * C.xxx;
  //   x3 = x0 - 1.0 + 3.0 * C.xxx;
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy; // 2.0*C.x = 1/3 = C.y
  vec3 x3 = x0 - D.yyy;      // -1.0+3.0*C.x = -0.5 = -D.y

// Permutations
  i = mod289(i);
  vec4 p = permute( permute( permute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));

// Gradients: 7x7 points over a square, mapped onto an octahedron.
// The ring size 17*17 = 289 is close to a multiple of 49 (49*6 = 294)
  float n_ = 0.142857142857; // 1.0/7.0
  vec3  ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);  //  mod(p,7*7)

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_ );    // mod(j,N)

  vec4 x = x_ *ns.x + ns.yyyy;
  vec4 y = y_ *ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4( x.xy, y.xy );
  vec4 b1 = vec4( x.zw, y.zw );

  //vec4 s0 = vec4(lessThan(b0,0.0))*2.0 - 1.0;
  //vec4 s1 = vec4(lessThan(b1,0.0))*2.0 - 1.0;
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;

  vec3 p0 = vec3(a0.xy,h.x);
  vec3 p1 = vec3(a0.zw,h.y);
  vec3 p2 = vec3(a1.xy,h.z);
  vec3 p3 = vec3(a1.zw,h.w);

//Normalise gradients
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

// Mix final noise value
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1),
                                dot(p2,x2), dot(p3,x3) ) );
  }


float fbm3d(vec3 x, const in int it) {
    float v = 0.0;
    float a = 0.5;
    vec3 shift = vec3(100);


    for (int i = 0; i < 32; ++i) {
        if(i<it) {
            v += a * snoise(x);
            x = x * 2.0 + shift;
            a *= 0.5;
        }
    }
    return v;
}

void main() {
    vec2 newUv = vUv;

    vec4 txtNoise1 = texture2D(uTxtCloudNoise, vec2(vUv.x + uTime * 0.0001, vUv.y - uTime * 0.00014)); // noise txt
    vec4 txtNoise2 = texture2D(uTxtCloudNoise, vec2(vUv.x - uTime * 0.00002, vUv.y + uTime * 0.000017 + 0.2)); // noise txt

    float noiseBig = fbm3d(vec3(vUv * uFac1, uTime * uTimeFactor1), 4)+ 1.0 * 0.5;
    newUv += noiseBig * uDisplStrenght1;

    float noiseSmall = snoise(vec3(newUv * uFac2, uTime * uTimeFactor2));

    newUv += noiseSmall * uDisplStrenght2;

    vec4 txtShape = texture2D(uTxtShape, newUv);

    float alpha = levels((txtNoise1 + txtNoise2) * 0.6, 0.2, 0.4, 0.7).r;
    alpha *= txtShape.r;

    gl_FragColor = vec4(vec3(0.95,0.95,0.95), alpha);
}
        `,
        transparent: true,
        uniforms:{
            uTime: {value: 0},
            uTxtShape:
                { value: new THREE.TextureLoader().load( "/texture/1.jpg",
                        (t) => {
                            t.wrapS = THREE.RepeatWrapping;
                            t.wrapT = THREE.RepeatWrapping
                        }) },
            uTxtCloudNoise:
                { value: new THREE.TextureLoader().load( "/texture/2.jpg",
                        (t) => {
                            t.wrapS = THREE.RepeatWrapping;
                            t.wrapT = THREE.RepeatWrapping
                        }) },
            uFac1: {value: 17.8},
            uFac2: {value: 2.7},
            uTimeFactor1: {value: 0.002},
            uTimeFactor2: {value: 0.0015},
            uDisplStrenght1: {value: 0.04},
            uDisplStrenght2: {value: 0.08},
        }
    })

    // const plane = new THREE.Plane(new THREE.Vector3(0,1,0),100)

    const plane = new THREE.Mesh(new THREE.PlaneGeometry(100,100,5,5),shader);

    plane.position.set(0,200,0);
    plane.rotation.x = -Math.PI / 2;
    console.log(plane)

    global.scene.add(plane)

    let distance = 8;


    Grid.material.uniforms.near.value = global.camera.near;
    Grid.material.uniforms.far.value = global.camera.far;
    function onUpdate(){
        if (!global.isComputeGrid) return

        let _controlTargetVect  = orbit.target;
        let _currentCameraPos = global.camera.position;
        const tempDist = _controlTargetVect.distanceToSquared(_currentCameraPos);
        distance = THREE.MathUtils.clamp(Math.sqrt(tempDist) / 2, 2, 10000);

        const logDistance = Math.log2(distance);
        const upperDistance = Math.pow(2, Math.floor(logDistance) + 1);
        const lowerDistance = Math.pow(2, Math.floor(logDistance));

        Grid.material.uniforms.fade.value = (distance - lowerDistance) / (upperDistance - lowerDistance);
        const level = -Math.floor(logDistance);

        Grid.material.uniforms.primaryScale.value = Math.pow(2, level + 1);

        Grid.material.uniforms.secondaryScale.value = Math.pow(2, level);
        Grid.material.uniforms.axisIntensity.value = 0.3 / Math.pow(2, level + 1);

    }
    // const rgbeLoader = new RGBELoader();
    //
    // rgbeLoader.load(
    //     '/sky.hdr',
    //     texture => {
    //         console.log(texture)
    //         const pmremGenerator = new THREE.PMREMGenerator( global.renderer );
    //         pmremGenerator.compileEquirectangularShader();
    //         const envMap = pmremGenerator.fromEquirectangular( texture ).texture;
    //         global.scene.background = envMap;
    //         global.scene.environment = envMap;
    //         texture.dispose();
    //         pmremGenerator.dispose();
    //     },
    //     undefined,
    //     error => {
    //         console.error( 'Error loading HDR texture', error );
    //     }
    // )

    //添加网格
    global.scene.add(Grid)
    //初始化为场景属性
    store.setSelectedObject3d(global.scene)

    //创建视图指示器渲染器对象
    const viewRenderer = new THREE.WebGLRenderer( { alpha: true, antialias: true } );
    viewRenderer.setPixelRatio( window.devicePixelRatio );
    viewRenderer.setSize(72,72)



    global.transformControl = transform.create(global.camera,global.renderer,orbit);

    global.scene.add( global.transformControl );

    //视图指示器交互 start
    let _view = new View()
    _view.create(global.camera, viewPositionDiv)
    let view = _view.getView()

    viewRenderer.domElement.addEventListener('mousemove',(event) => {
        event.stopPropagation();
        view.handleMouseMove( event );
    })

    viewRenderer.domElement.addEventListener('mouseout',(event) => {
        event.stopPropagation();
        view.handleMouseOut( event );
    })


    viewPositionDiv.addEventListener( 'mousedown', ( event ) => {
        event.stopPropagation();
        view.handleClick( event );
    });

    global.renderer.autoClear = false;
    //视图指示器交互 end

    global.renderer.setAnimationLoop(animate);

    function render(){
        global.renderer.clear();
        global.renderer.render(global.scene, global.camera);
        stats.update();
        view.render(viewRenderer)
    }

    function animate(){
        orbit.update()

        const delta = clock.getDelta();
        shader.uniforms.uTime.value += 1
        onUpdate()
        if (view.animating){
            view.update(delta)
        }
        render();
    }

    window.addEventListener("resize", () => {
        width = box?.offsetWidth as number;
        height = box?.offsetHeight as number;
        global.renderer.setSize(width,height);
        global.camera.aspect = width / height
        global.camera.updateProjectionMatrix();
        global.renderer.render( global.scene, global.camera );
    })

    box?.appendChild(global.renderer?.domElement);
    viewPositionDiv?.appendChild(viewRenderer?.domElement);
    box?.appendChild(stats?.domElement);
}

export default run;