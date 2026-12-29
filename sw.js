// TudoCalculado.pt — service worker (app instalável)
const CACHE='tudocalculado-v8';
const CORE=["./", "./manifest.webmanifest", "./icons/icon.svg", "./icons/icon-192.png", "./icons/icon-512.png", "./amortizacao-credito.html", "./apoios.html", "./casa-e-credito.html", "./combustivel.html", "./comparador-eletrico-combustao.html", "./contactos.html", "./conversor.html", "./credito.html", "./desconto.html", "./eletricidade.html", "./energia-e-mobilidade.html", "./euribor-prestacao.html", "./fundo-ambiental.html", "./guia-amortizar-credito-habitacao.html", "./guia-apoio-carro-eletrico.html", "./guia-euribor-prestacao.html", "./guia-imi.html", "./guia-saldos-janeiro.html", "./guia-subsidio-de-natal.html", "./guia-tarifas-eletricidade-2027.html", "./idade.html", "./imi.html", "./impostos-e-financas.html", "./imt.html", "./index.html", "./inflacao.html", "./iva.html", "./juros-compostos.html", "./kit-pasteleiras.html", "./orcamento-familiar.html", "./paineis-solares.html", "./percentagens.html", "./privacidade.html", "./radar-de-apoios.html", "./recibos-verdes.html", "./salario-liquido.html", "./sobre.html", "./subsidio-desemprego.html", "./tenho-direito-apoio.html", "./termos.html", "./trabalho-e-salario.html", "./credito-pessoal.html", "./guia-mais-valias.html", "./guia-prazos-irs.html", "./irs.html", "./mais-valias.html", "./guia-salario-liquido.html", "./guia-imt-jovem.html", "./guia-recibos-verdes.html", "./guias.html"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r;})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('./index.html'))));
});
