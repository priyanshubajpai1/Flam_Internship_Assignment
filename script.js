const SIM_SETTINGS ={
    width:window.innerWidth,
    height: window.innerHeight,
    tension:0.08,       
    friction:0.85,      
    step:0.01,           
    tanLength: 40,        
    renderTangents: true  
};


class Vector2D{
    constructor(x, y){
        this.x =x;
        this.y =y;
    }

    plus(v) {
        return new Vector2D(
            this.x + v.x, 
            this.y + v.y
        );
    }
    minus(v) {
        return new Vector2D(
            this.x- v.x, 
            this.y - v.y
        );
    }
    scale(s) {
        return new Vector2D(
            this.x *s,
            this.y * s
        );
    }
    
    getLength(){ 
        return Math.sqrt(
            this.x ** 2 
            + this.y ** 2
        ); 
    }
    
    getUnitVector(){
        const len= this.getLength();
        return len=== 0 
        ? new Vector2D(0, 0) 
        : new Vector2D(
            this.x / len,  
            this.y / len
        );
    }
}


class SpringNode {

    constructor(startX, startY){
        this.currPos = new Vector2D(
            startX, 
            startY
        );
        this.destPos= new Vector2D(
            startX, 
            startY
        );
        this.velocity= new Vector2D(
            0, 
            0
        );
        this.acceleration= new Vector2D(
            0, 
            0
        );
    }

    tick() {
        const distVector = this.destPos.minus(this.currPos);
        const force = distVector.scale(SIM_SETTINGS.tension);

        this.acceleration = force;
        this.velocity = this.velocity.plus(this.acceleration);
        this.velocity = this.velocity.scale(SIM_SETTINGS.friction);
        this.currPos = this.currPos.plus(this.velocity);
    }
}


const view = 
document.getElementById('simulationCanvas');
const painter = 
view.getContext('2d');


const updateCanvasDimensions = () => {
    view.width = 
    window.innerWidth;
    view.height = 
    window.innerHeight;
    SIM_SETTINGS.width= 
    view.width;
    SIM_SETTINGS.height= 
    view.height;


    if(typeof anchorLeft !== 'undefined'){
        const midY =view.height / 2;
        anchorLeft.x= 50; 
        anchorLeft.y = midY;
        anchorRight.x = view.width - 50; 
        anchorRight.y = midY;

        controlNode1.destPos = new Vector2D(
            view.width * 0.33, 
            midY
        );
        controlNode2.destPos = new Vector2D(
            view.width * 0.66, 
            midY
        );
    }
};

window.addEventListener(
    'resize', 
    updateCanvasDimensions
);


const anchorLeft = new Vector2D(
    50, 
    window.innerHeight /2
);
const anchorRight = new Vector2D(
    window.innerWidth- 50, 
    window.innerHeight /2
);


const controlNode1 = new SpringNode(
    window.innerWidth *0.33,
    window.innerHeight /2
);
const controlNode2 = new SpringNode(
    window.innerWidth *0.66, 
    window.innerHeight /2
);


const cursor = {
    x: 0, 
    y: 0 
};

updateCanvasDimensions();


function calculateBezierPoint(t,p0,p1, p2,p3){
    const invT = 1 - t;
    const invT2 = invT *invT;
    const invT3 = invT2 * invT;
    const t2 = t * t;
    const t3 = t2 * t;

    const xVal = (invT3 * p0.x) 
                + (3 * invT2 * t * p1.x) 
                + (3 * invT * t2 * p2.x) 
                + (t3 * p3.x);
    const yVal = 
                (invT3 * p0.y) 
                + (3 * invT2 * t * p1.y) 
                + (3 * invT * t2 * p2.y) 
                + (t3 *p3.y);

    return new Vector2D(xVal, yVal);
}


function calculateBezierTangent(t, p0, p1, p2, p3){
    const invT = 1 - t;

    const termA = p1.minus(p0).scale(3 * invT * invT);
    const termB = p2.minus(p1).scale(6 * invT * t);
    const termC = p3.minus(p2).scale(3 * t * t);

    return termA.plus(termB).plus(termC);
}

