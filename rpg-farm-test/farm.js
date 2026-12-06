(() => {
  "use strict";
  const crops = [
    {id:"wheat",name:"Trigo",seconds:6,cost:0,reward:1,icon:"🌾",color:"#d9bd6b",description:"Cultura simples e resistente."},
    {id:"carrot",name:"Cenoura",seconds:12,cost:1,reward:3,icon:"🥕",color:"#e89b59",description:"Crescimento moderado."},
    {id:"pumpkin",name:"Abóbora",seconds:18,cost:4,reward:10,icon:"🎃",color:"#e49a4e",description:"Demora mais, recompensa melhor."},
    {id:"flower",name:"Flor",seconds:24,cost:10,reward:20,icon:"🌻",color:"#e7cf79",description:"A cultura mais valiosa da fazenda."}
  ];
  const state={gold:0,plots:[null,null,null],harvests:0};
  const $=id=>document.getElementById(id);
  const gold=$("gold"),plots=$("plots"),seedList=$("seed-list");
  const fmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return [Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(v=>String(v).padStart(2,"0")).join(":");};
  const duration=crop=>crop.seconds*1000;
  function updateHeader(){gold.textContent=state.gold; $("plot-count").textContent=state.plots.filter(Boolean).length+" / 3";$("harvest-count").textContent=state.harvests;}
  function renderSeeds(){
    seedList.replaceChildren();
    crops.forEach(crop=>{
      const card=document.createElement("article");card.className="seed-card";
      const head=document.createElement("div");head.className="seed-head";
      const name=document.createElement("b");name.textContent=crop.icon+" "+crop.name;
      const cost=document.createElement("span");cost.className="seed-cost";cost.textContent=crop.cost===0?"GRÁTIS":crop.cost+" G";
      head.append(name,cost);
      const desc=document.createElement("p");desc.textContent=crop.description;
      const reward=document.createElement("p");reward.className="seed-reward";reward.textContent=crop.seconds+"s · Colheita +"+crop.reward+" G";
      card.append(head,desc,reward);seedList.append(card);
    });
  }
  function renderPlots(){
    const pendingSelections=Array.from(plots.children).map(card=>card.querySelector("select")?.value||"");
    plots.replaceChildren();
    state.plots.forEach((plot,index)=>{
      const card=document.createElement("article");card.className="plot-card";
      const top=document.createElement("div");top.className="plot-top";
      const slot=document.createElement("span");slot.textContent="TERRENO 0"+(index+1);
      const status=document.createElement("span");status.className="plot-state";
      status.textContent=plot?(Date.now()>=plot.endsAt?"PRONTO":"CRESCENDO"):"VAZIO";
      top.append(slot,status);
      const art=document.createElement("div");art.className="plot-art";
      if(plot){const sprite=document.createElement("span");sprite.className="crop-sprite";sprite.textContent=plot.icon;art.append(sprite);}
      else{const mark=document.createElement("span");mark.className="empty-mark";mark.textContent="+";art.append(mark);}
      card.append(top,art);
      if(plot){
        const name=document.createElement("h3");name.className="plot-name";name.textContent=plot.name;
        const meta=document.createElement("p");meta.className="plot-meta";meta.textContent="Recompensa: +"+plot.reward+" G";
        const timer=document.createElement("div");timer.className="plot-timer";timer.textContent=Date.now()>=plot.endsAt?"COLHEITA DISPONÍVEL":fmt(plot.endsAt-Date.now());
        const action=document.createElement("button");action.className="plot-action";action.type="button";action.textContent=Date.now()>=plot.endsAt?"Colher +"+plot.reward+" G":"Aguardando...";
        action.disabled=Date.now()<plot.endsAt;
        action.addEventListener("click",()=>harvest(index));
        card.append(name,meta,timer,action);
      }else{
        const name=document.createElement("h3");name.className="plot-name";name.textContent="Terreno vazio";
        const meta=document.createElement("p");meta.className="plot-meta";meta.textContent="Escolha uma semente ao lado.";
        const select=document.createElement("select");select.className="plot-action";select.setAttribute("aria-label","Escolher cultura para o terreno "+(index+1));
        const first=document.createElement("option");first.value="";first.textContent="Selecionar cultura";select.append(first);
        crops.forEach(crop=>{const option=document.createElement("option");option.value=crop.id;option.textContent=crop.name+" · "+crop.seconds+"s · "+(crop.cost?crop.cost+" G":"Grátis");option.disabled=state.gold<crop.cost;select.append(option);});
        const pendingCrop=pendingSelections[index]||"";
        if(pendingCrop)select.value=pendingCrop;
        const plant=document.createElement("button");plant.className="plot-action";plant.type="button";plant.textContent="Plantar";
        plant.dataset.crop=pendingCrop;
        const selectedCrop=crops.find(item=>item.id===pendingCrop);
        plant.disabled=!selectedCrop||state.gold<selectedCrop.cost;
        select.addEventListener("change",()=>{
          const chosen=crops.find(item=>item.id===select.value);
          plant.dataset.crop=select.value;
          plant.disabled=!chosen||state.gold<chosen.cost;
        });
        plant.addEventListener("click",()=>plantCrop(index,plant.dataset.crop));
        card.append(name,meta,select,plant);
      }
      plots.append(card);
    });
    updateHeader();
  }
  function plantCrop(index,id){
    const crop=crops.find(item=>item.id===id);if(!crop||state.plots[index]||state.gold<crop.cost)return;
    state.gold-=crop.cost;
    state.plots[index]={...crop,startedAt:Date.now(),endsAt:Date.now()+duration(crop)};
    renderPlots();
  }
  function harvest(index){
    const plot=state.plots[index];if(!plot||Date.now()<plot.endsAt)return;
    state.gold+=plot.reward;state.harvests++;state.plots[index]=null;renderPlots();
  }
  $("reset").addEventListener("click",()=>{
    if(!confirm("Reiniciar o teste? Gold, plantações e colheitas serão apagados."))return;
    state.gold=0;state.plots=[null,null,null];state.harvests=0;renderPlots();
  });
  function updatePlotTimers(){
    state.plots.forEach((plot,index)=>{
      if(!plot)return;
      const card=plots.children[index];
      if(!card)return;
      const ready=Date.now()>=plot.endsAt;
      const status=card.querySelector(".plot-state");
      const timer=card.querySelector(".plot-timer");
      const action=card.querySelector("button.plot-action");
      if(status)status.textContent=ready?"PRONTO":"CRESCENDO";
      if(timer)timer.textContent=ready?"COLHEITA DISPONÍVEL":fmt(plot.endsAt-Date.now());
      if(action){
        action.textContent=ready?"Colher +"+plot.reward+" G":"Aguardando...";
        action.disabled=!ready;
      }
    });
  }
  renderSeeds();renderPlots();
  window.setInterval(updatePlotTimers,1000);
})();