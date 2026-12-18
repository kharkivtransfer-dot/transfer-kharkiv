/* Transfer Kharkiv — новорічний шар. Без бібліотек. Автовимкнення після 15.01.2027 23:59 (Київ). */
(function(){
  var ON=true; // ← ОДИН ПРАПОРЕЦЬ: false — вимкнути новорічні прикраси на всьому сайті (промокод працює й далі)
  var END=Date.UTC(2027,0,15,21,59,59); // 15.01.2027 23:59:59 Europe/Kyiv (UTC+2)
  var root=document.documentElement;
  if(!ON||Date.now()>END||root.getAttribute('data-ny')==='off')return;
  var W=innerWidth,mob=W<768,desk=W>=1080,NS='http://www.w3.org/2000/svg';
  var C=['#5B86F0','#FFC861','#EEF2F7','#FF7A45'];
  function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e}
  function run(){
    root.classList.add('ny-on');
    // 1. Гірлянда під шапкою
    var hdr=document.querySelector('[data-ny-header]')||document.querySelector('header');
    if(hdr){
      if(getComputedStyle(hdr).position==='static')hdr.style.position='relative';
      var n=desk?30:mob?12:20,seg=desk?6:mob?3:4,y=function(u){return 3+15*Math.sin(Math.PI*((u*seg)%1))};
      var d='';for(var i=0;i<=120;i++){var u=i/120;d+=(i?'L':'M')+(u*100).toFixed(2)+' '+y(u).toFixed(2)}
      var g=el('div','ny-garland','<svg viewBox="0 0 100 30" preserveAspectRatio="none"><path d="'+d+'" fill="none" stroke="#2A3A55" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg>');
      g.setAttribute('aria-hidden','true');
      for(var k=0;k<n;k++){var uu=(k+.5)/n,c=C[k%4],b=el('span','ny-bulb','<i></i><b></b>');
        b.style.left=(uu*100).toFixed(2)+'%';b.style.top=y(uu).toFixed(1)+'px';
        var bb=b.lastChild;bb.style.background=c;bb.style.boxShadow='0 0 10px 1px '+c+',0 0 22px '+c;
        bb.style.setProperty('--d',(1.6+(k%5)*.35).toFixed(2)+'s');bb.style.setProperty('--dl',(-(k*.37)%3).toFixed(2)+'s');g.appendChild(b)}
      hdr.appendChild(g);
    }
    // 2. Сніг
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      var sn=el('div','ny-snow'),x=2027,r=function(){return(x=(x*16807)%2147483647)/2147483647},cnt=mob?22:desk?48:34;
      sn.setAttribute('aria-hidden','true');
      for(var f=0;f<cnt;f++){var s=2+r()*4,sp=el('span'),fi=el('i');
        sp.style.left=(r()*100).toFixed(2)+'%';sp.style.setProperty('--d',(9+r()*12).toFixed(1)+'s');sp.style.setProperty('--dl',(-r()*20).toFixed(1)+'s');
        fi.style.width=fi.style.height=s.toFixed(1)+'px';fi.style.opacity=(.35+r()*.55).toFixed(2);if(s>4.6)fi.style.filter='blur(1px)';
        fi.style.setProperty('--dr',r()>.5?'nyDriftA':'nyDriftB');fi.style.setProperty('--dd',(2.6+r()*3).toFixed(1)+'s');
        sp.appendChild(fi);sn.appendChild(sp)}
      document.body.appendChild(sn);
    }
    // 3. Ялинки внизу першого блоку (hero) і там, де стоїть data-ny-forest
    var FIR='<svg viewBox="0 0 100 150"><rect x="45" y="126" width="10" height="20" rx="2" fill="#3A2A1E"/><polygon points="50,14 76,50 62,48 84,82 68,80 94,124 6,124 32,80 16,82 38,48 24,50" fill="#1E6B4E"/><polygon points="50,14 50,124 6,124 32,80 16,82 38,48 24,50" fill="#17543D"/><path d="M24 50Q50 58 76 50M16 82Q50 92 84 82M6 124Q50 136 94 124" fill="none" stroke="#F4F8FF" stroke-width="4" stroke-linecap="round"/><polygon points="50,0 53.5,8 62,8.5 55.5,13.5 57.5,22 50,17.5 42.5,22 44.5,13.5 38,8.5 46.5,8" fill="#FFC861"/>'+
      [[42,40,3,0],[58,44,1,.4],[34,70,0,.8],[52,74,2,.2],[68,68,3,1],[26,108,1,.6],[44,112,0,1.2],[62,106,2,.3],[78,112,3,.9]].map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3" fill="'+C[p[2]]+'" style="animation-delay:'+p[3]+'s"/>'}).join('')+'</svg>';
    var HILL='<svg class="hill" viewBox="0 0 1440 90" preserveAspectRatio="none"><path d="M0 60C160 28 300 40 440 52 600 66 720 30 880 34 1040 38 1160 62 1300 50 1370 44 1410 40 1440 42V90H0Z" fill="#C9D7EE" fill-opacity=".14"/><path d="M0 74C200 52 360 62 520 70 700 80 860 56 1020 58 1180 60 1320 76 1440 68V90H0Z" fill="#E9F0FB" fill-opacity=".22"/></svg>';
    var hosts=[].slice.call(document.querySelectorAll('[data-ny-forest]'));
    if(!hosts.length){var h1=document.querySelector('h1'),sec=h1&&h1.closest('section');if(sec)hosts=[sec]}
    hosts.forEach(function(host,hi){
      if(getComputedStyle(host).position==='static')host.style.position='relative';
      var road=host.getAttribute('data-ny-forest')==='road';
      var L=road?(mob?[[1,6,90],[12,18,62],[74,18,64],[86,6,96]]:[[3,4,150],[10,22,104],[17,40,74],[23,54,54],[73,54,56],[79,40,76],[85,22,106],[92,4,154]])
                :(mob?[[2,4,54],[12,2,72],[78,4,60],[88,2,80]]:desk?[[1.2,8,70],[5.2,4,104],[9.6,10,58],[88,6,64],[92.5,2,92]]:[[2,4,64],[9,2,90],[84,4,70],[91,2,96]]);
      var fo=el('div','ny-forest',HILL);fo.setAttribute('aria-hidden','true');
      L.forEach(function(t){var fe=el('div','ny-fir',FIR);fe.style.left=t[0]+'%';fe.style.bottom=t[1]+'px';fe.style.height=t[2]+'px';fe.style.width=Math.round(t[2]*100/150)+'px';if(t[2]<66)fe.style.opacity='.8';fo.appendChild(fe)});
      host.appendChild(fo);
    });
    // 4. Замет над футером
    var ft=document.querySelector('footer');
    if(ft){if(getComputedStyle(ft).position==='static')ft.style.position='relative';
      var fs=el('span','ny-footer-snow','<svg viewBox="0 0 1440 22" preserveAspectRatio="none"><path d="M0 0H1440V8C1400 16 1370 10 1340 14 1300 20 1270 9 1230 12 1190 15 1160 21 1120 13 1080 6 1050 17 1010 15 970 13 940 6 900 10 860 14 830 21 790 15 750 9 720 13 680 17 640 21 610 12 570 5 540 14 500 16 460 18 430 9 390 10 350 11 320 19 280 16 240 13 210 6 170 9 130 12 100 20 60 15 30 11 L10 9 0 10Z" fill="#E9F0FB" fill-opacity=".9"/></svg>');
      fs.setAttribute('aria-hidden','true');ft.insertBefore(fs,ft.firstChild)}
    // 5. Пауза анімацій у фоновій вкладці
    document.addEventListener('visibilitychange',function(){root.classList.toggle('ny-paused',document.hidden)});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
