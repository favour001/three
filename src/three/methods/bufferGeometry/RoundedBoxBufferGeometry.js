import * as THREE from 'three';
let pi2 = Math.PI / 2
class RoundedBoxBufferGeometry extends THREE.BufferGeometry {
    constructor(width=1, height=1, depth=1, widthSegments=1, heightSegments=1, depthSegments=1, cornerRadius=0, cornerSegments=4) {
        super(),
            this.type = "BoxGeometry";
        const m = this;
        widthSegments = Math.floor(widthSegments),
        heightSegments = Math.floor(heightSegments),
        depthSegments = Math.floor(depthSegments),
        cornerSegments = Math.floor(cornerSegments),
        cornerRadius = Math.min(cornerRadius, width / 2, height / 2, depth / 2);
        const p = []
            , h = []
            , f = []
            , g = [];
        let y = 0 , x = 0;
            S("z", "y", "x", -1, -1, depth, height, width, depthSegments, heightSegments, 0),
            S("z", "y", "x", 1, -1, depth, height, -width, depthSegments, heightSegments, 1),
            S("x", "z", "y", 1, 1, width, depth, height, widthSegments, depthSegments, 2),
            S("x", "z", "y", 1, -1, width, depth, -height, widthSegments, depthSegments, 3),
            S("x", "y", "z", 1, -1, width, height, depth, widthSegments, heightSegments, 4),
            S("x", "y", "z", -1, -1, width, height, -depth, widthSegments, heightSegments, 5),
        cornerRadius > 0 && (v("z", "y", "x", -1, -1, 1, depth, height, width, depthSegments, 0),
            v("z", "y", "x", 1, -1, -1, depth, height, width, depthSegments, 1),
            v("z", "y", "x", -1, 1, -1, depth, height, width, depthSegments, 1),
            v("z", "y", "x", 1, 1, 1, depth, height, width, depthSegments, 0),
            v("x", "y", "z", -1, -1, -1, width, height, depth, widthSegments, 0),
            v("x", "y", "z", 1, -1, 1, width, height, depth, widthSegments, 1),
            v("x", "y", "z", -1, 1, 1, width, height, depth, widthSegments, 0),
            v("x", "y", "z", 1, 1, -1, width, height, depth, widthSegments, 1),
            v("y", "x", "z", -1, -1, 1, height, width, depth, heightSegments, 0),
            v("y", "x", "z", 1, -1, -1, height, width, depth, heightSegments, 1),
            v("y", "x", "z", 1, 1, 1, height, width, depth, heightSegments, 1),
            v("y", "x", "z", -1, 1, -1, height, width, depth, heightSegments, 0),
            E(1, 1, 1),
            E(-1, 1, 1),
            E(1, -1, 1),
            E(-1, -1, 1),
            E(1, 1, -1),
            E(-1, 1, -1),
            E(1, -1, -1),
            E(-1, -1, -1)),
            this.setIndex(p),
            this.setAttribute("position", new THREE.Float32BufferAttribute(h,3)),
            this.setAttribute("normal", new THREE.Float32BufferAttribute(f,3)),
            this.setAttribute("uv", new THREE.Float32BufferAttribute(g,2));
        function S(C, T, M, N, I, V, U, P, F, $, Z) {
            const X = (V - 2 * cornerRadius) / F
                , q = (U - 2 * cornerRadius) / $
                , ee = V / 2 - cornerRadius
                , Q = U / 2 - cornerRadius
                , K = P / 2
                , H = F + 1
                , se = $ + 1;
            let Ae = 0
                , te = 0;
            const D = new THREE.Vector3();
            for (let _ = 0; _ < se; _++) {
                const R = _ * q - Q;
                for (let L = 0; L < H; L++) {
                    const W = L * X - ee;
                    D[C] = W * N,
                        D[T] = R * I,
                        D[M] = K,
                        h.push(D.x, D.y, D.z),
                        D[C] = 0,
                        D[T] = 0,
                        D[M] = P > 0 ? 1 : -1,
                        f.push(D.x, D.y, D.z),
                        g.push(L / F),
                        g.push(1 - _ / $),
                        Ae += 1
                }
            }
            for (let _ = 0; _ < $; _++)
                for (let R = 0; R < F; R++) {
                    const L = y + R + H * _
                        , W = y + R + H * (_ + 1)
                        , J = y + (R + 1) + H * (_ + 1)
                        , Y = y + (R + 1) + H * _;
                    p.push(L, W, Y),
                        p.push(W, J, Y),
                        te += 6
                }
            m.addGroup(x, te, Z),
                x += te,
                y += Ae
        }
        function v(C, T, M, N, I, V, U, P, F, $, Z) {
            const X = (U - 2 * cornerRadius) / $
                , q = U / 2 - cornerRadius
                , ee = P / 2 - cornerRadius
                , Q = F / 2
                , K = $ + 1;
            let H = 0
                , se = 0;
            const Ae = new THREE.Vector3()
                , te = new THREE.Vector3();
            for (let D = 0; D < cornerSegments + 1; D++) {
                const _ = D / cornerSegments * pi2
                    , R = Math.sin(_) * cornerRadius
                    , L = (1 - Math.cos(_)) * cornerRadius
                    , W = Math.sin(_)
                    , J = Math.cos(_);
                Ae[T] = (ee + R) * I,
                    Ae[M] = (Q - L) * V,
                    te[C] = 0,
                    te[T] = W * Math.sign(Ae[T]),
                    te[M] = J * Math.sign(Ae[M]);
                for (let Y = 0; Y < K; Y++) {
                    const z = Y * X - q;
                    Ae[C] = z * N,
                        h.push(Ae.x, Ae.y, Ae.z),
                        f.push(te.x, te.y, te.z),
                        g.push(Y / $),
                        g.push(0),
                        H += 1
                }
            }
            for (let D = 0; D < cornerSegments; D++)
                for (let _ = 0; _ < $; _++) {
                    const R = y + _ + K * D
                        , L = y + _ + K * (D + 1)
                        , W = y + (_ + 1) + K * (D + 1)
                        , J = y + (_ + 1) + K * D;
                    p.push(R, L, J),
                        p.push(L, W, J),
                        se += 6
                }
            m.addGroup(x, se, Z),
                x += se,
                y += H
        }
        function E(C, T, M) {
            const N = new THREE.Vector3()
                , I = new THREE.Vector3(width / 2,height / 2,depth / 2);
            I.subScalar(cornerRadius);
            const V = []
                , U = C * T * M > 0 ? (F,$,Z)=>p.push(F, $, Z) : (F,$,Z)=>p.push(F, Z, $);
            for (let F = 0; F <= cornerSegments; F++) {
                const $ = []
                    , Z = pi2 * (1 - F / cornerSegments)
                    , X = Math.cos(Z)
                    , q = Math.sin(Z);
                let ee = 0;
                for (let Q = 0; Q <= F; Q++) {
                    const K = Math.cos(ee)
                        , H = Math.sin(ee);
                    N.x = X * K,
                        N.y = q,
                        N.z = X * H;
                    const se = I.clone().addScaledVector(N, cornerRadius);
                    h.push(C * se.x, T * se.y, M * se.z),
                        f.push(C * N.x, T * N.y, M * N.z),
                        g.push(0, 0),
                        $.push(y++),
                        ee += pi2 / F
                }
                V.push($)
            }
            const P = V.length - 1;
            for (let F = 0; F < P; F++) {
                const $ = V[F]
                    , Z = V[F + 1]
                    , X = $.length - 1;
                U($[0], Z[1], Z[0]);
                for (let q = 1; q <= X; q++)
                    U($[q - 1], $[q], Z[q]),
                        U($[q], Z[q + 1], Z[q])
            }
        }
    }
}

export {RoundedBoxBufferGeometry};