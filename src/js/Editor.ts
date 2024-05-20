import * as THREE from "three";
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import Stats from "three/examples/jsm/libs/stats.module.js"
import { CSM } from "three/examples/jsm/csm/CSM.js"
import { CSMHelper } from "three/examples/jsm/csm/CSMHelper";

import { ImprovedNoise } from 'three/examples/jsm/math/ImprovedNoise.js'
//系统
import renderer from '@/three/methods/renderer'
import scene from '@/three/methods/scene'
import camera from '@/three/methods/camera.ts'
import transform from '@/three/methods/transform.ts'
import view from "@/three/methods/view.ts";
import hemisphereLight from '@/three/methods/hemisphereLight.ts'
import ambientLight from '@/three/methods/ambientLight.ts'
import viewRenderer from '@/three/methods/viewRenderer.ts'

//自定义的类
import { InfiniteGridHelper } from '@/three/methods/InfiniteGridHelper.js'
import { SkyAndSun } from '@/three/methods/SkyAndSun.js'
import {DRACOLoader} from "three/examples/jsm/loaders/DRACOLoader";

class Editor{
    container:HTMLElement
    viewContainer:HTMLElement
    renderer:THREE.WebGLRenderer
    scene:THREE.Scene
    camera:THREE.PerspectiveCamera
    orbitControl:OrbitControls
    hemisphereLight:THREE.HemisphereLight
    ambientLight: THREE.AmbientLight
    clock:THREE.Clock
    viewRenderer:THREE.WebGLRenderer
    stats:Stats
    view:any
    transform:any
    infiniteGridHelper:any
    csm:any
    skyAndSun:any
    constructor(container,viewContainer) {
        this.container = container
        this.viewContainer = viewContainer
        this.renderer = renderer();
        this.scene = scene();
        this.camera = camera(container.offsetWidth,container.offsetHeight)

        this.orbitControl = new OrbitControls(this.camera, this.renderer.domElement)

        this.transform = transform(this.renderer,this.camera,this.orbitControl)
        this.infiniteGridHelper = new InfiniteGridHelper()
        this.viewRenderer = viewRenderer()
        this.view = view(this.viewRenderer,this.camera,viewContainer)
        this.stats = new Stats()
        this.hemisphereLight = hemisphereLight()
        this.ambientLight = ambientLight()

        const vertexShader = /* glsl */ `
					in vec3 position;

					uniform mat4 modelMatrix;
					uniform mat4 modelViewMatrix;
					uniform mat4 projectionMatrix;
					uniform vec3 cameraPos;

					out vec3 vOrigin;
					out vec3 vDirection;

					void main() {
						vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );

						vOrigin = vec3( inverse( modelMatrix ) * vec4( cameraPos, 1.0 ) ).xyz;
						// vOrigin=vec3(1.0,1.0,0.0);
						vDirection = position - vOrigin;

						gl_Position = projectionMatrix * mvPosition;
					}
				`;

        const fragmentShader = /* glsl */ `
					precision highp float;
					precision highp sampler2D;

					const float _NoiseFreq = 2.0;
					const float _NoiseAmp = 1.0;
					// const vec3 _NoiseAnim = vec3(0., -1., 0.);
					uniform vec3 _NoiseAnim;
					// const int _VolumeSteps=128;
					uniform int _VolumeSteps;
					const float _Density=0.2;
					const float _StepSize=.02;
					const float _SphereRadius=1.0;

					uniform mat4 modelViewMatrix;
					uniform mat4 projectionMatrix;
					uniform float time_lxs;
					uniform float texture_bias;

					in vec3 vOrigin;
					in vec3 vDirection;

					out vec4 color;

					float hash(float h) {
						return fract(sin(h) * 43758.5453123);
					}

					float noise(vec3 x) {
						vec3 p = floor(x);
						vec3 f = fract(x);
						f = f * f * (3.0 - 2.0 * f);

						float n = p.x + p.y * 157.0 + 113.0 * p.z;
						return mix(
								mix(mix(hash(n + 0.0), hash(n + 1.0), f.x),
										mix(hash(n + 157.0), hash(n + 158.0), f.x), f.y),
								mix(mix(hash(n + 113.0), hash(n + 114.0), f.x),
										mix(hash(n + 270.0), hash(n + 271.0), f.x), f.y), f.z);
					}
					float hash31(vec3 p3)
					{
						p3  = fract(p3 * vec3(.1031,.11369,.13787));
					    p3 += dot(p3, p3.yzx + 19.19);
					    return fract((p3.x + p3.y) * p3.z);
					}
					//the "fade" function defines the value used to blend values
					//from each corner of the unit cube
					//The "Improving Noise" paper updates
					//this from 3t^2-2t^3 to 6t^5-15t^4+10t^3
					float fade(float t)
					{
					#ifdef OLD_PERLIN
					    return t * t * (3.0-2.0*t);
					#else
					    return  t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
					#endif
					}

					//original perlin noise calculates gradient functions randomly, whereas "improved" perlin
					//selects randomly from a fixed array of vectors.
					vec3 grad(vec3 p)
					{
					#ifdef OLD_PERLIN
					    return -1.0 + 2.0 *vec3(hash31(p.xyz), hash31(p.yxy), hash31(p.zyx));
					#else
					    float r = hash31(p)*16.0;
					    int ri = int(r);

					    vec3 grads[16];

					    grads[0] = vec3(1.0, 1.0, 0.0);
					    grads[1] = vec3(-1.0, 1.0, 0.0);
					    grads[2] = vec3(1.0, -1.0, 0.0);
					    grads[3] = vec3(-1.0, -1.0, 0.0);

					    grads[4] = vec3(1.0, 0.0, 1.0);
					    grads[5] = vec3(-1.0, 0.0, 1.0);
					    grads[6] = vec3(1.0, 0.0, -1.0);
					    grads[7] = vec3(-1.0, 0.0, 1.0);

					    grads[8] = vec3(0.0, 1.0, 1.0);
					    grads[9] = vec3(0.0, -1.0, 1.0);
					    grads[10] = vec3(0.0, 1.0, -1.0);
					    grads[11] = vec3(0.0, -1.0, -1.0);

					    //pad array to 16 to avoid the cost of dividing by 12
					    grads[12] = vec3(1.0, 1.0, 0.0);
					    grads[13] = vec3(-1.0, 1.0, 0.0);
					    grads[14] = vec3(0.0, -1.0, 1.0);
					    grads[15] = vec3(0.0, -1.0, -1.0);

					    return grads[ri%16];
					#endif
					}

					float perlin3d(vec3 p)
					{
					    //floorP is used to generate the gradient vectors for the 4 corners of the unit cube
					    //that surround point p. Since we already need floorP, it's easier to get fractP
					    //via subtraction than a fract()
					    vec3 floorP = floor(p);
					    vec3 fractP = p - floorP;

					    //calculate distance vectors from the input coordinate to the 4 corners of the unit cube
					    //these are used to weight the contributions from each corner's gradient vector

					    // "near" corners (z == 0)
					    vec3 ntopLeft = fractP - vec3(0.0, 1.0, 0.0);
					    vec3 ntopRight = fractP - vec3(1.0,1.0, 0.0);
					    vec3 nbottomLeft = fractP;
					    vec3 nbottomRight = fractP - vec3(1.0,0.0, 0.0);

					    // "far" corners (z > 0)
					    vec3 ftopLeft = fractP - vec3(0.0, 1.0, 1.0);
					    vec3 ftopRight = fractP - vec3(1.0,1.0, 1.0);
					    vec3 fbottomLeft = fractP - vec3(0.0,0.0,1.0);
					    vec3 fbottomRight = fractP - vec3(1.0,0.0, 1.0);

					    //determine gradient vectors for each corner of the cube
					    //must be uniform for all sample points within the same "tile" of the noise plane.
					    //(so (2.4,1.2)'s gradient vectors will be the same as (2.7,1.6)'s)
					    vec3 ntopLeftGrad = grad(floorP + vec3(0.0, 1.0, 0.0));
					    vec3 ntopRightGrad = grad(floorP + vec3(1.0, 1.0, 0.0));
					    vec3 nbottomLeftGrad = grad(floorP);
					    vec3 nbottomRightGrad = grad(floorP + vec3(1.0, 0.0, 0.0));

					    vec3 ftopLeftGrad = grad(floorP + vec3(0.0, 1.0, 1.0));
					    vec3 ftopRightGrad = grad(floorP + vec3(1.0, 1.0, 1.0));
					    vec3 fbottomLeftGrad = grad(floorP + vec3(0.0, 0.0, 1.0));
					    vec3 fbottomRightGrad = grad(floorP + vec3(1.0, 0.0, 1.0));

					    float ng1 = dot(ntopLeft, ntopLeftGrad);
					    float ng2 = dot(ntopRight, ntopRightGrad);
					    float ng3 = dot(nbottomLeft, nbottomLeftGrad);
					    float ng4 = dot(nbottomRight, nbottomRightGrad);

					    float fg1 = dot(ftopLeft, ftopLeftGrad);
					    float fg2 = dot(ftopRight, ftopRightGrad);
					    float fg3 = dot(fbottomLeft, fbottomLeftGrad);
					    float fg4 = dot(fbottomRight, fbottomRightGrad);

					    //mix 2 bottom influences together, left to right, according to fade(fractP.x)
					    //then blend them bottom to top according to fade(fractP.y)
					    float nmix = mix( mix(ng3,ng4,fade(fractP.x)), mix(ng1,ng2,fade(fractP.x)), fade(fractP.y) );
					    float fmix = mix( mix(fg3,fg4,fade(fractP.x)), mix(fg1,fg2,fade(fractP.x)), fade(fractP.y) );
					    return mix(nmix, fmix, fade(fractP.z));
					}
					float fbm( vec3 p )
					{
					    float f = 0.0;
					    float amp = 0.5;
					    for(int i=0; i<4; i++)
					    {
					        // f += abs(noise(p)) * amp;
					        f += noise(p) * amp;
					        p *= 2.03;
					        amp *= 0.5;
						}
					    return f;
					}

					float Noise3D(in vec3 p3) {
						p3  = fract(p3 * 0.1031);
					    p3 += dot(p3, p3.yzx + 33.33);
					    return fract((p3.x + p3.y) * p3.z);
					}

					float SmoothNoise3D(in vec3 p) {
					    vec3 cell = floor(p);
					    vec3 local = fract(p);
					    local *= local * (3.0 - 2.0 * local);

					    float ldb = Noise3D(cell);                       // Left, Down, Back
					    float rdb = Noise3D(cell + vec3(1.0, 0.0, 0.0)); // Right, Down, Back
					    float ldf = Noise3D(cell + vec3(0.0, 0.0, 1.0)); // Left, Down, Front
					    float rdf = Noise3D(cell + vec3(1.0, 0.0, 1.0)); // Right, Down, Front
					    float lub = Noise3D(cell + vec3(0.0, 1.0, 0.0)); // Left, Up, Back
					    float rub = Noise3D(cell + vec3(1.0, 1.0, 0.0)); // Right, Up, Back
					    float luf = Noise3D(cell + vec3(0.0, 1.0, 1.0)); // Left, Up, Front
					    float ruf = Noise3D(cell + vec3(1.0, 1.0, 1.0)); // Right, Up, Front

					    return mix(mix(mix(ldb, rdb, local.x),
					                   mix(ldf, rdf, local.x),
					                   local.z),

					               mix(mix(lub, rub, local.x),
					                   mix(luf, ruf, local.x),
					                   local.z),

					               local.y);
					}

					float FractalNoise3D(in vec3 p, in float scale, in float octaves) {
					    float value = 0.0;
					    float nscale = 1.0;
					    float tscale = 0.0;

					    for (float octave=0.0; octave < octaves; octave++) {
					        value += perlin3d(p * pow(2.0, octave) * scale) * nscale;
					        tscale += nscale;
					        nscale *= 0.5;
					    }

					    return value / tscale;
					}

					float distanceFunc(vec3 p)
					{

						// distance to sphere
					    float d = length(p);//-_SphereRadius;
						// offset distance with noise
						d += FractalNoise3D(p*_NoiseFreq + _NoiseAnim*time_lxs,2.,4.) * _NoiseAmp;
						// d+=fbm(p*_NoiseFreq + _NoiseAnim*time_lxs)*_NoiseAmp;
						// d+=SmoothNoise3D(p);

						return d;
					}
					// shade a point based on distance
					vec4 shade(float d)
					{
						// return vec4(d,d,d,1.);
						// cloud
					    // if (d >= 0.0 && d < 0.2) return (mix(vec4(3, 3, 3, 1), vec4(1, 1, 1, 0.8), d / 0.2));
						// if (d >= 0.2 && d < 0.4) return (mix(vec4(1, 1, 1, 0.8), vec4(1, 1, 1, 0.6), (d - 0.2) / 0.2));
						// if (d >= 0.4 && d < 0.6) return (mix(vec4(1, 1, 1, 0.6), vec4(1., 1, 1, 0.4), (d - 0.4) / 0.2));
					    // if (d >= 0.6 && d < 0.8) return (mix(vec4(1, 1, 1, 0.4), vec4(1, 1, 1, 0.2), (d - 0.6) / 0.2));
					    // // if (d >= 0.8 && d < 1.0) return (mix(vec4(0, .0, 0, .2), vec4(0, .6, 1, 0), (d - 0.8) / 0.2));


    					if (d >= 0.0 && d < 0.2) return (mix(vec4(3, 3, 3, 1), vec4(1, 1, 0, 1), d / 0.2));
						if (d >= 0.2 && d < 0.4) return (mix(vec4(1, 1, 0, 1), vec4(1, 0, 0, 1), (d - 0.2) / 0.2));
						if (d >= 0.4 && d < 0.6) return (mix(vec4(1, 0, 0, 1), vec4(0, 0, 0, 0), (d - 0.4) / 0.2));
    					// if (d >= 0.6 && d < 0.8) return (mix(vec4(0, 0, 0, 0), vec4(0, .5, 1, 0.2), (d - 0.6) / 0.2));
    					// if (d >= 0.8 && d < 1.0) return (mix(vec4(0, .5, 1, .2), vec4(0, 0, 0, 0), (d - 0.8) / 0.2));


					    return vec4(0.0, 0.0, 0.0, 0.0);
					}

					vec4 volumeFunc(vec3 p)
					{
						float d=distanceFunc(p);
						return shade(d-.2);
					}
					vec2 hitBox( vec3 orig, vec3 dir ) {
						const vec3 box_min = vec3( - 1. );
						const vec3 box_max = vec3( 1. );
						vec3 inv_dir = 1.0 / dir;
						vec3 tmin_tmp = ( box_min - orig ) * inv_dir;
						vec3 tmax_tmp = ( box_max - orig ) * inv_dir;
						vec3 tmin = min( tmin_tmp, tmax_tmp );
						vec3 tmax = max( tmin_tmp, tmax_tmp );
						float t0 = max( tmin.x, max( tmin.y, tmin.z ) );
						float t1 = min( tmax.x, min( tmax.y, tmax.z ) );
						return vec2( t0, t1 );
					}

					vec2 hitSphere(vec3 origin,vec3 dir){
						float b=dot(dir,origin);
						float c=dot(origin,origin)-_SphereRadius*_SphereRadius;

						float t0=-b-sqrt(b*b-c);
						float t1=-b+sqrt(b*b-c);
						t0=max(t0,0.);
						return vec2(t0,t1);
					}

					vec4 rayMarch(vec3 rayOrigin,vec3 rayStep,out vec3 pos)
					{
						vec4 sum=vec4(0.,0.,0.,0.);
						pos=rayOrigin;
						for(int i=0;i<_VolumeSteps;i++)
						{
							vec4 col=volumeFunc(pos);
							col.a*=_Density;
							col.rgb*=col.a;
							sum=sum+col*(1.0-sum.a);
							pos+=rayStep;
						}
						return sum;
					}

					void main(){
						vec3 rayDir = normalize( vDirection );

						vec2 bounds=hitSphere(vOrigin,rayDir);
						if(bounds.y<0.) discard;

						vec3 hitPos;
						//射线第一次进入球的位置
						vec3 p=vOrigin+bounds.x*rayDir;

						vec4 col=rayMarch(p,rayDir*_StepSize,hitPos);
						color = col;

						if ( color.a == 0.0 ) discard;

					}
				`;
        const boxSize = 1;
        this.geometry = new THREE.SphereGeometry(boxSize, 16, 16);
        this.material = new THREE.RawShaderMaterial({
            glslVersion: THREE.GLSL3,
            uniforms: {
                cameraPos: { value: new THREE.Vector3() },
                time_lxs: { value: 0 },
                _NoiseAnim: { value: new THREE.Vector3(0,-1,0) },
                _VolumeSteps:{value:128}
            },
            vertexShader,
            fragmentShader,
            side: THREE.BackSide,
            transparent: true,
        });

        this.mesh = new THREE.Mesh(this.geometry, this.material);
        this.scene.add(this.mesh);

        // this.mesh.position.y = 10;
        //级联阴影
        // this.skyAndSun = new SkyAndSun(this.scene,this.renderer)
        // console.log(this.skyAndSun.sun)
        // this.csm = new CSM({
        //     fade: true,
        //     cascades: 4,
        //     shadowMapSize: 4096,
        //     lightFar:5000,
        //     far: 5000,
        //     // maxFar:this.camera.far,
        //     lightDirection: new THREE.Vector3(-this.skyAndSun.sun.x,-this.skyAndSun.sun.y,-this.skyAndSun.sun.z).normalize(),
        //     lightIntensity:3,
        //     camera: this.camera,
        //     parent: this.scene,
        //     // shadowBias:-0.001
        // });
        //
        // console.log(this.csm)

        this.clock = new THREE.Clock();
    }

