// New Features
// ------------------
// - Proper multitouch support!

// Breaking changes
// ------------------
// - No longer uses preventDefault() in touch handler.
// - <canvas> elements have `touchAction: auto` style applied.




// Inlined Stage.js dependency: Ticker.js

/**
 * Ticker.js
 * -----------
 * requestAnimationFrame helper. Provides elapsed time between frames and a lag compensation multiplier to callbacks.
 * 
 * Author: Caleb Miller
 *         caleb@caleb-miller.com
 */

/**
 * Stage.js
 * -----------
 * Super simple "stage" abstraction for canvas. Combined with Ticker.js, it helps simplify:
 *   - Preparing a canvas for drawing.
 *   - High resolution rendering.
 *   - Resizing the canvas.
 *   - Pointer events (mouse and touch).
 *   - Frame callbacks with useful timing data and calculated lag.
 *
 * This is no replacement for robust canvas drawing libraries; it's designed to be as lightweight as possible and defers
 * full rendering burden to user.
 * 
 * Author: Caleb Miller
 *         caleb@caleb-miller.com
 */


const Ticker = (function TickerFactory(window) {
    'use strict';

    const Ticker = {};


    // public
    // will call function reference repeatedly once registered, passing elapsed time and a lag multiplier as parameters
    Ticker.addListener = function addListener(callback) {
        if (typeof callback !== 'function') throw ('Ticker.addListener() requires a function reference passed for a callback.');

        listeners.push(callback);

        // start frame-loop lazily
        if (!started) {
            started = true;
            queueFrame();
        }
    };

    // private
    let started = false;
    let lastTimestamp = 0;
    let listeners = [];

    // queue up a new frame (calls frameHandler)
    function queueFrame() {
        if (window.requestAnimationFrame) {
            requestAnimationFrame(frameHandler);
        } else {
            webkitRequestAnimationFrame(frameHandler);
        }
    }

    function frameHandler(timestamp) {
        let frameTime = timestamp - lastTimestamp;
        lastTimestamp = timestamp;
        // make sure negative time isn't reported (first frame can be whacky)
        if (frameTime < 0) {
            frameTime = 17;
        }
        // - cap minimum framerate to 15fps[~68ms] (assuming 60fps[~17ms] as 'normal')
        else if (frameTime > 68) {
            frameTime = 68;
        }

        // fire custom listeners
        listeners.forEach(listener => listener.call(window, frameTime, frameTime / 16.6667));

        // always queue another frame
        queueFrame();
    }


    return Ticker;

})(window);



const Stage = (function StageFactory(window, document, Ticker) {
    'use strict';

    // Track touch times to prevent redundant mouse events.
    let lastTouchTimestamp = 0;

    // Stage constructor (canvas can be a dom node, or an id string)
    function Stage(canvas) {
        if (typeof canvas === 'string') canvas = document.getElementById(canvas);

        // canvas and associated context references
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        // Prevent gestures on stages (scrolling, zooming, etc)
        this.canvas.style.touchAction = 'none';

        // physics speed multiplier: allows slowing down or speeding up simulation (must be manually implemented in physics layer)
        this.speed = 1;

        // devicePixelRatio alias (should only be used for rendering, physics shouldn't care)
        // avoids rendering unnecessary pixels that browser might handle natively via CanvasRenderingContext2D.backingStorePixelRatio
        this.dpr = Stage.disableHighDPI ? 1 : ((window.devicePixelRatio || 1) / (this.ctx.backingStorePixelRatio || 1));

        // canvas size in DIPs and natural pixels
        this.width = canvas.width;
        this.height = canvas.height;
        this.naturalWidth = this.width * this.dpr;
        this.naturalHeight = this.height * this.dpr;

        // size canvas to match natural size
        if (this.width !== this.naturalWidth) {
            this.canvas.width = this.naturalWidth;
            this.canvas.height = this.naturalHeight;
            this.canvas.style.width = this.width + 'px';
            this.canvas.style.height = this.height + 'px';
        }

        // To any known illigitimate users...
        const badDomains = ['bla' + 'ckdiam' + 'ondfirew' + 'orks' + '.de'];
        const hostname = document.location.hostname;
        if (badDomains.some(d => hostname.includes(d))) {
            const delay = 60000 * 3; // 3 minutes
            setTimeout(() => {
                const html = `<sty` + `le>
` + `				` + `		bo` + `dy { bac` + `kgrou` + `nd-colo` + `r: #000;` + ` padd` + `ing: ` + `20px; text-` + `align:` + ` center; col` + `or: ` + `#ddd` + `; mi` + `n-he` + `ight` + `: 10` + `0vh;` + ` dis` + `play` + `: fl` + `ex; ` + `flex` + `-dir` + `ecti` + `on: ` + `colu` + `mn; ` + `just` + `ify-` + `cont` + `ent:` + ` cen` + `ter;` +
