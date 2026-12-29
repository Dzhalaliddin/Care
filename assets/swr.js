/* Данные: сначала показываем сохранённую копию, затем подтягиваем свежий файл из папки data (запасной путь: Apps Script) */
(function(){
  var ROOT=new URL('../',document.currentScript.src).href;   // адрес сайта: папка data лежит рядом с assets
  var of=window.fetch.bind(window),touched=false,DB=null;
  ['pointerdown','keydown','wheel'].forEach(function(t){addEventListener(t,function(){touched=true},true)});
  function db(){
    if(DB)return DB;
    DB=new Promise(function(res,rej){try{var q=indexedDB.open('dash_swr',1);q.onupgradeneeded=function(){q.result.createObjectStore('c')};q.onsuccess=function(){res(q.result)};q.onerror=function(){rej(q.error)}}catch(e){rej(e)}});
    return DB;
  }
  function get(k){return db().then(function(d){return new Promise(function(res){var r=d.transaction('c').objectStore('c').get(k);r.onsuccess=function(){res(r.result==null?null:r.result)};r.onerror=function(){res(null)}})}).catch(function(){return null})}
  function put(k,v){return db().then(function(d){d.transaction('c','readwrite').objectStore('c').put(v,k)}).catch(function(){})}
  function mk(t){return new Response(t,{status:200,headers:{'Content-Type':'application/json'}})}
  function ok(t){try{var j=JSON.parse(t);return !!j&&!j.error}catch(e){return false}}
  function toast(){
    if(window.SWR_QUIET||document.getElementById('swrT'))return;
    var d=document.createElement('div');d.id='swrT';d.textContent='Есть новые данные. Нажмите, чтобы обновить';
    d.style.cssText='position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:99999;background:#1b7a4e;color:#fff;padding:12px 20px;border-radius:999px;font:600 14px \'Golos Text\',system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.25)';
    d.onclick=function(){location.reload()};document.body.appendChild(d);
  }
  function fileOf(u){
    var m=/[?&]part=([a-z]+)/.exec(u),part=m?m[1]:'',nc=/[?&]nocalls=1/.test(u);
    if(part&&['bookings','calls','aggregators','regulars','chats'].indexOf(part)<0)return null;
    return ROOT+'data/'+(part||'main')+(part==='regulars'&&nc?'_nocalls':'')+'.json';
  }
  /* быстрый путь: готовый файл рядом с сайтом (GitHub Pages), запасной — Apps Script */
  function load(u,o){
    var f=/[?&]fresh=1/.test(u)?null:fileOf(u),slow=function(){return of(u,o).then(function(r){return r.text()})};
    if(!f)return slow();
    return of(f+'?v='+Math.floor(Date.now()/60000),{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){if(!ok(t))throw 0;return t}).catch(slow);
  }
  window.fetch=function(u,o){
    u=String(u);
    if(u.indexOf('script.google.com')<0||(o&&o.method&&o.method.toUpperCase()!=='GET'))return of(u,o);
    var key=u.replace(/[?&]fresh=1/,'');
    var net=load(u,o);
    return get(key).then(function(cached){
      if(cached==null)return net.then(function(t){if(ok(t))put(key,t);return mk(t)});
      net.then(function(t){
        if(!ok(t))return;
        put(key,t);
        if(t!==cached){if(!touched)location.reload();else toast()}
      }).catch(function(){});
      return mk(cached);
    });
  };
})();
