// Author: Fyrestar https://mevedia.com (https://github.com/Fyrestar/THREE.InfiniteGridHelper)
import * as THREE from 'three';
class InfiniteGridHelper1 extends THREE.Mesh {

    constructor ( near, far, primaryScale, secondaryScale, gridIntensity, axisIntensity, fade ) {

        near = near || 0.01
        far = far || 1000.0
        primaryScale = primaryScale || 10.0
        secondaryScale = secondaryScale || 1.0
        gridIntensity = gridIntensity || 0.2
        axisIntensity = axisIntensity || 0.1
        fade = fade || 0.0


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
        ] );

        // itemSize = 3 因为每个顶点都是一个三元组。
        geometry.setAttribute( 'position', new THREE.BufferAttribute( vertices, 3 ) );
        const material = new THREE.ShaderMaterial( {

            side: THREE.DoubleSide,
            uniforms: {
                near: {
                    value: near
                },
                far: {
                    value: far
                },
                primaryScale:{
                    value: primaryScale
                },
                secondaryScale:{
                    value: secondaryScale
                },
                gridIntensity:{
                    value: gridIntensity
                },
                axisIntensity:{
                    value: axisIntensity
                },
                fade:{
                    value: fade
                }
            },
            transparent: true,
            vertexShader: `
                varying vec3 nearPoint;
                varying vec3 farPoint;
      
                varying mat4 fragView;
                varying mat4 fragProj;
               
                
                
                vec3 UnprojectPoint(float x, float y, float z, mat4 view, mat4 projection) {
                    mat4 viewInv = inverse(view);
                    mat4 projInv = inverse(projection);
                    vec4 unprojectedPoint =  viewInv * projInv * vec4(x, y, z, 1.0);
                    return unprojectedPoint.xyz / unprojectedPoint.w;
                }
                
                void main()
                {
                    nearPoint = UnprojectPoint(position.x, position.y, -1.0, modelViewMatrix, projectionMatrix).xyz; // unprojecting on the near plane
                    farPoint = UnprojectPoint(position.x, position.y, 1.0, modelViewMatrix, projectionMatrix).xyz; // unprojecting on the far plane
                    fragView = modelViewMatrix;
                    fragProj = projectionMatrix;
                    gl_Position = vec4(position, 1.0);
                }
           `,


            fragmentShader: `
                varying vec3 nearPoint;
                varying vec3 farPoint;

                varying mat4 fragView;
                varying mat4 fragProj;

                uniform float near;
                uniform float far;
                uniform float primaryScale;
                uniform float secondaryScale;
                uniform float gridIntensity;
                uniform float axisIntensity;
                uniform float fade;
                
                vec4 grid(vec3 fragPos3D, float scale, float fade) {
                    vec2 coord = fragPos3D.xz * scale;
                    vec2 derivative = fwidth(coord);
                    vec2 grid = abs(fract(coord - 0.5) - 0.5) / derivative;
                    float line = min(grid.x, grid.y);
                    float minimumz = min(derivative.y, 1.0);
                    float minimumx = min(derivative.x, 1.0);
                    vec4 color = vec4(gridIntensity, gridIntensity, gridIntensity, fade * (1.0 - min(line, 1.0)));
                    // z-axis
                    if (fragPos3D.x > -axisIntensity * minimumx && fragPos3D.x < axisIntensity * minimumx)
                        color.z = 1.0;
                    // x-axis or y-axis
                      if(fragPos3D.z > -axisIntensity * minimumz && fragPos3D.z < axisIntensity * minimumz)
                        color.x = 1.0;
                    return color;
                }
                
                
                float computeDepth(vec3 pos) {
                    vec4 clip_space_pos = fragProj * viewMatrix * vec4(pos.xyz, 1.0);
                    return (clip_space_pos.z / clip_space_pos.w) * 0.5 + 0.5;
                }
                
                float computeLinearDepth(vec3 pos) {
                    vec4 clip_space_pos = fragProj * viewMatrix * vec4(pos.xyz, 1.0);
                    float clip_space_depth = clip_space_pos.z / clip_space_pos.w; // put back between -1 and 1
                    float linearDepth = (2.0 * near * far) / (far + near - clip_space_depth * (far - near)); // get linear value between 0.01 and 100
                    return linearDepth / far; // normalize
                }
                
                void main(){
                    float t = -nearPoint.y / (farPoint.y - nearPoint.y);
                    vec3 fragPos3D = nearPoint + t * (farPoint - nearPoint);
               
                    float linearDepth = computeLinearDepth(fragPos3D);
                    float fading = max(0.0, (0.5 - linearDepth));
                    
                    gl_FragDepth = computeDepth(fragPos3D);
                
                    // adding multiple resolution for the grid
                    // gl_FragColor = (grid(fragPos3D, secondaryScale) + grid(fragPos3D, secondaryScale))* float(t > 0.0);
                    gl_FragColor = (grid(fragPos3D, primaryScale, 1.0 - fade) + grid(fragPos3D, secondaryScale, fade)) * float(t > 0.0);
                    gl_FragColor.a *= fading;
                    
                }
                
             

       `,

            extensions: {
                derivatives: true
            }

        } );

        super( geometry, material );

        this.frustumCulled = false;

    }

}

export { InfiniteGridHelper1 };