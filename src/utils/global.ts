interface Global {
    editor: any;
    scene: any;
    transformControl: any;
    line: any;
    propertyPlane: any;
    selectObject3d: any;
    action: any;
    event: any;
    object3Ds: any;
    chooseModel: any;
    timeRender: any;
    clearLine: any;
    flag: boolean;
    isComputeGrid: boolean;
    isTransform: boolean;
    boxOutline: any;
    events: Record<string, any>;
    actions: Record<string, any>;
}

const global: Global = {
    editor: {},
    scene: null,
    transformControl: null,
    line: null,
    propertyPlane: null,
    selectObject3d: null,
    action: {},
    event: {},
    object3Ds: [],
    chooseModel: null,
    clearLine: () => {},
    flag: false,
    isComputeGrid: true,
    isTransform: false,
    boxOutline: null,
    timeRender: null,
    events: {},
    actions: {}
};

export default global;
