import { defineStore } from 'pinia'

export const mainStore = defineStore('threeGlobal',{

    state:() => ({
        miCamera:'',
        miRenderer:'',
        miTransform:'',
        miScene:'',
        flag:false,
        isAddTransform:false
    } as any),
    getters:{
        getCamera():any{
            return this.miCamera
        }
    },
    actions:{
        setCamera(_camera:any){
            this.miCamera = _camera
        },
        setRenderer(_renderer:any){
            this.miRenderer = _renderer
        },
        setTransform(_transform:any){
            this.miTransform = _transform
        },
        setScene(_scene:any){
            this.miScene = _scene
        },
        setFlag(flag:boolean){
            this.flag = flag;
        },
        setIsAddTransform(isAddTransform:boolean){
            this.isAddTransform = isAddTransform;
        }
    }
}) as any;