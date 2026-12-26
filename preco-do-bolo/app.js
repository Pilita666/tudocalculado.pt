const $=id=>document.getElementById(id);
const campos=['nome','horas','hora','emb','luz','lucro'];
const num=v=>Math.max(0,parseFloat(String(v).replace(',','.'))||0);
const eur=v=>v.toLocaleString('pt-PT',{style:'currency',currency:'EUR'});

function linha(d={}){
  const e=document.createElement('div');
  e.className='ing';
  e.innerHTML=`<label>Ingrediente<input data-k="n" placeholder="Ex.: farinha"></label>
  <div class="tres"><label>Preço da embalagem (€)<input data-k="p" inputmode="decimal"></label>
  <label>Quantidade na embalagem<input data-k="t" inputmode="decimal"></label>
  <label>Quantidade usada<input data-k="u" inputmode="decimal"></label></div>
  <button class="x">Remover</button>`;
  e.querySelectorAll('input').forEach(i=>i.value=d[i.dataset.k]||'');
  e.querySelector('.x').onclick=()=>{e.remove();calc()};
  $('lista').append(e);
}
const ler=()=>[...document.querySelectorAll('.ing')].map(e=>Object.fromEntries([...e.querySelectorAll('input')].map(i=>[i.dataset.k,i.value])));

function calc(){
  const ings=ler();
  const mat=ings.reduce((s,i)=>s+(num(i.t)?num(i.p)/num(i.t)*num(i.u):0),0);
  const custo=mat*(1+num($('luz').value)/100)+num($('horas').value)*num($('hora').value)+num($('emb').value);
  $('preco').textContent=eur(custo*(1+num($('lucro').value)/100));
  $('custo').textContent='Custo: '+eur(custo)+' (ingredientes '+eur(mat)+')';
  try{localStorage.setItem('bolo',JSON.stringify({ings,c:Object.fromEntries(campos.map(k=>[k,$(k).value]))}))}catch(e){}
}

let g=null;
try{g=JSON.parse(localStorage.getItem('bolo'))}catch(e){}
if(g){campos.forEach(k=>$(k).value=g.c[k]??'');g.ings.forEach(linha)}
if(!g||!g.ings.length)linha();
document.addEventListener('input',calc);
$('add').onclick=()=>{linha();calc()};
$('limpar').onclick=e=>{
  if(!e.target.dataset.ok){e.target.dataset.ok=1;e.target.textContent='Toca outra vez para apagar';return}
  try{localStorage.removeItem('bolo')}catch(x){}
  location.reload();
};
calc();

let pedido;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();pedido=e;$('instalar').hidden=false});
$('instalar').onclick=()=>{pedido.prompt();$('instalar').hidden=true};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
