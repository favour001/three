import { reactive } from 'vue'
const baseProperies:any= reactive({
    base:{
        position:{
            x:0,
            y:0,
            z:0
        },
        scale:{
            x:0,
            y:0,
            z:0
        },
        rotation:{
            x:0,
            y:0,
            z:0
        }
    }
})

export default baseProperies;