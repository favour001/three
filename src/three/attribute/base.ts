import { reactive } from 'vue'
const base:any= reactive({
    position:{
        name:'位置',
        XYZ:{
            x:0,
            y:0,
            z:0
        }
    },
    scale:{
        name:'缩放',
        XYZ:{
            x:0,
            y:0,
            z:0
        }
    },
    rotation:{
        name:'旋转',
        XYZ:{
            x:0,
            y:0,
            z:0
        }
    }
})

export default base;