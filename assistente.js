/* TudoCalculado.pt — Assistente guiado (fase 1)
   Corre 100% no navegador: sem rede, sem servidor, sem guardar histórico.
   Não é uma IA nem dá aconselhamento financeiro: percebe palavras-chave
   em português e sugere a calculadora/guia certo. */
(function(){
'use strict';
function norm(s){return (s||'').toString().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim()}
function lev(a,b){if(Math.abs(a.length-b.length)>1)return 9;var i,j,d=[];for(i=0;i<=a.length;i++)d[i]=[i];for(j=0;j<=b.length;j++)d[0][j]=j;
 for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
function tokMatch(tok,word){if(tok===word)return 1;if(word.length>=4&&tok.indexOf(word)===0)return .85;if(tok.length>=5&&word.length>=5&&lev(tok,word)<=1)return .7;return 0}
/* Regras: url, título, porquê, termos [termo,peso], parâmetro opcional de pré-preenchimento */
var R=[
{u:'/salario-liquido',t:'Salário líquido',w:'Do bruto ao líquido com as tabelas oficiais de retenção.',p:{id:'slB',min:300,max:30000},k:[['salario liquido',10],['salario',6],['ordenado',6],['vencimento',6],['quanto fica o meu salario',10],['quanto recebo',5],['liquido',4],['retencao novembro',14],['retencao metade',14],['novembro 2026',12],['12523',12],['retencao',4],['bruto',3]]},
{u:'/comprar-casa',t:'Simulador completo de compra de casa',w:'Entrada, IMT, selo, escritura, prestação e IMI numa só conta.',p:{id:'ccPreco',min:20000,max:3000000},k:[['comprar casa',10],['compra de casa',10],['vou comprar',6],['custos comprar',8],['quanto custa comprar',9],['casa',5],['imposto casa',6],['habitacao',3],['imovel',3]]},
{u:'/que-casa-consigo-comprar',t:'Que casa consigo comprar?',w:'Preço máximo pelo teu rendimento e poupança, com impostos incluídos.',p:{id:'qcRenda',min:500,max:20000},k:[['que casa consigo',12],['casa consigo comprar',12],['quanto posso gastar',8],['preco maximo casa',9],['consigo comprar',7],['posso comprar',6]]},
{u:'/imt',t:'IMT e Imposto do Selo',w:'Impostos na compra, com isenção jovem até aos 35 anos.',p:{id:'imtP',min:20000,max:3000000},k:[['imt',10],['imposto',5],['imposto selo',8],['isencao jovem',9],['imposto compra',7],['jovem comprar casa',7]]},
{u:'/imi-por-concelho',t:'Taxa de IMI por concelho',w:'Taxa oficial do teu concelho e IMI familiar, com pesquisa.',k:[['imi concelho',10],['taxa imi',9],['imi',7],['municipio',4],['concelho',4]]},
{u:'/guia-imi-familiar',t:'Guia do IMI Familiar',w:'Desconto de 30, 70 ou 140 € por dependentes: condições e exemplos.',k:[['imi familiar',12],['filhos pago menos imi',12],['desconto imi',9],['dependentes imi',9],['filhos imi',8]]},
{u:'/imi',t:'Simulador de IMI',w:'IMI anual a partir do VPT e da taxa, já com dedução familiar.',p:{id:'imV',min:10000,max:3000000},k:[['simulador imi',10],['calcular imi',9],['vpt',8],['valor patrimonial',8]]},
{u:'/credito',t:'Crédito habitação',w:'Prestação mensal e total de juros do empréstimo.',p:{id:'cc',min:10000,max:2000000},k:[['credito habitacao',10],['prestacao',7],['emprestimo casa',8],['credito casa',8],['financiamento',5],['credito',4]]},
{u:'/transferencia-credito',t:'Transferência de crédito',w:'Quanto poupas ao mudar de banco e quando compensa.',p:{id:'tcCapital',min:10000,max:2000000},k:[['transferencia credito',12],['mudar de banco',11],['trocar credito',10],['poupar credito',8],['spread',6]]},
{u:'/amortizacao-credito',t:'Amortização de crédito',w:'Impacto de amortizar parte do empréstimo.',k:[['amortizar',10],['amortizacao',10],['pagar antecipado',8],['abater credito',8]]},
{u:'/euribor-prestacao',t:'Simulador Euribor',w:'Como a Euribor muda a tua prestação.',k:[['euribor',11],['taxa variavel',7],['subida taxa',6]]},
{u:'/credito-pessoal',t:'Crédito pessoal: TAEG e MTIC',w:'Prestação e custo total de um crédito pessoal.',k:[['credito pessoal',11],['taeg',9],['mtic',8],['emprestimo pessoal',8]]},
{u:'/irs',t:'Simulador de IRS',w:'Estimativa de reembolso ou pagamento, com deduções.',p:{id:'irsBruto1',min:5000,max:500000},k:[['irs',10],['imposto',5],['reembolso',9],['declaracao',6],['financas',4],['deducoes',6],['escaloes',6]]},
{u:'/guia-prazos-irs',t:'Guia de prazos do IRS',w:'Faturas, deduções e entrega: as datas que não podes falhar.',k:[['prazos irs',11],['quando entregar irs',10],['faturas irs',8],['e fatura',7]]},
{u:'/recibos-verdes',t:'Recibos verdes',w:'Quanto fica líquido: IRS, Segurança Social e IVA.',p:{id:'rvFat',min:100,max:100000},k:[['recibos verdes',12],['recibo verde',12],['trabalhador independente',9],['freelancer',8],['abrir atividade',8],['faturar',6]]},
{u:'/subsidio-desemprego',t:'Subsídio de desemprego',w:'Valor mensal e duração por idade e carreira contributiva.',k:[['desemprego',11],['subsidio desemprego',12],['fiquei sem trabalho',9],['fundo desemprego',9]]},
{u:'/licenca-parental',t:'Licença parental',w:'120, 150 ou 180 dias: quanto a Segurança Social paga à família.',p:{id:'lpSal1',min:300,max:20000},k:[['licenca parental',13],['licenca maternidade',12],['licenca paternidade',12],['subsidio parental',12],['maternidade',10],['paternidade',10],['vou ter um bebe',11],['bebe',6],['partilha licenca',10]]},
{u:'/subsidio-doenca',t:'Subsídio de doença',w:'Quanto recebes de baixa médica, por duração e regime.',p:{id:'sdoSal',min:300,max:20000},k:[['subsidio doenca',13],['baixa medica',13],['baixa',10],['doenca',8],['incapacidade',8],['estou doente',9]]},
{u:'/iuc',t:'IUC — imposto do carro',w:'Imposto anual por cilindrada, CO2 e ano da matrícula.',k:[['iuc',13],['imposto circulacao',12],['selo carro',11],['imposto carro',10],['pagar iuc',12]]},
{u:'/abono-de-familia',t:'Abono de família',w:'Escalão e valor mensal por criança.',p:{id:'abRend',min:1000,max:500000},k:[['abono familia',13],['abono',11],['escalao abono',12],['abono filhos',11]]},
{u:'/atualizacao-rendas',t:'Atualização de rendas',w:'Coeficiente oficial de 2027 (+2,56%) e nova renda máxima.',p:{id:'arRenda',min:100,max:10000},k:[['atualizacao rendas',13],['aumento renda',12],['subida renda',11],['coeficiente rendas',12],['renda 2027',11],['senhorio aumentou',9]]},
{u:'/guia-irs-jovem',t:'IRS Jovem',w:'Isenção até aos 35 anos: 100% a 25% em 10 anos, com simulação no IRS.',k:[['irs jovem',13],['jovem irs',12],['isencao jovem irs',12],['tenho 25 anos irs',9]]},
{u:'/simulador-pensao',t:'Pensão e PPR',w:'Estimativa de reforma e poupança com PPR.',p:{id:'pnSal',min:300,max:20000},k:[['pensao',10],['reforma',10],['ppr',10],['aposentadoria',9],['quando me reformar',9]]},
{u:'/eletricidade',t:'Consumo de eletricidade',w:'Custo de equipamentos e consumos em kWh.',k:[['eletricidade',9],['fatura luz',9],['luz',7],['conta luz',9],['kwh',8],['tarifa',6],['consumo',5]]},
{u:'/paineis-solares',t:'Painéis solares',w:'Poupança anual e prazo de retorno do investimento.',k:[['paineis solares',12],['solar',8],['fotovoltaico',9]]},
{u:'/combustivel',t:'Custo de combustível',w:'Quanto custa uma viagem de carro.',k:[['combustivel',10],['gasolina',8],['gasoleo',8],['viagem carro',7]]},
{u:'/comparador-eletrico-combustao',t:'Elétrico vs. combustão',w:'Compara custos de utilização ao longo dos anos.',k:[['carro eletrico',10],['eletrico combustao',10],['vale a pena eletrico',9]]},
{u:'/fundo-ambiental',t:'Apoio a carros elétricos',w:'Simulador de apoio e critérios indicados.',k:[['apoio carro eletrico',11],['fundo ambiental',10]]},
{u:'/radar-de-apoios',t:'Radar de Apoios',w:'Apoios abertos, encerrados e por confirmar, com fontes oficiais.',k:[['apoios',9],['apoio',5],['subsidios estado',8],['ajudas',6],['candidatura',5]]},
{u:'/tenho-direito-apoio',t:'Tenho direito ao apoio?',w:'Teste orientador sobre os critérios do apoio.',k:[['tenho direito',15],['direito apoio',10],['elegivel',7]]},
{u:'/prazos',t:'Calendário de prazos',w:'IRS, IMI e apoios ordenados por data, com lembrete.',k:[['prazos',9],['calendario',7],['datas importantes',7],['lembrete',6]]},
{u:'/kit-pasteleiras',t:'Kit para Pasteleiras',w:'Folha gratuita para saberes quanto cobrar por um bolo.',k:[['pasteleira',11],['pasteleiras',11],['bolos',7],['kit',5]]},
{u:'/preco-do-bolo/',t:'Preço do Bolo',w:'Ingredientes, energia, horas e lucro: quanto cobrar.',k:[['preco bolo',12],['quanto cobrar bolo',12],['preco do bolo',12],['bolo',6]]},
{u:'/iva',t:'Calculadora de IVA',w:'Acrescenta ou retira IVA a 23%, 13% ou 6%.',k:[['iva',10],['com iva',8],['sem iva',8]]},
{u:'/desconto',t:'Calculadora de descontos',w:'Preço final e quanto poupas numa promoção.',k:[['desconto',10],['saldos',8],['promocao',7],['percentagem desconto',8]]},
{u:'/percentagens',t:'Percentagens',w:'Percentagens, proporções e variações.',k:[['percentagem',9],['percentagens',9],['proporcao',6]]},
{u:'/subsidio-natal-ferias',t:'Subsídio de Natal e de férias',w:'Quanto recebes líquido de cada subsídio.',k:[['subsidio natal',12],['subsidio ferias',12],['decimo terceiro',8]]},
{u:'/horas-extra',t:'Horas extra e trabalho noturno',w:'Acréscimos mínimos do Código do Trabalho.',k:[['horas extra',12],['hora extra',12],['trabalho noturno',11],['noturno',8]]},
{u:'/mais-valias',t:'Mais-valias',w:'Imposto na venda de casa, com e sem reinvestimento.',k:[['mais valias',12],['vender casa imposto',10],['reinvestimento',9],['vendi casa',8]]},
{u:'/juros-compostos',t:'Juros compostos',w:'Crescimento de uma poupança ao longo do tempo.',k:[['juros compostos',12],['poupanca',7],['investir',6],['juros',6]]},
{u:'/orcamento-familiar',t:'Orçamento familiar',w:'Organiza despesas e compara com a regra 50/30/20.',k:[['orcamento',10],['despesas',6],['50 30 20',9],['gastos',5]]},
{u:'/inflacao',t:'Inflação',w:'Atualiza valores para comparar poder de compra.',k:[['inflacao',11],['poder compra',8]]},
{u:'/conversor',t:'Conversor de unidades',w:'Comprimento, peso e temperatura.',k:[['converter',8],['conversor',9],['unidades',7]]},
{u:'/idade',t:'Calculadora de idade',w:'Idade exata e próximo aniversário.',k:[['idade',9],['anos tenho',8],['aniversario',6]]},
{u:'/newsletter',t:'Newsletter semanal',w:'Prazos e apoios, uma vez por semana, sem spam.',k:[['newsletter',11],['emails prazos',8]]},
{u:'/guias',t:'Guias',w:'Explicações práticas com fontes oficiais.',k:[['guias',8],['guia',6],['aprender',5]]}
];
function extractNumber(s){
 var m=s.match(/(\d{1,3}(?:[.\s]\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?)\s*(mil|k)?/i);
 if(!m)return null;
 var v=parseFloat(m[1].replace(/[.\s]/g,'').replace(',','.'));
 if(m[2])v*=1000;
 return isNaN(v)?null:v;
}
function extractKids(s){var m=norm(s).match(/(\d+)\s*(filho|filhos|dependente|dependentes|crianca|criancas)/);return m?Math.min(3,parseInt(m[1],10)):null}
function suggest(q){
 var n=norm(q);if(!n)return[];
 var toks=n.split(' ').filter(function(t){return t.length>1});
 var num=extractNumber(q),kids=extractKids(q);
 var scored=R.map(function(r){
  var score=0;
  r.k.forEach(function(pair){
   var term=pair[0],w=pair[1];
   if(term.indexOf(' ')>-1){var strip=function(x){return ' '+x.split(' ').filter(function(t){return ['de','do','da','dos','das','o','a','os','as','um','uma','meu','minha'].indexOf(t)<0}).join(' ')+' '};
    if(strip(n).indexOf(strip(term))>-1)score+=w;}
   else{var best=0;toks.forEach(function(t){best=Math.max(best,tokMatch(t,term))});score+=w*best;}
  });
  return {r:r,score:score};
 }).filter(function(x){return x.score>=5}).sort(function(a,b){return b.score-a.score});
 return scored.slice(0,3).map(function(x){
  var r=x.r,url=r.u,note='';
  if(r.p&&num!==null&&num>=r.p.min&&num<=r.p.max){url+='?'+r.p.id+'='+num;note='Já com '+num.toLocaleString('pt-PT')+' € preenchido.';}
  if(r.u==='/imi'&&kids!==null){url+=(url.indexOf('?')>-1?'&':'?')+'imD='+kids;note='Já com '+kids+' dependente(s) para o IMI Familiar.';}
  return {url:url,title:r.t,why:r.w,note:note,score:Math.round(x.score*10)/10};
 });
}
var CHIPS=['Quanto fica o meu salário líquido?','Vou comprar casa, quanto custa tudo?','Tenho filhos, pago menos IMI?','Quando recebo de reembolso do IRS?','Recibos verdes: quanto fica líquido?','Que apoios estão abertos?','Quanto vou receber de reforma?','Licença parental: quanto recebo?'];
var CSS='.tc-asst{font-family:inherit}.tc-asst-box{background:#fff;border:1px solid #d7e3ef;border-radius:18px;padding:20px;box-shadow:0 14px 40px rgba(7,21,43,.12);color:#122033}'
+'.tc-asst-box h2{margin:0 0 6px;font-size:22px}.tc-asst-box p{margin:0 0 14px;color:#52657c;font-size:14px}'
+'.tc-asst-form{display:flex;gap:8px}.tc-asst-form input{flex:1;min-width:0;padding:13px 15px;border:2px solid #bcd7ea;border-radius:12px;font-size:16px;color:#122033;background:#fff}'
+'.tc-asst-form input:focus{outline:3px solid #32c5f4;outline-offset:1px}.tc-asst-form button{border:0;border-radius:12px;padding:13px 18px;background:#168bd2;color:#fff;font-weight:800;cursor:pointer}'
+'.tc-asst-form button:focus-visible,.tc-chip:focus-visible,.tc-asst-fab:focus-visible,.tc-asst-close:focus-visible{outline:3px solid #32c5f4;outline-offset:2px}'
+'.tc-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.tc-chip{border:1px solid #bcd7ea;background:#eef6fc;color:#0b4a73;border-radius:999px;padding:8px 12px;font-size:13px;font-weight:700;cursor:pointer}'
+'.tc-asst-res{margin-top:14px;display:grid;gap:10px}.tc-asst-card{display:block;text-decoration:none;border:1px solid #d7e3ef;border-radius:14px;padding:14px 16px;background:#f7fbfe;color:#122033}'
+'.tc-asst-card strong{display:block;font-size:16px;color:#0b4a73}.tc-asst-card span{display:block;font-size:14px;color:#52657c;margin-top:3px}.tc-asst-card em{display:block;font-style:normal;font-size:13px;color:#0a7a55;font-weight:700;margin-top:5px}'
+'.tc-asst-priv{font-size:12px!important;color:#7a8da3!important;margin:12px 0 0!important}'
+'.tc-asst-fab{position:fixed;right:16px;bottom:16px;z-index:9998;border:0;border-radius:999px;padding:13px 18px;background:#07152b;color:#fff;font-weight:800;font-size:15px;box-shadow:0 12px 35px rgba(0,0,0,.35);cursor:pointer}'
+'.tc-asst-panel{position:fixed;right:16px;bottom:76px;z-index:9998;width:min(430px,calc(100vw - 32px));max-height:min(78vh,640px);overflow:auto;border-radius:18px}'
+'.tc-asst-close{float:right;border:0;background:transparent;font-size:20px;cursor:pointer;color:#52657c;padding:2px 6px}'
+'@media(max-width:620px){.tc-asst-form{flex-direction:column}.tc-asst-form button{width:100%}}';
function esc(s){return s.replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function buildUI(idPrefix){
 return '<div class="tc-asst-box" role="region" aria-label="Assistente guiado do TudoCalculado">'
 +'<h2>O que queres calcular?</h2><p>Escreve com as tuas palavras — por exemplo «vou comprar casa» ou «quanto fica o meu salário» — e eu levo-te à ferramenta certa.</p>'
 +'<form class="tc-asst-form" id="'+idPrefix+'-form"><label class="sr-only" for="'+idPrefix+'-q" style="position:absolute;left:-9999px">O que queres calcular?</label>'
 +'<input id="'+idPrefix+'-q" type="search" autocomplete="off" placeholder="Ex.: salário de 1500, comprar casa de 250000…">'
 +'<button type="submit">Ajudar-me</button></form>'
 +'<div class="tc-chips" aria-label="Perguntas frequentes">'+CHIPS.map(function(c){return '<button type="button" class="tc-chip" data-q="'+esc(c)+'">'+esc(c)+'</button>'}).join('')+'</div>'
 +'<div class="tc-asst-res" id="'+idPrefix+'-res" aria-live="polite"></div>'
 +'<p class="tc-asst-priv">Assistente guiado local: corre no teu navegador, nada do que escreves é enviado ou guardado. Não é aconselhamento financeiro.</p></div>';
}
function wire(root,idPrefix){
 var form=root.querySelector('#'+idPrefix+'-form'),input=root.querySelector('#'+idPrefix+'-q'),res=root.querySelector('#'+idPrefix+'-res');
 function run(q){
  var out=suggest(q);
  if(!out.length){
   res.innerHTML='<div class="tc-asst-card"><strong>Não percebi bem — mas posso ajudar na mesma</strong><span>Experimenta uma destas áreas, ou usa a pesquisa de ferramentas na página inicial.</span></div>'
   +[['/casa-e-credito','Casa e crédito','Prestação, IMT, IMI e compra de casa.'],['/trabalho-e-salario','Trabalho e salário','Salário líquido, recibos verdes e subsídios.'],['/radar-de-apoios','Radar de Apoios','Apoios abertos e prazos.']]
     .map(function(a){return '<a class="tc-asst-card" href="'+a[0]+'"><strong>'+a[1]+' →</strong><span>'+a[2]+'</span></a>'}).join('');
   return;
  }
  res.innerHTML=out.map(function(s){
   return '<a class="tc-asst-card" href="'+esc(s.url)+'"><strong>'+esc(s.title)+' →</strong><span>'+esc(s.why)+'</span>'+(s.note?'<em>'+esc(s.note)+'</em>':'')+'</a>';
  }).join('');
 }
 form.addEventListener('submit',function(e){e.preventDefault();run(input.value)});
 root.querySelectorAll('.tc-chip').forEach(function(ch){ch.addEventListener('click',function(){input.value=ch.getAttribute('data-q');run(input.value);input.focus()})});
}
function init(){
 if(typeof document==='undefined')return;
 var style=document.createElement('style');style.textContent=CSS;document.head.appendChild(style);
 var home=document.getElementById('tc-assistente-home');
 if(home){home.innerHTML=buildUI('tc-home');home.classList.add('tc-asst');wire(home,'tc-home');return;}
 var fab=document.createElement('button');fab.type='button';fab.className='tc-asst-fab';fab.textContent='💬 O que queres calcular?';
 fab.setAttribute('aria-haspopup','dialog');fab.setAttribute('aria-expanded','false');
 var panel=document.createElement('div');panel.className='tc-asst tc-asst-panel';panel.style.display='none';
 panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Assistente guiado do TudoCalculado');
 panel.innerHTML='<button type="button" class="tc-asst-close" aria-label="Fechar assistente">✕</button>'+buildUI('tc-fab');
 document.body.appendChild(panel);document.body.appendChild(fab);wire(panel,'tc-fab');
 function toggle(open){
  panel.style.display=open?'block':'none';fab.setAttribute('aria-expanded',open?'true':'false');
  if(open){var i=panel.querySelector('input');if(i)i.focus();}
 }
 fab.addEventListener('click',function(){toggle(panel.style.display==='none')});
 panel.querySelector('.tc-asst-close').addEventListener('click',function(){toggle(false);fab.focus()});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&panel.style.display!=='none'){toggle(false);fab.focus()}});
}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();}
if(typeof module!=='undefined'&&module.exports){module.exports={suggest:suggest,norm:norm,extractNumber:extractNumber,R:R};}
})();
