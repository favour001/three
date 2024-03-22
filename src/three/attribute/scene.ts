import { reactive } from 'vue'

let scene:any = reactive({
    type:'scene',
    view:{
        title:'场景',
        list:[
            {
                name:'背景颜色',
                englishName:'backgroundcolor',
                value:{
                    rgba:'',
                    Hex:'',
                    opacity:0
                }
            }
        ]
    }
})
export default scene;