    init(){

        this.scene.add(this.transform)

        this.renderer.setSize(this.container.offsetWidth,this.container.offsetHeight)



        // this.scene.add(this.ambientLight)
        //
        // this.scene.add(this.hemisphereLight)

        this.infiniteGridHelper.setGridScale(this.camera,this.orbitControl)
        this.infiniteGridHelper.setOrientation('XZ')
        this.scene.add(this.infiniteGridHelper)

        this.mesh.position.y = 1
        this.scene.add(this.mesh)

        this.orbitControl.addEventListener("change", ()=>{
            // global.timeRender();
            this.infiniteGridHelper.setGridScale(this.camera,this.orbitControl)
        })

        this.renderer.setAnimationLoop(this.animate.bind(this))

        window.addEventListener("resize", () => {
            let width = this.container?.offsetWidth as number;
            let height = this.container?.offsetHeight as number;

            this.camera.aspect = width / height
            this.camera.updateProjectionMatrix();
            // this.csm.updateFrustums();
            this.renderer.setSize(width,height);
            // global.timeRender();
            // this.csm.updateFrustrums();
        })
        this.container?.appendChild(this.renderer?.domElement);
        this.viewContainer?.appendChild(this.viewRenderer?.domElement);
        this.container?.appendChild(this.stats?.domElement);
    }

