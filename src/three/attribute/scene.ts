import { reactive } from 'vue'

let scene:any = reactive({
    type:'scene',
    viewPort:{
      name: '视窗',
      value: ''
    },
    backgroundColor: {
        name:'背景颜色',
        value:{
            rgba:'rgba(45,46,50,1)',
            Hex:'2d2e32',
            opacity:10
        }
    },
    playCamera:{
        name: '运行时相机',
        value: ''
    },
})
export default scene;
