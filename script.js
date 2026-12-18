/* ============================================================
   MCarttech - script.js
   SET THIS after you deploy the Cloudflare Worker (see worker.js):
   ============================================================ */
var API_URL = 'https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev';


var water=4, totalCal=1240, calGoal=2000, savedLooks=[];
var habits=[{n:'morning stretch',done:true},{n:'meditate 10 min',done:true},{n:'walk outside',done:false},{n:'read 20 pages',done:false}];
var goals=[
  {id:'lose',ic:'ti-trending-down',name:'Lose weight',desc:'Deficit, fat loss'},
  {id:'muscle',ic:'ti-barbell',name:'Build muscle',desc:'High protein, strength'},
  {id:'eat',ic:'ti-salad',name:'Eat cleaner',desc:'Whole foods focus'},
  {id:'energy',ic:'ti-bolt',name:'More energy',desc:'Balanced macros, rest'}
];
var activeGoals={lose:true};
var activeDiets={};
var dietSuggestions=['Mediterranean','High protein','Low carb','Plant based','Vegetarian','Vegan','Pescatarian','Keto','Gluten free','Dairy free','Nut free','Peanut free','Soy free','Egg free','Halal','Kosher','Low sodium','Low sugar'];
var catIc={tops:'ti-shirt',bottoms:'ti-shirt-sport',dresses:'ti-dress',outerwear:'ti-shirt',shoes:'ti-flip-flops',accessories:'ti-basket'};
var wardrobe=[
  {n:'white linen shirt',cat:'tops',col:'white'},
  {n:'tan linen trousers',cat:'bottoms',col:'tan'},
  {n:'striped mariniere',cat:'tops',col:'navy/white'},
  {n:'woven sandals',cat:'shoes',col:'tan'},
  {n:'straw tote',cat:'accessories',col:'natural'},
  {n:'floral sundress',cat:'dresses',col:'terracotta'},
  {n:'cream blazer',cat:'outerwear',col:'cream'},
  {n:'espadrilles',cat:'shoes',col:'beige'}
];

