
import './styles.css';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {TransformControls} from 'three/addons/controls/TransformControls.js';
import {supabase,configured} from './supabase.js';
import {COMPONENTS,COMPONENT_MAP} from './components.js';

const app=document.querySelector('#app');

const incomingReferral=new URLSearchParams(location.search).get('ref');
if(incomingReferral){
  localStorage.setItem('mechalab_ref',incomingReferral.trim().toUpperCase());
}


if(!configured){
  app.innerHTML=`<div class="screen"><div class="card"><div class="logo">Mecha<span>Lab</span><small class="release-badge">PUBLIC DEMO</small></div><h1>Подключи Supabase</h1><p class="muted">Скопируй <code>.env.example</code> в <code>.env</code>, вставь Project URL и publishable key, затем перезапусти <code>npm run dev</code>.</p></div></div>`;
}else boot();

async function boot(){
  const {data:{session}}=await supabase.auth.getSession();
  session?await start(session.user):authScreen();
  supabase.auth.onAuthStateChange((_,s)=>{if(!s)authScreen()});
}

let authMode='register';
function authScreen(){
  app.innerHTML=`<div class="auth-shell">
    <section class="auth-hero">
      <div class="auth-brand"><div class="logo">Mecha<span>Lab</span></div><span class="demo-chip">PUBLIC DEMO</span></div>
      <div class="auth-copy">
        <div class="eyebrow">Виртуальная лаборатория робототехники</div>
        <h1>Собирай. Проверяй. Запускай.</h1>
        <p>Создавай роботов в 3D, соединяй компоненты, проверяй схемы и тестируй поведение до реальной сборки.</p>
      </div>
      <div class="auth-feature-grid">
        <div><span>◈</span><b>3D-конструктор</b><small>Компоненты, пины и соединения</small></div>
        <div><span>⌁</span><b>Симуляция</b><small>Датчики, препятствия и движение</small></div>
        <div><span>✦</span><b>MechaAI</b><small>Проверка и помощь с проектом</small></div>
        <div><span>♛</span><b>Founder</b><small>Статус раннего участника</small></div>
      </div>
      <div class="auth-footnote">Demo v1.0 · Сделано для первых пользователей MechaLab</div>
    </section>

    <section class="auth-form-wrap">
      <div class="auth-card">
        <div class="auth-mobile-brand"><div class="logo">Mecha<span>Lab</span></div></div>
        <span class="founder">👑 Founder Demo</span>
        <h2>${authMode==='register'?'Создать аккаунт':'С возвращением'}</h2>
        <p class="muted">${authMode==='register'?'Зарегистрируйся во время демоверсии — статус Founder останется в профиле.':'Войди, чтобы продолжить работу над проектами.'}</p>
        ${authMode==='register'?'<div class="field"><label>Имя</label><input id="name" autocomplete="name" placeholder="Как к тебе обращаться"></div>':''}
        <div class="field"><label>Email</label><input id="email" type="email" autocomplete="email" placeholder="name@example.com"></div>
        <div class="field"><label>Пароль</label><input id="password" type="password" autocomplete="${authMode==='register'?'new-password':'current-password'}" placeholder="Минимум 6 символов"></div>
        <div id="err" class="auth-error"></div>
        <button class="btn primary auth-main-btn" id="go">${authMode==='register'?'Создать аккаунт Founder':'Войти в MechaLab'}</button>
        <button class="auth-switch" id="sw">${authMode==='register'?'Уже есть аккаунт? Войти':'Нет аккаунта? Зарегистрироваться'}</button>
        <div class="auth-legal">Демоверсия. Не используй результаты симуляции как замену проверке реального оборудования.</div>
      </div>
    </section>
  </div>`;
  sw.onclick=()=>{authMode=authMode==='register'?'login':'register';authScreen()};
  go.onclick=async()=>{try{
    err.textContent='';
    const e=email.value.trim(),p=password.value;
    if(!e||p.length<6)throw Error('Введите email и пароль минимум из 6 символов.');
    if(authMode==='register'){
      const referralCode=(new URLSearchParams(location.search).get('ref')||localStorage.getItem('mechalab_ref')||'').trim().toUpperCase();
      const {error}=await supabase.auth.signUp({
        email:e,
        password:p,
        options:{data:{display_name:name.value.trim()||'Founder',referral_code:referralCode}}
      });
      if(error)throw error;
      localStorage.removeItem('mechalab_ref');
      err.className='auth-error success';
      err.textContent='Аккаунт создан. Если включено подтверждение email — проверь почту.';
    }else{
      const {data,error}=await supabase.auth.signInWithPassword({email:e,password:p});
      if(error)throw error; await start(data.user);
    }
  }catch(e){err.className='auth-error';err.textContent=e.message}};
}

