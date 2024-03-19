import { reactive } from 'vue'

let camera:any = reactive({
    "action":{
        name:'事件',
        toolList:[
            {
                name:'添加',
                key:'add'
            }
        ],
        list:[
            {

            }
        ]
    }
})
export default camera;
