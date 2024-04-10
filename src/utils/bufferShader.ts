import * as THREE from 'three';
class BufferShader {
    scene = new THREE.Scene();
    readBuffer: THREE.WebGLRenderTarget;
    writeBuffer: THREE.WebGLRenderTarget;
    constructor (public renderer:THREE.WebGLRenderer,
                 public camera:THREE.Camera,
                 public fragment:string,
                 public uniforms:THREE.ShaderMaterial["uniforms"],
                 width?:number,
                 height?:number
    ) {
        this.readBuffer = new THREE.WebGLRenderTarget(width,height,{
            format:THREE.RGBAFormat,
            type: THREE.FloatType
        })
        this.writeBuffer = this.readBuffer.clone()
        this.createMesh()
    }

    swapBuffers(){
        const tmp = this.readBuffer;
        this.readBuffer = this.writeBuffer;
        this.writeBuffer = tmp
    }

    render(){
        this.renderer.setRenderTarget(this.writeBuffer);
        this.renderer.render(this.scene,this.camera);
        this.renderer.setRenderTarget(null);
        this.swapBuffers();
    }

    createMesh(){
        const geometry = new THREE.BufferGeometry();
        // 创建一个简单的矩形. 在这里我们左上和右下顶点被复制了两次。
        // 因为在两个三角面片里，这两个顶点都需要被用到。
        const vertices = new Float32Array( [
            1.0, 1.0,  0.0,
            -1.0, -1.0,  0.0,
            -1.0,  1.0,  0.0,

            -1.0,  -1.0,  0.0,
            1.0,  1.0,  0.0,
            1.0,  -1.0,  0.0
        ]);

        // itemSize = 3 因为每个顶点都是一个三元组。
        geometry.setAttribute( 'position', new THREE.BufferAttribute( vertices, 3 ) );
        this.scene.add(
            new THREE.Mesh(
                geometry,
                new THREE.ShaderMaterial({
                    fragmentShader: this.fragment,
                    vertexShader:`
                    
                    void main(){
                  
                        gl_Position = vec4(position,1.0);
                    }
                `,
                    uniforms:this.uniforms
                })
            )
        )
    }
}

export { BufferShader };