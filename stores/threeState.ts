import { defineStore } from 'pinia'

export const mainStore = defineStore('threeGlobal',{

    state:() => ({
        Camera:'',
        Renderer:'',
        Transform:'',
        Scene:'',
        flag:false,
        isAddTransform:false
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
        }
    }
}) as any;