function makeSliderRow(
    name: string,
    code: string,
    min: number,
    max: number,
    step: number
) {
    return {
        name,
        code,
        type: 'multipart',
        className: 'right-sider',
        items: [
            {
                type: 'inputnumber',
                code,
                field: 'number',
                style: { width: '50px', flexShrink: 0 },
                min,
                max,
                step
            },
            {
                type: 'slider',
                code,
                field: 'number',
                className: 'field',
                min,
                max,
                step,
                amplitude: 1
            }
        ]
    };
}

function makeBoolRow(name: string, code: string, trueLabel = '开启', falseLabel = '关闭') {
    return {
        name,
        type: 'radio',
        code,
        options: [
            { label: trueLabel, value: true },
            { label: falseLabel, value: false }
        ]
    };
}

function makeInfoRow(name: string, code: string) {
    return {
        name,
        type: 'info',
        code
    };
}

const scene: any = {
    type: 'scene',
    view: {
        title: 'WebGPU 天气系统',
        field: 'scene',
        form: [
            {
                name: '天气预设',
                code: 'scene.weather.preset',
                type: 'select',
                options: [
                    { label: '多云午后 (默认)', value: 'afternoon_cumulus' },
                    { label: '正午晴空', value: 'clear_noon' },
                    { label: '暮色晚霞', value: 'golden_sunset' },
                    { label: '低空云海', value: 'cloud_sea_pierce' },
                    { label: '阴云密布', value: 'heavy_overcast' },
                    { label: '璀璨星夜', value: 'starry_night' }
                ]
            },
            makeInfoRow('渲染管线', 'scene.weather.backend')
        ],
        list: [
            {
                name: '太阳与昼夜轨迹',
                type: 'panel',
                code: 'scene.panel.sun',
                field: 'sun',
                form: [
                    makeInfoRow('当前时段', 'scene.weather.periodInfo'),
                    makeInfoRow('日出/日落', 'scene.weather.sunTimesInfo'),
                    makeInfoRow('日照/夜晚', 'scene.weather.dayNightInfo'),
                    makeInfoRow('太阳角度', 'scene.weather.sunAngleInfo'),
                    makeSliderRow('当前时间', 'scene.weather.timeOfDay', 0, 24, 0.05),
                    makeBoolRow('自动流逝', 'scene.weather.autoPlayTime', '播放', '暂停'),
                    makeSliderRow('流逝倍速', 'scene.weather.timeSpeed', 0.05, 3.0, 0.05),
                    makeSliderRow('年内积日', 'scene.weather.dayOfYear', 1, 365, 1),
                    makeSliderRow('地理纬度', 'scene.weather.latitude', -65, 65, 0.5),
                    makeSliderRow('地理经度', 'scene.weather.longitude', -180, 180, 0.5)
                ]
            },
            {
                name: '真·体积云 (低层)',
                type: 'panel',
                code: 'scene.panel.lowCloud',
                field: 'lowCloud',
                form: [
                    makeBoolRow('低层体积云', 'scene.weather.lowCloudEnabled'),
                    makeSliderRow('云量覆盖', 'scene.weather.coverage', 0, 1, 0.01),
                    makeSliderRow('云底高度', 'scene.weather.baseHeight', 120, 2000, 10),
                    makeSliderRow('云层厚度', 'scene.weather.thickness', 120, 1600, 10),
                    makeSliderRow('云团密度', 'scene.weather.density', 0.01, 0.2, 0.002),
                    makeSliderRow('空间尺度', 'scene.weather.cloudScale', 0.3, 2.5, 0.05),
                    makeSliderRow('细节侵蚀', 'scene.weather.detailErosion', 0, 1, 0.02),
                    makeSliderRow('银边散射', 'scene.weather.silverLining', 0, 2.0, 0.05),
                    makeSliderRow('步进次数', 'scene.weather.raymarchSteps', 20, 96, 2),
                    makeSliderRow('渲染比例', 'scene.weather.resolutionScale', 0.35, 1.0, 0.05)
                ]
            },
            {
                name: '高层卷云',
                type: 'panel',
                code: 'scene.panel.cirrus',
                field: 'cirrus',
                form: [
                    makeBoolRow('高层卷云', 'scene.weather.cirrusEnabled'),
                    makeSliderRow('卷云覆盖', 'scene.weather.cirrusCoverage', 0, 1, 0.01),
                    makeSliderRow('卷云高度', 'scene.weather.cirrusHeight', 1800, 7000, 50),
                    makeSliderRow('卷云浓度', 'scene.weather.cirrusDensity', 0, 1.5, 0.02),
                    makeSliderRow('丝缕尺度', 'scene.weather.cirrusScale', 0.3, 2.5, 0.05)
                ]
            },
            {
                name: '动态云影与风场',
                type: 'panel',
                code: 'scene.panel.shadowWind',
                field: 'shadowWind',
                form: [
                    makeBoolRow('地面云影', 'scene.weather.shadowEnabled'),
                    makeSliderRow('云影浓度', 'scene.weather.shadowStrength', 0, 2.0, 0.05),
                    makeSliderRow('半影柔和', 'scene.weather.shadowSoftness', 0.2, 2.0, 0.05),
                    makeSliderRow('高空风速', 'scene.weather.windSpeed', 0, 80, 1),
                    makeSliderRow('风向角度', 'scene.weather.windAngleDeg', 0, 360, 5)
                ]
            },
            {
                name: '物理大气与星空',
                type: 'panel',
                code: 'scene.panel.atmosphere',
                field: 'atmosphere',
                form: [
                    makeSliderRow('大气浑浊', 'scene.weather.turbidity', 1, 15, 0.2),
                    makeSliderRow('瑞利散射', 'scene.weather.rayleigh', 0.2, 3.5, 0.05),
                    makeSliderRow('米氏散射', 'scene.weather.mieCoefficient', 0.001, 0.03, 0.001),
                    makeSliderRow('空气透视', 'scene.weather.aerialPerspective', 0, 2.0, 0.05),
                    makeSliderRow('星空亮度', 'scene.weather.starIntensity', 0, 2.0, 0.05)
                ]
            },
            {
                name: '场景与环境光照',
                type: 'panel',
                code: 'scene.panel.stageLights',
                field: 'stageLights',
                form: [
                    makeBoolRow('平面与方块', 'scene.weather.showTestStage', '显示', '隐藏'),
                    makeBoolRow('坐标网格', 'scene.weather.showGrid', '显示', '隐藏'),
                    makeBoolRow('昼夜配光', 'scene.weather.autoSyncLights', '自动', '手动'),
                    makeSliderRow('画面曝光', 'scene.weather.exposure', 0.3, 2.2, 0.02),
                    {
                        name: '环境光色',
                        field: 'color',
                        code: 'scene.ambientLight.color',
                        type: 'multipart',
                        items: [
                            {
                                type: 'colorpicker',
                                code: 'scene.ambientLight.color.rgb',
                                field: 'rgb',
                                modes: ['rgb'],
                                style: { flex: '1 1 0%' }
                            },
                            {
                                type: 'input',
                                code: 'scene.ambientLight.color.hex',
                                field: 'hex'
                            }
                        ]
                    },
                    makeSliderRow('环境光强', 'scene.ambientLight.intensity.number', 0, 4, 0.05),
                    {
                        name: '半球天光',
                        field: 'skyColor',
                        code: 'scene.hemisphereLight.skyColor',
                        type: 'multipart',
                        items: [
                            {
                                type: 'colorpicker',
                                code: 'scene.hemisphereLight.skyColor.rgb',
                                field: 'rgb',
                                modes: ['rgb'],
                                style: { flex: '1 1 0%' }
                            },
                            {
                                type: 'input',
                                code: 'scene.hemisphereLight.skyColor.hex',
                                field: 'hex'
                            }
                        ]
                    },
                    makeSliderRow('半球光强', 'scene.hemisphereLight.intensity.number', 0, 4, 0.05)
                ]
            }
        ]
    }
};

export default scene;