async function start(user){
  const {data:profile}=await supabase.from('profiles').select('*').eq('id',user.id).single();
  const display=profile?.display_name||user.user_metadata?.display_name||user.email.split('@')[0];

  app.innerHTML=`<div class="app">
  <header class="top">
    <div class="top-brand">
      <div class="logo">Mecha<span>Lab</span></div>
      <span class="release-badge">PUBLIC RC7</span>
    </div>

    <div class="project-block">
      <span class="project-dot"></span>
      <input id="project" value="Мой робот" maxlength="120" aria-label="Название проекта">
    </div>

    <div class="top-actions">
      <button class="icon-btn" id="newBtn" title="Новый проект">＋</button>
      <button class="btn soft" id="save">Сохранить</button>
      <button class="btn community-publish-btn" id="publishBtn">Опубликовать</button>
      <button class="icon-btn" id="exp" title="Экспорт">⇩</button>
      <label class="icon-btn import-btn" title="Импорт">⇧<input id="importFile" type="file" accept=".json,.mecha.json,application/json" hidden></label>
      <button class="icon-btn" id="helpBtn" title="Помощь">?</button>
      <button class="btn run-btn" id="run"><span class="play-dot">▶</span> Запустить</button>
    </div>

    <div class="user">
      <div class="coin-pill" id="coinPill">◈ <b>0</b> MC</div>
      <span class="founder">👑 ${profile?.badge||'Founder'}</span>
      <button class="avatar" id="profileMenuBtn" title="${display}">${display[0].toUpperCase()}</button>
    </div>
  </header>

  <div id="tour" class="tour">
    <div><b>Первый запуск?</b><span>MechaAI может собрать демонстрационного робота за один клик.</span></div>
    <button class="btn primary" id="tourBuildBtn">Собрать демо-робота</button>
    <button class="tour-x" id="tourCloseBtn">×</button>
  </div>

  <main class="main">
    <nav class="rail" aria-label="Навигация">
      <button class="rail-btn active" data-page="editor" title="Редактор"><span>⬡</span><small>Редактор</small></button>
      <button class="rail-btn" data-page="projects" title="Проекты"><span>▣</span><small>Проекты</small></button>
      <button class="rail-btn" data-page="ai" title="MechaAI"><span>✦</span><small>MechaAI</small></button>
      <div class="rail-sep"></div>
      <button class="rail-btn" data-page="roadmap" title="Roadmap"><span>⌁</span><small>Roadmap</small></button>
      <button class="rail-btn" data-page="news" title="Новости"><span>◉</span><small>Новости</small></button>
      <button class="rail-btn" data-page="founder" title="Founder"><span>♛</span><small>Founder</small></button>
      <button class="rail-btn" data-page="community" title="Сообщество"><span>◎</span><small>Комьюнити</small></button>
    </nav>

    <aside class="side">
      <div class="side-head">
        <div>
          <div class="title">Библиотека</div>
          <div class="side-sub">Перетащи деталь на сцену</div>
        </div>
        <button class="mini-btn" id="collapseLibrary" title="Свернуть">‹</button>
      </div>
      <div class="component-search-wrap">
        <span>⌕</span><input id="componentSearch" placeholder="Поиск компонентов">
      </div>
      <button class="favorite-filter" id="favoriteFilterBtn">☆ Только избранное</button>
      <div id="list" class="component-list"></div>
      <div class="projects">
        <div class="section-row"><div class="title">Мои проекты</div><span class="section-count" id="projectCount">0</span></div>
        <div id="projects"><div class="empty-state"><span>▣</span><b>Проектов пока нет</b><small>Сохрани текущий проект — он появится здесь.</small></div></div>
      </div>
    </aside>

    <section class="center">
      <div class="toolbar">
        <div class="tool-group">
          <button class="tool-btn mode active" data-mode="translate" title="Перемещение">↔ <span>Move</span></button>
          <button class="tool-btn mode" data-mode="rotate" title="Вращение">↻ <span>Rotate</span></button>
          <button class="tool-btn mode" data-mode="scale" title="Масштаб">⤢ <span>Scale</span></button>
        </div>
        <div class="toolbar-divider"></div>
        <div class="tool-group">
          <button class="tool-btn" id="wireModeBtn">⌁ <span>Wiring</span></button>
          <button class="tool-btn" id="autoWireBtn">⚡ <span>Автосвязь</span></button>
          <button class="tool-btn accent-tool" id="templateBtn">✦ <span>Демо-робот</span></button>
        </div>
        <div class="toolbar-divider"></div>
        <div class="tool-group compact-tools">
          <button class="tool-btn" id="obstacleBtn" title="Добавить препятствие">▰</button>
          <button class="tool-btn" id="clearObstaclesBtn" title="Очистить препятствия">⌫</button>
          <button class="tool-btn" id="resetSimBtn" title="Сброс симуляции">↺</button>
          <button class="tool-btn test-tool" id="testProjectBtn">🧪 <span>Тест</span></button>
          <button class="tool-btn" id="presentationBtn" title="Режим презентации">◫ <span>Demo</span></button>
          <button class="tool-btn danger-tool" id="del" title="Удалить выбранное">⌦</button>
        </div>
        <div class="toolbar-spacer"></div>
        <span class="scene-hint">Пины: <i></i> питание · <i></i> сигнал</span>
      </div>

      <div class="viewport" id="view">
        <div class="scene-badge"><span class="scene-live-dot"></span> 3D Workspace</div>
        <div class="scene-help">ЛКМ — выбрать · ПКМ — вращать камеру · колесо — масштаб</div>
        <div id="portTooltip" class="port-tooltip"></div>
      </div>
    </section>

    <aside class="props">
      <div class="right-tabs">
        <button class="right-tab active" id="propsTab"><span>⚙</span> Свойства</button>
        <button class="right-tab" id="aiTab"><span>✦</span> MechaAI</button>
      </div>

      <div id="propsPanel">
        <div class="panel-section">
          <div class="title">Инспектор</div>
          <div id="props" class="empty-inspector">
            <div class="inspector-icon">⬡</div>
            <b>Ничего не выбрано</b>
            <span>Выбери компонент на 3D-сцене, чтобы изменить его параметры.</span>
          </div>
        </div>

        <div id="wireStatus" class="wire-status"></div>
        <div id="testPanel" class="test-panel" style="display:none"></div>

        <div class="panel-section telemetry-section">
          <div class="section-row"><div class="title">Симуляция</div><span class="status-chip" id="simStatusChip">READY</span></div>
          <div class="mechanics-strip">
            <div><span>Масса</span><b id="massReadout">—</b></div>
            <div><span>Центр масс</span><b id="comReadout">—</b></div>
            <div><span>Устойчивость</span><b id="stabilityReadout">—</b></div>
          </div>
          <div id="telemetry" class="telemetry">
            <div class="metric-card"><span>Дистанция</span><b id="distanceReadout">—</b></div>
            <div class="metric-card"><span>Состояние</span><b id="robotState">Стоп</b></div>
            <label class="telemetry-control">Скорость
              <div class="range-row"><input id="speedControl" type="range" min="0.3" max="2.0" value="1.15" step="0.05"><b id="speedValue">1.15</b></div>
            </label>
            <label class="telemetry-control">Порог HC-SR04
              <div class="range-row"><input id="thresholdControl" type="range" min="10" max="100" value="25" step="5"><b id="thresholdValue">25 см</b></div>
            </label>
            <label class="switch-row"><input id="trailToggle" type="checkbox" checked><span class="switch-ui"></span><span>Траектория движения</span></label>
          </div>
        </div>
      </div>

      <div id="aiPanel" style="display:none">
        <div class="ai-head">
          <div class="ai-avatar">✦</div>
          <div><b>MechaAI</b><div class="small">Инженерный помощник</div></div>
          <span class="ai-online">DEMO</span>
        </div>

        <div class="ai-quick">
          <button class="ai-action ai-prompt" data-prompt="Проверь мой проект и электрические соединения."><span>✓</span><div><b>Проверить проект</b><small>Схема и питание</small></div></button>
          <button class="ai-action ai-prompt" data-prompt="Сгенерируй Arduino-код для текущего проекта."><span>⌘</span><div><b>Arduino-код</b><small>Заготовка программы</small></div></button>
          <button class="ai-action" id="aiFixBtn"><span>⚡</span><div><b>Исправить ошибки</b><small>Безопасные соединения</small></div></button>
          <button class="ai-action featured" id="aiBuildBtn"><span>✦</span><div><b>Собрать робота</b><small>Готовая демонстрация</small></div></button>
        </div>

        <div id="aiMessages" class="ai-messages">
          <div class="ai-msg ai-assistant">Привет! Я MechaAI. Могу проверить схему, добавить компоненты или собрать демонстрационного робота.</div>
        </div>

        <div class="ai-compose">
          <textarea id="aiInput" placeholder="Например: «добавь два мотора»"></textarea>
          <div class="ai-compose-bottom"><button class="text-btn" id="aiUndoBtn">↶ Отменить</button><button class="btn primary" id="aiSend">Отправить ↑</button></div>
        </div>
      </div>
    </aside>
  </main>

  <footer class="bottom">
    <div class="console-head"><span>Консоль</span><span class="footer-status">● LIVE</span></div>
    <pre id="con"></pre>
    <div class="code-wrap"><div class="code-head"><span>Arduino / C++</span><span>Черновик</span></div><textarea id="code"># MechaLab Demo
motor_speed = 60</textarea></div>
    <div id="autosaveStatus" class="autosave-status">Готово</div>
  </footer>

  <div class="page-overlay hidden" id="pageOverlay">
    <div class="page-shell">
      <div class="page-top"><button class="back-btn" id="pageBack">← Назад в редактор</button><div class="page-brand">Mecha<span>Lab</span></div></div>
      <div id="pageContent"></div>
    </div>
  </div>

  <div class="profile-popover hidden" id="profilePopover">
    <div class="profile-pop-head"><div class="avatar big">${display[0].toUpperCase()}</div><div><b>${display}</b><span>${user.email}</span></div></div>
    <div class="profile-pop-badges"><span class="founder">👑 ${profile?.badge||'Founder'}</span><span class="dev-badge">${profile?.is_developer?'Founder & Lead Developer':profile?.is_creator?'Creator':'Demo Member'}</span></div>
    <button class="profile-pop-btn" data-open-page="profile">Профиль <span>→</span></button>
    <button class="profile-pop-btn" data-open-page="founder">Founder-программа <span>→</span></button>
    <button class="profile-pop-btn logout-btn" id="logout">Выйти</button>
  </div>
  </div>`;

  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x08111f);
  const camera=new THREE.PerspectiveCamera(52,1,.05,1000);camera.position.set(6,5,7);
  const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));view.appendChild(renderer.domElement);
  const orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;orbit.target.set(0,.5,0);
  const transform=new TransformControls(camera,renderer.domElement);scene.add(transform);
  transform.addEventListener('dragging-changed',e=>orbit.enabled=!e.value);
  transform.addEventListener('objectChange',()=>{
    if(transform.object)clampObjectToGround(transform.object);
    updateWires();
    updateMechanicalUI();
  });

  scene.add(new THREE.HemisphereLight(0xbfd8ff,0x18212d,2.2));
  const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(5,8,5);scene.add(sun);
  scene.add(new THREE.GridHelper(40,40,0x294768,0x172c43));

  const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),objects=new Map(),wires=[];
  let selected=null,running=false,currentProjectId=null,pendingPort=null,wiringMode=false;
  let obstacles=[],robotRoot=null,simState='stop',turnTimer=0;
  let robotSpeed=1.15,detectionThreshold=25,trailEnabled=true;
  let trailPoints=[],trailLine=null,lastTrailPoint=null;
  let currentVelocity=0,targetVelocity=0,collisionState=false;
  const aiHistory=[];
  const favoriteComponents=new Set(JSON.parse(localStorage.getItem('mechalab_favorites')||'[]'));
  let favoritesOnly=false,presentationMode=false;
  let centerMassMarker=null;

  function resize(){const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}
  addEventListener('resize',resize);resize();
  function log(s){con.textContent+=`[${new Date().toLocaleTimeString()}] ${s}\n`;con.scrollTop=con.scrollHeight}

  function isTypingTarget(el){
    return el && ['INPUT','TEXTAREA','SELECT'].includes(el.tagName);
  }

  function setFavorite(id,on){
    if(on)favoriteComponents.add(id);else favoriteComponents.delete(id);
    localStorage.setItem('mechalab_favorites',JSON.stringify([...favoriteComponents]));
  }

  function getMechanicalState(){
    const items=[...objects.values()];
    const totalMass=items.reduce((s,o)=>s+Number(o.userData.m||0),0);
    const com=new THREE.Vector3();
    if(totalMass>0){
      for(const o of items)com.addScaledVector(o.position,Number(o.userData.m||0));
      com.multiplyScalar(1/totalMass);
    }
    const chassis=firstByType('chassis');
    let stable=true,detail='Нет шасси';
    if(chassis){
      const def=COMPONENT_MAP.chassis;
      const halfX=(def.size?.[0]||2.4)*Math.abs(chassis.scale.x)/2;
      const halfZ=(def.size?.[2]||1.6)*Math.abs(chassis.scale.z)/2;
      const local=com.clone().sub(chassis.position);
      local.applyAxisAngle(new THREE.Vector3(0,1,0),-chassis.rotation.y);
      const marginX=halfX-Math.abs(local.x);
      const marginZ=halfZ-Math.abs(local.z);
      stable=marginX>.05 && marginZ>.05;
      detail=stable?'Устойчива':'Центр масс вне опоры';
    }
    return {totalMass,com,stable,detail};
  }

  function updateMechanicalUI(){
    const m=getMechanicalState();
    massReadout.textContent=`${m.totalMass.toFixed(2)} кг`;
    comReadout.textContent=`${m.com.x.toFixed(1)}, ${m.com.z.toFixed(1)}`;
    stabilityReadout.textContent=m.stable?'OK':'РИСК';
    stabilityReadout.classList.toggle('danger-text',!m.stable);
    if(!centerMassMarker){
      centerMassMarker=new THREE.Mesh(
        new THREE.SphereGeometry(.09,16,16),
        new THREE.MeshStandardMaterial({color:0xffd35a,emissive:0x5a3f00})
      );
      centerMassMarker.userData={isCenterMass:true};
      scene.add(centerMassMarker);
    }
    centerMassMarker.position.set(m.com.x,Math.max(.22,m.com.y+.18),m.com.z);
    centerMassMarker.visible=objects.size>0;
  }

  function clampObjectToGround(o){
    if(!o?.userData?.componentId)return;
    const def=COMPONENT_MAP[o.userData.componentId];
    const minY=Math.max(.03,(def?.size?.[1]||.1)*Math.abs(o.scale.y)/2);
    if(o.position.y<minY)o.position.y=minY;
  }

  function clearPortHighlights(){
    objects.forEach(owner=>owner.traverse(p=>{
      if(p.userData?.isPort){
        p.material.emissive.setHex(0);
        p.scale.setScalar(1);
      }
    }));
    if(pendingPort){
      pendingPort.material.emissive.setHex(0x204b9c);
      pendingPort.scale.setScalar(1.25);
    }
  }

  function highlightCompatiblePorts(source){
    clearPortHighlights();
    if(!source)return;
    objects.forEach(owner=>owner.traverse(p=>{
      if(!p.userData?.isPort||p===source||p.userData.ownerId===source.userData.ownerId)return;
      const result=compatibility(source.userData,p.userData);
      p.material.emissive.setHex(result.level==='danger'?0x5c1212:result.level==='warn'?0x594510:0x0c542f);
      p.scale.setScalar(result.ok?1.35:1.05);
    }));
    source.material.emissive.setHex(0x204b9c);
    source.scale.setScalar(1.35);
  }

  function setPresentationMode(on){
    presentationMode=on;
    document.body.classList.toggle('presentation-mode',on);
    presentationBtn.classList.toggle('active',on);
    presentationBtn.innerHTML=on?'◩ <span>Exit Demo</span>':'◫ <span>Demo</span>';
    setTimeout(resize,80);
    log(on?'Режим презентации включён. Нажми F или Esc для выхода.':'Режим презентации выключен.');
  }

  function makePort(p,ownerId){
    const color=p.type==='ground'?0x30343a:p.type.includes('power')?0xff5d5d:p.type==='digital'?0x58b4ff:p.type==='i2c'?0xc47dff:0xffcf5c;
    const m=new THREE.Mesh(new THREE.SphereGeometry(.075,14,14),new THREE.MeshStandardMaterial({color,emissive:0x000000}));
    m.position.fromArray(p.pos);m.userData={isPort:true,ownerId,portId:p.id,label:p.label,portType:p.type,voltage:p.voltage??null,tolerance:p.tolerance??null};
    return m;
  }

  function add(def,data={},dropPos=null){
    let geo=def.id==='motor'?new THREE.CylinderGeometry(def.size[0]/2,def.size[0]/2,def.size[2],28):new THREE.BoxGeometry(...def.size);
    if(def.id==='motor')geo.rotateZ(Math.PI/2);
    const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:def.color,roughness:.5}));
    const g=new THREE.Group();g.add(mesh);
    const instanceId=data.instanceId||crypto.randomUUID();
    g.userData={id:instanceId,componentId:def.id,name:data.name||def.name,v:def.v,m:def.m};
    (def.ports||[]).forEach(p=>g.add(makePort(p,instanceId)));

    if(dropPos) g.position.copy(dropPos);
    else g.position.fromArray(data.position||[0,def.size[1]/2,0]);
    const r=data.rotation||[0,0,0];g.rotation.set(...r);g.scale.fromArray(data.scale||[1,1,1]);
    clampObjectToGround(g);scene.add(g);objects.set(instanceId,g);updateMechanicalUI();return g;
  }

  function clear(){
    transform.detach();objects.forEach(o=>scene.remove(o));objects.clear();
    wires.forEach(w=>scene.remove(w.line));wires.length=0;
    clearObstacles();
    clearTrail();
    selected=null;pendingPort=null;renderProps();updateMechanicalUI();
  }
  function select(o){selected=o;o?transform.attach(o):transform.detach();renderProps()}
  function renderProps(){
    if(!selected){props.className='empty-inspector';props.innerHTML='<div class="inspector-icon">⬡</div><b>Ничего не выбрано</b><span>Выбери компонент на 3D-сцене, чтобы изменить его параметры.</span>';return}
    props.className='';props.innerHTML=`<div class="selected-card"><div class="selected-icon">⬡</div><div><b>${selected.userData.name}</b><span>${selected.userData.componentId}</span></div></div><div class="field"><label>Название</label><input id="pn" value="${selected.userData.name}"></div>
    <div class="field"><label>Позиция</label><div class="row"><input id="px" value="${selected.position.x.toFixed(2)}"><input id="py" value="${selected.position.y.toFixed(2)}"><input id="pz" value="${selected.position.z.toFixed(2)}"></div></div>
    <div class="small">Напряжение: ${selected.userData.v} V<br>Масса: ${selected.userData.m} кг</div>`;
    pn.oninput=()=>selected.userData.name=pn.value;
    const up=()=>{selected.position.set(+px.value,+py.value,+pz.value);clampObjectToGround(selected);updateWires();updateMechanicalUI()};px.oninput=py.oninput=pz.oninput=up;
  }

  function serializeObjects(){return [...objects.values()].map(o=>({instanceId:o.userData.id,componentId:o.userData.componentId,name:o.userData.name,position:o.position.toArray(),rotation:[o.rotation.x,o.rotation.y,o.rotation.z],scale:o.scale.toArray()}))}
  function serializeWires(){return wires.map(w=>({a:w.a,b:w.b,result:w.result}))}
  function serializeSimulation(){
    return {
      obstacles:obstacles.map(o=>({position:o.position.toArray()})),
      robotSpeed,
      detectionThreshold,
      trailEnabled
    }
  }

  function findPort(ref){
    const owner=objects.get(ref.ownerId);if(!owner)return null;
    let found=null;owner.traverse(o=>{if(o.userData?.isPort&&o.userData.portId===ref.portId)found=o});return found;
  }
  function compatibility(a,b){
    const sameOwner=a.ownerId===b.ownerId;
    if(sameOwner)return{ok:false,level:'warn',message:'Нельзя соединять два пина одного и того же компонента таким проводом.'};

    if(a.portType==='ground'&&b.portType==='ground')
      return{ok:true,level:'ok',message:'GND соединение корректно'};

    const aDigital=a.portType==='digital'||a.portType==='digital-pwm';
    const bDigital=b.portType==='digital'||b.portType==='digital-pwm';
    if(aDigital&&bDigital)
      return{ok:true,level:'ok',message:'Цифровой сигнал'};

    if(a.portType==='i2c'&&b.portType==='i2c')
      return{ok:true,level:'ok',message:'I²C линия'};

    const aOut=a.portType==='power-out',bOut=b.portType==='power-out';
    const aIn=a.portType==='power-in',bIn=b.portType==='power-in';

    if(aOut&&bOut)
      return{ok:false,level:'danger',message:'Опасно: два выхода питания соединены между собой.'};

    if((aOut&&bIn)||(bOut&&aIn)){
      const src=aOut?a:b,dst=bIn?b:a,tol=dst.tolerance;
      if(tol&&(src.voltage<tol[0]||src.voltage>tol[1]))
        return{ok:false,level:'danger',message:`Опасно: ${src.voltage}V → ${dst.label} (${tol[0]}–${tol[1]}V)`};
      return{ok:true,level:'ok',message:`Питание ${src.voltage}V`};
    }

    if((a.portType==='motor-out'&&b.portType==='motor')||(b.portType==='motor-out'&&a.portType==='motor'))
      return{ok:true,level:'ok',message:'Выход драйвера подключён к мотору'};

    if(a.portType==='motor'&&b.portType==='motor')
      return{ok:false,level:'warn',message:'Моторы не стоит соединять напрямую друг с другом.'};

    if(((a.portType==='digital'||a.portType==='digital-pwm')&&b.portType==='motor')||
       ((b.portType==='digital'||b.portType==='digital-pwm')&&a.portType==='motor'))
      return{ok:false,level:'danger',message:'Нельзя напрямую подключать мотор к GPIO. Используй драйвер моторов.'};

    return{ok:false,level:'warn',message:`Необычное соединение: ${a.portType} ↔ ${b.portType}`};
  }

  function addWire(aPort,bPort,result){
    const material=new THREE.LineBasicMaterial({color:result.level==='danger'?0xff4d4f:result.level==='warn'?0xffc53d:0x4da3ff});
    const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),material);
    line.userData={isWire:true};
    const wire={id:crypto.randomUUID(),line,a:{ownerId:aPort.userData.ownerId,portId:aPort.userData.portId},b:{ownerId:bPort.userData.ownerId,portId:bPort.userData.portId},result};
    line.userData.wireId=wire.id;
    scene.add(line);wires.push(wire);updateWire(wire);return wire;
  }
  function updateWire(w){
    const a=findPort(w.a),b=findPort(w.b);if(!a||!b)return;
    const p1=new THREE.Vector3(),p2=new THREE.Vector3();a.getWorldPosition(p1);b.getWorldPosition(p2);w.line.geometry.setFromPoints([p1,p2]);
  }
  function updateWires(){wires.forEach(updateWire)}

  function removeWireById(id){
    const i=wires.findIndex(w=>w.id===id);
    if(i<0)return;
    scene.remove(wires[i].line);
    wires[i].line.geometry.dispose();
    wires[i].line.material.dispose();
    wires.splice(i,1);
    wireStatus.textContent='Провод удалён';
    wireStatus.className='wire-status';
    log('Провод удалён.');
  }

  function connectionsFor(ownerId,portId){
    return wires.filter(w=>
      (w.a.ownerId===ownerId&&w.a.portId===portId) ||
      (w.b.ownerId===ownerId&&w.b.portId===portId)
    );
  }

  function electricalAudit(){
    const issues=[];
    const infos=[];
    const byType={};
    objects.forEach(o=>{(byType[o.userData.componentId]??=[]).push(o)});

    // Unsafe wires
    const dangerous=wires.filter(w=>w.result?.level==='danger');
    const warnings=wires.filter(w=>w.result?.level==='warn');
    if(dangerous.length)issues.push(`${dangerous.length} опасных соединений`);
    if(warnings.length)issues.push(`${warnings.length} подозрительных соединений`);

    // Motors need a driver
    const motors=byType.motor||[];
    const drivers=byType.l298n||[];
    if(motors.length && !drivers.length) issues.push('Есть DC-моторы, но нет драйвера моторов L298N');

    // Check each motor is connected to driver output
    for(const m of motors){
      let linkedPorts=0;
      for(const port of ['m+','m-']){
        const cs=connectionsFor(m.userData.id,port);
        if(cs.some(w=>{
          const other=w.a.ownerId===m.userData.id?w.b:w.a;
          const obj=objects.get(other.ownerId);
          return obj?.userData.componentId==='l298n';
        })) linkedPorts++;
      }
      if(linkedPorts<2) issues.push(`Мотор "${m.userData.name}" подключён к драйверу не полностью (${linkedPorts}/2 выводов)`);
    }

    // Battery to driver supply
    for(const d of drivers){
      const c12=connectionsFor(d.userData.id,'12v');
      const has12=c12.some(w=>{
        const other=w.a.ownerId===d.userData.id?w.b:w.a;
        const obj=objects.get(other.ownerId);
        return obj?.userData.componentId==='battery';
      });
      if(!has12)issues.push('L298N не получает питание +12V от аккумулятора');
    }

    // L298N control lines
    for(const d of drivers){
      const required=['ena','in1','in2','enb','in3','in4'];
      const missing=required.filter(p=>!connectionsFor(d.userData.id,p).length);
      if(missing.length)issues.push(`L298N: не назначены управляющие линии ${missing.join(', ')}`);

      // ENA/ENB should preferably be driven from PWM-capable pins
      for(const p of ['ena','enb']){
        const cs=connectionsFor(d.userData.id,p);
        for(const w of cs){
          const other=w.a.ownerId===d.userData.id?w.b:w.a;
          const port=findPort(other);
          if(port && !['digital-pwm'].includes(port.userData.portType))
            issues.push(`L298N ${p.toUpperCase()}: лучше подключить к PWM-пину Arduino`);
        }
      }
    }

    // Sensors: VCC and GND
    for(const s of [...(byType.sensor||[]),...(byType.imu||[]),...(byType.servo||[])]){
      const def=COMPONENT_MAP[s.userData.componentId];
      for(const p of def.ports||[]){
        if(p.type==='power-in' && !connectionsFor(s.userData.id,p.id).length)
          issues.push(`${s.userData.name}: не подключено питание ${p.label}`);
        if(p.type==='ground' && !connectionsFor(s.userData.id,p.id).length)
          issues.push(`${s.userData.name}: не подключён GND`);
      }
    }

    // Common ground hint
    const grounds=wires.filter(w=>{
      const pa=findPort(w.a),pb=findPort(w.b);
      return pa?.userData.portType==='ground'&&pb?.userData.portType==='ground';
    });
    if(objects.size>2 && grounds.length===0)issues.push('Нет общей земли GND между модулями');

    if(!issues.length)infos.push('Базовая электрическая проверка не нашла явных ошибок.');
    return {issues,infos};
  }


  function setWiringMode(on){
    wiringMode=on;
    wireModeBtn.classList.toggle('active',on);
    if(on){
      transform.detach();
      orbit.enabled=true;
      wireStatus.textContent='Режим Wiring включён: выбери первый пин, затем второй.';
      wireStatus.className='wire-status pending';
    }else{
      if(pendingPort){pendingPort=null;clearPortHighlights()}
      wireStatus.textContent='Режим Wiring выключен.';
      wireStatus.className='wire-status';
    }
  }

  function hasWire(aOwner,aPort,bOwner,bPort){
    return wires.some(w=>{
      const direct=w.a.ownerId===aOwner&&w.a.portId===aPort&&w.b.ownerId===bOwner&&w.b.portId===bPort;
      const reverse=w.a.ownerId===bOwner&&w.a.portId===bPort&&w.b.ownerId===aOwner&&w.b.portId===aPort;
      return direct||reverse;
    });
  }

  function connectRefs(aOwner,aPort,bOwner,bPort){
    if(hasWire(aOwner,aPort,bOwner,bPort))return false;
    const a=findPort({ownerId:aOwner,portId:aPort});
    const b=findPort({ownerId:bOwner,portId:bPort});
    if(!a||!b)return false;
    addWire(a,b,compatibility(a.userData,b.userData));
    return true;
  }

  function firstByType(type){
    return [...objects.values()].find(o=>o.userData.componentId===type)||null;
  }
  function allByType(type){
    return [...objects.values()].filter(o=>o.userData.componentId===type);
  }



  function createObstacle(pos=new THREE.Vector3(0,.5,-4)){
    const geo=new THREE.BoxGeometry(1.4,1,1.2);
    const mat=new THREE.MeshStandardMaterial({color:0x8a5a34,roughness:.7});
    const obstacle=new THREE.Mesh(geo,mat);
    obstacle.position.copy(pos);
    obstacle.userData={isObstacle:true,id:crypto.randomUUID()};
    scene.add(obstacle);
    obstacles.push(obstacle);
    log(`Препятствие #${obstacles.length} добавлено.`);
    return obstacle;
  }

  function clearObstacles(){
    obstacles.forEach(o=>scene.remove(o));
    obstacles=[];
    distanceReadout.textContent='—';
    log('Все препятствия удалены.');
  }

  function setRobotRoot(){
    robotRoot=firstByType('chassis');
    return robotRoot;
  }


  function ensureTrail(){
    if(trailLine)return;
    const geo=new THREE.BufferGeometry().setFromPoints([]);
    const mat=new THREE.LineBasicMaterial({color:0x66d9ff});
    trailLine=new THREE.Line(geo,mat);
    trailLine.userData={isTrail:true};
    scene.add(trailLine);
  }

  function clearTrail(){
    trailPoints=[];
    lastTrailPoint=null;
    if(trailLine){
      scene.remove(trailLine);
      trailLine.geometry.dispose();
      trailLine.material.dispose();
      trailLine=null;
    }
  }

  function updateTrail(){
    if(!trailEnabled)return;
    const chassis=firstByType('chassis');
    if(!chassis)return;
    const p=chassis.position.clone();
    if(lastTrailPoint && p.distanceTo(lastTrailPoint)<0.08)return;
    trailPoints.push(new THREE.Vector3(p.x,.03,p.z));
    lastTrailPoint=p;
    ensureTrail();
    trailLine.geometry.setFromPoints(trailPoints);
  }

  function resetSimulation(){
    running=false;
    run.textContent='Запустить';
    simState='stop';
    turnTimer=0;
    currentVelocity=0;
    targetVelocity=0;
    collisionState=false;
    robotState.textContent='Стоп';
    distanceReadout.textContent='—';
    const chassis=firstByType('chassis');
    if(chassis){
      chassis.position.set(0,.15,0);
      chassis.rotation.set(0,0,0);
    }
    // Restore template object positions around chassis world-space reference.
    const arduino=firstByType('arduino'); if(arduino){arduino.position.set(0,.38,-.15);arduino.rotation.set(0,0,0)}
    const driver=firstByType('l298n'); if(driver){driver.position.set(0,.38,.75);driver.rotation.set(0,0,0)}
    const motors=allByType('motor');
    if(motors[0]){motors[0].position.set(-1.35,.38,.15);motors[0].rotation.set(0,0,0)}
    if(motors[1]){motors[1].position.set(1.35,.38,.15);motors[1].rotation.set(0,0,0)}
    const sensor=firstByType('sensor'); if(sensor){sensor.position.set(0,.58,-.95);sensor.rotation.set(0,0,0)}
    const battery=firstByType('battery'); if(battery){battery.position.set(0,.48,1.45);battery.rotation.set(0,0,0)}
    obstacles.forEach((o,i)=>o.position.set((i%3-1)*2.4,.5,-4-Math.floor(i/3)*2.3));
    clearTrail();
    updateWires();
    log('Симуляция сброшена.');
  }

  function moveRobotAssembly(deltaPos,deltaYaw=0){
    const parts=['chassis','arduino','l298n','motor','sensor','battery'];
    const relevant=[...objects.values()].filter(o=>parts.includes(o.userData.componentId));
    if(deltaYaw!==0){
      const pivot=firstByType('chassis')?.position.clone()||new THREE.Vector3();
      const cos=Math.cos(deltaYaw),sin=Math.sin(deltaYaw);
      for(const o of relevant){
        const dx=o.position.x-pivot.x,dz=o.position.z-pivot.z;
        o.position.x=pivot.x+dx*cos-dz*sin;
        o.position.z=pivot.z+dx*sin+dz*cos;
        o.rotation.y+=deltaYaw;
      }
    }
    if(deltaPos){
      relevant.forEach(o=>o.position.add(deltaPos));
    }
    updateWires();
  }

  function sensorDistanceCm(){
    const sensor=firstByType('sensor');
    if(!sensor||!obstacles.length)return null;

    const sensorPos=new THREE.Vector3();sensor.getWorldPosition(sensorPos);
    const forward=new THREE.Vector3(0,0,-1).applyQuaternion(sensor.getWorldQuaternion(new THREE.Quaternion())).normalize();

    let nearest=null;
    for(const obstacle of obstacles){
      const obstaclePos=new THREE.Vector3();obstacle.getWorldPosition(obstaclePos);
      const toObstacle=obstaclePos.clone().sub(sensorPos);
      const forwardDistance=toObstacle.dot(forward);
      if(forwardDistance<=0)continue;

      const closest=toObstacle.clone().sub(forward.clone().multiplyScalar(forwardDistance)).length();
      if(closest>1.1)continue;

      const cm=Math.max(0,forwardDistance*100);
      if(nearest==null||cm<nearest)nearest=cm;
    }
    return nearest;
  }


  function hasComponent(type,count=1){return allByType(type).length>=count}



  const LOCAL_DRAFT_KEY=`mechalab-draft-${user.id}`;
  let draftTimer=null;

  function releaseProjectData(){
    return {
      version:'demo-ru-rc1',
      name:project.value||'Без названия',
      code:code.value||'',
      objects:serializeObjects(),
      wires:serializeWires(),
      simulation:serializeSimulation(),
      exportedAt:new Date().toISOString()
    };
  }

  function saveLocalDraft(){
    clearTimeout(draftTimer);
    autosaveStatus.textContent='Сохраняю…';
    draftTimer=setTimeout(()=>{
      try{
        localStorage.setItem(LOCAL_DRAFT_KEY,JSON.stringify(releaseProjectData()));
        autosaveStatus.textContent='Черновик сохранён';
      }catch{
        autosaveStatus.textContent='Ошибка автосохранения';
      }
    },350);
  }

  function importProjectData(data){
    if(!data||typeof data!=='object')throw new Error('Некорректный файл проекта');

    const objectsData=Array.isArray(data.objects)?data.objects:(data.scene?.objects||[]);
    const wiresData=Array.isArray(data.wires)?data.wires:(data.scene?.wires||[]);
    const sim=data.simulation||data.scene?.simulation||{};

    clear();
    project.value=String(data.name||'Импортированный проект').slice(0,120);
    code.value=typeof data.code==='string'?data.code:'';

    for(const x of objectsData){
      const d=COMPONENT_MAP[x?.componentId];
      if(d)add(d,x);
    }
    for(const w of wiresData){
      if(!w?.a||!w?.b)continue;
      const a=findPort(w.a),b=findPort(w.b);
      if(a&&b)addWire(a,b,w.result||compatibility(a.userData,b.userData));
    }

    if(Array.isArray(sim?.obstacles)){
      sim.obstacles.slice(0,50).forEach(x=>{
        if(Array.isArray(x?.position)&&x.position.length===3)
          createObstacle(new THREE.Vector3().fromArray(x.position));
      });
    }
    if(typeof sim?.robotSpeed==='number'){
      robotSpeed=Math.max(.3,Math.min(2,sim.robotSpeed));
      speedControl.value=robotSpeed;
      speedValue.textContent=robotSpeed.toFixed(2);
    }
    if(typeof sim?.detectionThreshold==='number'){
      detectionThreshold=Math.max(10,Math.min(100,sim.detectionThreshold));
      thresholdControl.value=detectionThreshold;
      thresholdValue.textContent=`${detectionThreshold} см`;
    }
    if(typeof sim?.trailEnabled==='boolean'){
      trailEnabled=sim.trailEnabled;
      trailToggle.checked=trailEnabled;
    }

    updateWires();
    saveLocalDraft();
  }

  function restoreDraftIfNeeded(){
    try{
      const raw=localStorage.getItem(LOCAL_DRAFT_KEY);
      if(!raw)return;
      const data=JSON.parse(raw);
      if(!data?.objects?.length)return;
      if(confirm('MechaLab нашёл локальный черновик. Восстановить его?')){
        importProjectData(data);
        log('Локальный черновик восстановлен.');
      }
    }catch{}
  }

  function snapshotProject(){
    return {
      name:project.value,
      code:code.value,
      objects:serializeObjects(),
      wires:serializeWires(),
      sim:serializeSimulation()
    };
  }

  function restoreSnapshot(snap){
    clear();
    project.value=snap.name||'Мой проект';
    code.value=snap.code||'';
    for(const x of snap.objects||[]){
      const d=COMPONENT_MAP[x.componentId];
      if(d)add(d,x);
    }
    for(const w of snap.wires||[]){
      const a=findPort(w.a),b=findPort(w.b);
      if(a&&b)addWire(a,b,w.result);
    }
    if(snap.sim?.obstacles?.length){
      snap.sim.obstacles.forEach(x=>createObstacle(new THREE.Vector3().fromArray(x.position)));
    }
    if(typeof snap.sim?.robotSpeed==='number'){
      robotSpeed=snap.sim.robotSpeed;
      speedControl.value=robotSpeed;
      speedValue.textContent=robotSpeed.toFixed(2);
    }
    if(typeof snap.sim?.detectionThreshold==='number'){
      detectionThreshold=snap.sim.detectionThreshold;
      thresholdControl.value=detectionThreshold;
      thresholdValue.textContent=`${detectionThreshold} см`;
    }
    if(typeof snap.sim?.trailEnabled==='boolean'){
      trailEnabled=snap.sim.trailEnabled;
      trailToggle.checked=trailEnabled;
    }
    updateWires();
    log('AI-действие отменено.');
  }

  function pushAiSnapshot(){
    aiHistory.push(snapshotProject());
    if(aiHistory.length>20)aiHistory.shift();
  }

  function placeNearCenter(def,offsetIndex=0){
    const angle=offsetIndex*0.9;
    const r=1.3+0.18*offsetIndex;
    return new THREE.Vector3(Math.cos(angle)*r,.3,Math.sin(angle)*r);
  }

  function countType(type){return allByType(type).length}

  function addComponentByIntent(type,count=1){
    const def=COMPONENT_MAP[type];
    if(!def)return 0;
    let added=0;
    for(let i=0;i<count;i++){
      const o=add(def,{},placeNearCenter(def,objects.size+i));
      select(o);added++;
    }
    return added;
  }

  function interpretAiAction(prompt){
    const p=prompt.toLowerCase().trim();

    // Build template
    if((p.includes('собер')||p.includes('созда')) &&
       (p.includes('робот')||p.includes('машин')) &&
       (p.includes('препят')||p.includes('hc-sr04')||p.includes('датчик расстоя'))){
      pushAiSnapshot();
      const result=buildObstacleRobot();
      return {acted:true,text:`Готово. Я собрал робота с объездом препятствий и создал ${result.made} соединений.`};
    }

    // Clear
    if(p.includes('очист')&&(p.includes('сцен')||p.includes('проект'))){
      pushAiSnapshot();
      clear();
      code.value='';
      return {acted:true,text:'Сцена очищена.'};
    }

    // Auto wire
    if((p.includes('авто')&&p.includes('подключ')) || p.includes('соедини автоматически')){
      pushAiSnapshot();
      const r=autoWireProject();
      return {acted:true,text:`Автоподключение завершено. Создано ${r.made} соединений.`};
    }

    // Add specific components
    const intents=[
      {keys:['arduino','ардуино'],type:'arduino',name:'Arduino Uno'},
      {keys:['esp32'],type:'esp32',name:'ESP32'},
      {keys:['l298n','драйвер мотор'],type:'l298n',name:'L298N'},
      {keys:['hc-sr04','датчик расстоя','ультразв'],type:'sensor',name:'HC-SR04'},
      {keys:['servo','сервоприв'],type:'servo',name:'Servo'},
      {keys:['mpu6050','imu'],type:'imu',name:'MPU6050'},
      {keys:['аккумулятор','battery','батаре'],type:'battery',name:'Battery 12V'},
      {keys:['шасси','chassis'],type:'chassis',name:'Robot Chassis'},
      {keys:['dc motor','dc-мотор','мотор'],type:'motor',name:'DC Motor'}
    ];

    if(p.includes('добав')||p.includes('постав')||p.includes('размест')){
      for(const it of intents){
        if(it.keys.some(k=>p.includes(k))){
          let count=1;
          if(/\b2\b|два|две/.test(p))count=2;
          if(/\b3\b|три/.test(p))count=3;
          if(/\b4\b|четыр/.test(p))count=4;
          pushAiSnapshot();
          const added=addComponentByIntent(it.type,count);
          return {acted:true,text:`Добавлено: ${it.name} × ${added}.`};
        }
      }
    }

    // Obstacles
    if((p.includes('добав')||p.includes('постав'))&&p.includes('препят')){
      pushAiSnapshot();
      let count=1;
      if(/\b2\b|два|две/.test(p))count=2;
      if(/\b3\b|три/.test(p))count=3;
      for(let i=0;i<count;i++){
        createObstacle(new THREE.Vector3((i-(count-1)/2)*2.3,.5,-4-i*.8));
      }
      return {acted:true,text:`Добавлено препятствий: ${count}.`};
    }

    // Change simulation params
    const speedMatch=p.match(/скорост[^\d]*(\d+(?:[.,]\d+)?)/);
    if(speedMatch){
      const val=Math.max(.3,Math.min(2,Number(speedMatch[1].replace(',','.'))));
      pushAiSnapshot();
      robotSpeed=val;speedControl.value=val;speedValue.textContent=val.toFixed(2);
      return {acted:true,text:`Скорость симуляции установлена: ${val.toFixed(2)}.`};
    }

    const thresholdMatch=p.match(/порог[^\d]*(\d+)/);
    if(thresholdMatch){
      const val=Math.max(10,Math.min(100,Number(thresholdMatch[1])));
      pushAiSnapshot();
      detectionThreshold=val;thresholdControl.value=val;thresholdValue.textContent=`${val} см`;
      return {acted:true,text:`Порог HC-SR04 установлен: ${val} см.`};
    }

    // Test action
    if(p.includes('протест')||p.includes('проверь проект')||p.includes('готовност')){
      const t=projectTest();
      renderProjectTest(t);
      return {acted:true,text:`Тест завершён: ${t.score}% готовности.`};
    }

    return {acted:false};
  }

  function projectTest(){
    const audit=electricalAudit();
    const checks=[];

    const push=(label,ok,detail)=>checks.push({label,ok,detail});

    push('Контроллер',hasComponent('arduino')||hasComponent('esp32'),
      hasComponent('arduino')?'Arduino Uno найден':hasComponent('esp32')?'ESP32 найден':'Нет Arduino/ESP32');

    push('Драйвер моторов',hasComponent('l298n'),
      hasComponent('l298n')?'L298N найден':'Для DC-моторов нужен драйвер');

    push('Два двигателя',hasComponent('motor',2),
      `${allByType('motor').length} шт.`);

    push('Датчик расстояния',hasComponent('sensor'),
      hasComponent('sensor')?'HC-SR04 найден':'Нет HC-SR04');

    push('Источник питания',hasComponent('battery'),
      hasComponent('battery')?'Battery 12V найден':'Нет аккумулятора');

    push('Шасси',hasComponent('chassis'),
      hasComponent('chassis')?'Шасси найдено':'Нет шасси');

    push('Электрические соединения',audit.issues.length===0,
      audit.issues.length?`${audit.issues.length} замечаний`:'Ошибок не найдено');

    push('Препятствие для теста',obstacles.length>0,
      obstacles.length?`${obstacles.length} шт.`:'Добавь хотя бы одно препятствие');

    const mechanics=getMechanicalState();
    push('Центр тяжести',mechanics.stable,
      mechanics.stable?`В пределах опоры · ${mechanics.totalMass.toFixed(2)} кг`:`Риск опрокидывания · COM ${mechanics.com.x.toFixed(1)}, ${mechanics.com.z.toFixed(1)}`);

    push('Масса конструкции',mechanics.totalMass>0 && mechanics.totalMass<8,
      `${mechanics.totalMass.toFixed(2)} кг`);

    const passed=checks.filter(x=>x.ok).length;
    const score=Math.round((passed/checks.length)*100);

    const launchReady=score>=75 && !audit.issues.some(x=>x.includes('опасн'));
    return {checks,score,audit,launchReady};
  }

  function renderProjectTest(result){
    testPanel.style.display='block';
    testPanel.innerHTML=`
      <div class="title">Результат теста</div>
      <div class="test-score">${result.score}% готовности</div><div class="launch-verdict ${result.launchReady?'ready':'not-ready'}">${result.launchReady?'Можно запускать демо':'Нужно исправить замечания'}</div>
      <div class="test-list">
        ${result.checks.map(c=>`
          <div class="test-item ${c.ok?'pass':'fail'}">
            <span>${c.ok?'✓':'!'}</span>
            <div><b>${c.label}</b><small>${c.detail}</small></div>
          </div>`).join('')}
      </div>`;
  }

  function nearestCollisionDistance(){
    const chassis=firstByType('chassis');
    if(!chassis||!obstacles.length)return null;
    const chassisRadius=1.15*Math.max(Math.abs(chassis.scale.x),Math.abs(chassis.scale.z));
    let nearest=null;
    for(const o of obstacles){
      const dx=chassis.position.x-o.position.x;
      const dz=chassis.position.z-o.position.z;
      const center=Math.hypot(dx,dz);
      const surface=Math.max(0,center-(chassisRadius+.72));
      if(nearest==null||surface<nearest)nearest=surface;
    }
    return nearest;
  }

  function simulateRobot(dt){
    if(!running)return;

    const audit=electricalAudit();
    const mechanics=getMechanicalState();
    if(!mechanics.stable){
      simState='unstable';
      robotState.textContent='Неустойчив';
      targetVelocity=0;
      currentVelocity=Math.max(0,currentVelocity-dt*3.2);
      simStatusChip.textContent='CHECK COM';
      return;
    }
    if(audit.issues.some(x=>x.includes('опасн'))){
      simState='error';
      robotState.textContent='Ошибка схемы';
      targetVelocity=0;
      currentVelocity=Math.max(0,currentVelocity-dt*2.5);
      return;
    }

    const d=sensorDistanceCm();
    distanceReadout.textContent=d==null?'∞':`${d.toFixed(0)} см`;

    // Collision protection
    const collisionDistance=nearestCollisionDistance();
    collisionState=collisionDistance!=null&&collisionDistance<0.08;
    if(collisionState){
      simState='collision';
      robotState.textContent='Столкновение';simStatusChip.textContent='STOPPED';simStatusChip.classList.remove('running');
      targetVelocity=0;
      currentVelocity=0;
      running=false;
      run.textContent='Запустить';
      log('Симуляция остановлена: робот столкнулся с препятствием.');
      return;
    }

    if(turnTimer>0){
      simState='turn';
      robotState.textContent='Поворот';
      targetVelocity=0.35*robotSpeed;
      currentVelocity+=(targetVelocity-currentVelocity)*Math.min(1,dt*4);
      moveRobotAssembly(null,dt*(1.0+currentVelocity*.5));
      updateTrail();
      turnTimer-=dt;
      return;
    }

    if(d!=null&&d<detectionThreshold){
      simState='avoid';
      robotState.textContent='Препятствие';
      targetVelocity=0;
      currentVelocity=Math.max(0,currentVelocity-dt*3.6);
      if(currentVelocity<0.08){
        turnTimer=.65;
        log(`HC-SR04: ${d.toFixed(0)} см. Порог ${detectionThreshold} см. MechaAI: торможу и начинаю поворот.`);
      }
      return;
    }

    simState='forward';
    robotState.textContent='Вперёд';
    targetVelocity=robotSpeed;
    currentVelocity+=(targetVelocity-currentVelocity)*Math.min(1,dt*1.65);

    const chassis=firstByType('chassis');
    if(!chassis)return;
    const forward=new THREE.Vector3(0,0,-1).applyQuaternion(chassis.quaternion).normalize();
    moveRobotAssembly(forward.multiplyScalar(dt*currentVelocity));
    updateTrail();
  }

  function obstacleRobotCode(){
    return `// MechaLab: робот с объездом препятствий
// Arduino Uno + L298N + HC-SR04

// HC-SR04
const int trigPin = 9;
const int echoPin = 10;

// L298N
const int ENA = 5;   // PWM
const int IN1 = 4;
const int IN2 = 7;
const int ENB = 6;   // PWM
const int IN3 = 8;
const int IN4 = 12;

void setup() {
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);

  pinMode(ENA, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(ENB, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);

  Serial.begin(9600);
}

float distanceCm() {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  long t = pulseIn(echoPin, HIGH, 30000);
  if (t == 0) return -1;
  return t * 0.0343 / 2.0;
}

void motorsStop() {
  analogWrite(ENA, 0);
  analogWrite(ENB, 0);
}

void forward(int speedValue) {
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);
  analogWrite(ENA, speedValue);
  analogWrite(ENB, speedValue);
}

void turnRight(int speedValue) {
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, HIGH);
  analogWrite(ENA, speedValue);
  analogWrite(ENB, speedValue);
}

void loop() {
  float d = distanceCm();
  Serial.println(d);

  if (d > 0 && d < 25) {
    motorsStop();
    delay(150);
    turnRight(170);
    delay(450);
    motorsStop();
  } else {
    forward(180);
  }

  delay(60);
}`;
  }

  function buildObstacleRobot(){
    clear();
    project.value='Робот с объездом препятствий';

    const chassis=add(COMPONENT_MAP.chassis,{position:[0,.15,0]});
    const arduino=add(COMPONENT_MAP.arduino,{position:[0,.38,-.15]});
    const driver=add(COMPONENT_MAP.l298n,{position:[0,.38,.75]});
    const left=add(COMPONENT_MAP.motor,{position:[-1.35,.38,.15]});
    const right=add(COMPONENT_MAP.motor,{position:[1.35,.38,.15]});
    const sensor=add(COMPONENT_MAP.sensor,{position:[0,.58,-.95]});
    const battery=add(COMPONENT_MAP.battery,{position:[0,.48,1.45]});

    code.value=obstacleRobotCode();
    clearObstacles();
    createObstacle(new THREE.Vector3(0,.5,-4));
    createObstacle(new THREE.Vector3(2.4,.5,-6.5));
    setRobotRoot();
    const result=autoWireProject();
    select(arduino);
    log(`MechaAI собрал шаблон робота. Создано ${result.made} соединений.`);
    return result;
  }

  function autoWireProject(){
    let made=0;
    const arduino=firstByType('arduino');
    const esp32=firstByType('esp32');
    const controller=arduino||esp32;
    const battery=firstByType('battery');
    const driver=firstByType('l298n');
    const sensor=firstByType('sensor');
    const servos=allByType('servo');
    const motors=allByType('motor');

    // Battery -> L298N supply
    if(battery&&driver){
      if(connectRefs(battery.userData.id,'plus',driver.userData.id,'12v'))made++;
      if(connectRefs(battery.userData.id,'gnd',driver.userData.id,'gnd'))made++;
    }

    // Controller -> L298N control
    if(controller&&driver){
      const isArduino=controller.userData.componentId==='arduino';
      if(isArduino){
        // Full demo pinout:
        // ENA D5(PWM), IN1 D4, IN2 D7, ENB D6(PWM), IN3 D8, IN4 D12
        const map=[
          ['d5','ena'],['d4','in1'],['d7','in2'],
          ['d6','enb'],['d8','in3'],['d12','in4']
        ];
        for(const [cp,dp] of map)if(connectRefs(controller.userData.id,cp,driver.userData.id,dp))made++;
      }else{
        // ESP32 demo currently exposes fewer GPIOs, so connect only what exists.
        if(connectRefs(controller.userData.id,'18',driver.userData.id,'ena'))made++;
        if(connectRefs(controller.userData.id,'19',driver.userData.id,'in1'))made++;
      }
      if(connectRefs(controller.userData.id,'gnd',driver.userData.id,'gnd'))made++;
    }

    // Driver -> both motors
    if(driver&&motors[0]){
      if(connectRefs(driver.userData.id,'out1',motors[0].userData.id,'m+'))made++;
      if(connectRefs(driver.userData.id,'out2',motors[0].userData.id,'m-'))made++;
    }
    if(driver&&motors[1]){
      if(connectRefs(driver.userData.id,'out3',motors[1].userData.id,'m+'))made++;
      if(connectRefs(driver.userData.id,'out4',motors[1].userData.id,'m-'))made++;
    }

    // Arduino -> HC-SR04
    if(arduino&&sensor){
      if(connectRefs(arduino.userData.id,'5v',sensor.userData.id,'vcc'))made++;
      if(connectRefs(arduino.userData.id,'gnd',sensor.userData.id,'gnd'))made++;
      if(connectRefs(arduino.userData.id,'d9',sensor.userData.id,'trig'))made++;
      if(connectRefs(arduino.userData.id,'d10',sensor.userData.id,'echo'))made++;
    }

    // Basic servo power/signal: only where Arduino exists
    if(arduino){
      servos.forEach((s,i)=>{
        if(connectRefs(arduino.userData.id,'5v',s.userData.id,'vcc'))made++;
        if(connectRefs(arduino.userData.id,'gnd',s.userData.id,'gnd'))made++;
        const sig=i%2===0?'d9':'d10';
        if(connectRefs(arduino.userData.id,sig,s.userData.id,'sig'))made++;
      });
    }

    updateWires();
    const audit=electricalAudit();
    log(`Автоподключение: создано ${made} соединений.`);
    wireStatus.textContent=made
      ? `Создано ${made} соединений. ${audit.issues.length?`Осталось замечаний: ${audit.issues.length}`:'Базовая проверка пройдена.'}`
      : 'Новых безопасных соединений не найдено.';
    wireStatus.className=`wire-status ${audit.issues.length?'warn':'ok'}`;
    return {made,audit};
  }

  function handlePort(port){
    if(!pendingPort){pendingPort=port;highlightCompatiblePorts(port);wireStatus.textContent=`Выбран порт: ${port.userData.label} · зелёным подсвечены подходящие пины`;wireStatus.className='wire-status pending';return}
    const a=pendingPort;pendingPort=null;clearPortHighlights();
    if(a===port||a.userData.ownerId===port.userData.ownerId){wireStatus.textContent='Соединение отменено';return}
    const result=compatibility(a.userData,port.userData);addWire(a,port,result);
    wireStatus.textContent=result.message;wireStatus.className=`wire-status ${result.level}`;saveLocalDraft();log(result.message);
  }

  renderer.domElement.addEventListener('pointerdown',e=>{
    const r=renderer.domElement.getBoundingClientRect();
    pointer.x=((e.clientX-r.left)/r.width)*2-1;
    pointer.y=-((e.clientY-r.top)/r.height)*2+1;
    ray.setFromCamera(pointer,camera);
    ray.params.Line.threshold=.12;

    const targets=[...objects.values(),...wires.map(w=>w.line)];
    const hits=ray.intersectObjects(targets,true);
    if(!hits.length)return select(null);

    let hit=hits[0].object;
    if(hit.userData?.isWire){removeWireById(hit.userData.wireId);return}
    if(hit.userData?.isPort){
      if(wiringMode){handlePort(hit);return}
      const owner=objects.get(hit.userData.ownerId);if(owner){select(owner);return}
    }

    let o=hit;while(o.parent&&!o.userData.id)o=o.parent;
    select(o.userData.id?o:null);
  });

  // Hover labels for pins and wires
  renderer.domElement.addEventListener('pointermove',e=>{
    const r=renderer.domElement.getBoundingClientRect();
    pointer.x=((e.clientX-r.left)/r.width)*2-1;
    pointer.y=-((e.clientY-r.top)/r.height)*2+1;
    ray.setFromCamera(pointer,camera);
    ray.params.Line.threshold=.1;
    const hits=ray.intersectObjects([...objects.values(),...wires.map(w=>w.line)],true);
    const hit=hits[0]?.object;
    if(hit?.userData?.isPort){
      const ud=hit.userData;
      portTooltip.style.display='block';
      portTooltip.style.left=`${e.clientX-r.left+12}px`;
      portTooltip.style.top=`${e.clientY-r.top+12}px`;
      portTooltip.textContent=`${ud.label} • ${ud.portType}${ud.voltage!=null?` • ${ud.voltage}V`:''}`;
      renderer.domElement.style.cursor='crosshair';
    }else if(hit?.userData?.isWire){
      const w=wires.find(x=>x.id===hit.userData.wireId);
      portTooltip.style.display='block';
      portTooltip.style.left=`${e.clientX-r.left+12}px`;
      portTooltip.style.top=`${e.clientY-r.top+12}px`;
      portTooltip.textContent=`Провод • ${w?.result?.message||'соединение'} • клик — удалить`;
      renderer.domElement.style.cursor='pointer';
    }else{
      portTooltip.style.display='none';
      renderer.domElement.style.cursor='default';
    }
  });
  renderer.domElement.addEventListener('pointerleave',()=>{portTooltip.style.display='none'});

  function dropPoint(e){
    const rect=renderer.domElement.getBoundingClientRect();
    pointer.x=((e.clientX-rect.left)/rect.width)*2-1;pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;ray.setFromCamera(pointer,camera);
    const plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),point=new THREE.Vector3();ray.ray.intersectPlane(plane,point);point.y=.2;return point;
  }
  view.addEventListener('dragover',e=>e.preventDefault());
  view.addEventListener('drop',e=>{e.preventDefault();const id=e.dataTransfer.getData('text/component-id');const d=COMPONENT_MAP[id];if(d){const o=add(d,{},dropPoint(e));select(o);saveLocalDraft();log(`${d.name} добавлен на сцену`)}});

  function renderComponentLibrary(query=''){
    list.innerHTML='';
    const q=query.trim().toLowerCase();
    const filtered=COMPONENTS.filter(x=>{
      const matches=!q||x.name.toLowerCase().includes(q)||x.cat.toLowerCase().includes(q);
      return matches && (!favoritesOnly||favoriteComponents.has(x.id));
    });
    if(!filtered.length){
      list.innerHTML='<div class="empty-state compact"><span>⌕</span><b>Ничего не найдено</b><small>Попробуй другое название.</small></div>';
      return;
    }
    [...new Set(filtered.map(x=>x.cat))].forEach(c=>{
      const h=document.createElement('div');h.className='cat';h.textContent=c;list.appendChild(h);
      filtered.filter(x=>x.cat===c).forEach(d=>{
        const el=document.createElement('div');el.className='comp';el.draggable=true;
        el.innerHTML=`<button class="comp-fav ${favoriteComponents.has(d.id)?'active':''}" title="Избранное">${favoriteComponents.has(d.id)?'★':'☆'}</button><div class="comp-icon">${d.icon}</div><div class="comp-meta"><b>${d.name}</b><small>${d.v}V · ${d.m} кг</small></div><span class="comp-add">＋</span>`;
        el.addEventListener('dragstart',e=>e.dataTransfer.setData('text/component-id',d.id));
        el.onclick=e=>{if(e.target.closest('.comp-fav'))return;select(add(d))};
        el.querySelector('.comp-fav').onclick=e=>{
          e.stopPropagation();
          const on=!favoriteComponents.has(d.id);setFavorite(d.id,on);renderComponentLibrary(componentSearch.value);
        };
        list.appendChild(el);
      });
    });
  }
  renderComponentLibrary();
  componentSearch.addEventListener('input',()=>renderComponentLibrary(componentSearch.value));
  favoriteFilterBtn.onclick=()=>{
    favoritesOnly=!favoritesOnly;
    favoriteFilterBtn.classList.toggle('active',favoritesOnly);
    favoriteFilterBtn.textContent=favoritesOnly?'★ Показано избранное':'☆ Только избранное';
    renderComponentLibrary(componentSearch.value);
  };

  function projectSummary(){
    const items=[...objects.values()];
    return{count:items.length,names:items.map(o=>o.userData.name),wires:wires.map(w=>w.result),code:code.value};
  }
  function addAiMessage(text,who='assistant'){const el=document.createElement('div');el.className=`ai-msg ${who==='user'?'ai-user':'ai-assistant'}`;el.textContent=text;aiMessages.appendChild(el);aiMessages.scrollTop=aiMessages.scrollHeight}
  function localMechaAI(prompt){
    const p=prompt.toLowerCase(),s=projectSummary();
    if(p.includes('проверь')||p.includes('ошиб')){
      const audit=electricalAudit();
      return audit.issues.length
        ? `Проверка MechaAI:\n• ${audit.issues.join('\n• ')}`
        : audit.infos.join('\n');
    }
    if(p.includes('код')||p.includes('arduino')){
      if(s.names.some(n=>n.includes('HC-SR04'))&&s.names.filter(n=>n.includes('DC Motor')).length>=2&&s.names.some(n=>n.includes('L298N')))
        return obstacleRobotCode();
      return s.names.some(n=>n.includes('HC-SR04'))?
`const int trigPin=9;
const int echoPin=10;

void setup(){
  pinMode(trigPin,OUTPUT);
  pinMode(echoPin,INPUT);
  Serial.begin(9600);
}

void loop(){
  digitalWrite(trigPin,LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin,HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin,LOW);
  long t=pulseIn(echoPin,HIGH);
  float cm=t*0.0343/2;
  Serial.println(cm);
  delay(100);
}`:'Добавь Arduino и нужный датчик — тогда я дам более точную заготовку.';
    }
    if(p.includes('почему')&&(p.includes('останов')||p.includes('повер')||p.includes('робот'))){
      const d=sensorDistanceCm();
      if(simState==='error')return 'Робот остановлен из-за ошибки электрической схемы. Открой «Проверить проект».';
      if(simState==='avoid'||simState==='turn')return `HC-SR04 обнаружил препятствие примерно на ${d==null?'неопределённом расстоянии':d.toFixed(0)+' см'}. Текущий порог — ${detectionThreshold} см, поэтому робот начал манёвр объезда.`;
      if(simState==='forward')return `Сейчас препятствие дальше порога ${detectionThreshold} см, поэтому робот продолжает движение вперёд со скоростью ${robotSpeed.toFixed(2)} усл. ед./с.`;
      return 'Симуляция сейчас остановлена.';
    }

    if(p.includes('тест')||p.includes('готовност')){
      const t=projectTest();
      const failed=t.checks.filter(x=>!x.ok);
      return failed.length
        ? `Готовность проекта: ${t.score}%.\nЧто исправить:\n• ${failed.map(x=>`${x.label}: ${x.detail}`).join('\n• ')}`
        : `Готовность проекта: ${t.score}%. Все базовые проверки пройдены. Можно запускать симуляцию.`;
    }

    if(p.includes('столк')){
      return collisionState
        ? 'Робот столкнулся с препятствием. Симуляция остановлена, чтобы он не проходил сквозь объект.'
        : 'Сейчас столкновения нет. В симуляции есть защита: при слишком близком контакте запуск автоматически останавливается.';
    }

    if(p.includes('скорост')){
      return `Текущая скорость симуляции: ${robotSpeed.toFixed(2)}. Её можно менять ползунком «Скорость» в правой панели. Для стабильной демонстрации рекомендую 0.8–1.3.`;
    }
    if(p.includes('порог')||p.includes('расстоян')){
      return `Порог срабатывания HC-SR04 сейчас ${detectionThreshold} см. Если увеличить его, робот начнёт объезд раньше; если уменьшить — будет подъезжать ближе к препятствию.`;
    }

    if(p.includes('детал')||p.includes('компонент')||p.includes('не хватает')){
      const audit=electricalAudit();
      return audit.issues.length
        ? `Сейчас ${s.count} компонентов и ${s.wires.length} проводов. Что стоит исправить:\n• ${audit.issues.join('\n• ')}`
        : `Сейчас ${s.count} компонентов и ${s.wires.length} проводов. Базовая конфигурация выглядит нормально.`;
    }
    return `Я вижу ${s.count} компонентов и ${s.wires.length} соединений. Для шаблона робота использую распиновку: L298N ENA→D5~, IN1→D4, IN2→D7, ENB→D6~, IN3→D8, IN4→D12; HC-SR04 TRIG→D9, ECHO→D10. Могу проверить схему, дать код или автоматически исправить поддерживаемые соединения.`;
  }
  async function askMechaAI(prompt){
    addAiMessage(prompt,'user');aiInput.value='';aiSend.disabled=true;

    const action=interpretAiAction(prompt);
    if(action.acted){
      addAiMessage(action.text);
      aiSend.disabled=false;
      return;
    }

    try{const res=await fetch('/api/mecha-ai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt,project:projectSummary()})});if(res.ok){const d=await res.json();addAiMessage(d.answer||localMechaAI(prompt))}else addAiMessage(localMechaAI(prompt))}
    catch{addAiMessage(localMechaAI(prompt))}finally{aiSend.disabled=false}
  }

  document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>{
    setWiringMode(false);
    document.querySelectorAll('.mode').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');
    transform.setMode(b.dataset.mode);
  });
  wireModeBtn.onclick=()=>setWiringMode(!wiringMode);
  autoWireBtn.onclick=()=>autoWireProject();
  templateBtn.onclick=()=>buildObstacleRobot();
  obstacleBtn.onclick=()=>{
    const i=obstacles.length;
    createObstacle(new THREE.Vector3((i%3-1)*2.4,.5,-4-Math.floor(i/3)*2.3));
  };
  clearObstaclesBtn.onclick=()=>clearObstacles();
  resetSimBtn.onclick=()=>resetSimulation();
  presentationBtn.onclick=()=>setPresentationMode(!presentationMode);
  testProjectBtn.onclick=()=>{
    const result=projectTest();
    renderProjectTest(result);
    log(`Тест проекта: ${result.score}% готовности.`);
  };


  document.addEventListener('keydown',e=>{
    if(isTypingTarget(e.target))return;
    if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();del.click();return}
    if(e.key.toLowerCase()==='w'){document.querySelector('.mode[data-mode="translate"]')?.click();return}
    if(e.key.toLowerCase()==='e'){document.querySelector('.mode[data-mode="rotate"]')?.click();return}
    if(e.key.toLowerCase()==='r'&&!e.ctrlKey&&!e.metaKey){document.querySelector('.mode[data-mode="scale"]')?.click();return}
    if(e.key.toLowerCase()==='f'){e.preventDefault();setPresentationMode(!presentationMode);return}
    if(e.code==='Space'){e.preventDefault();run.click();return}
    if(e.key==='Escape'){
      if(presentationMode){setPresentationMode(false);return}
      if(wiringMode){setWiringMode(false);return}
      select(null);return
    }
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save.click();return}
  });

  speedControl.oninput=()=>{
    robotSpeed=Number(speedControl.value);
    speedValue.textContent=robotSpeed.toFixed(2);
  };
  thresholdControl.oninput=()=>{
    detectionThreshold=Number(thresholdControl.value);
    thresholdValue.textContent=`${detectionThreshold} см`;
  };
  trailToggle.onchange=()=>{
    trailEnabled=trailToggle.checked;
    if(!trailEnabled)clearTrail();
  };
  del.onclick=()=>{if(!selected)return;const id=selected.userData.id;transform.detach();scene.remove(selected);objects.delete(id);for(let i=wires.length-1;i>=0;i--){if(wires[i].a.ownerId===id||wires[i].b.ownerId===id){scene.remove(wires[i].line);wires.splice(i,1)}}selected=null;renderProps();updateMechanicalUI()};
  run.onclick=()=>{
    if(!running){
      const test=projectTest();
      renderProjectTest(test);

      const dangerous=test.audit.issues.some(x=>x.includes('опасн'));
      if(dangerous){
        log('Запуск заблокирован: есть опасная ошибка схемы.');
        robotState.textContent='Исправь схему';
        return;
      }

      if(!obstacles.length)createObstacle(new THREE.Vector3(0,.5,-4));
      setRobotRoot();
      currentVelocity=0;
      targetVelocity=robotSpeed;
      collisionState=false;
    }

    running=!running;
    run.textContent=running?'Остановить':'Запустить';
    robotState.textContent=running?'Старт':'Стоп';simStatusChip.textContent=running?'RUNNING':'READY';simStatusChip.classList.toggle('running',running);
    log(running?'Симуляция запущена.':'Симуляция остановлена.');
  };
  newBtn.onclick=()=>{currentProjectId=null;project.value='Новый проект';code.value='# MechaLab Demo\nmotor_speed = 60';clear();saveLocalDraft();log('Новый проект.')};

  async function refreshProjects(){
    const {data,error}=await supabase.from('projects').select('id,name,updated_at').order('updated_at',{ascending:false}).limit(20);
    if(error){projects.innerHTML='<div class="small">Ошибка загрузки</div>';return}
    projectCount.textContent=String(data.length);
    projects.innerHTML=data.map(p=>`<div class="project-row"><button class="project-open open-project" data-id="${p.id}"><span class="project-file-icon">⬡</span><div><b>${p.name}</b><small>${new Date(p.updated_at).toLocaleDateString()}</small></div><span>›</span></button></div>`).join('')||'<div class="empty-state compact"><span>▣</span><b>Проектов пока нет</b><small>Сохрани текущий проект.</small></div>';
    document.querySelectorAll('.open-project').forEach(b=>b.onclick=()=>loadProject(b.dataset.id));
  }
  async function loadProject(id){
    const {data,error}=await supabase.from('projects').select('*').eq('id',id).single();if(error)return log(error.message);
    currentProjectId=data.id;project.value=data.name;code.value=data.code||'';clear();
    for(const x of data.scene?.objects||[]){const d=COMPONENT_MAP[x.componentId];if(d)add(d,x)}
    for(const w of data.scene?.wires||[]){const a=findPort(w.a),b=findPort(w.b);if(a&&b)addWire(a,b,w.result)}
    const sim=data.scene?.simulation;
    if(sim?.obstacles?.length){
      clearObstacles();
      sim.obstacles.forEach(x=>createObstacle(new THREE.Vector3().fromArray(x.position)));
    }
    if(typeof sim?.robotSpeed==='number'){robotSpeed=sim.robotSpeed;speedControl.value=robotSpeed;speedValue.textContent=robotSpeed.toFixed(2)}
    if(typeof sim?.detectionThreshold==='number'){detectionThreshold=sim.detectionThreshold;thresholdControl.value=detectionThreshold;thresholdValue.textContent=`${detectionThreshold} см`}
    if(typeof sim?.trailEnabled==='boolean'){trailEnabled=sim.trailEnabled;trailToggle.checked=trailEnabled}
    log('Проект загружен из облака.');
  }
  save.onclick=async()=>{
    const payload={name:project.value||'Без названия',code:code.value,scene:{objects:serializeObjects(),wires:serializeWires(),simulation:serializeSimulation()},user_id:user.id,updated_at:new Date().toISOString()};
    const res=currentProjectId?await supabase.from('projects').update(payload).eq('id',currentProjectId).select().single():await supabase.from('projects').insert(payload).select().single();
    if(res.error)return log(res.error.message);currentProjectId=res.data.id;localStorage.removeItem(LOCAL_DRAFT_KEY);autosaveStatus.textContent='Сохранено в облаке';log('Проект сохранён в облаке.');refreshProjects();
  };
  exp.onclick=()=>{
    const data=releaseProjectData();
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download='mechalab-project.mecha.json';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    log('Проект экспортирован.');
  };
  publishBtn.onclick=publishCurrentProject;
  logout.onclick=async()=>{await supabase.auth.signOut();authScreen()};

  helpBtn.onclick=()=>{
    alert('Быстрый старт MechaLab:\n\n1. Открой MechaAI.\n2. Нажми «Собрать робота».\n3. Нажми «Тест проекта».\n4. Нажми «Запустить».\n\nWiring: выбери режим 🔌 Wiring, затем два пина.');
  };

  tourBuildBtn.onclick=()=>{
    buildObstacleRobot();
    tour.style.display='none';
    localStorage.setItem('mechalab-onboarded','1');
    saveLocalDraft();
  };
  tourCloseBtn.onclick=()=>{
    tour.style.display='none';
    localStorage.setItem('mechalab-onboarded','1');
  };

  importFile.onchange=async()=>{
    const file=importFile.files?.[0];
    if(!file)return;
    try{
      if(file.size>2_000_000)throw new Error('Файл больше 2 МБ');
      const data=JSON.parse(await file.text());
      pushAiSnapshot();
      importProjectData(data);
      log(`Импортирован проект: ${file.name}`);
    }catch(e){
      alert(`Не удалось импортировать проект: ${e.message}`);
    }finally{
      importFile.value='';
    }
  };

  const pageData={
    roadmap:{
      kicker:'ROADMAP',
      title:'Куда движется MechaLab',
      body:`<div class="roadmap-grid">
        <article class="roadmap-card done"><span>01</span><div><b>Public Demo</b><p>Аккаунты Founder, 3D-редактор, Wiring, MechaAI, проекты и базовая симуляция.</p></div></article>
        <article class="roadmap-card active"><span>02</span><div><b>Simulation Update</b><p>Улучшение физики, больше компонентов, стабильность и реальные тестовые сценарии.</p></div></article>
        <article class="roadmap-card"><span>03</span><div><b>Community</b><p>Публичные проекты, профили авторов, реакции, лидерборды и реферальная программа.</p></div></article>
        <article class="roadmap-card"><span>04</span><div><b>MechaLab 1.0</b><p>Полный релиз, расширенный MechaAI, Academy и международная локализация.</p></div></article>
      </div>`
    },
    news:{
      kicker:'WHAT’S NEW',
      title:'Новости MechaLab',
      body:`<div class="news-list">
        <article><time>Сегодня</time><div><b>Первая публичная демоверсия</b><p>Обновили интерфейс редактора и подготовили сборку для первых пользователей Founder.</p></div></article>
        <article><time>Demo</time><div><b>MechaAI внутри редактора</b><p>Помощник умеет проверять проект, предлагать исправления и собирать демонстрационного робота.</p></div></article>
        <article><time>Demo</time><div><b>Wiring и тестирование</b><p>Добавлены пины, провода, базовый аудит схемы и проверка готовности проекта.</p></div></article>
      </div>`
    },
    founder:{
      kicker:'FOUNDER PROGRAM',
      title:'Ты среди первых',
      body:`<div class="founder-hero-card"><span class="founder-crown">♛</span><div><b>Founder</b><p>Статус раннего участника MechaLab остаётся в профиле после завершения демоверсии.</p></div></div>
      <div class="benefit-grid">
        <div><span>01</span><b>Уникальный бейдж</b><p>Founder будет виден в профиле и сообществе.</p></div>
        <div><span>02</span><b>Ранний доступ</b><p>Первые тесты новых инструментов до общего релиза.</p></div>
        <div><span>03</span><b>Влияние на продукт</b><p>Отзывы Founder учитываются при выборе приоритетов разработки.</p></div>
        <div><span>04</span><b>MechaCoins</b><p>Система внутренней валюты появится позже; награды будут объявлены отдельно.</p></div>
      </div>`
    },
    profile:{
      kicker:'PROFILE',
      title:'Профиль пользователя',
      body:`<div class="profile-page-card"><div class="avatar huge">${display[0].toUpperCase()}</div><div><h3>${display}</h3><p>${user.email}</p><div class="profile-tags"><span class="founder">👑 ${profile?.badge||'Founder'}</span><span class="dev-badge">${profile?.is_developer?'Founder & Lead Developer':profile?.is_creator?'Creator':'Demo Member'}</span></div></div></div>
      <div class="stats-grid"><div><span>MechaCoins</span><b>0</b><small>Система скоро появится</small></div><div><span>Проекты</span><b id="profileProjects">—</b><small>Сохранённые проекты</small></div><div><span>Статус</span><b>Founder</b><small>Ранний участник</small></div></div>`
    },
    projects:{
      kicker:'PROJECTS',
      title:'Мои проекты',
      body:`<p class="page-lead">Проекты сохраняются в облаке и доступны только владельцу аккаунта.</p><div class="page-project-note">Сохрани проект, а затем нажми «Опубликовать», чтобы показать его сообществу.</div>`
    },
    community:{
      kicker:'COMMUNITY',
      title:'Проекты сообщества',
      body:`<div class="community-toolbar"><p class="page-lead">Публичные проекты пользователей MechaLab.</p><button class="btn" id="communityRefreshBtn">↻ Обновить</button></div><div id="communityContent" class="community-grid"><div class="empty-state"><span>◎</span><b>Загружаем проекты…</b></div></div>`
    }
  };

  function escapeHtml(value){
    return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }

  function showCommunityModal(html){
    let modal=document.querySelector('#communityModal');
    if(!modal){
      modal=document.createElement('div');modal.id='communityModal';modal.className='community-modal hidden';
      modal.innerHTML='<div class="community-modal-card"><button class="community-modal-close">×</button><div class="community-modal-body"></div></div>';
      document.body.appendChild(modal);
      modal.querySelector('.community-modal-close').onclick=()=>modal.classList.add('hidden');
      modal.addEventListener('pointerdown',e=>{if(e.target===modal)modal.classList.add('hidden')});
    }
    modal.querySelector('.community-modal-body').innerHTML=html;modal.classList.remove('hidden');return modal;
  }

  async function publishCurrentProject(){
    if(!currentProjectId){alert('Сначала сохрани проект в облако.');return}
    const modal=showCommunityModal(`<div class="page-kicker">PUBLISH PROJECT</div><h2>Опубликовать проект</h2><p class="muted">Проект станет виден другим пользователям MechaLab.</p><div class="field"><label>Название</label><input id="publishTitle" maxlength="120" value="${escapeHtml(project.value)}"></div><div class="field"><label>Описание</label><textarea id="publishDescription" maxlength="1000" placeholder="Что делает этот робот?"></textarea></div><div id="publishError" class="auth-error"></div><div class="modal-actions"><button class="btn primary" id="confirmPublishBtn">Опубликовать</button><button class="btn" id="cancelPublishBtn">Отмена</button></div>`);
    modal.querySelector('#cancelPublishBtn').onclick=()=>modal.classList.add('hidden');
    modal.querySelector('#confirmPublishBtn').onclick=async()=>{
      const btn=modal.querySelector('#confirmPublishBtn');btn.disabled=true;btn.textContent='Публикуем…';
      const {error}=await supabase.rpc('publish_project',{source_id:currentProjectId,public_title:modal.querySelector('#publishTitle').value.trim(),public_description:modal.querySelector('#publishDescription').value.trim()});
      if(error){modal.querySelector('#publishError').textContent=error.message;btn.disabled=false;btn.textContent='Опубликовать';return}
      modal.classList.add('hidden');log('Проект опубликован в Community.');openPage('community');
    };
  }

  async function loadCommunity(){
    const el=document.querySelector('#communityContent');if(!el)return;
    const {data,error}=await supabase.from('community_projects').select('id,title,description,likes_count,copies_count,created_at,owner_id,profiles:owner_id(display_name,badge)').eq('published',true).order('created_at',{ascending:false}).limit(30);
    if(error){el.innerHTML='<div class="empty-state"><b>Community пока недоступно</b><small>Выполни обновлённый schema.sql в Supabase.</small></div>';return}
    if(!data?.length){el.innerHTML='<div class="empty-state"><span>◎</span><b>Будь первым автором</b><small>Сохрани проект и нажми «Опубликовать».</small></div>';return}
    el.innerHTML=data.map(p=>`<article class="community-card" data-project-id="${p.id}"><div class="community-thumb"><span>⬡</span><small>MECHALAB PROJECT</small></div><div class="community-card-body"><div class="community-card-title"><h3>${escapeHtml(p.title)}</h3><span>${escapeHtml(p.profiles?.badge||'Member')}</span></div><p>${escapeHtml(p.description||'Без описания')}</p><div class="community-card-foot"><small>${escapeHtml(p.profiles?.display_name||'Founder')}</small><span>♥ ${p.likes_count||0}</span></div></div></article>`).join('');
    el.querySelectorAll('.community-card').forEach(card=>card.onclick=()=>openCommunityProject(card.dataset.projectId));
    const refresh=document.querySelector('#communityRefreshBtn');if(refresh)refresh.onclick=loadCommunity;
  }

  async function openCommunityProject(projectId){
    const {data:p,error}=await supabase.from('community_projects').select('id,title,description,likes_count,copies_count,created_at,owner_id,profiles:owner_id(display_name,badge)').eq('id',projectId).single();if(error||!p)return;
    const [{data:comments},{data:myLike}]=await Promise.all([supabase.from('project_comments').select('id,body,created_at,user_id,profiles:user_id(display_name,badge)').eq('project_id',projectId).order('created_at',{ascending:true}).limit(100),supabase.from('project_likes').select('project_id').eq('project_id',projectId).eq('user_id',user.id).maybeSingle()]);
    const modal=showCommunityModal(`<div class="community-detail"><div class="community-detail-preview">⬡</div><div class="page-kicker">${escapeHtml(p.profiles?.badge||'MEMBER')}</div><h2>${escapeHtml(p.title)}</h2><div class="community-author">Автор: <b>${escapeHtml(p.profiles?.display_name||'Пользователь')}</b></div><p>${escapeHtml(p.description||'Описание не добавлено.')}</p><div class="community-detail-actions"><button class="btn ${myLike?'liked':''}" id="detailLikeBtn">♥ <span>${p.likes_count||0}</span></button></div><div class="comments-block"><h3>Комментарии <span>${comments?.length||0}</span></h3><div id="commentsList">${(comments||[]).map(c=>`<div class="comment-item"><div><b>${escapeHtml(c.profiles?.display_name||'User')}</b><small>${new Date(c.created_at).toLocaleString()}</small></div><p>${escapeHtml(c.body)}</p></div>`).join('')||'<div class="empty-comments">Комментариев пока нет.</div>'}</div><div class="comment-compose"><textarea id="commentInput" maxlength="1000" placeholder="Написать комментарий…"></textarea><button class="btn primary" id="commentSendBtn">Отправить</button></div></div></div>`);
    modal.querySelector('#detailLikeBtn').onclick=async()=>{const {data,error}=await supabase.rpc('toggle_project_like',{target_project:projectId});if(error)return;const span=modal.querySelector('#detailLikeBtn span');span.textContent=String(Math.max(0,Number(span.textContent)+(data?1:-1)));modal.querySelector('#detailLikeBtn').classList.toggle('liked',!!data);await loadCommunity()};
    modal.querySelector('#commentSendBtn').onclick=async()=>{const input=modal.querySelector('#commentInput');const body=input.value.trim();if(!body)return;const btn=modal.querySelector('#commentSendBtn');btn.disabled=true;const {error}=await supabase.from('project_comments').insert({project_id:projectId,user_id:user.id,body});if(error){btn.disabled=false;return}modal.classList.add('hidden');await openCommunityProject(projectId)};
  }

  async function openPage(key){
    const data=pageData[key];if(!data)return;
    pageContent.innerHTML=`<div class="page-kicker">${data.kicker}</div><h1>${data.title}</h1>${data.body}`;
    pageOverlay.classList.remove('hidden');
    document.querySelectorAll('.rail-btn').forEach(b=>b.classList.toggle('active',b.dataset.page===key));
    if(key==='community')await loadCommunity();
  }
  function closePage(){
    pageOverlay.classList.add('hidden');
    document.querySelectorAll('.rail-btn').forEach(b=>b.classList.toggle('active',b.dataset.page==='editor'));
  }
  pageBack.onclick=closePage;
  document.querySelectorAll('.rail-btn').forEach(b=>b.onclick=()=>{
    if(b.dataset.page==='editor'){closePage();return}
    if(b.dataset.page==='ai'){closePage();aiTab.click();return}
    openPage(b.dataset.page);
  });
  profileMenuBtn.onclick=e=>{e.stopPropagation();profilePopover.classList.toggle('hidden')};
  document.addEventListener('click',e=>{if(!profilePopover.contains(e.target)&&e.target!==profileMenuBtn)profilePopover.classList.add('hidden')});
  document.querySelectorAll('[data-open-page]').forEach(b=>b.onclick=()=>{profilePopover.classList.add('hidden');openPage(b.dataset.openPage)});
  collapseLibrary.onclick=()=>{document.querySelector('.main').classList.toggle('library-collapsed');collapseLibrary.textContent=document.querySelector('.main').classList.contains('library-collapsed')?'›':'‹'};

  propsTab.onclick=()=>{propsTab.classList.add('active');aiTab.classList.remove('active');propsPanel.style.display='block';aiPanel.style.display='none'};
  aiTab.onclick=()=>{aiTab.classList.add('active');propsTab.classList.remove('active');aiPanel.style.display='block';propsPanel.style.display='none'};
  aiSend.onclick=()=>{const p=aiInput.value.trim();if(p)askMechaAI(p)};
  aiInput.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();aiSend.click()}});
  document.querySelectorAll('.ai-prompt').forEach(b=>b.onclick=()=>askMechaAI(b.dataset.prompt));
  project.addEventListener('input',saveLocalDraft);
  code.addEventListener('input',saveLocalDraft);
  aiFixBtn.onclick=()=>{
    pushAiSnapshot();
    const result=autoWireProject();
    addAiMessage(
      result.made
        ? `Я автоматически создал ${result.made} безопасных соединений. ${result.audit.issues.length?`Осталось замечаний: ${result.audit.issues.length}. Проверь их вручную.`:'Базовая электрическая проверка теперь проходит.'}`
        : 'Я не нашёл новых безопасных соединений, которые можно добавить автоматически.'
    );
  };
  aiBuildBtn.onclick=()=>{
    pushAiSnapshot();
    const result=buildObstacleRobot();
    addAiMessage(`Я собрал шаблон робота с объездом препятствий: Arduino Uno, L298N, два DC-мотора, HC-SR04, аккумулятор и шасси. Автоматически создано ${result.made} соединений. L298N полностью подключён к Arduino: ENA→D5~, IN1→D4, IN2→D7, ENB→D6~, IN3→D8, IN4→D12. HC-SR04 использует D9/D10.`);
  };
  aiUndoBtn.onclick=()=>{
    const snap=aiHistory.pop();
    if(!snap){
      addAiMessage('Пока нет AI-действия, которое можно отменить.');
      return;
    }
    restoreSnapshot(snap);
    addAiMessage('Последнее AI-действие отменено.');
  };

  add(COMPONENT_MAP.chassis,{position:[0,.15,0]});add(COMPONENT_MAP.arduino,{position:[0,.35,0]});add(COMPONENT_MAP.l298n,{position:[0,.35,.75]});add(COMPONENT_MAP.motor,{position:[-1.25,.35,0]});add(COMPONENT_MAP.motor,{position:[1.25,.35,0]});add(COMPONENT_MAP.sensor,{position:[0,.55,-.85]});
  const clock=new THREE.Clock();
  function anim(){
    requestAnimationFrame(anim);
    const dt=Math.min(clock.getDelta(),.05);
    if(running){
      [...objects.values()].filter(o=>o.userData.componentId==='motor').forEach(o=>o.rotation.x+=dt*7);
      simulateRobot(dt);
    }
    updateWires();
    updateMechanicalUI();
    orbit.update();
    renderer.render(scene,camera);
  }
  anim();
  log(`Добро пожаловать, ${display}. Founder активирован.`);log('Горячие клавиши: W/E/R — transform, Space — запуск, F — Demo, Ctrl+S — сохранить.');
  refreshProjects();
  if(localStorage.getItem('mechalab-onboarded'))tour.style.display='none';
  setTimeout(restoreDraftIfNeeded,300);
}
