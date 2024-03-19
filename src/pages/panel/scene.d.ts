interface BackgroundColor {
    name?:string,
    value:{
        rgba:string,
        Hex:string,
        opacity:number
    }
}
interface ViewPort {
    name?:string,
    value:string
}
interface PlayCamera {
    name?:string,
    value:string
}

interface Property{
    viewPort:ViewPort,
    backgroundColor:BackgroundColor,
    playCamera:PlayCamera
}

export { Property }