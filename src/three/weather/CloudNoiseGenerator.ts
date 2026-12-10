import {
    Data3DTexture,
    DataTexture,
    LinearFilter,
    RGBAFormat,
    RepeatWrapping,
    UnsignedByteType
} from 'three/webgpu';

export interface CloudNoiseTextures {
    baseShape3D: Data3DTexture;
    detailErosion3D: Data3DTexture;
    weatherAndCirrus2D: DataTexture;
}

// Deterministic fast PRNG (Mulberry32) so cloud formations are consistent across runs
function createSeededRandom(seed: number): () => number {
    let a = seed >>> 0;
    return () => {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function clamp01(v: number): number {
    return v < 0 ? 0 : v > 1 ? 1 : v;
}

function remap(value: number, oldMin: number, oldMax: number, newMin: number, newMax: number): number {
    const denom = oldMax - oldMin;
    if (Math.abs(denom) < 1e-6) return newMin;
    return newMin + ((value - oldMin) / denom) * (newMax - newMin);
}

function fade(t: number): number {
    return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
}

/**
 * Precomputes a power-of-two periodic 3D gradient grid for tileable Perlin noise.
 */
function buildPeriodicGradients3D(period: number, rand: () => number): Float32Array {
    const total = period * period * period;
    const grads = new Float32Array(total * 3);
    for (let i = 0; i < total; i++) {
        // Uniform random direction on unit sphere
        const z = rand() * 2 - 1;
        const theta = rand() * Math.PI * 2;
        const r = Math.sqrt(Math.max(0, 1 - z * z));
        grads[i * 3] = r * Math.cos(theta);
        grads[i * 3 + 1] = r * Math.sin(theta);
        grads[i * 3 + 2] = z;
    }
    return grads;
}

function samplePeriodicPerlin3D(
    u: number,
    v: number,
    w: number,
    period: number,
    grads: Float32Array
): number {
    const mask = period - 1;
    const px = u * period;
    const py = v * period;
    const pz = w * period;

    const ix = Math.floor(px);
    const iy = Math.floor(py);
    const iz = Math.floor(pz);

    const fx = px - ix;
    const fy = py - iy;
    const fz = pz - iz;

    const ux = fade(fx);
    const uy = fade(fy);
    const uz = fade(fz);

    const x0 = ix & mask;
    const x1 = (ix + 1) & mask;
    const y0 = iy & mask;
    const y1 = (iy + 1) & mask;
    const z0 = iz & mask;
    const z1 = (iz + 1) & mask;

    const dotGrid = (gx: number, gy: number, gz: number, dx: number, dy: number, dz: number): number => {
        const idx = ((gz * period + gy) * period + gx) * 3;
        return grads[idx] * dx + grads[idx + 1] * dy + grads[idx + 2] * dz;
    };

    const n000 = dotGrid(x0, y0, z0, fx, fy, fz);
    const n100 = dotGrid(x1, y0, z0, fx - 1, fy, fz);
    const n010 = dotGrid(x0, y1, z0, fx, fy - 1, fz);
    const n110 = dotGrid(x1, y1, z0, fx - 1, fy - 1, fz);

    const n001 = dotGrid(x0, y0, z1, fx, fy, fz - 1);
    const n101 = dotGrid(x1, y0, z1, fx - 1, fy, fz - 1);
    const n011 = dotGrid(x0, y1, z1, fx, fy - 1, fz - 1);
    const n111 = dotGrid(x1, y1, z1, fx - 1, fy - 1, fz - 1);

    const nx00 = lerp(n000, n100, ux);
    const nx10 = lerp(n010, n110, ux);
    const nx01 = lerp(n001, n101, ux);
    const nx11 = lerp(n011, n111, ux);

    const nxy0 = lerp(nx00, nx10, uy);
    const nxy1 = lerp(nx01, nx11, uy);

    return lerp(nxy0, nxy1, uz);
}

/**
 * Precomputes feature points inside each cell of a power-of-two 3D grid for tileable Worley noise.
 */
function buildPeriodicWorleyPoints3D(period: number, rand: () => number): Float32Array {
    const total = period * period * period;
    const pts = new Float32Array(total * 3);
    for (let i = 0; i < total; i++) {
        pts[i * 3] = rand();
        pts[i * 3 + 1] = rand();
        pts[i * 3 + 2] = rand();
    }
    return pts;
}

/**
 * Returns inverted Worley cellular noise in [0, 1] (1 at cell centers -> billowy cloud lobes).
 */
function sampleInvertedWorley3D(
    u: number,
    v: number,
    w: number,
    period: number,
    pts: Float32Array
): number {
    const mask = period - 1;
    const px = u * period;
    const py = v * period;
    const pz = w * period;

    const cx = Math.floor(px);
    const cy = Math.floor(py);
    const cz = Math.floor(pz);

    let minDistSq = 10.0;

    for (let dz = -1; dz <= 1; dz++) {
        const nz = cz + dz;
        const wz = nz & mask;
        for (let dy = -1; dy <= 1; dy++) {
            const ny = cy + dy;
            const wy = ny & mask;
            const baseZ = (wz * period + wy) * period;
            for (let dx = -1; dx <= 1; dx++) {
                const nx = cx + dx;
                const wx = nx & mask;
                const idx = (baseZ + wx) * 3;

                const fx = nx + pts[idx];
                const fy = ny + pts[idx + 1];
                const fz = nz + pts[idx + 2];

                const ddx = fx - px;
                const ddy = fy - py;
                const ddz = fz - pz;
                const d2 = ddx * ddx + ddy * ddy + ddz * ddz;
                if (d2 < minDistSq) {
                    minDistSq = d2;
                }
            }
        }
    }

    const dist = Math.sqrt(minDistSq);
    return clamp01(1.0 - dist);
}

/**
 * Generates all 3D & 2D procedural tileable cloud textures for WebGPU volumetric rendering.
 */
export function createCloudNoiseTextures(): CloudNoiseTextures {
    const rand = createSeededRandom(20261209);

    // 1. Base 3D Shape Volume (64^3 RGBA):
    //    R = Perlin-Worley cumulus base, G/B/A = 3 octaves of inverted Worley (periods 4, 8, 16)
    const baseSize = 64;
    const baseData = new Uint8Array(baseSize * baseSize * baseSize * 4);

    const pGrad4 = buildPeriodicGradients3D(4, rand);
    const pGrad8 = buildPeriodicGradients3D(8, rand);
    const pGrad16 = buildPeriodicGradients3D(16, rand);
    const pGrad32 = buildPeriodicGradients3D(32, rand);

    const wPts4 = buildPeriodicWorleyPoints3D(4, rand);
    const wPts8 = buildPeriodicWorleyPoints3D(8, rand);
    const wPts16 = buildPeriodicWorleyPoints3D(16, rand);

    let ptr = 0;
    for (let z = 0; z < baseSize; z++) {
        const w = (z + 0.5) / baseSize;
        for (let y = 0; y < baseSize; y++) {
            const v = (y + 0.5) / baseSize;
            for (let x = 0; x < baseSize; x++) {
                const u = (x + 0.5) / baseSize;

                // 4-octave periodic Perlin FBM mapped to [0, 1]
                const perlinFbm =
                    samplePeriodicPerlin3D(u, v, w, 4, pGrad4) * 0.52 +
                    samplePeriodicPerlin3D(u, v, w, 8, pGrad8) * 0.26 +
                    samplePeriodicPerlin3D(u, v, w, 16, pGrad16) * 0.14 +
                    samplePeriodicPerlin3D(u, v, w, 32, pGrad32) * 0.08;
                const perlin01 = clamp01(perlinFbm * 0.85 + 0.5);

                // 3-octave inverted Worley for cauliflower lobes
                const w0 = sampleInvertedWorley3D(u, v, w, 4, wPts4);
                const w1 = sampleInvertedWorley3D(u, v, w, 8, wPts8);
                const w2 = sampleInvertedWorley3D(u, v, w, 16, wPts16);
                const worleyFbm = w0 * 0.625 + w1 * 0.25 + w2 * 0.125;

                // Nubis Perlin-Worley dilation remap
                const perlinWorley = clamp01(remap(perlin01, -(1.0 - worleyFbm), 1.0, 0.0, 1.0));

                baseData[ptr++] = Math.round(perlinWorley * 255);
                baseData[ptr++] = Math.round(w0 * 255);
                baseData[ptr++] = Math.round(w1 * 255);
                baseData[ptr++] = Math.round(w2 * 255);
            }
        }
    }

    const baseShape3D = new Data3DTexture(baseData, baseSize, baseSize, baseSize);
    baseShape3D.format = RGBAFormat;
    baseShape3D.type = UnsignedByteType;
    baseShape3D.minFilter = LinearFilter;
    baseShape3D.magFilter = LinearFilter;
    baseShape3D.wrapS = RepeatWrapping;
    baseShape3D.wrapT = RepeatWrapping;
    baseShape3D.wrapR = RepeatWrapping;
    baseShape3D.generateMipmaps = false;
    baseShape3D.needsUpdate = true;

    // 2. High-Frequency Detail Erosion Volume (32^3 RGBA):
    const detailSize = 32;
    const detailData = new Uint8Array(detailSize * detailSize * detailSize * 4);
    const dwPts4 = buildPeriodicWorleyPoints3D(4, rand);
    const dwPts8 = buildPeriodicWorleyPoints3D(8, rand);
    const dwPts16 = buildPeriodicWorleyPoints3D(16, rand);

    ptr = 0;
    for (let z = 0; z < detailSize; z++) {
        const w = (z + 0.5) / detailSize;
        for (let y = 0; y < detailSize; y++) {
            const v = (y + 0.5) / detailSize;
            for (let x = 0; x < detailSize; x++) {
                const u = (x + 0.5) / detailSize;

                const d0 = sampleInvertedWorley3D(u, v, w, 4, dwPts4);
                const d1 = sampleInvertedWorley3D(u, v, w, 8, dwPts8);
                const d2 = sampleInvertedWorley3D(u, v, w, 16, dwPts16);
                const dFbm = clamp01(d0 * 0.625 + d1 * 0.25 + d2 * 0.125);

                detailData[ptr++] = Math.round(d0 * 255);
                detailData[ptr++] = Math.round(d1 * 255);
                detailData[ptr++] = Math.round(d2 * 255);
                detailData[ptr++] = Math.round(dFbm * 255);
            }
        }
    }

    const detailErosion3D = new Data3DTexture(detailData, detailSize, detailSize, detailSize);
    detailErosion3D.format = RGBAFormat;
    detailErosion3D.type = UnsignedByteType;
    detailErosion3D.minFilter = LinearFilter;
    detailErosion3D.magFilter = LinearFilter;
    detailErosion3D.wrapS = RepeatWrapping;
    detailErosion3D.wrapT = RepeatWrapping;
    detailErosion3D.wrapR = RepeatWrapping;
    detailErosion3D.generateMipmaps = false;
    detailErosion3D.needsUpdate = true;

    // 3. 2D Weather & High-Altitude Cirrus Map (256x256 RGBA):
    //    R = Macro coverage clusters, G = Local cloud top height,
    //    B = Anisotropic wispy cirrus streaks, A = Secondary cirrus filaments
    const weatherSize = 256;
    const weatherData = new Uint8Array(weatherSize * weatherSize * 4);
    const wg2 = buildPeriodicGradients3D(2, rand);
    const wg4 = buildPeriodicGradients3D(4, rand);
    const wg8 = buildPeriodicGradients3D(8, rand);
    const wg16 = buildPeriodicGradients3D(16, rand);
    const wg32 = buildPeriodicGradients3D(32, rand);
    const ww4 = buildPeriodicWorleyPoints3D(4, rand);
    const ww8 = buildPeriodicWorleyPoints3D(8, rand);

    ptr = 0;
    for (let y = 0; y < weatherSize; y++) {
        const v = (y + 0.5) / weatherSize;
        for (let x = 0; x < weatherSize; x++) {
            const u = (x + 0.5) / weatherSize;

            // Macro cumulus coverage distribution (natural cloud banks & clear sky corridors)
            const pMacro =
                samplePeriodicPerlin3D(u, v, 0.25, 2, wg2) * 0.45 +
                samplePeriodicPerlin3D(u, v, 0.25, 4, wg4) * 0.30 +
                samplePeriodicPerlin3D(u, v, 0.25, 8, wg8) * 0.17 +
                samplePeriodicPerlin3D(u, v, 0.25, 16, wg16) * 0.08;
            const wMacro =
                sampleInvertedWorley3D(u, v, 0.35, 4, ww4) * 0.65 +
                sampleInvertedWorley3D(u, v, 0.35, 8, ww8) * 0.35;
            const coverageField = clamp01((pMacro * 0.75 + 0.5) * 0.68 + wMacro * 0.38);

            // Cloud top height field (tall cumulus towers vs flatter stratocumulus)
            const heightField = clamp01(
                0.55 +
                    samplePeriodicPerlin3D(u, v, 0.71, 4, wg4) * 0.35 +
                    sampleInvertedWorley3D(u, v, 0.71, 4, ww4) * 0.25
            );

            // Domain-warped anisotropic streaks for High-Altitude Cirrus (卷云丝缕纹理)
            const warpX = samplePeriodicPerlin3D(u, v, 0.13, 4, wg4) * 0.14;
            const warpY = samplePeriodicPerlin3D(u, v, 0.63, 4, wg4) * 0.08;
            const cu = (u + warpX + 1.0) % 1.0;
            const cv = (v * 3.0 + warpY + 3.0) % 1.0; // 3x stretched along wind axis -> integer periodic!

            const streak1 =
                samplePeriodicPerlin3D(cu, cv, 0.42, 4, wg4) * 0.45 +
                samplePeriodicPerlin3D(cu, cv, 0.42, 8, wg8) * 0.32 +
                samplePeriodicPerlin3D(cu, cv, 0.42, 16, wg16) * 0.15 +
                samplePeriodicPerlin3D(cu, cv, 0.42, 32, wg32) * 0.08;
            const cirrusPrimary = clamp01(Math.pow(clamp01(streak1 * 0.95 + 0.52), 1.65));

            // Fine mares-tail cirrus filaments
            const ridge = 1.0 - Math.abs(samplePeriodicPerlin3D(cu, cv, 0.88, 16, wg16) * 1.6);
            const cirrusFilament = clamp01(
                Math.pow(clamp01(ridge), 2.2) *
                    clamp01(samplePeriodicPerlin3D(u, v, 0.51, 4, wg4) * 0.9 + 0.55)
            );

            weatherData[ptr++] = Math.round(coverageField * 255);
            weatherData[ptr++] = Math.round(heightField * 255);
            weatherData[ptr++] = Math.round(cirrusPrimary * 255);
            weatherData[ptr++] = Math.round(cirrusFilament * 255);
        }
    }

    const weatherAndCirrus2D = new DataTexture(weatherData, weatherSize, weatherSize, RGBAFormat, UnsignedByteType);
    weatherAndCirrus2D.minFilter = LinearFilter;
    weatherAndCirrus2D.magFilter = LinearFilter;
    weatherAndCirrus2D.wrapS = RepeatWrapping;
    weatherAndCirrus2D.wrapT = RepeatWrapping;
    weatherAndCirrus2D.generateMipmaps = false;
    weatherAndCirrus2D.needsUpdate = true;

    return {
        baseShape3D,
        detailErosion3D,
        weatherAndCirrus2D
    };
}
