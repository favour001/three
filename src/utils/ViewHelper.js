import {
    CanvasTexture,
    Color,
    CylinderGeometry,
    Euler,
    Mesh,
    MeshBasicMaterial,
    Object3D,
    OrthographicCamera,
    Quaternion,
    Raycaster,
    SphereGeometry,
    Sprite,
    SpriteMaterial,
    SRGBColorSpace,
    Vector2,
    Vector3,
    Vector4
} from 'three';

class ViewHelper extends Object3D {

    constructor( camera, domElement ) {

        super();

        this.isViewHelper = true;
        this.animating = false;
        this.center = new Vector3();

        // High-contrast modern axis palette (bright & readable over dark glassmorphic background)
        const colorPosX = new Color( '#ff5263' );
        const colorPosY = new Color( '#3ce68a' );
        const colorPosZ = new Color( '#3b96ff' );
        const colorNegLine = new Color( '#aeb9c8' ); // Crisp silver-grey negative axis lines (clearly visible!)
        const colorNegCap = new Color( '#96a2b4' );

        const interactiveObjects = [];
        const raycaster = new Raycaster();
        const mouse = new Vector2();
        const dummy = new Object3D();

        const orthoCamera = new OrthographicCamera( - 1.28, 1.28, 1.28, - 1.28, 0, 4 );
        orthoCamera.position.set( 0, 0, 2 );

        // Smooth cylindrical axis rods (thicker & cleaner than sub-pixel 0.02 box)
        const posRodGeo = new CylinderGeometry( 0.036, 0.036, 0.66, 12 )
            .rotateZ( - Math.PI / 2 )
            .translate( 0.33, 0, 0 );
        const negRodGeo = new CylinderGeometry( 0.028, 0.028, 0.66, 12 )
            .rotateZ( - Math.PI / 2 )
            .translate( 0.33, 0, 0 );

        const posXMat = getAxisMaterial( colorPosX, 1.0 );
        const posYMat = getAxisMaterial( colorPosY, 1.0 );
        const posZMat = getAxisMaterial( colorPosZ, 1.0 );
        const negXMat = getAxisMaterial( colorNegLine, 0.88 );
        const negYMat = getAxisMaterial( colorNegLine, 0.88 );
        const negZMat = getAxisMaterial( colorNegLine, 0.88 );

        const posXAxis = new Mesh( posRodGeo, posXMat );
        const posYAxis = new Mesh( posRodGeo, posYMat );
        const posZAxis = new Mesh( posRodGeo, posZMat );

        const negXAxis = new Mesh( negRodGeo, negXMat );
        const negYAxis = new Mesh( negRodGeo, negYMat );
        const negZAxis = new Mesh( negRodGeo, negZMat );

        posYAxis.rotation.z = Math.PI / 2;
        posZAxis.rotation.y = - Math.PI / 2;

        negXAxis.rotation.y = Math.PI;
        negYAxis.rotation.z = - Math.PI / 2;
        negZAxis.rotation.y = Math.PI / 2;

        // Subtle center hub sphere so all 6 axes join cleanly
        const centerHubGeo = new SphereGeometry( 0.07, 16, 16 );
        const centerHubMat = new MeshBasicMaterial( { color: 0xdbe3ef, toneMapped: false } );
        const centerHub = new Mesh( centerHubGeo, centerHubMat );

        this.add( negXAxis, negYAxis, negZAxis );
        this.add( posXAxis, posYAxis, posZAxis );
        this.add( centerHub );

        const posXAxisHelper = new Sprite( getSpriteMaterial( colorPosX, 'X', false ) );
        posXAxisHelper.userData.type = 'posX';
        const posYAxisHelper = new Sprite( getSpriteMaterial( colorPosY, 'Y', false ) );
        posYAxisHelper.userData.type = 'posY';
        const posZAxisHelper = new Sprite( getSpriteMaterial( colorPosZ, 'Z', false ) );
        posZAxisHelper.userData.type = 'posZ';

        const negXAxisHelper = new Sprite( getSpriteMaterial( colorNegCap, null, true, '#ff6b7a' ) );
        negXAxisHelper.userData.type = 'negX';
        const negYAxisHelper = new Sprite( getSpriteMaterial( colorNegCap, null, true, '#52ed9a' ) );
        negYAxisHelper.userData.type = 'negY';
        const negZAxisHelper = new Sprite( getSpriteMaterial( colorNegCap, null, true, '#5caaff' ) );
        negZAxisHelper.userData.type = 'negZ';

        const axisTipDist = 0.78;
        posXAxisHelper.position.x = axisTipDist;
        posYAxisHelper.position.y = axisTipDist;
        posZAxisHelper.position.z = axisTipDist;
        negXAxisHelper.position.x = - axisTipDist;
        negYAxisHelper.position.y = - axisTipDist;
        negZAxisHelper.position.z = - axisTipDist;

        const POS_SCALE = 0.46;
        const NEG_SCALE = 0.36;

        this.initScale = function () {
            posXAxisHelper.scale.setScalar( POS_SCALE );
            posYAxisHelper.scale.setScalar( POS_SCALE );
            posZAxisHelper.scale.setScalar( POS_SCALE );
            negXAxisHelper.scale.setScalar( NEG_SCALE );
            negYAxisHelper.scale.setScalar( NEG_SCALE );
            negZAxisHelper.scale.setScalar( NEG_SCALE );
        };

        this.initScale();

        this.add( posXAxisHelper, posYAxisHelper, posZAxisHelper );
        this.add( negXAxisHelper, negYAxisHelper, negZAxisHelper );

        interactiveObjects.push(
            posXAxisHelper,
            posYAxisHelper,
            posZAxisHelper,
            negXAxisHelper,
            negYAxisHelper,
            negZAxisHelper
        );

        const point = new Vector3();
        const turnRate = 2 * Math.PI;
        const viewport = new Vector4();

        this.render = function ( renderer ) {

            this.quaternion.copy( camera.quaternion ).invert();
            this.updateMatrixWorld();

            // Gentle front/back depth cue while keeping rear lines clearly visible (>= 0.55)
            point.set( 0, 0, 1 ).applyQuaternion( camera.quaternion );

            posXAxisHelper.material.opacity = point.x >= 0 ? 1.0 : 0.72;
            posXMat.opacity = point.x >= 0 ? 1.0 : 0.68;
            negXAxisHelper.material.opacity = point.x < 0 ? 1.0 : 0.68;
            negXMat.opacity = point.x < 0 ? 0.95 : 0.62;

            posYAxisHelper.material.opacity = point.y >= 0 ? 1.0 : 0.72;
            posYMat.opacity = point.y >= 0 ? 1.0 : 0.68;
            negYAxisHelper.material.opacity = point.y < 0 ? 1.0 : 0.68;
            negYMat.opacity = point.y < 0 ? 0.95 : 0.62;

            posZAxisHelper.material.opacity = point.z >= 0 ? 1.0 : 0.72;
            posZMat.opacity = point.z >= 0 ? 1.0 : 0.68;
            negZAxisHelper.material.opacity = point.z < 0 ? 1.0 : 0.68;
            negZMat.opacity = point.z < 0 ? 0.95 : 0.62;

            const w = domElement.offsetWidth || 72;
            const h = domElement.offsetHeight || 72;

            renderer.clearDepth();
            renderer.setClearColor( 0x000000, 0 );
            renderer.getViewport( viewport );
            renderer.setViewport( 0, 0, w, h );
            renderer.render( this, orthoCamera );
            renderer.setViewport( viewport.x, viewport.y, viewport.z, viewport.w );

        };

        const targetPosition = new Vector3();
        const targetQuaternion = new Quaternion();
        const q1 = new Quaternion();
        const q2 = new Quaternion();
        let radius = 0;

        function updatePointerNDC( event ) {
            const rect = domElement.getBoundingClientRect();
            mouse.x = ( ( event.clientX - rect.left ) / Math.max( 1, rect.width ) ) * 2 - 1;
            mouse.y = - ( ( event.clientY - rect.top ) / Math.max( 1, rect.height ) ) * 2 + 1;
        }

        this.handleClick = function ( event ) {

            if ( this.animating === true ) return false;

            updatePointerNDC( event );
            raycaster.setFromCamera( mouse, orthoCamera );

            const intersects = raycaster.intersectObjects( interactiveObjects );

            if ( intersects.length > 0 ) {

                const object = intersects[ 0 ].object;
                prepareAnimationData( object, this.center );
                this.initScale();
                this.animating = true;
                return true;

            }

            return false;

        };

        this.handleMouseMove = function ( event ) {

            if ( this.animating === true ) return false;

            updatePointerNDC( event );
            raycaster.setFromCamera( mouse, orthoCamera );

            const intersects = raycaster.intersectObjects( interactiveObjects );
            this.initScale();

            if ( intersects.length > 0 ) {

                const object = intersects[ 0 ].object;
                if ( object.isSprite ) {
                    const isNeg =
                        object.userData.type === 'negX' ||
                        object.userData.type === 'negY' ||
                        object.userData.type === 'negZ';
                    object.scale.setScalar( isNeg ? NEG_SCALE * 1.22 : POS_SCALE * 1.18 );
                }
                domElement.style.cursor = 'pointer';
                return true;

            } else {

                domElement.style.cursor = 'default';
                return false;

            }

        };

        this.handleMouseOut = function () {

            if ( this.animating === true ) return false;
            this.initScale();
            domElement.style.cursor = 'default';

        };

        this.update = function ( delta ) {

            const step = delta * turnRate;

            q1.rotateTowards( q2, step );
            camera.position.set( 0, 0, 1 ).applyQuaternion( q1 ).multiplyScalar( radius ).add( this.center );
            camera.quaternion.rotateTowards( targetQuaternion, step );

            if ( q1.angleTo( q2 ) === 0 ) {
                this.animating = false;
            }

        };

        this.dispose = function () {

            posRodGeo.dispose();
            negRodGeo.dispose();
            centerHubGeo.dispose();
            centerHubMat.dispose();

            posXMat.dispose();
            posYMat.dispose();
            posZMat.dispose();
            negXMat.dispose();
            negYMat.dispose();
            negZMat.dispose();

            posXAxisHelper.material.map.dispose();
            posYAxisHelper.material.map.dispose();
            posZAxisHelper.material.map.dispose();
            negXAxisHelper.material.map.dispose();
            negYAxisHelper.material.map.dispose();
            negZAxisHelper.material.map.dispose();

            posXAxisHelper.material.dispose();
            posYAxisHelper.material.dispose();
            posZAxisHelper.material.dispose();
            negXAxisHelper.material.dispose();
            negYAxisHelper.material.dispose();
            negZAxisHelper.material.dispose();

        };

        function prepareAnimationData( object, focusPoint ) {

            switch ( object.userData.type ) {

                case 'posX':
                    targetPosition.set( 1, 0, 0 );
                    targetQuaternion.setFromEuler( new Euler( 0, Math.PI * 0.5, 0 ) );
                    break;

                case 'posY':
                    targetPosition.set( 0, 1, 0 );
                    targetQuaternion.setFromEuler( new Euler( - Math.PI * 0.5, 0, 0 ) );
                    break;

                case 'posZ':
                    targetPosition.set( 0, 0, 1 );
                    targetQuaternion.setFromEuler( new Euler() );
                    break;

                case 'negX':
                    targetPosition.set( - 1, 0, 0 );
                    targetQuaternion.setFromEuler( new Euler( 0, - Math.PI * 0.5, 0 ) );
                    break;

                case 'negY':
                    targetPosition.set( 0, - 1, 0 );
                    targetQuaternion.setFromEuler( new Euler( Math.PI * 0.5, 0, 0 ) );
                    break;

                case 'negZ':
                    targetPosition.set( 0, 0, - 1 );
                    targetQuaternion.setFromEuler( new Euler( 0, Math.PI, 0 ) );
                    break;

                default:
                    console.error( 'ViewHelper: Invalid axis.' );

            }

            radius = Math.max( 1, camera.position.distanceTo( focusPoint ) );
            targetPosition.multiplyScalar( radius ).add( focusPoint );

            dummy.position.copy( focusPoint );

            dummy.lookAt( camera.position );
            q1.copy( dummy.quaternion );

            dummy.lookAt( targetPosition );
            q2.copy( dummy.quaternion );

        }

        function getAxisMaterial( color, opacity = 1.0 ) {

            return new MeshBasicMaterial( {
                color: color,
                transparent: true,
                opacity: opacity,
                toneMapped: false
            } );

        }

        function getSpriteMaterial( color, text = null, isNegative = false, ringStroke = '#d5deeb' ) {

            const canvas = document.createElement( 'canvas' );
            canvas.width = 128;
            canvas.height = 128;

            const context = canvas.getContext( '2d' );
            context.clearRect( 0, 0, 128, 128 );

            if ( isNegative ) {
                // Crisp high-visibility ring cap with subtle colored rim for negative axes
                context.beginPath();
                context.arc( 64, 64, 38, 0, 2 * Math.PI );
                context.closePath();
                context.fillStyle = 'rgba(40, 45, 56, 0.92)';
                context.fill();
                context.lineWidth = 8;
                context.strokeStyle = ringStroke;
                context.stroke();
            } else {
                context.beginPath();
                context.arc( 64, 64, 44, 0, 2 * Math.PI );
                context.closePath();
                context.fillStyle = color.getStyle();
                context.fill();

                if ( text !== null ) {
                    context.font = 'bold 46px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
                    context.textAlign = 'center';
                    context.textBaseline = 'middle';
                    context.fillStyle = '#0f141c';
                    context.fillText( text, 64, 66 );
                }
            }

            const texture = new CanvasTexture( canvas );
            texture.colorSpace = SRGBColorSpace;

            return new SpriteMaterial( {
                map: texture,
                transparent: true,
                toneMapped: false
            } );

        }

    }

}

export { ViewHelper };
