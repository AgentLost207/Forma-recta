// Variables globales
let offsetX = 0;
let offsetY = 0;
let dragging = false;
let startX, startY;

function mostrarInputs(){
  const forma = document.getElementById("formSelect").value;
  const cont  = document.getElementById("inputsContainer");
  cont.innerHTML = "";

  const campos = {
    explicita: ["m","b"],
    canonica: ["a","b"],
    general: ["A","B","C"],
    vertical: ["k"],
    continua: ["x1","y1","a","b"],
    parametrica: ["x1","y1","v1","v2"],
    puntopendiente: ["x1","y1","m"]
  };

  if(campos[forma]){
    campos[forma].forEach(c=>{
      const inp = document.createElement("input");
      inp.type="number";
      inp.id   =c;
      inp.placeholder=c;
      cont.appendChild(inp);
    });
  }
}

function setupCanvasEvents(){
  const canvas=document.getElementById("canvas");

  canvas.addEventListener("mousedown",(e)=>{
    dragging=true;
    startX  = e.clientX;
    startY  = e.clientY;
  });

  canvas.addEventListener("mousemove",(e)=>{
    if(dragging){
      offsetX += (e.clientX - startX);
      offsetY += (e.clientY - startY);
      startX   = e.clientX;
      startY   = e.clientY;
      graficar(false);
    }
  });

  canvas.addEventListener("mouseup", ()=> dragging=false);
  canvas.addEventListener("mouseleave", ()=> dragging=false);
}

function graficar(fromButton=true){
  const canvas=document.getElementById("canvas");
  const ctx   =canvas.getContext("2d");
  ctx.clearRect(0,0,canvas.width,canvas.height);

  // Dibujar ejes desplazados
  const centerX = canvas.width/2  + offsetX;
  const centerY = canvas.height/2 + offsetY;
  ctx.beginPath();
  ctx.moveTo(0,       centerY);
  ctx.lineTo(canvas.width,centerY);
  ctx.moveTo(centerX,0);
  ctx.lineTo(centerX,canvas.height);
  ctx.stroke();

  // Escala (25px ⇒ 1 unidad)
  const scale = 25;

  // Rango visible de valores (en coordenadas)
  const minX = Math.floor(((0        - centerX)/scale));
  const maxX = Math.ceil ( ((canvas.width  - centerX)/scale));
  const minY = Math.floor(((centerY - canvas.height)/scale));
  const maxY = Math.ceil ( (centerY / scale));

  ctx.font = "11px Arial";

  // Marcas y números para eje X
  for(let i=minX; i<=maxX; i++){
    const px = centerX + i*scale;
    ctx.beginPath();
    ctx.moveTo(px, centerY - 4);
    ctx.lineTo(px, centerY + 4);
    ctx.stroke();
    ctx.fillText(i.toString(), px - 6, centerY + 14);
  }

  // Marcas y números para eje Y
  for(let i=minY; i<=maxY; i++){
    const py = centerY - i*scale;
    ctx.beginPath();
    ctx.moveTo(centerX - 4, py);
    ctx.lineTo(centerX + 4, py);
    ctx.stroke();
    if(i !== 0){
      ctx.fillText(i.toString(), centerX + 6, py + 4);
    }
  }

  // Transformación a píxel (con desplazamiento)
  const toPixel = (x,y)=>({
    px: centerX + x*scale,
    py: centerY - y*scale
  });

  if(fromButton){
    window.cachedP1P2 = calcularPuntosLinea();
  }

  const datos = window.cachedP1P2;
  if(datos){
    const c1=toPixel(datos.p1.x,datos.p1.y);
    const c2=toPixel(datos.p2.x,datos.p2.y);
    ctx.beginPath();
    ctx.moveTo(c1.px,c1.py);
    ctx.lineTo(c2.px,c2.py);
    ctx.stroke();
  }
}

function calcularPuntosLinea(){
  const f = document.getElementById("formSelect").value;
  let p1,p2;

  switch(f){
    case "explicita":
      const m = parseFloat(document.getElementById("m").value);
      const b = parseFloat(document.getElementById("b").value);
      p1={x:-100, y:m*(-100)+b};
      p2={x: 100, y:m*100 +b};
      break;
    case "canonica":
      const a = parseFloat(document.getElementById("a").value);
      const b2= parseFloat(document.getElementById("b").value);
      p1={x:a, y:0};
      p2={x:0, y:b2};
      break;
    case "general":
      const A=parseFloat(document.getElementById("A").value);
      const B=parseFloat(document.getElementById("B").value);
      const C=parseFloat(document.getElementById("C").value);
      p1={x:-100, y:-(A*(-100)+C)/B};
      p2={x: 100, y:-(A*100 +C)/B};
      break;
    case "vertical":
      const k=parseFloat(document.getElementById("k").value);
      p1={x:k,y:-100};
      p2={x:k,y:100};
      break;
    case "continua":
      var x1=parseFloat(document.getElementById("x1").value),
          y1=parseFloat(document.getElementById("y1").value),
          a1=parseFloat(document.getElementById("a").value),
          b1=parseFloat(document.getElementById("b").value);
      p1={x:x1-100*a1, y:y1-100*b1};
      p2={x:x1+100*a1, y:y1+100*b1};
      break;
    case "parametrica":
      var xp=parseFloat(document.getElementById("x1").value),
          yp=parseFloat(document.getElementById("y1").value),
          v1=parseFloat(document.getElementById("v1").value),
          v2=parseFloat(document.getElementById("v2").value);
      p1={x:xp-100*v1, y:yp-100*v2};
      p2={x:xp+100*v1, y:yp+100*v2};
      break;
    case "puntopendiente":
      var xpp=parseFloat(document.getElementById("x1").value),
          ypp=parseFloat(document.getElementById("y1").value),
          mp =parseFloat(document.getElementById("m").value);
      p1={x:-100, y:mp*(-100-xpp)+ypp};
      p2={x: 100, y:mp*( 100-xpp)+ypp};
      break;
  }
  return {p1,p2};
}

// Inicial
mostrarInputs();
setupCanvasEvents();