/* ── UTILS ── */
function go(p){
  document.querySelectorAll('.page').forEach(function(e){e.classList.remove('active');});
  document.querySelectorAll('.ni').forEach(function(e){e.classList.remove('active');});
  document.getElementById('page-'+p).classList.add('active');
  var pages=['home','fitness','nutrition','recipes','wardrobe','settings'];
  var navs=document.querySelectorAll('.ni');
  for(var i=0;i<pages.length;i++){if(pages[i]===p){navs[i].classList.add('active');break;}}
}
function toast(msg){var el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');setTimeout(function(){el.classList.remove('show');},2400);}
function callClaude(prompt, maxTok, tools){
  var body={model:'claude-sonnet-4-20250514',max_tokens:maxTok||800,messages:[{role:'user',content:prompt}]};
  if(tools)body.tools=tools;
  return fetch(API_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
    .then(function(r){return r.json();})
    .then(function(d){return d.content.map(function(i){return i.text||'';}).join('').replace(/```json[\s\S]*?```|```/g,'').trim();});
}
function parseJSON(txt){
  var m=txt.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
  return m?JSON.parse(m[0]):JSON.parse(txt);
}

/* ── SIDEBAR ── */
function initWater(){
  var c=document.getElementById('wdrops');c.innerHTML='';
  for(var i=0;i<8;i++){
    var d=document.createElement('div');
    d.className='wd'+(i<water?' on':'');
    d.innerHTML='<i class="ti ti-droplet'+(i<water?'-filled':'')+'"></i>';
    (function(idx){d.onclick=function(){water=idx+1;document.getElementById('wn').textContent=water;initWater();};})(i);
    c.appendChild(d);
  }
}
function initHabits(){
  var c=document.getElementById('hlist');c.innerHTML='';
  var done=0;for(var i=0;i<habits.length;i++){if(habits[i].done)done++;}
  document.getElementById('hstat').textContent=done+'/'+habits.length;
  for(var i=0;i<habits.length;i++){
    var r=document.createElement('div');r.className='habit-item';
    r.innerHTML='<span style="font-size:10px;color:var(--ink);">'+habits[i].n+'</span><div class="hb'+(habits[i].done?' done':'')+'">'+( habits[i].done?'<i class="ti ti-check"></i>':'')+'</div>';
    (function(idx){r.onclick=function(){habits[idx].done=!habits[idx].done;initHabits();};})(i);
    c.appendChild(r);
  }
}
function initGoals(){
  var g=document.getElementById('ggrid');g.innerHTML='';
  for(var i=0;i<goals.length;i++){
    var gl=goals[i];var t=document.createElement('div');
    t.className='gtile'+(activeGoals[gl.id]?' on':'');
    t.innerHTML='<i class="ti '+gl.ic+' gi"></i><div class="gn">'+gl.name+'</div><div class="gd">'+gl.desc+'</div>';
    (function(g2){t.onclick=function(){if(activeGoals[g2.id])delete activeGoals[g2.id];else activeGoals[g2.id]=true;initGoals();toast(g2.name+(activeGoals[g2.id]?' added':' removed'));};})(gl);
    g.appendChild(t);
  }
}
function updateCal(){
  var pct=Math.min(100,Math.round((totalCal/calGoal)*100));
  var rem=Math.max(0,calGoal-totalCal);
  document.getElementById('scal').textContent=totalCal.toLocaleString();
  if(document.getElementById('nutrical'))document.getElementById('nutrical').textContent=totalCal.toLocaleString();
  document.getElementById('sbar').style.width=pct+'%';
  document.getElementById('calrem').textContent=rem.toLocaleString();
  document.getElementById('calremsb').textContent=rem.toLocaleString();
  if(document.getElementById('logtotal'))document.getElementById('logtotal').textContent=totalCal.toLocaleString()+' kcal';
  if(document.getElementById('nutribar'))document.getElementById('nutribar').style.width=pct+'%';
  if(document.getElementById('nutrirem'))document.getElementById('nutrirem').textContent=rem.toLocaleString()+' remaining of '+calGoal.toLocaleString();
  document.getElementById('sgoaltxt').innerHTML=calGoal.toLocaleString()+'<br>goal';
}

/* ── WARDROBE ── */
function initWardrobe(){
  var g=document.getElementById('wgrid');g.innerHTML='';
  document.getElementById('wcount').textContent=wardrobe.length;
  for(var i=0;i<wardrobe.length;i++){
    var w=wardrobe[i];var t=document.createElement('div');t.className='wtile';
    t.innerHTML='<div class="wdel" data-idx="'+i+'"><i class="ti ti-x"></i></div>'
      +'<div class="wicon"><i class="ti '+(catIc[w.cat]||'ti-shirt')+'"></i></div>'
      +'<div class="wn">'+w.n+'</div><div class="wc">'+w.col+'</div>';
    t.querySelector('.wdel').onclick=function(ev){ev.stopPropagation();wardrobe.splice(parseInt(this.getAttribute('data-idx')),1);initWardrobe();toast('Item removed');};
    g.appendChild(t);
  }
}
function addCloth(){
  var n=document.getElementById('clothn').value.trim();
  var cat=document.getElementById('clothcat').value||'tops';
  var col=document.getElementById('clothcol').value.trim()||'--';
  if(!n)return;
  wardrobe.push({n:n,cat:cat,col:col});initWardrobe();
  document.getElementById('clothn').value='';document.getElementById('clothcol').value='';
  toast('Item added');
}
function handlePhoto(e){
  var file=e.target.files[0];if(!file)return;toast('Identifying...');
  var r=new FileReader();
  r.onload=function(ev){
    var b64=ev.target.result.split(',')[1];
    var body={model:'claude-sonnet-4-20250514',max_tokens:200,messages:[{role:'user',content:[
      {type:'image',source:{type:'base64',media_type:file.type,data:b64}},
      {type:'text',text:'Identify this clothing item. Reply ONLY in JSON with keys name, cat (tops/bottoms/dresses/outerwear/shoes/accessories), color.'}
    ]}]};
    fetch(API_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
      .then(function(res){return res.json();})
      .then(function(data){
        var txt=data.content.map(function(i){return i.text||'';}).join('').replace(/```json|```/g,'').trim();
        var item=parseJSON(txt);
        wardrobe.push({n:item.name,cat:item.cat||'tops',col:item.color||'--'});
        initWardrobe();toast('Item identified and added');
      }).catch(function(){wardrobe.push({n:'uploaded item',cat:'tops',col:'--'});initWardrobe();toast('Item added');});
  };r.readAsDataURL(file);
}

/* ── OUTFIT GENERATION ── */
function genOutfit(){
  var btn=document.getElementById('genbtn');
  btn.disabled=true;btn.innerHTML='<span class="ld"><span></span><span></span><span></span></span> styling...';
  var occ=document.getElementById('occ').value;
  var mood=document.getElementById('mood').value;
  var list=wardrobe.map(function(w){return w.n+' ('+w.col+', '+w.cat+')';}).join(', ');
  var prompt='You are a refined fashion stylist. Aesthetic: navy cream minimal mediterranean luxury. Wardrobe: '+list+'. Occasion: '+occ+'. Mood: '+mood+'. Weather: sunny 24C. Reply ONLY in JSON with keys: name (evocative), description (2 punchy sentences on vibe), pieces (array of 3-4 item names), tip (one styling note).';
  callClaude(prompt,500)
    .then(function(txt){
      var out=parseJSON(txt);
      document.getElementById('orname').textContent=out.name||'';
      document.getElementById('ordesc').textContent=out.description||'';
      document.getElementById('ortags').innerHTML=(out.pieces||[]).map(function(p){return '<div class="ortag">'+p+'</div>';}).join('');
      document.getElementById('ortip').textContent=out.tip?'-- '+out.tip:'';
      document.getElementById('outfitout').style.display='block';
      document.getElementById('variationsout').style.display='none';
    }).catch(function(){
      document.getElementById('orname').textContent='Riviera morning';
      document.getElementById('ordesc').textContent='White linen and tan trousers. Sandals, tote. Effortless.';
      document.getElementById('ortags').innerHTML='<div class="ortag">white linen shirt</div><div class="ortag">tan trousers</div><div class="ortag">woven sandals</div>';
      document.getElementById('outfitout').style.display='block';
    }).finally(function(){
      btn.disabled=false;btn.innerHTML='<i class="ti ti-wand"></i> Style me';
    });
}

function saveOutfit(){
  var name=document.getElementById('orname').textContent;
  var desc=document.getElementById('ordesc').textContent;
  var tags=Array.from(document.querySelectorAll('#ortags .ortag')).map(function(t){return t.textContent;});
  if(!name)return;
  savedLooks.push({name:name,desc:desc,tags:tags});
  renderSavedLooks();
  toast('Look saved');
}

function renderSavedLooks(){
  var sec=document.getElementById('savedsec');
  var cont=document.getElementById('savedlooks');
  sec.style.display=savedLooks.length?'block':'none';
  cont.innerHTML='';
  for(var i=0;i<savedLooks.length;i++){
    var l=savedLooks[i];
    var d=document.createElement('div');d.className='slook';
    d.innerHTML='<div style="flex:1;">'
      +'<div class="slook-name">'+l.name+'</div>'
      +'<div class="slook-tags">'+l.tags.slice(0,4).map(function(t){return '<span class="slook-tag">'+t+'</span>';}).join('')+'</div>'
      +'</div>'
      +'<div class="slook-actions">'
      +'<button class="btng sm" data-idx="'+i+'" onclick="genVariations(this)"><i class="ti ti-versions"></i> Variations</button>'
      +'<button class="btng sm" data-idx="'+i+'" onclick="deleteLook(this)" style="border-color:var(--dust);color:var(--dust);"><i class="ti ti-x"></i></button>'
      +'</div>';
    cont.appendChild(d);
  }
}

function deleteLook(btn){
  var idx=parseInt(btn.getAttribute('data-idx'));
  savedLooks.splice(idx,1);renderSavedLooks();toast('Look removed');
}

function genVariations(btn){
  var idx=parseInt(btn.getAttribute('data-idx'));
  var look=savedLooks[idx];
  var varOut=document.getElementById('variationsout');
  var varGrid=document.getElementById('vargrid');
  varOut.style.display='block';
  varGrid.innerHTML='<div class="spinner"><span class="ld"><span></span><span></span><span></span></span> generating variations...</div>';
  var list=wardrobe.map(function(w){return w.n+' ('+w.col+', '+w.cat+')';}).join(', ');
  var prompt='You are a fashion stylist. Original look: "'+look.name+'" with pieces: '+look.tags.join(', ')+'. Full wardrobe available: '+list+'. Create 3 distinct outfit variations of this look: one more casual, one more elevated/formal, one with a completely different vibe but same occasion. Reply ONLY in JSON array of 3 objects each with keys: label (e.g. "casual remix"), name (evocative), pieces (array 3-4 items from wardrobe), note (one sentence on the difference).';
  callClaude(prompt,800)
    .then(function(txt){
      var vars=parseJSON(txt);
      varGrid.innerHTML='';
      for(var i=0;i<vars.length;i++){
        var v=vars[i];
        var t=document.createElement('div');t.className='vtile';
        t.innerHTML='<div class="vt-label">'+(v.label||'variation '+(i+1))+'</div>'
          +'<div class="vt-name">'+(v.name||'')+'</div>'
          +'<div class="vt-tags">'+(v.pieces||[]).map(function(p){return '<span class="vt-tag">'+p+'</span>';}).join('')+'</div>'
          +'<div style="font-size:9px;color:var(--dust);margin-top:8px;font-style:italic;">'+(v.note||'')+'</div>';
        (function(vv){t.onclick=function(){
          document.getElementById('orname').textContent=vv.name||'';
          document.getElementById('ordesc').textContent=vv.note||'';
          document.getElementById('ortags').innerHTML=(vv.pieces||[]).map(function(p){return '<div class="ortag">'+p+'</div>';}).join('');
          document.getElementById('ortip').textContent='';
          document.getElementById('outfitout').style.display='block';
          toast('Variation loaded');
        };})(v);
        varGrid.appendChild(t);
      }
    }).catch(function(){varGrid.innerHTML='<div style="font-size:11px;color:var(--dust);padding:12px;">Could not load variations. Try again.</div>';});
}

/* ── FITNESS ── */
function genFitnessPlan(){
  var btn=document.getElementById('genplanbtn');
  btn.disabled=true;btn.innerHTML='<span class="ld"><span></span><span></span><span></span></span> building...';
  var goal=document.getElementById('fitgoal').value;
  var level=document.getElementById('fitlevel').value;
  var days=document.getElementById('fitdays').value;
  var equip=document.getElementById('fitequip').value;
  var prompt='Create a '+days+'-day per week fitness plan. Goal: '+goal+'. Level: '+level+'. Equipment: '+equip+'. Reply ONLY as a JSON array of '+days+' objects each with: day, focus, type, duration, exercises (array of name/sets/reps/rest/notes), notes, warmup.';
  callClaude(prompt,1500)
    .then(function(txt){renderPlan(parseJSON(txt),goal,level);})
    .catch(function(){
      renderPlan([
        {day:'Monday',focus:'Upper Body Push',type:'Strength',duration:'50 min',warmup:'5 min light cardio, arm circles.',exercises:[{name:'Bench Press',sets:'4',reps:'8-10',rest:'90s',notes:'45 deg elbows'},{name:'Overhead Press',sets:'3',reps:'10-12',rest:'60s',notes:'brace core'},{name:'Incline DB Press',sets:'3',reps:'10-12',rest:'60s',notes:'full stretch'},{name:'Tricep Dips',sets:'3',reps:'12-15',rest:'45s',notes:'lean forward'}],notes:'Control tempo on descent.'},
        {day:'Wednesday',focus:'Lower Body',type:'Strength',duration:'55 min',warmup:'Hip circles, leg swings.',exercises:[{name:'Back Squat',sets:'4',reps:'6-8',rest:'2min',notes:'heels down'},{name:'Romanian Deadlift',sets:'3',reps:'10-12',rest:'90s',notes:'hinge at hips'},{name:'Leg Press',sets:'3',reps:'12-15',rest:'60s',notes:''},{name:'Calf Raises',sets:'4',reps:'15-20',rest:'45s',notes:''}],notes:'Heels on every squat rep.'},
        {day:'Friday',focus:'Upper Body Pull',type:'Strength',duration:'50 min',warmup:'Dead hangs, shoulder rolls.',exercises:[{name:'Deadlift',sets:'3',reps:'5',rest:'3min',notes:'bar over mid-foot'},{name:'Pull-ups',sets:'4',reps:'6-10',rest:'90s',notes:'initiate with lats'},{name:'Barbell Row',sets:'3',reps:'10-12',rest:'60s',notes:'chest to bar'},{name:'Face Pulls',sets:'3',reps:'15',rest:'45s',notes:''}],notes:'Initiate every pull with your lats.'}
      ],goal,level);
    }).finally(function(){
      btn.disabled=false;btn.innerHTML='<i class="ti ti-wand"></i> Generate my plan';
      document.getElementById('planout').style.display='block';
    });
}
function renderPlan(plan,goal,level){
  var grid=document.getElementById('plangrid');grid.innerHTML='';
  document.getElementById('planlabel').innerHTML='<span>'+level+' plan</span><span class="chip">'+goal+'</span>';
  for(var i=0;i<plan.length;i++){
    var day=plan[i];var t=document.createElement('div');t.className='pday';
    t.innerHTML='<div class="pdn">'+day.day+'</div><div class="pdt">'+day.focus+'</div><div class="pdm">'+(day.type||'')+' &middot; '+(day.duration||'')+'</div>';
    (function(d){t.onclick=function(){document.querySelectorAll('.pday').forEach(function(x){x.classList.remove('picked');});t.classList.add('picked');showDay(d);};})(day);
    grid.appendChild(t);
  }
}
function showDay(day){
  document.getElementById('daydetail').style.display='block';
  document.getElementById('daytitle').textContent=day.day+' -- '+day.focus;
  var notes='';if(day.warmup)notes+='Warmup: '+day.warmup;if(day.notes)notes+=(notes?' -- ':'')+day.notes;
  document.getElementById('daynotes').textContent=notes;
  var el=document.getElementById('exlist');el.innerHTML='';
  for(var i=0;i<(day.exercises||[]).length;i++){
    var ex=day.exercises[i];var r=document.createElement('div');r.className='erow';
    r.innerHTML='<div><div class="en">'+ex.name+'</div><div class="em">'+(ex.notes||'')+(ex.rest?' &middot; rest '+ex.rest:'')+'</div></div><div class="es">'+ex.sets+' x '+ex.reps+'</div>';
    el.appendChild(r);
  }
}

/* ── FOOD LOG ── */
function logFood(){
  var inp=document.getElementById('foodin');var name=inp.value.trim();if(!name)return;inp.value='';
  var btn=document.getElementById('logbtn');btn.disabled=true;btn.innerHTML='<span class="ld"><span></span><span></span><span></span></span>';
  var log=document.getElementById('foodlog');
  var ph=document.createElement('div');ph.className='frow';
  ph.innerHTML='<div><div class="fn">'+name+'</div><div class="fm">estimating...</div></div><div class="fk"><span class="ld"><span></span><span></span><span></span></span></div>';
  log.appendChild(ph);
  callClaude('Estimate calories for: "'+name+'". Reply ONLY in JSON with keys kcal (number) and meal (BREAKFAST, LUNCH, DINNER, or SNACK).',120)
    .then(function(txt){
      var result=parseJSON(txt);var kcal=Math.round(result.kcal||200);
      totalCal+=kcal;
      ph.innerHTML='<div><div class="fn">'+name+'</div><div class="fm">'+(result.meal||'MEAL')+'</div></div><div class="fk">'+kcal+' kcal</div>';
      updateCal();toast(kcal+' kcal logged');
    }).catch(function(){totalCal+=200;ph.innerHTML='<div><div class="fn">'+name+'</div><div class="fm">MEAL</div></div><div class="fk">200 kcal</div>';updateCal();})
    .finally(function(){btn.disabled=false;btn.innerHTML='<i class="ti ti-plus"></i> Log';});
}

/* ── RECIPES WITH IMAGES ── */
function renderDietSearch(){
  var input=document.getElementById('dietsearch');
  var selected=document.getElementById('dietselected');
  var options=document.getElementById('dietoptions');
  var query=input.value.trim().toLowerCase();
  var selectedNames=Object.keys(activeDiets);

  selected.innerHTML='';
  selectedNames.forEach(function(name){
    var tag=document.createElement('button');
    tag.type='button';
    tag.className='dpill on diet-tag';
    tag.setAttribute('aria-label','Remove '+name);
    var label=document.createElement('span');
    label.textContent=name;
    var remove=document.createElement('span');
    remove.setAttribute('aria-hidden','true');
    remove.textContent='×';
    tag.appendChild(label);
    tag.appendChild(remove);
    tag.onclick=function(){delete activeDiets[name];renderDietSearch();};
    selected.appendChild(tag);
  });

  options.innerHTML='';
  dietSuggestions.filter(function(name){
    return name.toLowerCase().indexOf(query)!==-1
      && !selectedNames.some(function(selectedName){return selectedName.toLowerCase()===name.toLowerCase();});
  }).forEach(function(name){
    appendDietOption(options,name);
  });

  var exactMatch=dietSuggestions.some(function(name){return name.toLowerCase()===query;})
    || selectedNames.some(function(name){return name.toLowerCase()===query;});
  if(query && !exactMatch){
    var custom=document.createElement('button');
    custom.type='button';
    custom.className='dpill diet-option';
    custom.textContent='Add "'+input.value.trim()+'"';
    custom.onclick=function(){addDiet(input.value);};
    options.appendChild(custom);
  }
}

function appendDietOption(container,name){
  var option=document.createElement('button');
  option.type='button';
  option.className='dpill diet-option';
  option.textContent=name;
  option.onclick=function(){addDiet(name);};
  container.appendChild(option);
}

function addDiet(name){
  var value=name.trim();
  if(!value)return;
  var existing=Object.keys(activeDiets).some(function(selectedName){return selectedName.toLowerCase()===value.toLowerCase();});
  if(!existing)activeDiets[value]=true;
  document.getElementById('dietsearch').value='';
  renderDietSearch();
}

function handleDietSearchKeydown(event){
  if(event.key==='Enter'){
    event.preventDefault();
    var value=event.currentTarget.value.trim();
    if(!value)return;
    var lowerValue=value.toLowerCase();
    var matchingSuggestion=dietSuggestions.find(function(name){return name.toLowerCase().indexOf(lowerValue)!==-1;});
    addDiet(matchingSuggestion||value);
  }
}

function fetchRecipes(){
  var btn=document.getElementById('recipebtn');
  btn.disabled=true;btn.innerHTML='<span class="ld"><span></span><span></span><span></span></span> searching the web...';
  var diets=Object.keys(activeDiets).join(', ')||'no specific dietary restrictions';
  var goalNames=[];for(var id in activeGoals){for(var i=0;i<goals.length;i++){if(goals[i].id===id)goalNames.push(goals[i].name);}}
  var goalStr=goalNames.join(', ')||'eat cleaner';
  var mealType=document.getElementById('mealtype').value;
  var recipeOut=document.getElementById('recipeout');
  var recipegrid=document.getElementById('recipegrid');
  recipeOut.style.display='block';
  recipegrid.innerHTML='<div class="spinner"><span class="ld"><span></span><span></span><span></span></span>&nbsp; finding recipes from the web...</div>';

  /* Try with web search first */
  var body={
    model:'claude-sonnet-4-20250514',max_tokens:2000,
    tools:[{type:'web_search_20250305',name:'web_search'}],
    messages:[{role:'user',content:'Search the web and find 6 real '+mealType+' recipes from actual cooking websites (like AllRecipes, NYT Cooking, Serious Eats, Bon Appetit, Food52, BBC Good Food etc) that match: diet '+diets+', fitness goal '+goalStr+'. For each recipe find the actual URL. Also generate a 3-day meal prep plan. Reply ONLY in JSON with keys: recipes (array of 6 objects: name, source, url, time, kcal number, protein number, tags array, description one sentence, ingredients array, steps array, imageQuery string for image search) and mealPrepPlan (title, intro, days array each with day string and tasks array).'}]
  };
  fetch(API_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
    .then(function(r){return r.json();})
    .then(function(d){
      var txt=d.content.map(function(i){return i.text||'';}).join('').replace(/```json[\s\S]*?```|```/g,'').trim();
      var m=txt.match(/\{[\s\S]*\}/);
      var parsed=m?JSON.parse(m[0]):JSON.parse(txt);
      renderRecipes(parsed.recipes||[]);
      if(parsed.mealPrepPlan)renderMealPrep(parsed.mealPrepPlan);
    }).catch(function(){
      /* Fallback no web search */
      callClaude('Suggest 6 '+mealType+' recipes for diet: '+diets+', goals: '+goalStr+'. Reply ONLY in JSON with key recipes (array of 6: name, source, url, time, kcal, protein, tags, description, ingredients, steps, imageQuery).',1500)
        .then(function(txt){var p=parseJSON(txt);renderRecipes(p.recipes||p||[]);})
        .catch(function(){recipegrid.innerHTML='<div style="font-size:11px;color:var(--dust);padding:16px;">Could not load recipes. Check connection and try again.</div>';});
    }).finally(function(){btn.disabled=false;btn.innerHTML='<i class="ti ti-wand"></i> Find recipes';});
}

function renderRecipes(recipes){
  var grid=document.getElementById('recipegrid');
  grid.innerHTML='';
  document.getElementById('recipeout').style.display='block';
  for(var i=0;i<recipes.length;i++){
    var r=recipes[i];
    var card=document.createElement('div');card.className='rcard';
    var tagsHtml=(r.tags||[]).map(function(t){return '<span class="rtag">'+t+'</span>';}).join('');
    var ingrHtml=(r.ingredients||[]).map(function(x){return '<div style="padding:2px 0;">&bull; '+x+'</div>';}).join('');
    var stepsHtml=(r.steps||[]).map(function(s,idx){return '<div style="margin-bottom:6px;"><b style="color:var(--navy);font-family:DM Mono,monospace;">'+(idx+1)+'.</b> '+s+'</div>';}).join('');
    var linkHtml=r.url?'<a href="'+r.url+'" target="_blank" class="rlink"><i class="ti ti-external-link" style="font-size:11px;"></i> Full recipe on '+(r.source||'website')+'</a>':'';
    card.innerHTML='<div class="rcard-img-placeholder"><i class="ti ti-tools-kitchen-2"></i></div>'
      +'<div class="rcard-body">'
      +'<div class="rname">'+r.name+'</div>'
      +'<div class="rsrc"><i class="ti ti-world" style="font-size:10px;"></i>'+(r.source||'Recipe')+'</div>'
      +'<div class="rmeta">'+(r.time||'--')+' &middot; '+(r.kcal||0)+' kcal'+(r.protein?' &middot; '+r.protein+'g protein':'')+'</div>'
      +'<div class="rtags">'+tagsHtml+'</div>'
      +'</div>'
      +'<div class="rdetail">'+
        '<em style="color:var(--ink);display:block;margin-bottom:10px;">'+(r.description||'')+'</em>'
        +'<b>Ingredients</b>'+ingrHtml
        +'<b>Method</b>'+stepsHtml
        +linkHtml
      +'</div>';
    card.onclick=function(){this.classList.toggle('open');};
    grid.appendChild(card);
  }
}

function renderMealPrep(plan){
  var c=document.getElementById('mealprepcontent');
  var h='<div class="mptitle">'+(plan.title||'Meal Prep Plan')+'</div><div class="mptext">'+(plan.intro||'')+'</div>';
  for(var i=0;i<(plan.days||[]).length;i++){
    h+='<div class="mpday">'+(plan.days[i].day||'')+'</div>';
    for(var j=0;j<(plan.days[i].tasks||[]).length;j++){h+='<div class="mpstep">'+(plan.days[i].tasks[j]||'')+'</div>';}
  }
  c.innerHTML=h;document.getElementById('mealprepout').style.display='block';
}

/* ── SETTINGS ── */
function updateProfile(){
  var name=document.getElementById('setname').value.trim()||'Sofia';
  document.getElementById('pav').textContent=name.charAt(0).toUpperCase();
  document.getElementById('pname').textContent=name;
  document.getElementById('greeting').textContent='good morning, '+name.toLowerCase()+'.';
  toast('Profile updated');
}
function updateCalGoal(){
  calGoal=parseInt(document.getElementById('setgoal').value)||2000;
  updateCal();toast('Calorie goal updated');
}

/* ── INIT ── */
initWater();initHabits();initGoals();initWardrobe();renderDietSearch();
