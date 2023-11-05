import { defineStore } from 'pinia'

export const mainStore = defineStore('threeGlobal',{

    state:() => ({
        Camera:'',
        Renderer:'',
        Transform:'',
        Scene:'',
        //判断是否在拖拽,或者鼠标点击移动，鼠标滚轮的缩放
        flag:false,
        //判断是否添加
        isAddTransform:false,
        //存储tree选中的项
        selectedModelKeys:''
    } as any),
    getters:{
        getCamera():any{
            return this.Camera
        }
    },
    actions:{
        setCamera(_camera:any){
            this.Camera = _camera
        },
        setRenderer(_renderer:any){
            this.Renderer = _renderer
        },
        setTransform(_transform:any){
            this.Transform = _transform
        },
        setScene(_scene:any){
            this.Scene = _scene
        },
        setFlag(flag:boolean){
            this.flag = flag;
        },
        setIsAddTransform(isAddTransform:boolean){
            this.isAddTransform = isAddTransform;
        },
        setSelectedModelKeys(modelKeys:string){
            this.selectedModelKeys = modelKeys;
        }
    }
}) as any;