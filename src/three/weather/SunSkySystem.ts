import SunCalc from 'suncalc';
import {
    BackSide,
    Color,
    DirectionalLight,
    HemisphereLight,
    AmbientLight,
    MathUtils,
    Mesh,
    NodeMaterial,
    SphereGeometry,
    Vector3
} from 'three/webgpu';
import {
    Fn,
    acos,
    add,
    cameraPosition,
    clamp,
    cos,
    dot,
    exp,
    float,
    floor,
    fract,
    length,
    max,
    min,
    mix,
    modelViewProjection,
    mul,
    normalize,
    positionWorld,
    pow,
    sin,
    smoothstep,
    sub,
    time,
    uniform,
    varyingProperty,
    vec3,
    vec4
} from 'three/tsl';

export interface SunMetrics {
    formattedTime: string;
    sunriseTime: string;
    sunsetTime: string;
    daylightDuration: string;
    nightDuration: string;
    sunAltitudeDeg: number;
    sunAzimuthDeg: number;
    periodLabel: string;
    isDaytime: boolean;
    nightFactor: number;
}

export interface SunSkyConfig {
    timeOfDay: number;       // 0.0 - 24.0
    dayOfYear: number;       // 1 - 365 (controls seasonal daylight length)
    latitude: number;        // -90 - 90
    longitude: number;       // -180 - 180
    turbidity: number;       // 1 - 20
    rayleigh: number;        // 0.2 - 4
    mieCoefficient: number;  // 0.001 - 0.05
    mieDirectionalG: number; // 0.5 - 0.999
    starIntensity: number;   // 0 - 2
}

function pad2(n: number): string {
    return n < 10 ? `0${n}` : `${n}`;
}

