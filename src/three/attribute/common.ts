import {reactive} from "vue";

let common = reactive({
    type:'common',
    view:{
        list:[
            {
                name: '视窗',
                englishName:'viewPort',
                value: ''
            }
        ]
    }

})

export default common;