view.addEventListener('mousemove',(evt) =>{
    const bounds = 
    view.getBoundingClientRect();
    cursor.x = 
    evt.clientX - bounds.left;
    cursor.y = 
    evt.clientY - bounds.top;

    controlNode1.destPos.x = cursor.x;
    controlNode1.destPos.y = cursor.y;

    const centerAxis = SIM_SETTINGS.width / 2;
    const deviation = cursor.x - centerAxis;
    controlNode2.destPos.x = centerAxis - deviation;
    controlNode2.destPos.y = cursor.y;
});


view.addEventListener('mouseleave',() =>{
    const midY = 
    SIM_SETTINGS.height / 2;
    controlNode1.destPos = 
    new Vector2D(SIM_SETTINGS.width * 0.33, midY);
    controlNode2.destPos = 
    new Vector2D(SIM_SETTINGS.width * 0.66, midY);
});


let previousTimestamp = 0;
let frameRate = 0;

function renderScene(timestamp) {
    
    if (previousTimestamp > 0) {
        const elapsed = timestamp - previousTimestamp;
        const currentFPS = 1000 / elapsed;
        
        frameRate = (frameRate * 0.9) + (currentFPS * 0.1);
    }
    previousTimestamp = timestamp;

   
    controlNode1.tick();
    controlNode2.tick();

    
    painter.clearRect(0, 0, view.width, view.height);

    
    if(SIM_SETTINGS.renderTangents){
        painter.strokeStyle ="rgba(100, 200, 255, 0.3)";
        painter.lineWidth= 1;
        painter.beginPath();
        
        
        for(let tVal=0;tVal<=1;tVal+=0.1){
            const origin = calculateBezierPoint(
                tVal, 
                anchorLeft, 
                controlNode1.currPos, 
                controlNode2.currPos, 
                anchorRight
            );
            const direction = calculateBezierTangent(
                tVal, 
                anchorLeft, 
                controlNode1.currPos, 
                controlNode2.currPos, 
                anchorRight
            ).getUnitVector();
            const tip = origin.plus(direction.scale(SIM_SETTINGS.tanLength));
            
            painter.moveTo(origin.x, origin.y);
            painter.lineTo(tip.x, tip.y);
        }
        painter.stroke();
    }

    
    painter.strokeStyle ="#ff0055";
    painter.lineWidth =4;
    painter.lineCap ='round';
    painter.lineJoin ='round';
    painter.beginPath();

    painter.moveTo(anchorLeft.x, anchorLeft.y);

    
    const inc= SIM_SETTINGS.step;
    for(let t=inc;t<=1;t+=inc){
        const pt = calculateBezierPoint(
            t, 
            anchorLeft, 
            controlNode1.currPos, 
            controlNode2.currPos, 
            anchorRight
        );
        painter.lineTo(pt.x, pt.y);
    }
    
    
    painter.lineTo(anchorRight.x, anchorRight.y);
    painter.stroke();

    
    painter.fillStyle = "#ffffff";
    

    renderDot(anchorLeft.x, anchorLeft.y, 4);
    renderDot(anchorRight.x, anchorRight.y, 4);


    painter.strokeStyle = "rgba(255, 255, 255, 0.2)";
    painter.lineWidth = 1;
    

    painter.beginPath();
    painter.moveTo(
        anchorLeft.x, 
        anchorLeft.y
    );
    painter.lineTo(
        controlNode1.currPos.x, 
        controlNode1.currPos.y
    );
    painter.stroke();

    painter.beginPath();
    painter.moveTo(
        anchorRight.x, 
        anchorRight.y
    );
    painter.lineTo(
        controlNode2.currPos.x, 
        controlNode2.currPos.y
    );
    painter.stroke();

    painter.fillStyle = "#00ff88";
    renderDot(
        controlNode1.currPos.x, controlNode1.currPos.y, 6
    );
    renderDot(
        controlNode2.currPos.x, controlNode2.currPos.y, 6
    );


    painter.fillStyle="#00ff88";
    painter.font="bold 16px Courier New";
    painter.fillText(`FPS: ${Math.round(frameRate)}`, 20, 30);
    
    painter.fillStyle="#888";
    painter.font="12px sans-serif";
    painter.fillText("Interact with cursor", 20, 50);

    requestAnimationFrame(renderScene);
}


function renderDot(posX, posY, radius){
    painter.beginPath();
    painter.arc(
        posX, 
        posY, 
        radius, 
        0, 
        Math.PI * 2
    );
    painter.fill();
}


requestAnimationFrame(renderScene);