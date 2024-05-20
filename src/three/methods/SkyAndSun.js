import * as THREE from 'three'
import { Sky } from 'three/examples/jsm/objects/Sky.js'
import { Lensflare, LensflareElement } from 'three/examples/jsm/objects/Lensflare.js'
import lensflare1 from "../../../public/texture/lensflare1.png"
import SunCalc from 'suncalc'
var effectController = {
    turbidity: 20,
    rayleigh: 0.558,
    mieCoefficient: 0.009,
    mieDirectionalG: 0.999998,
};
const ONE_SEC = 1000;
const ONE_MIN = ONE_SEC * 60;
const ONE_HOUR = ONE_MIN * 60;
const ONE_DAY = ONE_HOUR * 24;
class SkyAndSun {
    constructor(scene,renderer) {
        this.sky = new Sky();
        this.sky.scale.setScalar(450000);
        this.scene = scene

        this.sky.userData = {
            isSystem: true
        }
        this.min = 6
        this.max = 18.99
        this.sun = new THREE.Vector3()
        // this.sunSphere = new THREE.Mesh(
        //     new THREE.SphereGeometry(20000, 16, 8),
        //     new THREE.MeshBasicMaterial({ color: 0xffffff })
        // )
        // this.sunLight = new THREE.DirectionalLight(0xffffff,1.5)


        // this.sunLight.castShadow = true;
        // this.sunLight.color.setHSL( 0.1, 1, 0.95 );
        // this.sunLight.shadow.radius = 1 //设置阴影模糊度
        // let d = 100
        // this.sunLight.shadow.mapSize.set(2048, 2048)//设置阴影贴图的分辨率
        // this.sunLight.shadow.camera.left = -d / 2;
        // this.sunLight.shadow.camera.right = d / 2;
        // this.sunLight.shadow.camera.top = d / 2;
        // this.sunLight.shadow.camera.bottom = -d / 2;
        // this.sunLight.shadow.camera.near = 0; // default
        // this.sunLight.shadow.camera.far = 2000; // default


        // this.sunLight.shadow.bias = 0.0001;
        // this.sunLigtHelper = new THREE.DirectionalLightHelper( this.sunLight, 1.5 );
        // const helper = new THREE.CameraHelper( this.sunLight.shadow.camera );
        // helper.userData = {
        //     isSystem: true
        // }
        // // this.scene.add( helper );
        // this.sunLight.userData = {
        //     isSystem: true
        // }
        // this.sunLigtHelper.userData = {
        //     isSystem: true
        // }

        this.scene.add(this.sky)
        // this.scene.add(this.sunLight);
        // this.scene.add(this.sunLigtHelper)

        this.hemiLight = new THREE.HemisphereLight( 0xffffff, 0x222222, 0.1 );
        this.hemiLight.position.set( 0, 500, 0 );
        this.hemiLight.userData = {
            isSystem: true
        }
        this.scene.add( this.hemiLight );

        // this.hemiLightHelper = new THREE.HemisphereLightHelper( this.hemiLight, 10 );
        // this.hemiLightHelper.userData = {
        //     isSystem: true
        // }
        // this.scene.add( this.hemiLightHelper );

        this.distance = 200;

        const textureLoader = new THREE.TextureLoader();
        const textureFlare1 = textureLoader.load( lensflare1 )




        // this.sunLight.position.copy(this.sun)


        // this.lensflare = new Lensflare();
        // this.lensflare.addElement( new LensflareElement( textureFlare1, 40, 0.2, this.sunLight.color ) );
        // this.lensflare.addElement( new LensflareElement( textureFlare1, 50, 0.4, this.sunLight.color ) );
        // this.lensflare.addElement( new LensflareElement( textureFlare1, 100, 0.6, this.sunLight.color ) );
        // this.lensflare.addElement( new LensflareElement( textureFlare1, 150, 0.8, this.sunLight.color ) );
        // this.lensflare.addElement( new LensflareElement( textureFlare1, 200, 1, this.sunLight.color ) );




        // this.sky.material.uniforms["sunPosition"].value.copy(this.sun);

        this.sky.material.uniforms["turbidity"].value = effectController.turbidity;
        this.sky.material.uniforms["rayleigh"].value = effectController.rayleigh;
        this.sky.material.uniforms["mieCoefficient"].value = effectController.mieCoefficient;
        this.sky.material.uniforms["mieDirectionalG"].value = effectController.mieDirectionalG;

        this.currentTime = ''

        this.latitude = 22.840145
        this.longitude = 113.30303

        const _now = new Date().setHours(18,0)

        this.now = new Date(_now);
        let { x, h, y } = this.updateLocalSunPosition()
        this.sun.set( x, h, y )
        // this.sunLight.position.copy(this.sun)
        // this.sunLigtHelper.update()
        // helper.update()
        this.sky.material.uniforms["sunPosition"].value.copy(this.sun);
    }
    
