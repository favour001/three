import { reactive } from 'vue'
const cube:any = reactive({
    shape:{
        size:{
            name:'尺寸',
            XYZ:{
                x:0,
                y:0,
                z:0
            }
        }
    }
})

export default cube;