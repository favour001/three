import {reactive} from "vue";

const scene = reactive(
    {
        'scene.backgroudcolor.rgba':{
            value:'rgba(45,46,50,1)'
        },
        'scene.backgroudcolor.hex':{
            value:'2D2E32'
        },
        'scene.backgroudcolor.opacity':{
            value:'100'
        },
        'scene.hdri':{
            image:{
                value:''
            },
            texture:{
                value:''
            }

        },
        'scene.hdrrotate.rotateY':{
            value:0
        },
        'light.ambient':{
            value:true
        },
        'light.color.rgb':{
            value:'rgb(211,211,211)'
        },
        'light.color.hex':{
            value:'D3D3D3'
        },
        'light.intensity.number':{
            value:0.75
        },
        'fog.usebg':{
            value:false
        },
        'fog.color.rgb':{
            value:'rgb(255,255,255)'
        },
        'fog.color.hex':{
            value:'FFFFFF'
        },
        'fog.near.number':{
            value:0
        },
        'fog.far.number':{
            value:2000
        }
    }
)

export { scene }