    convertHoursToTime(hours) {
        var totalMinutes = hours * 60;
        var hours = Math.floor(totalMinutes / 60);
        var minutes = totalMinutes % 60;
        let date = new Date().setHours(hours)
        date = new Date(date).setMinutes(minutes)
        return date
    }

    // 将一位补位到两位
    pad(s) {
        return (s.length === 1) ? '0' + s : s;
    };
    // 插值获得颜色
    gradientColors(startHTML, endHTML, steps, gamma) {
        let i, j, ms, me, output = [], so = [];
        gamma = gamma || 1;
        const normalize = (channel) => {
            return Math.pow(channel / 255, gamma);
        };
        const startRGB = this.parseColor(startHTML).map(normalize);
        const endRGB = this.parseColor(endHTML).map(normalize);
        for (i = 0; i < steps; i++) {
            ms = i / (steps - 1);
            me = 1 - ms;
            for (j = 0; j < 3; j++) {
                so[j] = this.pad(Math.round(Math.pow(startRGB[j] * me + endRGB[j] * ms, 1 / gamma) * 255).toString(16));
            }
            output.push('#' + so.join(''));
        }
        return output;
    };

    getCurrMinute(date) {
        const now = new Date(date)
        return now.getHours() * 60 + now.getMinutes()
    }

    getSunColor(date) {
        const white = '#fef0c0'
        const lightorange = '#f5d0a9'
        const black = '#000000'	// 不能直接隐藏太阳，因此夜间必须将太阳设置为黑色来间接隐藏，否则夜间也会有光源，很不自然。

        const currMinute = this.getCurrMinute(date)
        console.log(currMinute)
        let currColor = white

        if (currMinute >= 0 && currMinute < 4 * 60) {
            currColor = black
        } else if (currMinute >= 4 && currMinute < 6 * 60) {
            currColor = this.gradientColors(black, lightorange, 2 * 60, 1)[currMinute - 4 * 60]
        } else if (currMinute >= 6 * 60 && currMinute < 8 * 60) {
            currColor = this.gradientColors(lightorange, white, 2 * 60, 1)[currMinute - 6 * 60]
        } else if (currMinute >= 8 * 60 && currMinute < 16 * 60) {
            currColor = white
        } else if (currMinute >= 16 * 60 && currMinute < 18 * 60) {
            currColor = this.gradientColors(white, lightorange, 2 * 60, 1)[currMinute - 16 * 60]
        } else if (currMinute >= 18 * 60 && currMinute < 19 * 60) {
            currColor = this.gradientColors(lightorange, black, 60, 1)[currMinute - 18 * 60]
        } else if (currMinute >= 19 * 60 && currMinute < 24 * 60) {
            currColor = black
        }
        console.log(currColor)
        return currColor
    }
    parseColor(hexString) {
        return [
            hexString.substring(1, 3),
            hexString.substring(3, 5),
            hexString.substring(5, 7),
        ].map((s) => { return parseInt(s, 16); })
    };

    //获取本地太阳位置
    locationUpdate() {
        const sunPos = [];
        const pos = SunCalc.getPosition(this.now, this.latitude, this.longitude);
        sunPos.push(Object.assign({
            now: true,
            relative: 0,
            h: this.now.getHours(),
        }, pos))
        return sunPos;
    }

    //更新本日太阳位置
    //phi倾斜角
    //THETA方位角
    updateLocalSunPosition(){
        let [now] = this.locationUpdate()
        const h = Math.sin(now.altitude) * this.distance;
        const r = Math.cos(now.altitude) * this.distance;
        const bearing = now.azimuth - Math.PI / 2;
        const x = Math.cos(bearing) * r;
        const y = Math.sin(bearing) * r;
        return { x, h, y }
        console.log(h,x,y)
    }
}

export { SkyAndSun }