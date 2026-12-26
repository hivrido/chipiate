/**
 * Si un archivo de la página (JavaScript o CSS de Next) no baja, el HTML se
 * ve pero sin estilo o sin responder: pestañas, celular y colmena quedan
 * muertos. Este script lo detecta y recarga, una sola vez por minuto.
 *
 * - CSS: un guion en línea espera a las hojas de estilo que tiene antes, así
 *   que cuando corre ya se sabe cuál no llegó: queda sin hoja o, en Chrome, con una
 *   hoja sin reglas.
 * - JavaScript: después de `load`, React ya tiene que haber tomado el
 *   documento (`__reactContainer$…`); si no lo hizo, faltó un archivo.
 *
 * Nunca recarga una página que arrancó bien: a quien ya la está usando no se
 * le interrumpe nada.
 */
const GUION = `(function(){var k="hv-recarga:"+location.pathname;
function r(){if(navigator.onLine===false)return;
try{if(Date.now()-(+sessionStorage.getItem(k)||0)<60000)return;sessionStorage.setItem(k,String(Date.now()))}catch(x){return}
location.reload()}
var l=document.querySelectorAll('link[rel="stylesheet"][href*="/_next/static/"]');
for(var i=0;i<l.length;i++){var n=0;try{n=l[i].sheet.cssRules.length}catch(x){}if(!n)return r()}
addEventListener("load",function(){setTimeout(function(){
for(var p in document)if(p.indexOf("__reactContainer$")===0)return;
r()},1500)},{once:true})})()`;

export default function RecuperarCarga() {
  return <script dangerouslySetInnerHTML={{ __html: GUION }} />;
}
