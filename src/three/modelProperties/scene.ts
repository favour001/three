import { reactive } from 'vue'

let scene:any = reactive({
    "backgroundColor": {
        name:'背景颜色',
        value:{
            rgba:'rgba(45,46,50,1)',
            Hex:'2d2e32',
            opacity:100
        }
    }
})
export default scene;
