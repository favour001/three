import { reactive } from 'vue'
const object3d:any= reactive({
    type:'object3d',
    view:{
        title:'基础',
        list:[
            {
                name:'位置',
                englishName:'position',
                value:{
                    x:0,
                    y:0,
                    z:0
                }
            },
            {
                name:'缩放',
                englishName:'scale',
                value:{
                    x:0,
                    y:0,
                    z:0
                }
            },
            {
                name:'旋转',
                englishName:'rotation',
                value:{
                    x:0,
                    y:0,
                    z:0
                }
            }
        ]
    }
})

export default object3d;