    load(){
        console.log(this.csm)
        const loader = new GLTFLoader();
        const dracoLoader = new DRACOLoader();
        dracoLoader.setDecoderPath( './draco/' );
        loader.setDRACOLoader(dracoLoader);
        loader.load('../../public/LittlestTokyo.glb',(gltf:any) => {
            const model = gltf.scene;
            gltf.scene.traverse((obj) =>{

                if (obj.isMesh) {

                    // console.log(obj.material)
                    this.csm.setupMaterial( obj.material );
                    obj.castShadow = true
                    obj.receiveShadow = true
                }
            })
            model.position.set( 0, 2, 0 );
            model.scale.set( 0.01, 0.01, 0.01 );
            this.scene.add( model );
        })
    }


    animate(){
        // if (renderEnabled){

        this.orbitControl.update()
        const delta = this.clock.getDelta();
        if (this.view.animating){
            this.view.update(delta)
        }

        this.mesh.material.uniforms.cameraPos.value.copy( this.camera.position );
        this.material.uniforms.time_lxs.value = performance.now() / 3500;
        // this.camera.matrix
        // this.csm.update()

        this.render();

        // this.csm.update()
        // }
    }

    render(){

        this.renderer.clear();
        this.renderer.render(this.scene, this.camera);

        this.stats.update();
        this.view.render(this.viewRenderer)

    }
}

export default Editor