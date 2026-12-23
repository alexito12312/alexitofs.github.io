/* Datos, bolsa y formularios. La escena 3D escucha window.T */
(function(){
 var $=function(i){return document.getElementById(i)}, T=window.T={act:0,
  S:[{n:'Sandía',d:'De agua, con semillas',p:22,f:'#ff9aa5',c:'#f4485e'},{n:'Mango',d:'De agua, con chile encima',p:24,f:'#ffc02e',c:'#ff9416'},{n:'Limón',d:'De agua, con rodajas',p:22,f:'#b9e04a',c:'#d9f08c'},{n:'Fresa',d:'De leche, con fresas enteras',p:28,f:'#ffb09c',c:'#ffe3da'},{n:'Tamarindo',d:'De agua, con pulpa',p:22,f:'#e09a55',c:'#8a4a24'},{n:'Coco',d:'De leche, con coco rallado',p:28,f:'#7fd0ea',c:'#ffffff'}],
  B:[{n:'Sin baño',c:'#ffffff',p:0},{n:'Chocolate',c:'#4a2413',p:10},{n:'Chocolate blanco',c:'#f7e6c4',p:10},{n:'Chamoy',c:'#a3161c',p:7}],
  P:[{n:'Nada',c:'#ffffff',p:0},{n:'Nuez',c:'#b9814a',p:6},{n:'Chispas',c:'#ff4f8b',p:4},{n:'Coco rallado',c:'#fffaf0',p:4}],
  arma:{s:3,b:1,p:2}, pal:0, cambia:function(){}, armado:function(){}, fiesta:function(){}};
 var S=T.S,N=S.map(function(){return 0}),X=[];
 function pesos(n){return '$'+n.toLocaleString('es-MX')}
 function bolsa(){var c=X.length,t=0;N.forEach(function(n,i){c+=n;t+=n*S[i].p});X.forEach(function(x){t+=x.p});$('bolsa').hidden=!c;document.body.classList.toggle('conbolsa',!!c);$('btx').textContent=c+(c===1?' paleta, ':' paletas, ')+pesos(t);return t}
 T.ver=function(i){i=(i+6)%6;T.act=i;var s=S[i];$('snom').textContent=s.n;$('sdes').textContent=s.d;$('spre').textContent=pesos(s.p);$('scan').textContent=N[i];document.querySelectorAll('#puntos button').forEach(function(b,k){b.setAttribute('aria-current',k===i)});T.fondo();T.cambia(i)};
 T.zona='';T.fondo=function(){document.documentElement.style.setProperty('--f',T.zona==='arma'?S[T.arma.s].f:T.zona==='fiestas'||T.zona==='x'?'#ffc02e':S[T.act].f)};
 $('puntos').innerHTML=S.map(function(s,i){return '<button data-i="'+i+'" aria-label="'+s.n+'"></button>'}).join('');
 $('puntos').onclick=function(e){if(e.target.dataset.i)T.ver(+e.target.dataset.i)};
 $('ant').onclick=function(){T.ver(T.act-1)};$('sig').onclick=function(){T.ver(T.act+1)};
 $('mas').onclick=function(){N[T.act]++;$('scan').textContent=N[T.act];bolsa()};$('menos').onclick=function(){N[T.act]=Math.max(0,N[T.act]-1);$('scan').textContent=N[T.act];bolsa()};
 var x0=null,z=$('sabores');z.addEventListener('pointerdown',function(e){x0=e.clientX});addEventListener('pointerup',function(e){if(x0!==null&&Math.abs(e.clientX-x0)>50)T.ver(T.act+(e.clientX<x0?1:-1));x0=null});z.style.touchAction='pan-y';
 addEventListener('keydown',function(e){if(T.zona==='sabores'&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))T.ver(T.act+(e.key==='ArrowLeft'?-1:1))});
 /* arma la tuya */
 $('ops').innerHTML=[['s','Hielo',S],['b','Baño',T.B],['p','Encima',T.P]].map(function(g){return '<fieldset><legend>'+g[1]+'</legend><div class="ops">'+g[2].map(function(o,i){return '<label><input type="radio" name="'+g[0]+'" value="'+i+'"><span><i style="background:'+o.c+'"></i>'+o.n+'</span></label>'}).join('')+'</div></fieldset>'}).join('');
 function precio(){var a=T.arma;return S[a.s].p+T.B[a.b].p+T.P[a.p].p}
 function pinta(){['s','b','p'].forEach(function(k){document.querySelector('[name='+k+'][value="'+T.arma[k]+'"]').checked=true});$('apre').textContent=pesos(precio());T.fondo();T.armado()}
 $('ops').onchange=function(e){T.arma[e.target.name]=+e.target.value;pinta()};
 $('azar').onclick=function(){var v=JSON.stringify(T.arma);do{T.arma={s:Math.random()*6|0,b:Math.random()*4|0,p:Math.random()*4|0}}while(JSON.stringify(T.arma)===v);pinta()};
 $('aadd').onclick=function(){var a=T.arma;X.push({p:precio(),t:'1 de '+S[a.s].n.toLowerCase()+(a.b?' con '+T.B[a.b].n.toLowerCase():'')+(a.p?(a.b?' y ':' con ')+T.P[a.p].n.toLowerCase():'')});bolsa()};
 function dlg(t,m,n){$('dt').textContent=t;$('dm').textContent=m;$('dm').hidden=!m;$('dn').textContent=n;$('dlg').showModal()}
 $('dx').onclick=function(){$('dlg').close()};
 $('bolsa').onclick=function(){dlg('Así llega tu pedido','Hola, quiero pedir:\n'+N.map(function(n,i){return n?n+' de '+S[i].n.toLowerCase()+'\n':''}).join('')+X.map(function(x){return x.t+'\n'}).join('')+'Total: '+pesos(bolsa()),'En tu página, este botón abre WhatsApp con el mensaje ya escrito.')};
 $('mapa').onclick=function(){dlg('Cómo llegar','','En tu página, este botón abre Google Maps con la ruta a tu local.')};
 function fiesta(){var v=+$('inv').value;T.pal=Math.ceil(v*1.2/10)*10;$('ninv').textContent=v;$('npal').textContent=T.pal;$('nhor').textContent=v>100?'4 horas':'3 horas';$('npre').textContent=pesos(T.pal*22+600);T.fiesta()}
 $('inv').oninput=fiesta;$('apartar').onclick=function(){dlg('Así llega el mensaje','Hola, quiero el carrito para '+$('inv').value+' invitados ('+T.pal+' paletas). ¿Qué fechas tienen libres?','En tu página, este botón abre WhatsApp con el mensaje ya escrito.')};
 /* horario, hora de Mexico */
 var H=[[10,21],null,[11,20],[11,20],[11,20],[11,21],[10,21]],D=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'],a=new Date(Date.now()-6*36e5),d=a.getUTCDay(),h=a.getUTCHours();
 function hr(x){return (x>12?x-12:x)+(x>=12?' PM':' AM')}
 $('horas').innerHTML=[2,3,4,5,6,0,1].map(function(i){return '<tr'+(i===d?' class="hoy"':'')+'><td>'+D[i]+(i===d?', hoy':'')+'</td><td>'+(H[i]?hr(H[i][0])+' a '+hr(H[i][1]):'Cerrado')+'</td></tr>'}).join('');
 var q=H[d];$('abre').textContent=q&&h>=q[0]&&h<q[1]?'Abierto ahora, hasta las '+hr(q[1]):q&&h<q[0]?'Hoy abrimos a las '+hr(q[0]):'Cerrado por hoy';
 var ys=0;addEventListener('scroll',function(){var y=scrollY;if(Math.abs(y-ys)>6){document.body.classList.toggle('baja',y>ys&&y>140);ys=y}},{passive:true});
 T.ver(0);pinta();fiesta();
})();