function formatHM(date: Date | undefined): string {
    if (!date || Number.isNaN(date.getTime())) return '--:--';
    return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export class SunSkySystem {
    public readonly skyMesh: Mesh;
    public readonly sunLight: DirectionalLight;

    // Shared TSL Uniforms (also consumed by Volumetric Clouds & Cloud Shadows)
    public readonly uSunDirection = uniform(new Vector3(0.4, 0.6, 0.5).normalize());
    public readonly uMoonDirection = uniform(new Vector3(-0.3, 0.65, -0.4).normalize());
    public readonly uActiveLightDir = uniform(new Vector3(0.4, 0.6, 0.5).normalize());
    public readonly uSunDirectRadiance = uniform(new Color(1, 0.96, 0.9));

    public readonly uTurbidity = uniform(3.2);
    public readonly uRayleigh = uniform(1.35);
    public readonly uMieCoefficient = uniform(0.005);
    public readonly uMieDirectionalG = uniform(0.84);
    public readonly uNightFactor = uniform(0.0);
    public readonly uStarIntensity = uniform(1.0);
    public readonly uOvercastDimming = uniform(0.0);

    // Cloud & Atmosphere lighting uniforms updated dynamically by solar elevation
    public readonly uCloudDirectColor = uniform(new Color(1.0, 0.95, 0.88));
    public readonly uCloudTopAmbient = uniform(new Color(0.58, 0.72, 0.92));
    public readonly uCloudBottomAmbient = uniform(new Color(0.28, 0.34, 0.44));
    public readonly uHorizonHazeColor = uniform(new Color(0.68, 0.79, 0.92));

    public metrics: SunMetrics = {
        formattedTime: '16:15',
        sunriseTime: '06:00',
        sunsetTime: '18:30',
        daylightDuration: '12.5 小时',
        nightDuration: '11.5 小时',
        sunAltitudeDeg: 32.0,
        sunAzimuthDeg: 240.0,
        periodLabel: '午后日照',
        isDaytime: true,
        nightFactor: 0.0
    };

    private readonly _sunDir = new Vector3();
    private readonly _moonDir = new Vector3();
    private readonly _activeDir = new Vector3();

    // Color scratchpads to avoid GC allocations in animation loop
    private readonly _cNoonDirect = new Color(0xfff8ed);
    private readonly _cGoldenDirect = new Color(0xff9244);
    private readonly _cDeepSunset = new Color(0xff4d26);
    private readonly _cMoonDirect = new Color(0x7ba7eb);

    private readonly _cTopDay = new Color(0x8bb6eb);
    private readonly _cTopSunset = new Color(0xc7777e);
    private readonly _cTopNight = new Color(0x16243d);

    private readonly _cBotDay = new Color(0x47566b);
    private readonly _cBotSunset = new Color(0x52374a);
    private readonly _cBotNight = new Color(0x151a28);

    private readonly _cHazeDay = new Color(0x9ec0e6);
    private readonly _cHazeSunset = new Color(0xe88b5a);
    private readonly _cHazeNight = new Color(0x0d1629);

    constructor() {
        this.skyMesh = this.createWebGPUSkyDome();
        this.skyMesh.name = 'WebGPU_PhysicalSkyDome';
        this.skyMesh.userData = { isSystem: true };
        this.skyMesh.frustumCulled = false;

        this.sunLight = new DirectionalLight(0xffffff, 3.0);
        this.sunLight.name = 'SunMoonDirectionalLight';
        this.sunLight.userData = { isSystem: true };
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.set(2048, 2048);
        const shadowExtent = 150;
        this.sunLight.shadow.camera.left = -shadowExtent;
        this.sunLight.shadow.camera.right = shadowExtent;
        this.sunLight.shadow.camera.top = shadowExtent;
        this.sunLight.shadow.camera.bottom = -shadowExtent;
        this.sunLight.shadow.camera.near = 10;
        this.sunLight.shadow.camera.far = 2600;
        this.sunLight.shadow.bias = -0.00035;
        this.sunLight.shadow.normalBias = 0.02;
    }

    /**
     * Builds a WebGPU NodeMaterial skydome combining Preetham Rayleigh/Mie daylight scattering
     * with twilight afterglow, procedural night starfield, and lunar disc.
     */
    private createWebGPUSkyDome(): Mesh {
        const material = new NodeMaterial();
        material.side = BackSide;
        material.depthWrite = false;

        const vSunDir = varyingProperty('vec3');
        const vSunE = varyingProperty('float');
        const vBetaR = varyingProperty('vec3');
        const vBetaM = varyingProperty('vec3');

        const uSunDir = this.uSunDirection;
        const uMoonDir = this.uMoonDirection;
        const uTurbidity = this.uTurbidity;
        const uRayleigh = this.uRayleigh;
        const uMieCoeff = this.uMieCoefficient;
        const uMieG = this.uMieDirectionalG;
        const uNight = this.uNightFactor;
        const uStars = this.uStarIntensity;
        const uOvercast = this.uOvercastDimming;

        material.vertexNode = Fn(() => {
            const e = float(2.718281828459045);
            const totalRayleigh = vec3(5.804542996261093e-6, 1.3562911419845635e-5, 3.0265902468824876e-5);
            const MieConst = vec3(1.8399918514433978e14, 2.7798023919660528e14, 4.0790479543861094e14);
            const cutoffAngle = float(1.6110731556870734);
            const steepness = float(1.5);
            const EE = float(1000.0);

            const sunDir = normalize(uSunDir);
            vSunDir.assign(sunDir);

            const zenithAngleCos = clamp(sunDir.y, -1.0, 1.0);
            const sunIntensity = EE.mul(
                max(0.0, float(1.0).sub(pow(e, cutoffAngle.sub(acos(zenithAngleCos)).div(steepness).negate())))
            );
            vSunE.assign(sunIntensity);

            const sunfade = float(1.0).sub(clamp(float(1.0).sub(exp(sunDir.y.mul(2.5))), 0.0, 1.0));
            const rayleighCoefficient = max(0.05, uRayleigh.sub(float(1.0).sub(sunfade)));
            vBetaR.assign(totalRayleigh.mul(rayleighCoefficient));

            const c = float(0.2).mul(uTurbidity).mul(10e-18);
            const totalMie = float(0.434).mul(c).mul(MieConst);
            vBetaM.assign(totalMie.mul(uMieCoeff));

            const mvp = modelViewProjection as any;
            return vec4(mvp.x, mvp.y, mvp.w, mvp.w); // Pin skydome to far clip plane
        })();

        // Hash function in 3D sphere direction for crisp, flicker-free procedural stars
        const starHash = Fn(
            ([p]: [any]) => {
                const q = vec3(fract(p.mul(vec3(0.1031, 0.1030, 0.0973)))).toVar();
                q.addAssign(dot(q, q.yzx.add(33.33)));
                return fract(q.x.add(q.y).mul(q.z));
            },
            { p: 'vec3', return: 'float' }
        );

        material.colorNode = Fn(() => {
            const pi = float(3.141592653589793);
            const rayleighZenithLength = float(8.4e3);
            const mieZenithLength = float(1.25e3);
            const sunAngularDiameterCos = float(0.99992);
            const THREE_OVER_SIXTEENPI = float(0.05968310365946075);
            const ONE_OVER_FOURPI = float(0.07957747154594767);

            const direction = normalize(positionWorld.sub(cameraPosition));
            const upClamped = max(0.002, direction.y);
            const zenithAngle = acos(clamp(upClamped, 0.0, 1.0));
            const inverse = float(1.0).div(
                cos(zenithAngle).add(float(0.15).mul(pow(float(93.885).sub(zenithAngle.mul(180.0).div(pi)), -1.253)))
            );

            const sR = rayleighZenithLength.mul(inverse);
            const sM = mieZenithLength.mul(inverse);
            const Fex = exp(mul(vBetaR, sR).add(mul(vBetaM, sM)).negate());

            const cosTheta = dot(direction, vSunDir);
            const c = cosTheta.mul(0.5).add(0.5);
            const rPhase = THREE_OVER_SIXTEENPI.mul(float(1.0).add(pow(c, 2.0)));
            const betaRTheta = vBetaR.mul(rPhase);

            const g2 = pow(uMieG, 2.0);
            const inv = float(1.0).div(pow(max(0.0001, float(1.0).sub(float(2.0).mul(uMieG).mul(cosTheta)).add(g2)), 1.5));
            const mPhase = ONE_OVER_FOURPI.mul(float(1.0).sub(g2)).mul(inv);
            const betaMTheta = vBetaM.mul(mPhase);

            const betaSum = max(vec3(1e-8), add(vBetaR, vBetaM));
            const scatterRatio = add(betaRTheta, betaMTheta).div(betaSum);

            const Lin = pow(max(vec3(0.0), vSunE.mul(scatterRatio).mul(sub(1.0, Fex))), vec3(1.5)).toVar();
            Lin.mulAssign(
                mix(
                    vec3(1.0),
                    pow(max(vec3(0.0), vSunE.mul(scatterRatio).mul(Fex)), vec3(0.5)),
                    clamp(pow(sub(1.0, vSunDir.y), 5.0), 0.0, 1.0)
                )
            );

            // Crisp solar disc + soft halo attenuated when overcast or below horizon
            const horizonMask = smoothstep(-0.02, 0.03, direction.y);
            const sunVisible = float(1.0).sub(uOvercast.mul(0.92)).mul(horizonMask);
            const sundisc = smoothstep(sunAngularDiameterCos.sub(0.00018), sunAngularDiameterCos.add(0.00004), cosTheta).mul(sunVisible);
            const sundiscColor = min(vSunE.mul(Fex), 65.0).mul(260.0).mul(sundisc);

            // Scale Preetham HDR sky luminance to match standard PBR exposure=1.0 (rich azure zenith, crisp horizon)
            const daySky = Lin.mul(0.0155).add(sundiscColor).add(vec3(0.002, 0.006, 0.015)).toVar();

            // Twilight horizon warm-purple residual glow right after sunset / before sunrise
            const twilightWeight = smoothstep(-0.24, -0.01, vSunDir.y).mul(smoothstep(0.14, -0.02, vSunDir.y));
            const sunAzimuthGlow = pow(max(0.0, cosTheta), 3.0).mul(exp(max(0.0, direction.y).mul(-5.5)));
            const twilightColor = mix(vec3(0.09, 0.07, 0.2), vec3(0.75, 0.28, 0.12), sunAzimuthGlow).mul(twilightWeight);

            // Rich midnight sky gradient (zenith deep navy -> horizon urban atmosphere blue)
            const nightHorizon = exp(max(0.0, direction.y).mul(-3.2));
            const nightBase = mix(vec3(0.008, 0.015, 0.038), vec3(0.028, 0.048, 0.095), nightHorizon).toVar();

            // Procedural Circular Pinpoint Starfield + Gentle Twinkle
            const starScaled = direction.mul(340.0);
            const starGrid = floor(starScaled);
            const starCellUV = fract(starScaled).sub(0.5);
            const starRnd = starHash(starGrid);
            const starCenterOffset = vec3(
                fract(starRnd.mul(13.1)).sub(0.5),
                fract(starRnd.mul(29.7)).sub(0.5),
                fract(starRnd.mul(47.3)).sub(0.5)
            ).mul(0.45);
            const starRadial = smoothstep(0.28, 0.03, length(starCellUV.sub(starCenterOffset)));
            const starMask = smoothstep(0.985, 0.999, starRnd)
                .mul(starRadial)
                .mul(smoothstep(0.04, 0.25, direction.y))
                .mul(uNight)
                .mul(uStars)
                .mul(float(1.0).sub(uOvercast));
            const twinkle = sin(time.mul(2.4).add(starRnd.mul(62.8))).mul(0.28).add(0.72);
            const starTint = mix(vec3(0.75, 0.86, 1.0), vec3(1.0, 0.92, 0.8), fract(starRnd.mul(17.3)));
            nightBase.addAssign(starTint.mul(starMask).mul(twinkle).mul(1.8));

            // Moon disc & atmospheric lunar halo
            const moonCos = dot(direction, normalize(uMoonDir));
            const moonDisc = smoothstep(0.99965, 0.99982, moonCos).mul(horizonMask).mul(uNight).mul(float(1.0).sub(uOvercast.mul(0.85)));
            const moonHalo = pow(max(0.0, moonCos), 48.0).mul(0.14).add(pow(max(0.0, moonCos), 8.0).mul(0.025));
            nightBase.addAssign(vec3(0.82, 0.9, 1.0).mul(moonDisc.mul(2.4).add(moonHalo.mul(uNight))));

            // Lower hemisphere ground bounce tint so looking below horizon never shows harsh black
            const finalSky = daySky.add(twilightColor).add(nightBase.mul(uNight)).toVar();
            const belowHorizon = smoothstep(0.02, -0.12, direction.y);
            const groundTint = mix(vec3(0.18, 0.22, 0.28), vec3(0.015, 0.022, 0.038), uNight);

            // Overcast desaturation/dimming of clear blue sky
            const skyLuma = dot(finalSky, vec3(0.2126, 0.7152, 0.0722));
            const overcastSky = mix(finalSky, vec3(skyLuma).mul(vec3(0.78, 0.82, 0.88)), uOvercast.mul(0.75));

            return mix(overcastSky, groundTint, belowHorizon);
        })();

        const skyGeo = new SphereGeometry(1, 32, 20);
        const mesh = new Mesh(skyGeo, material);
        mesh.scale.setScalar(60000);
        return mesh;
    }

    /**
     * Updates sun/moon astronomical positions, daylight metrics, and synchronized scene lighting.
     */
    public update(
        config: SunSkyConfig,
        cloudCoverage: number,
        ambientLight?: AmbientLight,
        hemisphereLight?: HemisphereLight,
        autoSyncSceneLights: boolean = true
    ): SunMetrics {
        // Construct target Date from dayOfYear (1..365) and timeOfDay (0..24)
        const year = 2026;
        const wholeHours = Math.floor(config.timeOfDay) % 24;
        const totalMinutes = (config.timeOfDay - Math.floor(config.timeOfDay)) * 60;
        const minutes = Math.floor(totalMinutes);
        const seconds = Math.floor((totalMinutes - minutes) * 60);

        // Anchor at noon first to compute daily sunrise/sunset reliably in local timezone
        const noonDate = new Date(year, 0, Math.max(1, Math.round(config.dayOfYear)), 12, 0, 0);
        const currentDate = new Date(year, 0, Math.max(1, Math.round(config.dayOfYear)), wholeHours, minutes, seconds);

        const sunPos = SunCalc.getPosition(currentDate, config.latitude, config.longitude);
        const moonPos = SunCalc.getMoonPosition(currentDate, config.latitude, config.longitude);
        const times = SunCalc.getTimes(noonDate, config.latitude, config.longitude);

        // Convert SunCalc altitude & azimuth (0 = South, positive West) to Three.js Y-up (Z+ South, X+ East)
        const alt = sunPos.altitude;
        const az = sunPos.azimuth;
        const cosAlt = Math.cos(alt);
        this._sunDir.set(
            -Math.sin(az) * cosAlt,
            Math.sin(alt),
            Math.cos(az) * cosAlt
        ).normalize();

        // Moon vector (ensure graceful elevated fallback if real moon is below horizon during deep night)
        const mAlt = moonPos.altitude;
        const mAz = moonPos.azimuth;
        if (mAlt > 0.12) {
            const cosM = Math.cos(mAlt);
            this._moonDir.set(-Math.sin(mAz) * cosM, Math.sin(mAlt), Math.cos(mAz) * cosM).normalize();
        } else {
            // Pleasant elevated moonlight opposite solar azimuth so nighttime clouds & city shadows stay readable
            const fallbackAlt = MathUtils.lerp(0.58, 0.75, 0.5 + 0.5 * Math.sin(az));
            const cosM = Math.cos(fallbackAlt);
            this._moonDir.set(Math.sin(az) * cosM, Math.sin(fallbackAlt), -Math.cos(az) * cosM).normalize();
        }

        this.uSunDirection.value.copy(this._sunDir);
        this.uMoonDirection.value.copy(this._moonDir);

        // Atmospheric uniforms
        const overcast = MathUtils.clamp((cloudCoverage - 0.55) / 0.45, 0, 1);
        this.uTurbidity.value = config.turbidity;
        this.uRayleigh.value = config.rayleigh;
        this.uMieCoefficient.value = config.mieCoefficient;
        this.uMieDirectionalG.value = config.mieDirectionalG;
        this.uStarIntensity.value = config.starIntensity;
        this.uOvercastDimming.value = overcast;

        const sunY = this._sunDir.y;
        const nightFactor = MathUtils.clamp(MathUtils.smoothstep(-sunY, -0.02, 0.14), 0, 1);
        const goldenFactor = MathUtils.clamp(1.0 - MathUtils.smoothstep(Math.abs(sunY - 0.07), 0.0, 0.22), 0, 1);
        this.uNightFactor.value = nightFactor;

        // Active shadow-casting directional light: Sun when sunY >= -0.03, smoothly switches to Moon at night
        const sunDayStrength = MathUtils.smoothstep(sunY, -0.03, 0.22);
        const overcastAtten = 1.0 - overcast * 0.62;

        if (sunY >= -0.035) {
            this._activeDir.copy(this._sunDir);
            // keep light slightly above horizon during horizon graze to avoid degenerate shadow projection
            if (this._activeDir.y < 0.04) {
                this._activeDir.y = 0.04;
                this._activeDir.normalize();
            }

            const lowSunT = MathUtils.clamp(1.0 - sunY / 0.34, 0, 1);
            const sunColor = this._cNoonDirect.clone().lerp(this._cGoldenDirect, Math.pow(lowSunT, 1.35));
            if (sunY < 0.08) {
                const horizonT = MathUtils.clamp(1.0 - (sunY + 0.035) / 0.115, 0, 1);
                sunColor.lerp(this._cDeepSunset, horizonT * 0.75);
            }

            const intensity = 3.6 * sunDayStrength * overcastAtten;
            this.sunLight.color.copy(sunColor);
            this.sunLight.intensity = intensity;
            this.uSunDirectRadiance.value.copy(sunColor).multiplyScalar(intensity);

            // Cloud direct scattering color stays bright even near sunset for dramatic glowing clouds
            const cloudSunIntensity = MathUtils.lerp(1.4, 3.8, MathUtils.smoothstep(sunY, -0.04, 0.24));
            this.uCloudDirectColor.value.copy(sunColor).multiplyScalar(cloudSunIntensity);
        } else {
            this._activeDir.copy(this._moonDir);
            const moonReveal = MathUtils.smoothstep(-sunY, 0.035, 0.14);
            const moonIntensity = 0.55 * moonReveal * (1.0 - overcast * 0.5);

            this.sunLight.color.copy(this._cMoonDirect);
            this.sunLight.intensity = moonIntensity;
            this.uSunDirectRadiance.value.copy(this._cMoonDirect).multiplyScalar(moonIntensity);
            this.uCloudDirectColor.value.copy(this._cMoonDirect).multiplyScalar(0.85 * moonReveal);
        }

        this.uActiveLightDir.value.copy(this._activeDir);
        this.sunLight.position.copy(this._activeDir).multiplyScalar(1100);
        this.sunLight.target.position.set(0, 0, 0);
        this.sunLight.target.updateMatrixWorld();

        // Cloud Top / Bottom Ambient & Horizon Haze Colors
        const topColor = this._cTopDay.clone()
            .lerp(this._cTopSunset, goldenFactor * 0.85)
            .lerp(this._cTopNight, nightFactor);
        const botColor = this._cBotDay.clone()
            .lerp(this._cBotSunset, goldenFactor * 0.8)
            .lerp(this._cBotNight, nightFactor);
        const hazeColor = this._cHazeDay.clone()
            .lerp(this._cHazeSunset, goldenFactor * 0.9)
            .lerp(this._cHazeNight, nightFactor);

        // Darken cloud underside during heavy overcast
        botColor.multiplyScalar(1.0 - overcast * 0.42);
        topColor.multiplyScalar(1.0 - overcast * 0.2);

        this.uCloudTopAmbient.value.copy(topColor);
        this.uCloudBottomAmbient.value.copy(botColor);
        this.uHorizonHazeColor.value.copy(hazeColor);

        // Synchronize scene Ambient & Hemisphere fill lighting for natural day/night city shading
        if (autoSyncSceneLights) {
            if (hemisphereLight) {
                hemisphereLight.color.copy(topColor);
                hemisphereLight.groundColor.copy(botColor);
                hemisphereLight.intensity = MathUtils.lerp(0.95, 0.32, nightFactor);
            }
            if (ambientLight) {
                ambientLight.color.copy(hazeColor);
                ambientLight.intensity = MathUtils.lerp(0.42, 0.18, nightFactor);
            }
        }

        // Compute readable Daylight / Nighttime duration metrics
        let daylightHours = 12.0;
        if (times.sunrise && times.sunset && !Number.isNaN(times.sunrise.getTime()) && !Number.isNaN(times.sunset.getTime())) {
            daylightHours = Math.max(0, Math.min(24, (times.sunset.getTime() - times.sunrise.getTime()) / 3600000));
        }
        const nightHours = Math.max(0, 24 - daylightHours);
        const dlH = Math.floor(daylightHours);
        const dlM = Math.round((daylightHours - dlH) * 60);
        const nlH = Math.floor(nightHours);
        const nlM = Math.round((nightHours - nlH) * 60);

        const altDeg = MathUtils.radToDeg(alt);
        // Convert SunCalc azimuth (0 = South) to compass azimuth (0 = North, 90 = East, 180 = South, 270 = West)
        const compassAzDeg = (MathUtils.radToDeg(az) + 180 + 360) % 360;

        let periodLabel = '白昼日照';
        if (altDeg < -6) {
            periodLabel = '夜晚星月';
        } else if (altDeg < 0) {
            periodLabel = wholeHours < 12 ? '拂晓晨光' : '暮色微光';
        } else if (altDeg < 12) {
            periodLabel = wholeHours < 12 ? '清晨日出' : '黄金晚霞';
        } else if (wholeHours >= 11 && wholeHours <= 13) {
            periodLabel = '正午强光';
        }

        this.metrics = {
            formattedTime: `${pad2(wholeHours)}:${pad2(minutes)}`,
            sunriseTime: formatHM(times.sunrise),
            sunsetTime: formatHM(times.sunset),
            daylightDuration: `${dlH}h ${pad2(dlM)}m`,
            nightDuration: `${nlH}h ${pad2(nlM)}m`,
            sunAltitudeDeg: Number(altDeg.toFixed(1)),
            sunAzimuthDeg: Number(compassAzDeg.toFixed(1)),
            periodLabel,
            isDaytime: altDeg >= 0,
            nightFactor
        };

        return this.metrics;
    }

    public dispose(): void {
        this.skyMesh.geometry.dispose();
        (this.skyMesh.material as NodeMaterial).dispose();
    }
}
