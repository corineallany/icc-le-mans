(function(){'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
function renderDepartments(){
  const box=$('departmentCards');
  if(!box||!Array.isArray(window.allUnits))return;
  const units=window.allUnits.filter(u=>u.active!==false);
  const parent=units.find(u=>u.code==='CAT_DEPARTEMENTS');
  const departments=parent?units.filter(u=>u.parent_id===parent.id):units.filter(u=>!['eglise','groupe','categorie'].includes(String(u.unit_type||'').toLowerCase()));
  box.innerHTML=departments.sort((a,b)=>String(a.name).localeCompare(String(b.name),'fr',{sensitivity:'base'})).map(u=>`<div class="card unit" onclick="openUnit('${u.id}','departments')"><h2>${esc(u.name)}</h2><small>${esc(u.description||'Département')}</small></div>`).join('')||'<div class="card">Aucun département actif pour le moment.</div>';
}
function applySimpleChurch(){
  const app=$('app');
  if(!app)return;
  $('portalSelectWrap')?.remove();
  $('portalHome')?.remove();
  $('portalSettings')?.remove();
  $('globalPilotage')?.remove();
  const brand=document.querySelector('.brand');
  if(brand)brand.innerHTML='ICC LE MANS<small>Une église · des départements</small>';
  const hiddenPanels=new Set(['ministries','dynamics']);
  document.querySelectorAll('.nav [data-panel]').forEach(b=>{
    const id=b.dataset.panel;
    b.classList.toggle('hidden',hiddenPanels.has(id));
    if(id==='dashboard')b.textContent='⌂ Accueil';
    if(id==='departments')b.textContent='▦ Départements';
  });
  document.querySelectorAll('.panel').forEach(p=>{
    if(hiddenPanels.has(p.id))p.classList.remove('on');
  });
  document.querySelectorAll('.nav .sep').forEach(s=>{
    if(/organisation/i.test(s.textContent))s.textContent='Église';
  });
  const title=$('departments')?.querySelector('h1');
  if(title)title.textContent='Les départements';
  const subtitle=$('departments')?.querySelector('.top p');
  if(subtitle)subtitle.textContent='Une seule église, organisée en départements.';
  renderDepartments();
  const settingsPane=$('settingsPane');
  if(settingsPane){
    settingsPane.querySelectorAll('.units > .card').forEach(card=>{
      const h=card.querySelector('h3');
      if(h&&/ministères|dynamiques/i.test(h.textContent))card.remove();
    });
  }
}
const originalLoadUnits=window.loadUnits;
if(typeof originalLoadUnits==='function'){
  window.loadUnits=async function(){await originalLoadUnits();applySimpleChurch()};
}
const originalLoadAll=window.loadAll;
if(typeof originalLoadAll==='function'){
  window.loadAll=async function(){await originalLoadAll();applySimpleChurch()};
}
document.addEventListener('DOMContentLoaded',applySimpleChurch);
document.addEventListener('click',e=>{
  const b=e.target.closest('.nav [data-panel]');
  if(b&&['ministries','dynamics'].includes(b.dataset.panel)){e.preventDefault();e.stopImmediatePropagation()}
});
const observer=new MutationObserver(()=>{if($('app')&&!$('app').classList.contains('hidden'))applySimpleChurch()});
observer.observe(document.body,{childList:true,subtree:true});
})();