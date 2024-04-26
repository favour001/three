import * as THREE from 'three'
const h4 = 20 * Math.PI / 180
    , u4 = 2 * Math.PI / 180
    , Xp = new THREE.Vector3
    , Tg = new THREE.Vector3
    , p4 = new THREE.Raycaster
    , Nn = new THREE.Vector3
    ,_worldPosition = new THREE.Vector3
    , lF = {
        x: 0,
        y: 0
    }
    , cF = {
    XZ: new THREE.Vector3(0,1,0),
    XY: new THREE.Vector3(0,0,1),
    YZ: new THREE.Vector3(1,0,0)
}
    , vertexShader = `
    varying float fogDepth;
    uniform vec3 red;
    uniform vec3 green;
    uniform vec3 blue;
    uniform float mode;
    uniform vec2 offset;
    varying vec3 color;
    void main() {
        
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    
        fogDepth = -(modelViewMatrix * vec4(position, 1.0)).z;
    
        if (position.x == offset.x ) {
            color = mode == 10.0 ? green : blue;
        } else if (position.z == offset.y ) {
            color = mode == 8.0 ? green : red;
        } else {
            color = vec3(0.5);
        }
    }
`
    , fragmentShader = `
        varying float fogDepth;
        uniform float angleFadeFactor;
        uniform float opacityFactor;
        uniform float gridScale;
        varying vec3 color;
        void main() {
        
            float fogAmount = smoothstep(500.0*gridScale, 4500.0*gridScale, fogDepth);
            vec4 solidColor = vec4(color, angleFadeFactor * opacityFactor);
            vec4 fogColor = vec4(color, 0.0);
            gl_FragColor = mix(solidColor, fogColor, fogAmount);  
        
        }
`
    , majorGrid = new THREE.ShaderMaterial({
    vertexShader: vertexShader,
    fragmentShader: fragmentShader,
    uniforms: {
        angleFadeFactor: {
            value: 1
        },
        opacityFactor: {
            value: .6
        },
        gridScale: {
            value: 1
        },
        red: {
            value: new THREE.Color(16603997)
        },
        blue: {
            value: new THREE.Color(2857471)
        },
        green: {
            value: new THREE.Color(3728051)
        },
        mode: {
            value: 9
        },
        offset: {
            value: new THREE.Vector2
        }
    }
});
majorGrid.transparent = !0;
const minorGrid = new THREE.ShaderMaterial({
    vertexShader: vertexShader,
    fragmentShader: fragmentShader,
    uniforms: {
        angleFadeFactor: {
            value: 1
        },
        opacityFactor: {
            value: .4
        },
        gridScale: {
            value: 1
        },
        mode: {
            value: 9
        }
    }
});
minorGrid.transparent = !0;
class InfiniteGridHelper extends THREE.Object3D {
    constructor() {
        super()
            this.name = "GridHelper"
            this.unit = 100
            this.divisions = 1e3
            this.relativeUnit = 1
            this.majorGrid = new THREE.LineSegments(void 0,majorGrid)
            this.minorGrid = new THREE.LineSegments(void 0,minorGrid)
            this.raycastMesh = new THREE.Mesh(new THREE.PlaneGeometry(this.unit * this.divisions,this.unit * this.divisions)).rotateX(-Math.PI / 2);
            this.gridScale = 1
            this.raycastPlane = new THREE.Plane(new THREE.Vector3(0,1,0),0);
            this.raycastMesh.material.visible = !1;
            this.raycastMesh.material.side = 2;
            const e = this.unit * this.divisions / 2, n = [];
            for (let a = 0, o = -e; a <= this.divisions; a++, o += this.unit)
            a % 10 !== 0 && (n.push(-e, 0, o, e, 0, o),
                n.push(o, 0, -e, o, 0, e));
            this.minorGrid.geometry.setAttribute("position", new THREE.Float32BufferAttribute(n,3));
            const s = [];
            for (let a = 0, o = -e; a <= this.divisions / 10; a++,
                o += this.unit * 10)
                s.push(-e, 0, o, e, 0, o),
                    s.push(o, 0, -e, o, 0, e);
            this.majorGrid.geometry.setAttribute("position", new THREE.Float32BufferAttribute(s,3))
            this.add(this.minorGrid, this.majorGrid, this.raycastMesh)
    }
    // getCameraRelativeScale() {
    //     const {camera: e} = global
    //         , n = 'XZ';
    //     Xp.setFromMatrixPosition(e.matrixWorld);
    //     let s;
    //     n === "XZ" ? s = "y" : n === "XY" ? s = "z" : s = "x";
    //     const a = e.matrixWorld.elements;
    //     Tg.set(a[8], a[9], a[10]);
    //     const o = Xp.sub(Tg.multiplyScalar(e.targetOffset))
    //         , r = Math.abs(o[s]);
    //     return (e.targetOffset + 3 * r) / 1e3
    // }
    getRelativeUnit() {
        return this.relativeUnit
    }
    // getGridScaleRelativeToCamera() {
    //     return global.camera.isPerspectiveCamera ? this.getCameraRelativeScale() : 1 / global.camera.zoom
    // }
    setOrientation(e) {
        e !== "Off" && (e === "XZ" ? this.rotation.set(0, 0, 0) : e === "XY" ? this.rotation.set(Math.PI / 2, 0, 0) : e === "YZ" && this.rotation.set(0, 0, Math.PI / 2),
            this.raycastPlane.set(cF[e], 0))
    }
    setGridScale(camera,orbit) {
        const n = 'XZ';
        if (n === "Off")
            return;
        let s, a;
        n === "XZ" ? (s = 9,
            a = "y") : n === "XY" ? (s = 10,
            a = "z") : (s = 8,
            a = "x"),
            this.majorGrid.material.uniforms.mode.value = s;
        let o;
        camera.getWorldPosition(_worldPosition)
        let _controlTargetVect  = orbit.target;
        // let _currentCameraPos = camera.position;
        const tempDist = _worldPosition.distanceTo(_controlTargetVect);
        if (camera.isPerspectiveCamera) {
            Xp.setFromMatrixPosition(camera.matrixWorld),
                o = Math.min(1, Math.abs(Xp[a] / tempDist * 5));
            const c = camera.matrixWorld.elements;
            Tg.set(c[8], c[9], c[10]);
            const d = Xp.sub(Tg.multiplyScalar(tempDist))
                , u = Math.abs(d[a]);
            this.gridScale = (tempDist + 3 * u) / 1e3,
                this.majorGrid.material.uniforms.gridScale.value = this.gridScale,
                this.minorGrid.material.uniforms.gridScale.value = this.gridScale,
                d[a] = 0,
                Nn.copy(d)
        } else {
            const c = Math.abs(Math.PI / 2 - Math.acos(camera.matrixWorld.elements[s]));
            c < h4 ? o = Math.max(c - u4, 0) / (h4 - u4) : o = 1,
                this.gridScale = 1 / camera.zoom,
                this.majorGrid.material.uniforms.gridScale.value = 1 / 0,
                this.minorGrid.material.uniforms.gridScale.value = 1 / 0,
                p4.setFromCamera(lF, e),
                p4.ray.intersectPlane(this.raycastPlane, Nn)
        }
        this.majorGrid.material.uniforms.angleFadeFactor.value = o,
            this.minorGrid.material.uniforms.angleFadeFactor.value = o;
        const r = Math.log10(this.gridScale);
        this.scale.setScalar(10 ** Math.floor(r)),
            r >= 0 ? this.minorGrid.material.uniforms.opacityFactor.value = .4 * (1 - r % 1) : this.minorGrid.material.uniforms.opacityFactor.value = .4 * -(r % 1),
            Nn.divideScalar(this.scale.x);
        const l = this.unit * 10;
        Nn.x = Math.round(Nn.x / l) * l,
        Nn.y = Math.round(Nn.y / l) * l,
        Nn.z = Math.round(Nn.z / l) * l,
        n === "XZ" ? (this.majorGrid.material.uniforms.offset.value.set(-Nn.x, -Nn.z),
        this.position.set(Nn.x, 0, Nn.z).multiplyScalar(this.scale.x)) : n === "XY" ? (this.majorGrid.material.uniforms.offset.value.set(-Nn.x, -Nn.y),
        this.position.set(Nn.x, Nn.y, 0).multiplyScalar(this.scale.x)) : (this.majorGrid.material.uniforms.offset.value.set(-Nn.y, -Nn.z),
        this.position.set(0, Nn.y, Nn.z).multiplyScalar(this.scale.x)),
        this.minorGrid.material.uniforms.opacityFactor.value > .2 ? this.relativeUnit = this.divisions * this.scale.x / 10 : this.relativeUnit = this.divisions * this.scale.x,
        this.majorGrid.material.uniformsNeedUpdate = !0
        this.minorGrid.material.uniformsNeedUpdate = !0
    }
}

export { InfiniteGridHelper }