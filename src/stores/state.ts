import { defineStore } from 'pinia'

export const mainStore = defineStore('main',{

    state:() => ({
        selectedObject3d:{}
    } as any),
    getters:{

    },
    actions:{
        setSelectedObject3d(object3d){
            this.selectedObject3d = object3d
        }
    }
}) as any;