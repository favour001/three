import { defineStore } from 'pinia'

export const mainStore = defineStore('main',{

    state:() => ({
        selectedObject3d:{},
        actions:{},
        selectActionKey:'',
        events:{}
    } as any),
    getters:{
        getObject3dUUID(state){
            return state.selectedObject3d.uuid
        },
        getObject3dAction(state){
            return (uuid:string) => state.actions[uuid]
        }
    },
    actions:{
        setSelectedObject3d(object3d){
            this.selectedObject3d = object3d
        },
        setPushAction(uuid,actionItem){
            if (!this.actions[uuid]){
                this.actions[uuid] = []
            }
            this.actions[uuid].push(actionItem);
        },
        selectActionKey(key){
            this.selectActionKey = key
        },
        setActions(uuid,actionConfig){

        },
        setPushEvent(uuid,eventItem){
            if (!this.events[uuid]){
                this.events[uuid] = []
            }
            this.events[uuid].push(eventItem);
        }
    }
}) as any;