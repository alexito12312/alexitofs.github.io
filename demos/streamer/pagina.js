(function(){
 var $=function(i){return document.getElementById(i)},Q=window.Q={alerta:function(){},son:null};
 /* horario: 0 = domingo. Hora de Ciudad de Mexico (UTC-6 todo el año) */
 var H={1:'Granjas',2:'Terror',4:'Pueblitos',5:'Terror',6:'Con chat'},HORA=23,D=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'],DL=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
 function mx(){return new Date(Date.now()-6*36e5)}var hoy=mx().getUTCDay();
 $('semana').innerHTML=[1,2,3,4,5,6,0].map(function(d){return '<li class="'+(d===hoy?'hoy ':'')+(H[d]?'':'no')+'"><b>'+D[d]+'</b>'+(H[d]||'Duermo')+'</li>'}).join('');
 function prox(){var a=mx(),t;for(var i=-1;i<8;i++){t=new Date(Date.UTC(a.getUTCFullYear(),a.getUTCMonth(),a.getUTCDate()+i,HORA));var d=t.getUTCDay();if(!H[d]||t.getTime()+3*36e5<=a.getTime())continue;var m=Math.floor((t-a)/6e4);
  if(m<=0){$('cuando').textContent='En vivo ahora';$('falta').textContent='Toca '+H[d].toLowerCase()+' hasta las 2 AM'}else{$('cuando').textContent=(i===0?'Hoy':i===1?'Mañana':'El '+DL[d])+' a las 11 PM';$('falta').textContent='Faltan '+(m>=1440?Math.floor(m/1440)+' d ':'')+Math.floor(m%1440/60)+' h '+m%60+' min, hora de México'}return}}
 prox();setInterval(prox,2e4);
 var ta;document.querySelectorAll('[data-red]').forEach(function(b){b.onclick=function(){$('aviso').textContent='En tu página, este botón abre '+b.dataset.red+'.';$('aviso').classList.add('ver');clearTimeout(ta);ta=setTimeout(function(){$('aviso').classList.remove('ver')},2600)}});
 /* sonidos hechos con el navegador, solo si la persona los prende */
 var ac=null;function tono(f,t,d,tp,v,f2){var o=ac.createOscillator(),g=ac.createGain();o.type=tp;o.frequency.setValueAtTime(f,ac.currentTime+t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,ac.currentTime+t+d);g.gain.setValueAtTime(0,ac.currentTime+t);g.gain.linearRampToValueAtTime(v,ac.currentTime+t+.012);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t+d);o.connect(g).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+d+.02)}
 Q.suena=function(k){if(!Q.son)return;if(k==='croa')for(var i=0;i<9;i++)tono(150+i*7,i*.032,.045,'sawtooth',.09,95);else if(k==='come'){tono(900,0,.09,'sine',.14,300);tono(180,.12,.12,'triangle',.2,90)}else[523,659,784,1047].slice(0,k==='seguir'?3:4).forEach(function(f,i){tono(f,i*.09,.28,'triangle',.13)})};
 $('son').onclick=function(){Q.son=!Q.son;if(Q.son&&!ac)ac=new (window.AudioContext||window.webkitAudioContext)();this.textContent='Sonido: '+(Q.son?'sí':'no');this.setAttribute('aria-pressed',Q.son);Q.suena('croa')};
 var tl,TX={seguir:'¡Nuevo seguidor!',sub:'¡Se suscribió! Croac',raid:'¡Raid de 40 ranitas!'};
 document.querySelectorAll('[data-al]').forEach(function(b){b.onclick=function(){var k=b.dataset.al;$('alerta').textContent=TX[k];$('alerta').classList.add('ver');clearTimeout(tl);tl=setTimeout(function(){$('alerta').classList.remove('ver')},k==='raid'?5200:3000);Q.suena(k);Q.alerta(k)}});
})();
