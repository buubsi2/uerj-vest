
'use strict';
const D=window.studyIndex;const $=x=>document.getElementById(x);const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const link=(url,text)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)} ↗</a>`;const btn=(txt,act,cls='btn',disabled=false)=>`<button class="${cls}" data-act="${esc(act)}" ${disabled?'disabled':''}>${txt}</button>`;const tag=t=>`<span class="pill">${esc(t)}</span>`;const opts=(id,items,val)=>`<select id="${id}" aria-label="${id}">${items.map(([k,n])=>`<option value="${esc(k)}" ${String(k)===String(val)?'selected':''}>${esc(n)}</option>`).join('')}</select>`;
const account=window.studyAccount;const studyPrefix=account?.scope?'uerj-v2-'+account.scope+'-':'uerj-v2-';let memory={};function read(k,def){if(account?.scope&&['history','disc','simulations'].includes(k))return account.items(k);try{let r=localStorage.getItem(studyPrefix+k);return r?JSON.parse(r):def}catch{return memory[k]??def}}function write(k,v){memory[k]=v;account?.track(k,v);try{localStorage.setItem(studyPrefix+k,JSON.stringify(v));return true}catch{return false}}let history=read('history',{}),drafts=read('drafts',{}),responses=read('disc',{}),favorites=read('fav',{}),sessions=read('sessions',0);let essayMode='text';let page='home',bookId='17a',discId='bio',q=1,dq=1,lang='Inglês',chosen=null,reveal=false,answerMode='text',discReveal=false,essayYear=2026,zoom=false;
const filters={quiz:{year:'',topic:'',subject:'',mix:null,difficulty:'',active:false,index:0},disc:{year:'',topic:'',subject:'',mix:null,difficulty:'',active:false,index:0}};
const topics=[
 ['Embriologia','embri|zigoto|gastrul|blastul|fecunda|placenta'],
 ['Sistema cardiovascular','card[ií]ac|cardiovasc|coraç|art[eé]ria|ventr[ií]culo|circulaç.*sangu'],
 ['Sistema respiratório','pulm|br[oô]nqui|alveol|diafragma|respiraç.*pulmon'],
 ['Sistema digestório','digest|intestin|est[oô]mago|p[aâ]ncreas'],
 ['Sistema nervoso','neur[oô]ni|sinapse|c[eé]rebro|nervoso'],
 ['Genética','gen[eé]tic|alelo|cromoss|gene[t ]|gen[oó]tip|fen[oó]tip'],
 ['Ecologia e evolução','ecossistem|biodivers|bioma|seleç.*natural|cadeia alimentar|evoluç'],
 ['Biologia celular','c[eé]lula|organel|mitose|meiose|membrana plasm'],
 ['Química orgânica','hidrocarbon|amida|alcano|[eé]ster|carbonila|pol[ií]mer'],
 ['Reações e soluções','soluç.*aquosa|molar|estequiometr|reagente|solubil|eletrolis'],
 ['Mecânica','aceleraç|velocidade|gravidade|energia cin[eé]tica'],
 ['Eletricidade e ondas','circuito|corrente el|frequ[eê]ncia|refr[aá]ç|lente|voltagem'],
 ['Calor e temperatura','calor|temperatura|t[eé]rmic'],
 ['Geometria','tri[aâ]ngulo|ret[aâ]ngulo|[aâ]ngulo|per[ií]metro|pol[ií]gon'],
 ['Álgebra e funções','equaç|funç|polin[oô]m|logarit|progress[aã]o'],
 ['Estatística e probabilidade','probabilid|estat[ií]stica|mediana|amostra'],
 ['Clima e ambiente','clima|relevo|vegetaç|chuva'],
 ['População e território','territ[oó]rio|demogr|migraç|urbanizaç|fronteira'],
 ['Política e sociedade','governo|ditadura|rep[uú]blica|revolu|democr|cidadan'],
 ['Economia e trabalho','economi|capitalis|trabalh|ind[uú]stria'],
 ['Interpretação de textos','texto|poema|trecho|narrador|personagem'],
 ['Gramática e linguagem','met[aá]fora|verbo|pronome|coes[aã]o|sintax']
].map(([name,re])=>[name,new RegExp(re,'i')]);
const topicRanges = [
 ['Biologia',0,8],['Química',8,10],['Física',10,13],['Matemática',13,16],
 ['Geografia',16,18],['História',18,20],['Linguagens',20,22]
];
const extraTopics = {
 'Biologia':[['Sistema endócrino','horm[oô]n|tireoide|insulina'],['Sistema urinário','rim|rins|n[eé]fron|urina'],['Imunologia','anticorpo|imun|vacina'],['Botânica','fotoss[ií]ntes|xilema|floema|semente'],['Microbiologia','bact[eé]ri|fungo|protozo[aá]rio'],['Metabolismo','atp|glic[oó]lise|fermentaç']],
 'Química':[['Equilíbrio e pH','equil[ií]brio qu[ií]mico|\bpH\b|titul|neutralizaç'],['Eletroquímica','eletrodo|eletr[oó]lise|[aâ]nodo|c[aâ]todo'],['Estrutura e ligações','ligaç.*qu[ií]mica|geometria molecular|eletronegativ|ligaç.*i[oô]nica'],['Energia e cinética','entalpia|cin[eé]tica qu[ií]mica|catalisador']],
 'Física':[['Hidrostática','empuxo|hidrost[aá]tic|princ[ií]pio de pascal'],['Óptica','espelho|refraç|lente|[oó]ptic'],['Gravitação','[oó]rbita|gravitaç|kepler']],
 'Matemática':[['Trigonometria','cosseno|seno de|tangente|trigonometr'],['Aritmética e proporção','porcentag|proporç|fraç|raz[aã]o entre'],['Combinatória','permutaç|arranjo|combinat|poss[ií]veis maneiras']],
 'Geografia':[['Cartografia','cartogra|latitude|longitude|fuso hor'],['Geopolítica','geopol[ií]tic|conflito territorial|fronteira'],['Economia e redes','ind[uú]stria|globaliza|rede urbana|agroneg']],
 'História':[['Brasil colonial','col[oô]ni|capitania|escravid|açucareir'],['Brasil Império','imp[eé]rio do brasil|segundo reinado|dom pedro|aboliç'],['República brasileira','era vargas|ditadura militar|rep[uú]blica brasileira'],['História contemporânea','guerra mundial|guerra fria|revolu.*industrial|imperialismo']],
 'Linguagens':[['Gêneros textuais','cr[oô]nica|editorial|reportagem|tirinha'],['Literatura','romance|poema|modernis|narrador'],['Argumentação','argument|tese|ponto de vista|ironia']],
 'Filosofia':[['Ética e política','[eé]tica|moral|justiça|poder'],['Conhecimento','conhecimento|verdade|raz[aã]o|epistem']],
 'Sociologia':[['Cultura e identidade','cultura|identidade|socializa'],['Desigualdade social','desigualdade|classe social|estratifica']],
 'Ciências Humanas':[['História','revolu|colonial|s[eé]culo|ditadura'],['Geografia','territ[oó]rio|clima|urbani|migraç'],['Sociologia e filosofia','cultura|[eé]tica|moral|desigualdade']]
};
const rulesBySubject = new Map(topicRanges.map(([name,start,end])=>[name,topics.slice(start,end)]));
for(const [subject,rows] of Object.entries(extraTopics)){
 rulesBySubject.set(subject,[...(rulesBySubject.get(subject)||[]),...rows.map(([title,pattern])=>[title,new RegExp(pattern,'i')])]);
}
const classificationCache=new WeakMap();
const reviewedTopics = {
 '18b-38':['Química','Equilíbrio e pH'],
 '16b-31':['Química','Química orgânica'],
 '20b-44':['Química','Reações e soluções','Eletroquímica'],
 '12a-26':['Química','Química orgânica','Reações e soluções'],
 '15a-33':['Química','Química orgânica'],
 '09a-23':['Química','Reações e soluções'],
 '09a-28':['Química','Equilíbrio e pH'],
 '09b-36':['Química','Química orgânica'],
 '19a-34':['Matemática','Geometria'],
 '21u-24':['Matemática','Geometria','Trigonometria'],
 '25a-32':['Matemática','Álgebra e funções'],
 '27b-33':['Matemática','Geometria'],
 '21u-49':['Geografia','Economia e redes']
};
function classifyQuestion(r,mode){
 const reviewed=reviewedTopics[key(r)];
 if(reviewed){const [subject,...labels]=reviewed;return {subject,labels}}
 if(classificationCache.has(r))return classificationCache.get(r);
 const written=(r.content||[]).map(x=>x.digital||x.text||x.alt||'').join(' ');
 let subject=mode==='quiz'?(r.lang||objectiveSubject(r)):r.subject;
 const mathematicalCommand=/(?:calcule|determine|encontre|qual (?:e|o|a))[^.!?]{0,140}(?:altura|volume|probabilidade|raio|equacao|area|mediana|cateto|distancia)/i;
 const plain=written.normalize('NFD').replace(/\p{M}/gu,'');
 if(mode==='quiz'&&r.origin!=='ai'&&['Geografia','Ciências Humanas','Matemática e Ciências'].includes(subject)
    &&mathematicalCommand.test(plain)&&/triangulo|pitagoras|cilindro|quadrado|equacao|poligono|probabilidade/.test(plain.toLowerCase())
    &&!/escala cartografica|densidade demografica|latitude|longitude/i.test(plain))subject='Matemática';
 if(subject==='Matemática e Ciências'||subject==='Ciências da Natureza'||subject==='Ciências Humanas'){
  const choices=subject==='Ciências Humanas'?['Geografia','História']:['Biologia','Química','Física',...(subject==='Matemática e Ciências'?['Matemática']:[])];
  const scores=choices.map(name=>[name,rulesBySubject.get(name).filter(([,re])=>re.test(written)).length]).sort((a,b)=>b[1]-a[1]);
  if(scores[0][1]>scores[1][1])subject=scores[0][0];
 }
 const ruleGroup=/^Linguagens|^Língua|^(Inglês|Francês|Espanhol)$/.test(subject)?'Linguagens':subject;
 const labels=(rulesBySubject.get(ruleGroup)||[]).filter(([,re])=>re.test(written)).map(([name])=>name);
 const result={subject,labels:labels.length?labels:['Outros subtópicos']};
 classificationCache.set(r,result);
 return result;
}
const yearOf=r=>r.origin==='ai'?'Prática com IA':book(r.id)?.name.match(/\b20\d{2}\b/)?.[0];
function candidates(mode,year){
 const ids=new Set(D.books.filter(b=>b.n===(mode==='quiz'?60:10)).map(b=>b.id));
 return D.records.filter(r=>ids.has(r.id)&&(!year||yearOf(r)===year));
}
function difficultyOf(r){
 if(r.difficulty)return r.difficulty;
 const text=(r.content||[]).map(part=>part.digital||part.text||part.alt||'').join(' ');
 const operations=(text.match(/\b(?:calcule|determine|explique|justifique|compare|demonstre|relacione|analise)\b/gi)||[]).length;
 const visual=(r.content||[]).some(part=>part.image);
 const context=(r.contextKeys||[]).length>0;
 if(text.length>=700||operations>=3||(operations>=2&&(visual||context)))return 'Difícil';
 if(text.length>=260||operations>=1||visual||context||book(r.id).n===10)return 'Média';
 return 'Fácil';
}
function difficultyTag(r){
 return tag(difficultyOf(r)+(r.difficultySource==='UERJ'?' \u00b7 UERJ':r.origin==='ai'?' \u00b7 pr\u00e1tica':' \u00b7 estimativa'));
}
function filtered(mode){
 const f=filters[mode];
 const pool=candidates(mode,f.year).filter(r=>{
  if(f.difficulty&&difficultyOf(r)!==f.difficulty)return false;
  if(!f.subject)return true;
  const {subject,labels}=classifyQuestion(r,mode);
  return subject===f.subject&&(!f.topic||labels.includes(f.topic));
 });
 if(f.mix===null)return pool;
 const official=pool.filter(r=>r.origin!=='ai'),ai=pool.filter(r=>r.origin==='ai');
 if(f.mix===0)return official;
 if(f.mix===100)return ai;
 if(!official.length||!ai.length)return pool;
 const n=Math.floor(Math.min(ai.length*100/f.mix,official.length*100/(100-f.mix)));
 const aiCount=Math.round(n*f.mix/100);
 let a=0,o=0;
 return Array.from({length:n},(_,i)=>Math.round((i+1)*aiCount/n)>a?ai[a++]:official[o++]);
}
function mixControl(id,value) {
 const percent=value??50;
 return `<div class="mix-control"><label for="${id}">Proporção de questões de IA</label>
 <input type="range" id="${id}" min="0" max="100" value="${percent}">
 <output for="${id}">${value===null?'Acervo completo':(100-percent)+'% oficiais · '+percent+'% IA'}</output></div>`;
}
function filterPanel(mode){
 const f=filters[mode],years=[...new Set(candidates(mode,'').map(yearOf).filter(Boolean))].sort().reverse();
 const items=candidates(mode,f.year).map(r=>classifyQuestion(r,mode));
 const ordered=values=>[...new Set(values)].sort((a,b)=>a.localeCompare(b,'pt-BR')).map(x=>[x,x]);
 const subjects=ordered(items.map(x=>x.subject).filter(Boolean));
 const labels=f.subject?ordered(items.filter(x=>x.subject===f.subject).flatMap(x=>x.labels)):[];
 const n=filtered(mode).length;
 return '<div class="card"><div class="filter study-filters"><label>Ano '+opts('study-year',[['','Todos os anos'],...years.map(x=>[x,x])],f.year)+'</label><label>Matéria '+opts('study-subject',[['','Todas as matérias'],...subjects],f.subject)+'</label><label>Subtópico '+opts('study-topic',[['','Todos os subtópicos'],...(f.subject?[['Outros subtópicos','Outros subtópicos']]:[]),...labels.filter(([value])=>value!=='Outros subtópicos')],f.topic).replace('<select','<select'+(f.subject?'':' disabled'))+'</label><label>Dificuldade '+opts('study-difficulty',[['','Todas as dificuldades'],['F\u00e1cil','F\u00e1cil'],['M\u00e9dia','M\u00e9dia'],['Dif\u00edcil','Dif\u00edcil']],f.difficulty)+'</label></div>'+mixControl('study-mix',f.mix)+'<p class="small">Em proporções mistas, se só houver uma fonte disponível para os filtros escolhidos, o site mostra as questões dessa fonte.</p><div class="row">'+btn('Ver questões filtradas','filter-step:0','btn secondary',!n)+'<span class="small">'+(n?n+' questões':'Nenhuma questão para estes filtros e proporção')+'</span></div></div>';
}
function filterStep(index){
 const f=filters[page], list=filtered(page);
 if(!list.length){f.active=false;render();return}
 f.active=true;f.index=Math.max(0,Math.min(index,list.length-1));
 const r=list[f.index];
 if(page==='quiz'){bookId=r.id;if(r.lang)lang=r.lang;setQ(r.q)}else{discId=r.id;setDQ(r.q)}
}
function filterNav(){
 const f=filters[page],n=filtered(page).length;
 return '<div class="row">'+btn('Anterior','filter-step:'+(f.index-1),'btn outline',!f.index)+'<span>'+(f.index+1)+' / '+n+'</span>'+btn('Próxima','filter-step:'+(f.index+1),'btn secondary',f.index>=n-1)+'</div>';
}
function isStudyAppInstalled(){
 return Boolean(window.matchMedia('(display-mode: standalone), (display-mode: window-controls-overlay)').matches ||
    navigator.standalone || localStorage.getItem('uerj-app-installed')==='1');
}
window.addEventListener('uerj-install-changed',()=>{if(page==='download')render()});
function downloadPage(){
 const platforms=[['Desktop','&#128187;','Instale como aplicativo no computador.','desktop'],['Android','&#128241;','Adicione à tela inicial pelo Chrome. A Play Store fica para uma atualização futura.','android'],['iOS','&#128242;','Adicione à tela de início. A App Store fica para uma atualização futura.','ios']];
 return '<h1>Download</h1><div class="grid study-tiles download-tiles">'+platforms.map(([name,icon,desc,id])=>studyTile(name,icon,desc,'install:'+id,isStudyAppInstalled()?'Já instalado':'Instalar',isStudyAppInstalled())).join('')+'</div><p class="card" role="status" id="install-help" hidden></p>';
}
async function installStudy(platform){
 const help=document.getElementById('install-help');help.hidden=false;
 const prompt=window.studyInstallPrompt;
 if(platform==='desktop'&&prompt){
  window.studyInstallPrompt=null;
  try{await prompt.prompt();help.textContent=(await prompt.userChoice).outcome==='accepted'?'Instalação solicitada.':'Instalação cancelada.';return}catch{}
 }
 help.textContent={desktop:'No Chrome ou Edge, abra o menu do navegador e escolha Instalar página como app.',android:'No Chrome para Android, abra o menu e toque em Adicionar à tela inicial ou Instalar aplicativo.',ios:'No Safari, toque em Compartilhar, depois em Adicionar à Tela de Início e em Adicionar.'}[platform];
}
const nav=[['home','⌂','Início'],['essay','▧','Redação'],['sim','◈','Simulados'],['flash','▤','Flash-cards'],['lessons','▷','Mini videoaulas'],['stats','◉','Progresso'],['competitive','♜','Competitivo'],['download','&#8595;','Download']];const defaultLangs=['Inglês','Espanhol','Francês'];const booksById=new Map(D.books.map(b=>[b.id,b]));
function key(r){return r.id+'-'+r.q+(r.lang?'-'+r.lang:'')}
const questionsByKey=new Map(D.records.map(r=>[key(r),r]));
const book=id=>booksById.get(id);
function rec(id,n,l=''){const prefix=id+'-'+n;return questionsByKey.get(prefix)||questionsByKey.get(prefix+'-'+l)}
const pageTrail=[];
function go(p,remember=true){if(['lessons','flash'].includes(p))lessonSubject='';if(page==='sim'&&p!=='sim'){practiceEssay=null;discardSimulation();}if(p!==page&&filters[page])filters[page].active=false;if(remember&&p!==page)pageTrail.push(page);if(page==='sim'&&p==='quiz'){chosen=null;reveal=false}if(page==='sim'&&p==='disc'){answerMode=responses[discId+'-'+dq]?.mode||'text';discReveal=false}page=p;if(p==='sim')restoreSimQuestion();render();window.scrollTo({top:0,behavior:'instant'})}function drawNav(){const html=nav.map(([p,g,t])=>btn(`<span class="glyph">${g}</span><span>${t}</span>`,'page:'+p,'navbtn '+((p===page||(p==='home'&&['quiz','disc'].includes(page)))?'active':''))).join('');$('side').innerHTML='<div class="side-label">Seu espaço de estudos</div>'+html+'<div class="asidefoot">UERJ·VEST<br>Projeto independente, não oficial.</div>';$('bottom').innerHTML='<span class="bottom-brand">UERJ·VEST</span>'+html}
function counts(){let a=Object.values(history);return [a.length,a.filter(x=>x.ok).length,a.length?Math.round(a.filter(x=>x.ok).length/a.length*100):0]}function statCards(showStreak=false){let [a,b,c]=counts();return `<div class="stats${showStreak?' home-stats':''}">${showStreak?streakCard():''}<div class="card"><div class="big">${a}</div><div class="small">Respondidas</div></div><div class="card"><div class="big" style="color:var(--green)">${b}</div><div class="small">Acertos</div></div><div class="card"><div class="big" style="color:var(--accent)">${a?c+'%':'—'}</div><div class="small">Aproveitamento</div></div></div>`}function progress(b){let n=bookQuestions(b).map(n=>rec(b.id,n,lang)).filter(r=>r&&(b.n===60?history[key(r)]:responses[key(r)]?.submitted)).length;return `<div class="track"><div style="width:${100*n/bookQuestions(b).length}%"></div></div><span class="small">${n} de ${bookQuestions(b).length} respondidas</span>`}
const disciplines=[
  ['Biologia','🧬'],['Física','⚛'],['Geografia','🌎'],['História','🏛'],
  ['Língua Estrangeira','🌐'],['Língua Portuguesa e Literaturas','📖'],['Matemática','∑'],['Química','⚗']
];
let discSubject='';
const discBooksFor=subject=>D.books.filter(b=>b.n===10&&(!subject||(b.subject||b.name.split(' · ')[1])===subject));
function openDiscSubject(subject){
  const first=discBooksFor(subject)[0];
  if(!first)return;
  discSubject=subject;
  openBook(first.id);
  filters.disc.subject=subject;
  if(subject)filterStep(0);
}
function studyTile(title,icon,description,action,label,disabled=false){
  return `<div class="card study-tile"><span class="tile-icon" aria-hidden="true">${icon}</span><h2>${esc(title)}</h2><p>${esc(description)}</p>${action?btn(label,action,'btn secondary',disabled):''}</div>`;
}
function streakCard(){
 const {streak,practiceWeek}=window.studyCompetitive.summarize(history,read('simulations',{}));
 const days=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
 return `<div class="card streak-card"><div class="big"><span aria-hidden="true">🔥</span> ${streak}</div><div class="small">${streak===1?'Dia seguido':'Dias seguidos'} de estudo</div><ul aria-label="Prática nesta semana">${days.map((name,index)=>`<li aria-label="${name}, ${practiceWeek[index]?'com prática':'sem prática'}"><span aria-hidden="true">${name.slice(0,1)}</span><span class="streak-dot${practiceWeek[index]?' practiced':''}" aria-hidden="true"></span></li>`).join('')}</ul></div>`;
}
function home(){
  const objectives=D.books.filter(b=>b.n===60&&b.origin!=='ai').reduce((n,b)=>n+b.n,0);
  const discTotal=discBooksFor('').reduce((n,b)=>n+bookQuestions(b).length,0);
  const cards=disciplines.map(([name,icon],i)=>{
    const books=discBooksFor(name);
    return studyTile(name,icon,books.length?books.reduce((n,b)=>n+bookQuestions(b).length,0)+' questões discursivas, incluindo '+books.filter(b=>b.origin==='ai').reduce((n,b)=>n+bookQuestions(b).length,0)+' de IA':'Questões em breve',books.length?'subject:'+i:'','Praticar');
  }).join('');
  return `<div class="hero"><h1>Seu caminho para a UERJ começa aqui.</h1><p>Estude para o vestibular da UERJ com banco de questões, provas anteriores, correções, gabaritos, simulados cronometrados e prática de redação.</p><p><a href="./como-estudar-para-uerj.html">Como estudar de graça para o vestibular da UERJ</a></p></div>${statCards(true)}
    <div class="grid study-tiles home-study-tiles">
    ${studyTile('Questões objetivas','📘',objectives+' questões oficiais e '+D.records.filter(r=>r.origin==='ai'&&book(r.id).n===60).length+' geradas com IA.','page:quiz','Praticar')}
    ${studyTile('Questões discursivas','📝',discTotal+' questões com resposta por texto ou foto.','subject:all','Resolver')}
    ${studyTile('Redação','✍️','Pratique os temas do Exame Discursivo.','page:essay','Escrever')}
    ${studyTile('Simulados','🎯','Pratique com questões de várias edições.','page:sim','Abrir simulados')}
    </div><h2 class="study-heading">Disciplinas da segunda fase</h2><div class="grid study-tiles">${cards}</div>`;
}
const bookQuestions=b=>b.questionNumbers||Array.from({length:b.n},(_,i)=>i+1);
function mapGrid(b,isDisc=false){return `<div class="card"><h3>Mapa da prova</h3><p class="small">Selecione a questão que quer resolver.</p><div class="numgrid">${bookQuestions(b).map(n=>{let r=rec(b.id,n,lang),h=r?history[key(r)]:null,s=r&&responses[key(r)]?.submitted;return btn(n,(isDisc?'dq:':'q:')+n,'num '+(n===(isDisc?dq:q)?'current ':'')+(isDisc?s?'saved':'':h?h.ok?'ok':'bad':''))}).join('')}</div>${progress(b)}<p class="small">${isDisc?'Roxo: resposta enviada para autocorreção.':'Verde: acerto · Rosa: erro'}</p></div>`}
function facsimile(src,label){return `<figure class="qfigure"><img src="${esc(src)}" alt="${esc(label)}"></figure>`}
function transcription(text){return `<div class="qparagraph transcription">${esc(text)}</div>`}
function pieces(parts){return (parts||[]).map(x=>{
  if(x.digital){
    const original=x.image?facsimile(x.image,'Recorte original da prova'):'';
    return transcription(x.digital)+(x.complex||x.partial?original:'');
  }
  return x.image?facsimile(x.image,'Elemento visual recortado da prova'):x.text?transcription(x.text):'';
}).join('')}
function visual(r){return `<div class="digital-question">${r.substitute?'<div class="notice">Exercício adaptado para estudo.</div>':''}${pieces(r.content)}</div>`}
function contexts(r){const items=[...(r.contextKeys||[]).flatMap(k=>D.shared[k]||[]),...(r.leading||[])];return items.length?`<details class="context reading" open><summary>Consultar texto-base / material de apoio</summary><div class="digital-question">${pieces(items)}</div></details>`:''}
function choices(r,h,shown){
  const answers='ABCD'.split('').map((c,i)=>{
    const o=r.options?.[i]||{};
    const body=o.digital&&!o.complex?esc(o.digital):o.image?`<img src="${esc(o.image)}" alt="${esc(o.text||'Alternativa '+c)}">`:esc(o.text||'');
    return btn(`<span class="letter">${c}</span><span class="optiontext">${body}</span>`,'pick:'+c,'choice '+(shown?(c===r.answer?'correct':c===h.chosen?'wrong':''):chosen===c?'selected':''),!!shown);
  }).join('');
  return answers;
}
function quiz(r=rec(bookId,q,lang)){const simulation=page==='sim',b=book(r?.id);if(!r)return '<div class="empty">Questão indisponível.</div>';const numbers=bookQuestions(b),position=numbers.indexOf(r.q);let k=key(r),h=simulation?(simRun.answers[k]||{chosen:'—',ok:false}):history[k],shown=simulation?simRun.finished:reveal&&h,ex=r.reviewExplanation||D.explanations[k]||D.explanations[r.id+'-'+r.q];if(r.substitute&&!ex)ex='A divisão das etapas produtivas entre países caracteriza a fragmentação internacional da produção.';return `${simulation?simHeader(r):`<div class="eyebrow">Primeira fase</div><h1>Questões objetivas</h1><p>Leia apenas a questão selecionada. Marque uma alternativa e confirme para consultar o gabarito.</p>`}<div class="${simulation?'sim-study':'studygrid'}"><div class="card"><div class="row">${tag(r.subject)}${difficultyTag(r)}${r.origin==='ai'?tag('Questão de IA'):''}${btn(favorites[k]?'★ Salva':'☆ Salvar','fav','btn outline')}</div><div class="qheader"><h2>Questão ${String(simulation?simRun.index+1:r.q).padStart(2,'0')}</h2><span class="small">${simulation?esc(b.name)+' · Q'+r.q:r.q+'/60'} ${r.lang?'· '+r.lang:''}</span></div>${contexts(r)}${visual(r)}<h3>Selecione a alternativa</h3><div class="choices">${choices(r,h,shown)}</div>${shown?`<div class="feedback ${h.ok?'correct':'wrong'}"><strong>${r.answer==='ANULADA'?'Questão anulada pela UERJ':h.chosen==='—'?'Sem resposta':h.ok?'✓ Resposta correta!':'Ainda não foi desta vez.'}</strong><p>Gabarito: <b>${r.answer}</b> · Sua resposta: ${h.chosen}</p><h3>Comentários e fontes</h3>${r.reviewParts?.length?`${pieces(r.reviewParts)}<div class="source">Comentário publicado pela UERJ.</div>`:ex?`${transcription(ex)}<div class="source">${r.origin==='ai'?'Questão e resolução geradas com IA.':r.reviewExplanation?'Comentário publicado pela UERJ.':'Explicação de estudo elaborada para o app.'}</div>`:`${r.answer==='ANULADA'?'<p>A banca anulou esta questão no gabarito definitivo.</p>':r.commentPage?'<p>A resolução da banca está na página indicada abaixo.</p>':b.comment?'<p>Procure a questão '+r.q+' na edição comentada da banca.</p>':'<p>Esta questão tem gabarito oficial e ainda aguarda uma explicação individual.</p>'}`}<p>${b.source&&!r.substitute?link(b.source,'Consultar gabarito da UERJ'):''} ${b.comment&&!r.substitute?link(b.comment+(r.commentPage?'#page='+r.commentPage:''),r.commentPage?'Abrir comentário oficial desta questão':'Consultar comentários oficiais da prova'):''}</p></div>`:btn(simulation&&simRun.answers[k]?.chosen===chosen?'Resposta registrada':'Confirmar resposta','confirm','btn',!chosen||(simulation&&simRun.answers[k]?.chosen===chosen))}${simulation?simNavigation():filters[page].active?filterNav():`<div class="row" style="margin-top:15px">${btn('← Anterior','q:'+numbers[position-1],'btn outline',position===0)}${shown?btn('Refazer','redo','btn secondary'):h?btn('Ver resposta anterior','review','btn secondary'):''}${btn('Próxima →','q:'+numbers[position+1],'btn',position===numbers.length-1)}</div>`}</div>${simulation?simMap():filters[page].active?'':mapGrid(b)}</div>`}
const photos=new Map();
const pendingPhotos=new Set();
const photoErrors=new Map();
const photoDB=new Promise((resolve,reject)=>{
  if(!window.indexedDB){reject(new Error('IndexedDB indisponível'));return}
  const request=indexedDB.open('uerj-aprova-fotos'+(account?.scope?'-'+account.scope:''),1);
  request.onupgradeneeded=()=>request.result.createObjectStore('respostas');
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
  request.onblocked=()=>reject(new Error('Banco de fotos bloqueado'));
});
const photoKey=()=>{
 if(page==='sim'&&practiceEssay&&!practiceEssay.done)return practicePhoto();
  if(page==='essay')return 'essay-'+essayYear;
  const r=studyRecord();
  return r&&book(r.id).n===10?discPhotoKey(r):null;
};
function photoPanel(url){
  const k=photoKey(),pending=pendingPhotos.has(k);
  return `<div class="upload"><strong>Foto da resposta</strong><p class="small">Imagem de até 15 MB. A foto fica neste navegador.</p><input id="photoInput" type="file" accept="image/*" aria-label="Anexar foto da resposta" ${pending?'disabled':''}>${url?`<img src="${url}" alt="Foto da sua resposta">${btn('Remover foto','removephoto','btn outline',pending)}`:''}<p class="small" role="status">${pending?'Salvando alteração…':esc(photoErrors.get(k)||'')}</p></div>`;
}
function setPhoto(k,file){
  if(photos.has(k))URL.revokeObjectURL(photos.get(k));
  if(file)photos.set(k,URL.createObjectURL(file));else photos.delete(k);
}
const photosReady=photoDB.then(db=>new Promise((resolve,reject)=>{
  const request=db.transaction('respostas').objectStore('respostas').openCursor();
  request.onsuccess=()=>{
    const cursor=request.result;
    if(!cursor){resolve();return}
    setPhoto(cursor.key,cursor.value);
    cursor.continue();
  };
  request.onerror=()=>reject(request.error);
}));
photosReady.then(()=>{
  if(page==='stats'||(photoKey()&&(page==='disc'||page==='sim')&&(practiceEssay?practiceEssay.mode:answerMode)==='photo')||(page==='essay'&&essayMode==='photo'))render()
}).catch(()=>{});
async function changePhoto(k,file){
  if(!k||pendingPhotos.has(k))return;
  pendingPhotos.add(k);
  photoErrors.delete(k);
  render();
  try{
    await photosReady;
    if(file){const bitmap=await createImageBitmap(file);bitmap.close()}
    const db=await photoDB;
    await new Promise((resolve,reject)=>{
      const tx=db.transaction('respostas','readwrite');
      tx.oncomplete=resolve;
      tx.onabort=()=>reject(tx.error);
      const store=tx.objectStore('respostas');
      if(file)store.put(file,k);else store.delete(k);
    });
    setPhoto(k,file);
  }catch{
    photoErrors.set(k,'Não foi possível salvar a alteração. Confira se a imagem abre e se há espaço no navegador.');
  }finally{
    pendingPhotos.delete(k);
    if(photoKey()===k&&(((page==='disc'||page==='sim')&&(practiceEssay?practiceEssay.mode:answerMode)==='photo')||(page==='essay'&&essayMode==='photo')))render();
  }
}
function disc(r=rec(discId,dq)){const simulation=page==='sim',b=book(r.id),s=discAnswer(r),photo=photos.get(discPhotoKey(r)),numbers=bookQuestions(b),position=numbers.indexOf(r.q);return `${simulation?simHeader(r):`<div class="eyebrow">Segunda fase</div><h1>Questões discursivas</h1><p>Resolva digitando ou anexando uma foto. Depois, compare com o padrão de resposta da UERJ.</p>`}<div class="${simulation?'sim-study':'studygrid'}"><div class="card">${tag(r.subject)}${difficultyTag(r)}${r.origin==='ai'?tag('Questão de IA'):''}<div class="qheader"><h2>Questão ${String(simulation?simRun.index+1:r.q).padStart(2,'0')}</h2><span class="small">${simulation?esc(b.name)+' · Q'+r.q:r.q+'/10'+(b.questionNumbers?' · Caderno parcial':'')}</span></div>${contexts(r)}${visual(r)}${r.transcriptionNeedsReview?`<p class="small">Alguns caracteres da transcri??o precisam de confer?ncia. ${!simulation&&b.comment?link(b.comment+'#page='+r.page,'Ver quest?o no caderno da UERJ'):''}</p>`:''}<h3>Minha resposta</h3>${simulation&&simRun.finished?`${s.mode==='photo'&&photo?facsimile(photo,'Foto da sua resposta'):s.text?transcription(s.text):'<p>Sem resposta registrada.</p>'}`:`<div class="seg">${btn('⌨ Digitar','mode:text','btn '+(answerMode==='text'?'secondary':'outline'))}${btn('▧ Anexar foto','mode:photo','btn '+(answerMode==='photo'?'secondary':'outline'))}</div>${answerMode==='text'?`<textarea id="discText" placeholder="Escreva sua resolução e os cálculos...">${esc(s.text||'')}</textarea>`:`${photoPanel(photo)}`}<div class="row">${btn(simulation?'Registrar resposta':'Salvar e conferir padrão','discconfirm','btn',answerMode==='text'?!s.text?.trim():!photo)}${!simulation&&s.submitted&&!discReveal?btn('Ver padrão novamente','discreview','btn outline'):''}</div><div class="small" id="discStatus" style="margin-top:8px">${s.submitted?'Resposta registrada.':'Sua resposta é salva localmente quando possível.'}</div>`}${(simulation?simRun.finished:discReveal)?`<div class="feedback"><h3>${r.origin==='ai'?'Resposta esperada':'Padrão de resposta'}</h3>${r.standardParts?.length?pieces(r.standardParts):r.standard?transcription(r.standard):'<p>Consulte o padrão no caderno da edição.</p>'}${r.origin==='ai'||r.substitute||!b.comment?'':`<p>${link(b.comment+(r.commentPage?'#page='+r.commentPage:''),'Consultar a resposta publicada pela UERJ')}</p>`}${b.patternIndex?`<p>${link(b.patternIndex,'Provas e padrões de resposta no portal da UERJ')}</p>`:''}<div class="source">A comparação é manual; não há nota automática nem correção de foto por IA.</div></div>`:''}${simulation?simNavigation():filters[page].active?filterNav():`<div class="row" style="margin-top:15px">${btn('← Anterior','dq:'+numbers[position-1],'btn outline',position===0)}${btn('Próxima →','dq:'+numbers[position+1],'btn',position===numbers.length-1)}</div>`}</div>${simulation?simMap():filters[page].active?'':mapGrid(b,true)}</div>`}
function essayPrompt(title,source,support){
 return `<div class="grid"><div class="card">${tag(source)}<div class="topic">${esc(title)}</div>
 <h3>Textos motivadores</h3><p class="small">Textos de apoio autorais.</p>
 ${support.map((text,i)=>`<div class="motivation"><div class="eyebrow">Texto ${i+1}</div><p>${esc(text)}</p></div>`).join('')}</div>
 <div class="card"><h2>Checklist</h2>${['Respondi à pergunta temática?','Apresentei uma tese clara?','Desenvolvi os argumentos com exemplos?','Revisei coesão e ortografia?'].map(text=>`<label style="display:block;margin:9px 0"><input type="checkbox" data-essay-check> ${text}</label>`).join('')}</div></div>`;
}
const wordCount=text=>text.trim()?text.trim().split(/\s+/).length:0;
function essay(){
 const authored=String(essayYear).startsWith('tema-'), id=authored?Number(essayYear.slice(5)):essayYear-2009;
 const title=authored?essayThemes[id]:D.essays[id]||'Tema ainda não cadastrado';
 const support=authored?authoredEssaySupport[id]:D.essaySupport[id]||[];
 const options=[...Array.from({length:18},(_,i)=>[2026-i,'Vestibular '+(2026-i)]),...essayThemes.map((theme,i)=>['tema-'+i,'Autoral · '+theme])];
 const text=drafts[essayYear]||'';
 return `<div class="eyebrow">Oficina de escrita</div><h1>Redação</h1>
 <div class="filter"><label>Tema ${opts('essayyear',options,essayYear)}</label></div>
 ${essayPrompt(title,authored?'Tema autoral':'Resumo temático · UERJ '+essayYear,support)}
 <div class="card"><div class="row"><h2>Meu rascunho</h2><span class="wordcount" id="words">${wordCount(text)} palavras</span></div>
 <div class="seg">${btn('Digitar','essaymode:text','btn '+(essayMode==='text'?'secondary':'outline'))}${btn('Anexar foto','essaymode:photo','btn '+(essayMode==='photo'?'secondary':'outline'))}</div>
 ${essayMode==='photo'?photoPanel(photos.get(photoKey())):`<textarea id="essayText" style="min-height:330px" aria-label="Meu rascunho">${esc(text)}</textarea>
 <div class="row">${btn('Salvar rascunho','saveessay','btn')}${btn('Limpar','clearessay','btn outline')}</div><span class="small" id="essayStatus">O rascunho é salvo neste navegador.</span>`}</div>`;
}
function statsPage(){let bad=Object.entries(history).filter(([k,v])=>!v.ok),favs=Object.keys(favorites).filter(k=>favorites[k]);function rows(items,review=false){return items.length?items.map(k=>{let r=D.records.find(x=>key(x)===k);return r?`<div class="row item${review?' review-item':''}"><div><b>${esc(book(r.id).name)} · Q${r.q}</b><div class="small">${esc(r.lang||r.subject)}</div></div>${btn('Revisar','jump:'+k,'btn secondary')}</div>`:''}).join(''):'<p>Nenhuma questão nesta lista.</p>'}return `<div class="eyebrow">Sua evolução</div><h1>Meu progresso</h1>${statCards()}<div class="grid"><div class="card"><h2>Caderno de erros</h2>${rows(bad.map(x=>x[0]),true)}</div><div class="card"><h2>Favoritas</h2>${rows(favs)}</div></div><div class="grid progress-bottom"><div class="card"><h2>Sessões de foco: ${sessions}</h2><p>Simulados concluídos: ${Object.values(read('simulations',{})).filter(run=>run?.finished===true&&Number.isFinite(run.finishedAt)).length}</p>${account?.scope?'':btn('Limpar histórico objetivo','clearhistory','btn outline')}</div>${essayProgress()}</div>`}
let simRun=read('sim-run',null),simReview=false,simMix=read('sim-mix',20),simChoosingSubject=false,simSetup='';
if(simRun&&!simRun.finished){simRun=null;write('sim-run',null)}
if(!simRun?.id||!simRun.items?.length||simRun.items.some(k=>!questionsByKey.has(k)))simRun=null;
const persistSimulation=()=>write('sim-run',simRun);
let simMenu=false;
if(simRun&&!simRun.finished&&!simRun.startedAt){simRun.startedAt=Date.now();persistSimulation()}
function simulationSeconds(run){
  return run.startedAt?Math.max(0,Math.floor(((run.finishedAt??Date.now())-run.startedAt)/1000)):null;
}
function simulationTime(seconds){
  return [Math.floor(seconds/60),seconds%60].map(value=>String(value).padStart(2,'0')).join(':');
}
function paintSimulationClock(){
  const essayClock=$('practice-essay-time');
  if(essayClock&&practiceEssay?.startedAt)essayClock.textContent=simulationTime(Math.floor((Date.now()-practiceEssay.startedAt)/1000));
  const clock=$('simClock');
  if(clock&&simRun&&!simRun.finished)clock.textContent=simulationTime(simulationSeconds(simRun));
}
setInterval(paintSimulationClock,1000);
function backFromStudy(){
 if(page==='sim'&&practiceEssay){practiceEssay=null;render();return}
  if(page==='sim'&&simSetup){simSetup='';simChoosingSubject=false;render();window.scrollTo(0,0);return}
  if(page==='sim'&&simChoosingSubject){simChoosingSubject=false;render();window.scrollTo(0,0);return}
  if(page==='sim'&&simReview){simReview=false;render();window.scrollTo(0,0);return}
  if(page==='sim'&&simRun&&!simMenu){discardSimulation();render();window.scrollTo(0,0);return}
  go(pageTrail.pop()||'home',false);
}
function studyRecord(){
  if(page==='sim'&&simRun&&!simMenu&&(simReview||!simRun.finished))return questionsByKey.get(simRun.items[simRun.index]);
  if(page==='quiz')return rec(bookId,q,lang);
  if(page==='disc')return rec(discId,dq);
  return null;
}
function discPhotoKey(r){return page==='sim'?'sim-'+simRun.id+'-'+key(r):key(r)}
function discAnswer(r){return (page==='sim'?simRun.answers:responses)[key(r)]||{}}
function saveDiscAnswer(r,patch){
  const container=page==='sim'?simRun.answers:responses;
  container[key(r)]={...discAnswer(r),...patch};
  if(page==='sim')persistSimulation();
  else write('disc',responses);
}
function restoreSimQuestion(){
  const r=studyRecord();
  if(!r)return;
  chosen=simRun.answers[key(r)]?.chosen||null;
  const a=discAnswer(r);
  answerMode=a.mode||(photos.has(discPhotoKey(r))?'photo':'text');
}
function shuffle(items){
  const copy=[...items];
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}
const simSubjects=['Linguagens','História','Geografia','Filosofia','Sociologia','Biologia','Química','Física','Matemática'];
const officialAreas=['Matemática','Biologia','Física','Química','Geografia','História'];
function objectiveSubject(r){
  if(r.origin==='ai')return r.subject;
  if(r.lang)return 'Linguagens';
  const b=book(r.id),q=r.q;
  if(/^2[123]u$/.test(r.id)&&q>=19)return officialAreas[Math.floor((q-19)/7)];
  if(/^2[0-7][ab]$/.test(r.id)&&q>=28&&q<=34)return 'Matemática';
  return q<(b.start||17)?'Linguagens':r.subject;
}
function eligibleObjectives(){
  return D.records.filter(r=>{
    const b=book(r.id);
    if(b.n!==60||r.substitute||!/^[ABCD]$/.test(r.answer))return false;
    if(r.origin==='ai')return true;
    return !r.lang||r.lang===((b.langs||defaultLangs).includes(lang)?lang:'Inglês');
  });
}
function fromDifferentYears(pool,limit){
  const years=new Map();
  for(const r of pool){
    const year=book(r.id).name.slice(0,4);
    if(!years.has(year))years.set(year,[]);
    years.get(year).push(r);
  }
  const groups=shuffle(years.values()).map(shuffle),items=[];
  while(items.length<limit&&groups.some(group=>group.length)){
    for(const g of groups){
      if(g.length)items.push(g.pop());
      if(items.length===limit)break;
    }
  }
  return items;
}
function startSimulation(type,subject=''){
  const pool=type==='disc'?discSimulationPool(subject):eligibleObjectives().filter(r=>type==='full'||objectiveSubject(r)===subject);
  const size=type==='full'?60:10;
  const wantAI=Math.round(size*simMix/100);
  const official=pool.filter(r=>r.origin!=='ai'),ai=pool.filter(r=>r.origin==='ai');
  const aiCount=simMix>0&&simMix<100?Math.min(ai.length,Math.max(wantAI,size-official.length)):wantAI;
  const items=shuffle([...fromDifferentYears(official,size-aiCount),...shuffle(ai).slice(0,aiCount)]);
  if(items.length!==size){
    const error=$('sim-mix-error');
    if(error)error.textContent='A proporção escolhida exige mais questões do que há no acervo desta matéria.';
    return;
  }
  const startedAt=Date.now();
  simRun={id:startedAt.toString(36),startedAt,type:type==='disc'?'disc':'obj',subject,items:items.map(key),index:0,answers:{},finished:false};
  simSetup='';simChoosingSubject=false;simReview=false;simMenu=false;persistSimulation();go('sim');
}
function discardSimulation(){
  simRun=null;simMenu=false;simReview=false;simChoosingSubject=false;simSetup='';
  persistSimulation();
}
function resetSimulation(){
  if(!simRun||!confirm('Zerar o simulado? O tempo e as respostas desta tentativa serão apagados.'))return;
  discardSimulation();go('sim');
}
function confirmNewSimulation(){
  return !simRun||simRun.finished||confirm('Começar outro simulado? As respostas desta tentativa serão substituídas.');
}
function launchSimulation(mode){
  if(!confirmNewSimulation())return;
  simMenu=true;simReview=false;simChoosingSubject=mode==='subject';simSetup=mode;go('sim');
}
function simulationSetup(){
  const full=simSetup==='full';
  const size=full?60:10, ai=Math.round(size*simMix/100);
  return (full?'<h2>Simulado de 60 questões</h2>':'')+
    '<div class="card sim-mix-panel">'+mixControl('sim-mix',simMix)+
    '<p class="small" id="sim-mix-count">Meta de '+(size-ai)+' oficiais e '+ai+' de IA. Em proporções mistas, o acervo disponível pode ajustar a divisão.</p>'+
    '<p class="small" id="sim-mix-error" role="status"></p></div>'+
    (full?btn('Começar simulado','simstart:full'):chooseSimulationSubject());
}
function simulationTiles(){
  return `<div class="grid sim-types"><button class="card sim-type" data-act="simlaunch:full"><span class="tile-icon" aria-hidden="true">🎯</span><strong>Simulado de 60 questões</strong><span>Questões objetivas de várias edições, com opção de incluir questões de IA</span></button>
    <button class="card sim-type" data-act="simlaunch:subject"><span class="tile-icon" aria-hidden="true">📚</span><strong>Simulado de 10 questões</strong><span>Escolha a matéria antes de começar</span></button><button class="card sim-type sim-essay-tile" data-act="essay-practice-start"><strong>Simulado de redação</strong><span>Sorteie um tema e envie a redação em texto ou foto.</span></button></div>`;
}
function discSimulationPool(subject){
  const ids=new Set(discBooksFor(subject).map(b=>b.id));
  return D.records.filter(r=>ids.has(r.id)&&!r.substitute);
}
function chooseSimulationSubject(){
  const disc=disciplines.map(([name],i)=>{
    const available=discSimulationPool(name).length>=10;
    return btn(esc(name)+(available?'':' · Em breve'),'simdisc:'+i,'btn outline',!available);
  }).join('');
  return `<div class="card sim-subjects"><h2>Qual matéria você quer praticar?</h2>
    <h3>Disciplinas da segunda fase</h3><div class="subject-buttons">${disc}</div></div>`;
}
function moveSimulation(index){
  if(!simRun||index<0||index>=simRun.items.length)return;
  simRun.index=index;persistSimulation();go('sim');
}
function simHeader(r){
  return `<div class="row"><h1>Simulado</h1>${simRun.finished?'':`<span class="pill">Tempo decorrido <time id="simClock">${simulationTime(simulationSeconds(simRun))}</time></span>`}</div><p>${simRun.type==='obj'?'Questões objetivas':'Questões discursivas'}${simRun.subject?' · '+esc(simRun.subject):''} · ${simRun.index+1} de ${simRun.items.length}${r.origin==='ai'?' · Questão de IA':''}</p>`;
}
function simNavigation(){
  const i=simRun.index,n=simRun.items.length;
  return `<div class="row sim-actions">${btn('← Anterior','simstep:'+(i-1),'btn outline',i===0)}${btn('Próxima →','simstep:'+(i+1),'btn secondary',i===n-1)}${btn('Zerar simulado','simreset','btn outline')}${simRun.finished?btn('Ver resultado','simfinish','btn outline'):btn('Finalizar','simfinish')}</div>`;
}
function simMap(){
  const cells=simRun.items.map((k,i)=>{
    const a=simRun.answers[k],answered=!!(a?.chosen||a?.submitted);
    const state=simRun.finished&&a?.chosen?(a.ok?'ok':'bad'):(answered?'saved':'');
    return btn(i+1,'simstep:'+i,'num '+state+(i===simRun.index?' current':''));
  }).join('');
  return `<div class="card"><h3>Questões do simulado</h3><div class="numgrid">${cells}</div></div>`;
}

const essayThemes=["A memória coletiva justifica preservar lugares que parte da população prefere esquecer?","Até que ponto a pressa altera nossa capacidade de interpretar o mundo?","O direito ao silêncio deve ter espaço na vida pública?","Quando a curiosidade se torna vigilância?","Recomendações automáticas reduzem a autonomia de escolha?","Que responsabilidade temos com as histórias dos moradores mais antigos?","Como a literatura amplia a compreensão de experiências que não vivemos?","A popularidade deve definir o peso de uma opinião?","O erro tem valor numa sociedade que exige resultados imediatos?","A possibilidade de recomeçar muda nossa forma de julgar os outros?","Que limites deve ter a exposição da própria intimidade na internet?","Como os espaços públicos ensinam a conviver com diferenças?","O reconhecimento de erros ajuda instituições a reconstruir a confiança?","Como conservar a individualidade dentro de um grupo?","Quando a prudência passa a impedir mudanças?","O direito à cidade depende do acesso ao transporte?","Como o acesso à arte muda a relação com o bairro?","É justo responsabilizar só o indivíduo por escolhas feitas sob pressão?","Como considerar as próximas gerações em decisões do presente?","Quando compartilhar informação se torna responsabilidade coletiva?","O que distingue uma lembrança pessoal de um testemunho histórico?","Competição e cooperação podem coexistir na escola?","Como o pertencimento influencia nossas escolhas?","O progresso tecnológico sempre amplia a liberdade?","O humor pode questionar desigualdades sem reforçar estereótipos?","O que se perde quando o tempo livre deixa de ser valorizado?","A escuta é uma forma de participação política?","Quando preservar uma tradição exige transformá-la?","O reconhecimento público muda o valor de um ato solidário?","Como equilibrar segurança e liberdade nos espaços de convivência?"];
const authoredEssaySupport=[["Uma praça conserva uma placa em homenagem a um antigo governante. Moradores sugerem trocar a placa por um painel que conte também a história de quem enfrentou suas decisões.", "Apagar uma homenagem e preservar a memória de um conflito podem ser decisões diferentes. Que formas de lembrar existem além do monumento?"], ["Uma professora compara duas leituras do mesmo texto. Na primeira, a turma resume a manchete em segundos. Na segunda, os estudantes anotam as condições e as exceções do argumento.", "A velocidade permite reagir a imprevistos. Em quais situações a demora para verificar informações produz uma resposta melhor?"], ["Em um debate, um estudante decide não responder imediatamente. O grupo interpreta o silêncio como concordância, embora ele ainda esteja formulando sua posição.", "Uma pessoa pode desejar preservar sua reserva sem se afastar da vida pública. Quando a expectativa de resposta vira pressão?"], ["Uma escola usa um contador anônimo de presença para planejar o uso da biblioteca. Com o tempo, cogita divulgar o histórico individual de visitas.", "O fato de uma informação ser tecnicamente acessível não esclarece por si só se seu uso é adequado. Finalidade e consentimento oferecem critérios distintos."], ["Um serviço de música apresenta sempre obras parecidas com as últimas ouvidas. Uma usuária encontra por acaso um estilo que nunca aparecia em sua lista.", "Uma recomendação reduz o esforço de escolher. Também pode tornar menos visíveis alternativas que ainda não sabemos procurar."], ["Uma associação de bairro grava relatos de antigos moradores sobre uma avenida. Os depoimentos divergem quanto a quem se beneficiou da obra.", "Preservar relatos significa aceitar que lembranças podem se contradizer. Um arquivo pode registrar perspectivas sem escolher uma única versão."], ["Em um romance, a mesma decisão é narrada por personagens que sofrem consequências opostas. O leitor conhece motivos que um personagem ignora.", "A ficção aproxima o leitor de outras experiências, mas toda narrativa seleciona o que será mostrado e a perspectiva que receberá atenção."], ["Em uma rede de discussão, a primeira resposta recebe muitas reações e passa a aparecer no topo. Uma correção posterior, fundamentada em dados, quase não circula.", "Popularidade indica adesão e visibilidade. A qualidade de um argumento depende também da evidência e da relação entre suas razões e sua conclusão."], ["Uma equipe registra tentativas malsucedidas de construir uma ponte em miniatura e usa os registros para corrigir o projeto.", "Um erro documentado pode gerar aprendizado. Erros com consequências para terceiros pedem também reparação e medidas para evitar repetição."], ["Uma estudante perde o prazo de uma atividade e propõe outra forma de entregá-la. A turma discute como combinar flexibilidade com critérios justos.", "Dar nova oportunidade pode reconhecer circunstâncias e mudanças. O desafio é explicar quando a exceção pode ser oferecida de modo coerente."], ["Uma pessoa publica a própria rotina em vídeo. Sem perceber, mostra a entrada da casa de uma vizinha e o trajeto de uma criança.", "A exposição voluntária de si pode revelar informações sobre terceiros. As fronteiras da intimidade nem sempre coincidem com as de um perfil."], ["Uma praça passou a reunir praticantes de esportes, feirantes e famílias. A administração organiza horários para reduzir conflitos sem impedir o uso por nenhum grupo.", "A convivência inclui negociar necessidades diferentes. Regras excessivas também podem restringir justamente quem tem menos alternativas de lazer."], ["Um serviço público divulga a causa de uma falha, corrige o procedimento e cria um canal para acompanhar a solução. Parte do público ainda desconfia.", "Reconhecer o erro torna o problema visível. A confiança depende também de mudanças observáveis e da possibilidade de cobrar compromissos."], ["Em um grupo musical, o repertório comum abre espaço para improvisos. Um integrante prefere seguir a partitura e outro busca testar ideias novas.", "Compartilhar objetivos facilita a cooperação, mas pode gerar pressão por uniformidade. Divergir pode contribuir para o próprio grupo."], ["Uma escola adia a abertura de um espaço por causa de riscos na instalação elétrica. Após os reparos, mantém a proibição sem revisar seu motivo.", "A precaução é útil diante de riscos verificáveis. Uma restrição pode perder sua razão quando as condições mudam."], ["Uma pessoa mora a poucos quilômetros do centro. Como o transporte para cedo, ela recusa aulas que terminam à noite.", "A distância em quilômetros não mede sozinha o acesso. Frequência, preço, horários e condições de deslocamento também moldam escolhas."], ["Um coletivo transforma paredes vazias em murais narrando histórias locais. Parte dos moradores prefere exposições que possam ser mudadas ao longo do ano.", "O acesso à arte pode ampliar formas de expressão e de encontro. Decidir quem participa da escolha também integra esse acesso."], ["Duas pessoas escolhem empregos diferentes. Uma pode esperar uma oportunidade melhor, enquanto a outra precisa de renda imediata.", "Liberdade formal de escolha pode coexistir com restrições econômicas ou sociais. Isso afeta a forma de atribuir responsabilidades."], ["Uma prefeitura decide entre reduzir despesas hoje e restaurar uma nascente que beneficia moradores no futuro.", "Pessoas que ainda não nasceram não participam das decisões atuais. Argumentos de longo prazo precisam considerar custos, benefícios e incertezas."], ["Em um grupo de bairro, circula um aviso de interrupção de água sem data nem endereço. Uma moradora confirma a informação antes de repassá-la.", "Quem compartilha reduz o tempo de circulação de um aviso, mas também assume parte da responsabilidade por verificar seu alcance e sua origem."], ["Um morador lembra que uma fábrica beneficiou o bairro. Folhas de pagamento e relatos de outras famílias mostram que os benefícios variaram.", "Uma lembrança tem valor como perspectiva. Para usá-la como fonte histórica, convém situá-la e compará-la com outras evidências."], ["Em uma feira de ciências, equipes disputam um prêmio, mas compartilham material e explicam técnicas a quem tem dificuldade.", "A competição pode estimular dedicação. Seu efeito sobre a cooperação depende dos critérios de avaliação e de como o reconhecimento é distribuído."], ["Uma pessoa muda sua forma de falar entre casa, escola e trabalho. Em cada ambiente, expectativas do grupo influenciam sua expressão.", "Pertencer pode oferecer apoio. Também pode pressionar uma pessoa a esconder preferências ou crenças para continuar sendo aceita."], ["Um aplicativo acessível facilita chegar a lugares novos. Quando passa a ser exigido para todo atendimento, pessoas sem celular ficam sem alternativa.", "Uma tecnologia pode aumentar a capacidade de agir de alguns e criar novas dependências para outros. A existência de alternativas faz diferença."], ["Uma apresentação humorística critica um privilégio. Uma segunda cena usa um grupo vulnerável como alvo da piada.", "O humor pode deslocar o olhar do público para uma injustiça ou reforçar imagens já difundidas. O alvo e o contexto influenciam seu efeito."], ["Um bairro perde seu único espaço de encontro quando um terreno vira estacionamento. As famílias passam a ter menos opções gratuitas de lazer.", "Tempo livre não é apenas descanso individual. Pode sustentar vínculos, atividades culturais e participação comunitária."], ["Em uma audiência, a equipe técnica registra experiências dos moradores e altera sua proposta com base nelas.", "Escutar pode influenciar decisões, mas a participação depende de como as contribuições são registradas e consideradas."], ["Uma festa de bairro altera seu percurso para incluir pessoas com mobilidade reduzida, preservando sua música e suas cerimônias.", "Tradições são transmitidas entre gerações e podem mudar durante essa transmissão. O desafio é distinguir seus elementos centrais das formas de realizá-los."], ["Uma voluntária recebe homenagem por cuidar de uma horta comunitária. Outros moradores contribuíram por meses sem aparecer na cerimônia.", "O reconhecimento pode incentivar a solidariedade e tornar exemplos visíveis. Também pode concentrar atenção em poucas pessoas e ocultar esforços coletivos."], ["Uma biblioteca instala medidas de controle de entrada após furtos. Usuários discutem alternativas que preservem a segurança sem constranger quem frequenta o local.", "Medidas de segurança têm custos para a privacidade e para o acesso. A proporcionalidade depende do risco e da existência de meios menos restritivos."]];
let practiceEssay=null;
const essayDeliveries=()=>read('sim-essays',{});
const practicePhoto=()=> 'sim-essay-'+practiceEssay.id+'-'+practiceEssay.attempt;
function startEssay(){
 const ids=essayThemes.map((_,id)=>id).filter(id=>!Object.hasOwn(essayDeliveries(),id));
 practiceEssay=ids.length?{id:ids[Math.floor(Math.random()*ids.length)],text:'',mode:'text',startedAt:Date.now(),attempt:crypto.randomUUID()}:{done:true};
 render();window.scrollTo(0,0);
}
function practiceEssayPage(){
 if(practiceEssay.done)return '<h1>Simulado de redação</h1><p>Todos os temas já foram enviados. Consulte suas redações em Progresso.</p>';
 const photo=photos.get(practicePhoto()), isPhoto=practiceEssay.mode==='photo';
 const elapsed=simulationTime(Math.floor((Date.now()-practiceEssay.startedAt)/1000));
 return `<div class="eyebrow">Oficina de escrita</div><div class="row"><h1>Simulado de redação</h1>
 <span class="pill">Tempo decorrido <time id="practice-essay-time">${elapsed}</time></span></div>
 <p>Escreva um texto dissertativo-argumentativo em português. Apresente uma tese, desenvolva os argumentos e conclua retomando o tema.</p>
 ${essayPrompt(essayThemes[practiceEssay.id],'Tema autoral',authoredEssaySupport[practiceEssay.id])}
 <section class="card"><div class="row"><h2>Minha redação</h2><span class="wordcount" id="practice-essay-words">${wordCount(practiceEssay.text)} palavras</span></div>
 <div class="seg">${btn('Digitar','essay-practice-mode:text','btn '+(!isPhoto?'secondary':'outline'))}${btn('Anexar foto','essay-practice-mode:photo','btn '+(isPhoto?'secondary':'outline'))}</div>
 ${isPhoto?photoPanel(photo):`<textarea id="practice-essay-text" style="min-height:330px" aria-label="Minha redação">${esc(practiceEssay.text)}</textarea>`}
 <p id="practice-essay-status" role="status"></p><div class="row">${btn('Enviar redação','essay-practice-send','btn',isPhoto?!photo||pendingPhotos.has(practicePhoto()):!practiceEssay.text.trim())}${btn('Cancelar envio','essay-practice-cancel','btn outline')}</div></section>`;
}
function sendEssay(){
 const isPhoto=practiceEssay.mode==='photo',key=practicePhoto(),text=practiceEssay.text.trim();
 if(isPhoto?(!photos.has(key)||pendingPhotos.has(key)):!text)return;
 const items=essayDeliveries();
 items[practiceEssay.id]={text:isPhoto?'':text,photo:isPhoto,photoKey:isPhoto?key:null,date:Date.now(),seconds:Math.floor((Date.now()-practiceEssay.startedAt)/1000)};
 if(!write('sim-essays',items)){$('practice-essay-status').textContent='Não foi possível salvar a entrega.';return}
 practiceEssay=null;go('stats');
}
const flashCards=[
 ['Biologia',"Genética",'O que se separa na primeira divisão da meiose?','Os cromossomos homólogos. As cromátides-irmãs se separam na segunda divisão.'],
 ['Química',"Equilíbrio e pH",'O que acontece com o pH de uma solução quando a concentração de íons H₃O⁺ aumenta?','O pH diminui, pois pH = −log₁₀[H₃O⁺].'],
 ['Física',"Mecânica",'Como calcular a aceleração média?','Divida a variação da velocidade pelo intervalo de tempo.'],
 ['Matemática',"Álgebra e funções",'Como interpretar o coeficiente angular de uma função afim?','É a variação de y para cada unidade de variação de x. Um coeficiente negativo indica uma função decrescente.'],
 ['Português',"Argumentação",'Como distinguir tese de argumento em um texto?','A tese é a posição defendida. Os argumentos são as razões ou evidências usadas para sustentá-la.'],
 ['Geografia',"Cartografia",'Qual é a diferença entre escala cartográfica grande e pequena?','Uma escala grande representa uma área menor com mais detalhes. Uma escala pequena cobre uma área maior com menos detalhes.'],
 ['História',"Outros subtópicos",'Qual a diferença entre uma fonte primária e uma fonte secundária?','A fonte primária oferece evidência direta do objeto estudado. A secundária interpreta ou analisa evidências. A classificação depende da pergunta da pesquisa.']
];

let lessonSubject='';
const lessonIcons={'Matemática':'📐','Biologia':'🧬','Química':'🧪','Física':'⚡','Geografia':'🌍','História':'🏛️','Filosofia':'💭','Sociologia':'👥','Português':'📖','Literatura':'📚'};
const lessonSubjects=Object.keys(lessonIcons).sort((a,b)=>a.localeCompare(b,'pt-BR'));
let lessonTopics;

function studyMediaTopics(){
 if(lessonTopics)return lessonTopics;
 lessonTopics=new Map(lessonSubjects.map(subject=>[subject,new Set()]));
 function add(subject,label){
  lessonTopics.get(subject)?.add(label);
 }
 for(const record of D.records){
  const size=book(record.id)?.n;
  if((size!==60&&size!==10)||record.lang)continue;
  const {subject,labels}=classifyQuestion(record,size===60?'quiz':'disc');
  for(const label of labels){
   if(subject==='Linguagens'||subject==='Língua Portuguesa e Literaturas'){
    add(label==='Literatura'?'Literatura':'Português',label);
   }else add(subject,label);
  }
 }
 add('Matemática','Aritmética e proporção');
 flashCards.forEach(([subject,topic])=>add(subject,topic));
 return lessonTopics;
}
function flashCardsPage(){return studyMediaPage(true)}
function miniLessonsPage(){return studyMediaPage(false)}
function studyMediaPage(isFlash){
 const topics=studyMediaTopics();
 const title=isFlash?'Flash-cards':'Mini videoaulas';
 if(!lessonSubject){
  return '<h1>'+title+'</h1><div class="grid study-tiles">'+lessonSubjects.map((subject,index)=>
   studyTile(subject,lessonIcons[subject],!isFlash&&subject==='Matemática'?'1 videoaula disponível':'','lesson-subject:'+index,'Ver subtópicos')).join('')+'</div>';
 }
 const labels=[...topics.get(lessonSubject)].sort((a,b)=>a.localeCompare(b,'pt-BR'));
 const items=labels.map(topic=>{
  const entries=flashCards.filter(([subject,label])=>subject===lessonSubject&&label===topic);
  let content;
  if(isFlash){
   content=entries.length?entries.map(([,,question,answer])=>'<h2>'+esc(question)+'</h2><details><summary>Revelar resposta</summary><p>'+esc(answer)+'</p></details>').join(''):'<p>Ainda não há flash-cards para este subtópico.</p>';
  }else{
   content=lessonSubject==='Matemática'&&topic==='Aritmética e proporção'?arithmeticLesson():'<p>Ainda não há vídeo para este subtópico.</p>';
  }
  return '<details class="card lesson-topic"><summary><span>'+esc(topic)+'</span><span class="lesson-chevron" aria-hidden="true"></span></summary><div>'+content+'</div></details>';
 });
 return '<h1>'+esc(lessonSubject)+'</h1><div class="lesson-topics">'+(items.join('')||'<p>Ainda não há subtópicos cadastrados para esta matéria.</p>')+'</div>';
}
function arithmeticLesson(){
 return `${tag('40 s')}<h2>As quatro operações</h2>
 <p>Veja quando somar, subtrair, multiplicar ou dividir e resolva um desafio no final.</p>
 <video controls playsinline preload="none" width="540" height="960" style="width:min(100%,340px);height:auto;display:block;margin:0 auto;border-radius:12px" poster="./videoaulas/quatro-operacoes-vertical.png" aria-label="As quatro operações">
 <source src="./videoaulas/quatro-operacoes-vertical.mp4" type="video/mp4">
 <a href="./videoaulas/quatro-operacoes-vertical.mp4">Abrir a videoaula</a>
 </video>
 <details><summary>Resumo da aula</summary><ul>
 <li>Soma. Junte 3 lápis com mais 2. Você fica com 5.</li>
 <li>Subtração. Empreste 3 dos seus 7 lápis. Sobram 4.</li>
 <li>Multiplicação. Com 4 caixas de 3 lápis, você tem 12 lápis ao todo.</li>
 <li>Divisão. Reparta 12 lápis igualmente entre 4 pessoas. Cada pessoa recebe 3.</li>
 </ul></details>`;
}
document.addEventListener('toggle',event=>{
 if(event.target.matches('.lesson-topic:not([open])'))event.target.querySelector('video')?.pause();
},true);
function saveObjectiveResult(record){
 const id=key(record),time=Date.now();
 const {day,monday}=window.studyCompetitive;
 const rankWeeks={...history[id]?.rankWeeks};
 const week=monday(day(time));
 // Anuladas rendem progresso normal, mas não entram na classificação.
 if(record.answer!=='ANULADA'&&!rankWeeks[week])rankWeeks[week]={time,ok:chosen===record.answer};
 history[id]={chosen,ok:record.answer==='ANULADA'||chosen===record.answer,rankWeeks};
 write('history',history);
}
function competitiveBadge(rank,style=''){
 if(!rank?.badge)return '';
 const number=rank.name.match(/\d$/)?.[0];
 const file=rank.badge+'-'+(number||'elo');
 return `<img class="${style}" src="./emblemas/${file}.png" alt="" width="384" height="384">`;
}
let topWeek='',topResult=null;
function competitiveTop(current){
 if(!account?.scope)return '<p>Entre na sua conta para ver o Top 10.</p>';
 if(!current.rank.badge)return '<p>O Top 10 aparece quando você conquistar um elo semanal.</p>';
 const key=current.week+':'+current.rank.name;
 if(topWeek!==key){
  topWeek=key;topResult=null;
  account.competitiveTop(current.rank.name).then(data=>{
   if(topWeek!==key)return;
   topResult=data;
   if(page==='competitive')render();
  }).catch(()=>{
   if(topWeek!==key)return;
   topResult=false;
   if(page==='competitive')render();
  });
 }
 if(topResult===null)return '<p role="status">Carregando classificação…</p>';
 if(topResult===false)return '<p role="status">Classificação indisponível no momento.</p>'+btn('Tentar novamente','competitive-retry','btn outline');
 if(!topResult.length)return '<p>Nenhum participante registrado neste elo na última semana.</p>';
 const column=(items,start)=>`<ol start="${start}">${items.map(row=>`<li><span>${row.eu?'Você':esc(row.participante)}</span><strong>${Number(row.respondidas)} questões</strong></li>`).join('')}</ol>`;
 return `<div class="rank-columns">${column(topResult.slice(0,5),1)}${topResult.length>5?column(topResult.slice(5),6):''}</div>`;
}
function competitivePage(){
 const {levels,summarize}=window.studyCompetitive;
 const {current,previous}=summarize(history,read('simulations',{}));
 const date=day=>new Date(day*86400000).toLocaleDateString('pt-BR',{timeZone:'UTC'});
 const period=week=>date(week)+' a '+date(week+6);
 const ranked=Boolean(current.rank.badge);
 const ladder=ranked?levels:[current.rank,...levels];
 const position=ladder.indexOf(current.rank);
 const start=position<2?position:position-2;
 const max=Math.max(start,ladder.length-5);
 const cards=ladder.map((rank,index)=>{
  const selected=rank===current.rank;
  return `<li class="rank-slot rank-${rank.badge||'unranked'}${selected?' rank-current':''}"${selected?' aria-current="true"':''}${index<start||index>=start+5?' hidden':''}>${competitiveBadge(rank)}<strong>${esc(rank.name)}</strong>${rank.badge?`<small>${rank.answers} questões · ${rank.accuracy}%<br>${rank.streak} ${rank.streak===1?'dia seguido':'dias seguidos'}</small>`:''}${selected?'<span class="rank-current-label">Atual</span>':''}</li>`;
 }).join('');
 const earned=previous.slice(1).reverse().filter(item=>item.rank.badge);
 const timeline=[...earned,current].filter(item=>item.rank.badge).map(item=>`<figure${item===current?' aria-current="true"':''}>${competitiveBadge(item.rank)}<figcaption>${esc(item.rank.name)}<br><small>${date(item.week)}</small></figcaption></figure>`).join('');
 return `<div class="competitive"><h1>Competitivo</h1><p>Seu elo é atualizado às segundas, à meia-noite de Brasília.</p>
 <section class="card rank-path"><div class="rank-path-heading"><h2>Escada de elos</h2>${tag('Elo atual · '+current.rank.name)}</div>
 <ul id="rank-strip" class="rank-levels">${cards}</ul>
 <div class="rank-slider"><span aria-hidden="true">‹</span><input type="range" id="rank-scroll" min="0" max="${max}" value="${start}" aria-label="Navegar pela escada de elos" aria-controls="rank-strip" aria-valuetext="A partir de ${esc(ladder[start].name)}"><span aria-hidden="true">›</span></div></section>
 <section class="card rank-leaderboard"><div class="rank-board-heading"><span aria-hidden="true">🏆</span><div><h2>Top 10 melhores do elo</h2><p class="small">${esc(current.rank.name)} · ${period(current.week)} · por questões respondidas</p></div></div>${competitiveTop(current)}</section>
 <section class="card"><h2>Elos anteriores</h2>${earned.length?`<div class="rank-timeline">${timeline}</div>`:'<p>Nenhum emblema de semanas anteriores.</p>'}</section></div>`;
}
document.addEventListener('input',event=>{
 const slider=event.target;
 if(slider.id!=='rank-scroll')return;
 const first=Number(slider.value),cards=$('rank-strip').children;
 for(const [index,card] of Array.from(cards).entries())card.hidden=index<first||index>=first+5;
 slider.setAttribute('aria-valuetext','A partir de '+cards[first].querySelector('strong').textContent);
});
function essayProgress(){
 const draftsByTheme=new Set(Object.keys(drafts));
 for(const key of photos.keys())if(key.startsWith('essay-'))draftsByTheme.add(key.slice(6));
 const saved=[...draftsByTheme].map(theme=>({
  title:theme.startsWith('tema-')?essayThemes[Number(theme.slice(5))]:D.essays[Number(theme)-2009],
  text:drafts[theme]?.trim()||'',
  photo:photos.get('essay-'+theme)
 })).filter(item=>item.title&&(item.text||item.photo));
 const simulations=Object.entries(essayDeliveries()).sort((a,b)=>b[1].date-a[1].date).map(([i,item])=>({
  ...item,title:essayThemes[i],photo:item.photo?photos.get(item.photoKey):null,missingPhoto:item.photo&&!photos.has(item.photoKey)
 }));
 const items=[...simulations,...saved];
 return `<section class="card"><h2>Redações</h2><p class="small">Rascunhos e redações de simulados salvos neste navegador.</p>${items.length?items.map(item=>`<details><summary>${esc(item.title)}</summary><p class="small">${item.date?'Simulado · '+new Date(item.date).toLocaleDateString('pt-BR'):'Rascunho'}${Number.isFinite(item.seconds)?' · '+simulationTime(item.seconds):''}</p>${item.text?transcription(item.text):''}${item.photo?`<img class="essay-progress-photo" src="${item.photo}" alt="Foto da redação">`:item.missingPhoto?'<p>Foto indisponível neste navegador.</p>':''}</details>`).join(''):'<p>Nenhuma redação salva.</p>'}</section>`;
}
function simPage(){
 if(practiceEssay)return practiceEssayPage();
  if(!simRun||simMenu)return `<h1>Simulados</h1>${simSetup?simulationSetup():simulationTiles()}`;
  if(simRun.finished&&!simReview){
    const answers=simRun.items.map(k=>simRun.answers[k]);
    const count=answers.filter(a=>a?.chosen||a?.submitted).length;
    const correct=answers.filter(a=>a?.ok).length;
    const elapsed=simulationSeconds(simRun);
    const rate=elapsed>0?(60*count/elapsed).toLocaleString('pt-BR',{maximumFractionDigits:2}):null;
    const timing=elapsed===null?'':`<p>Tempo total <strong>${simulationTime(elapsed)}</strong></p>
      <p>${rate===null?'Ritmo indisponível para uma tentativa com menos de um segundo.':`Ritmo médio <strong>${rate} questões respondidas por minuto</strong>`}</p>`;
    return `<h1>Resultado do simulado</h1><div class="card"><h2>${simRun.type==='obj'?correct+' de '+simRun.items.length+' acertos':count+' de '+simRun.items.length+' respostas registradas'}</h2><p>${simRun.items.length-count} sem resposta.</p>${timing}<div class="row">${btn('Revisar questões','simreview')}${btn('Zerar simulado','simreset','btn outline')}${btn('Novo simulado','simnew','btn secondary')}</div></div>`;
  }
  const r=studyRecord();
  return simRun.type==='obj'?quiz(r):disc(r);
}
let lastRenderedPage;
function render(){const changed=lastRenderedPage!==page;lastRenderedPage=page;$('main').classList.toggle('page-enter',changed);drawNav();window.renderStudyPalette?.();$('main').innerHTML=(['home','essay'].includes(page)?'':`<div class="row" style="margin-bottom:12px">${btn('← Voltar','studyback','btn outline')}</div>`)+((page==='quiz'||page==='disc')?filterPanel(page):'')+((page==='quiz'||page==='disc')&&!filtered(page).length?'':({home,quiz,disc,essay,sim:simPage,flash:flashCardsPage,lessons:miniLessonsPage,stats:statsPage,competitive:competitivePage,download:downloadPage}[page])())+`<div class="footer">UERJ·VEST · aplicação independente. Imagens: cadernos enviados pelo estudante. Correções: materiais da UERJ e resumos de estudo identificados.</div>`;}
function openBook(id){for(const f of Object.values(filters)){f.active=false;f.year='';f.topic='';f.subject='';}let b=book(id);if(b.n===60){bookId=id;setLanguage();q=bookQuestions(b)[0];chosen=null;reveal=false;go('quiz')}else{discId=id;dq=bookQuestions(b)[0];answerMode=responses[id+'-'+dq]?.mode||(photos.has(id+'-'+dq)?'photo':'text');discReveal=false;go('disc')}}function setLanguage(){const allowed=book(bookId).langs||defaultLangs;if(!allowed.includes(lang))lang='Inglês'}function setQ(n){q=bookQuestions(book(bookId)).includes(n)?n:bookQuestions(book(bookId))[0];chosen=null;reveal=false;zoom=false;render();window.scrollTo({top:0,behavior:'instant'})}function setDQ(n){dq=bookQuestions(book(discId)).includes(n)?n:bookQuestions(book(discId))[0];discReveal=false;answerMode=responses[discId+'-'+dq]?.mode||(photos.has(discId+'-'+dq)?'photo':'text');zoom=false;render();window.scrollTo({top:0,behavior:'instant'})}
document.addEventListener('click',e=>{let x=e.target.closest('[data-act]');if(!x||x.disabled)return;let [a,v]=x.dataset.act.split(':');let r=studyRecord();switch(a){case'lesson-subject':lessonSubject=lessonSubjects[Number(v)];render();window.scrollTo(0,0);return;case'competitive-retry':topWeek='';render();return;case'essay-practice-start':startEssay();return;case'essay-practice-mode':practiceEssay.mode=v;render();return;case'essay-practice-send':sendEssay();return;case'essay-practice-cancel':practiceEssay=null;render();return;case'simstart':startSimulation(v);return;case'install':installStudy(v);return;case'filter-step':filterStep(+v);return;case'filter-close':filters[page].active=false;render();return;case'simreset':resetSimulation();return;case'studyback':if(['lessons','flash'].includes(page)&&lessonSubject){lessonSubject='';render();window.scrollTo(0,0);return}backFromStudy();return;case'simresume':simMenu=false;simChoosingSubject=false;go('sim');return;case'subject':openDiscSubject(v==='all'?'':disciplines[Number(v)][0]);return;case'simlaunch':launchSimulation(v);return;case'simobj':startSimulation('subject',simSubjects[Number(v)]);return;case'simdisc':if(confirmNewSimulation())startSimulation('disc',disciplines[Number(v)][0]);return;case'simback':simChoosingSubject=false;go('sim');return;case'simstep':moveSimulation(+v);return;case'simfinish':if(!simRun.finished){simRun.finishedAt=Date.now();simRun.finished=true;const attempts=read('simulations',{});attempts[simRun.id]={...simRun};write('simulations',attempts)}simReview=false;persistSimulation();go('sim');return;case'simreview':simReview=true;moveSimulation(simRun.index);return;case'simnew':simRun=null;simMenu=false;simReview=false;simChoosingSubject=false;persistSimulation();go('sim');return;case'page':go(v);return;case'open':openBook(v);return;case'focus':openFocus();return;case'q':setQ(+v);return;case'dq':setDQ(+v);return;case'pick':chosen=v;reveal=false;render();return;case'confirm':if(chosen&&page==='sim'){simRun.answers[key(r)]={chosen,ok:chosen===r.answer,time:Date.now()};persistSimulation();render();return}if(chosen){saveObjectiveResult(r);reveal=true;render();document.querySelector('.feedback')?.scrollIntoView({block:'nearest',behavior:'smooth'})}return;case'redo':chosen=null;reveal=false;break;case'review':reveal=true;break;case'fav':favorites[key(r)]=!favorites[key(r)];write('fav',favorites);break;case'zoom':zoom=!zoom;break;case'mode':answerMode=v;break;case'essaymode':essayMode=v;break;case'removephoto':changePhoto(photoKey(),null);return;case'discconfirm':saveDiscAnswer(r,{submitted:true,mode:answerMode});if(page!=='sim')discReveal=true;break;case'discreview':discReveal=true;break;case'saveessay':$('essayStatus').textContent=write('drafts',drafts)?'Rascunho salvo.':'Não foi possível salvar o texto no navegador.';return;case'clearessay':if(!confirm('Apagar este rascunho?'))return;drafts[essayYear]='';write('drafts',drafts);break;case'clearhistory':if(!confirm('Limpar histórico de respostas objetivas?'))return;history={};write('history',history);break;case'jump':{filters.quiz.active=false;let rr=D.records.find(y=>key(y)===v);if(rr){bookId=rr.id;q=rr.q;if(rr.lang)lang=rr.lang;setLanguage();chosen=null;reveal=!!history[v];go('quiz')}return}}render()});
document.addEventListener('input',event=>{
 const input=event.target;
 if(input.id!=='sim-mix'&&input.id!=='study-mix')return;
 const ai=Number(input.value);
 input.nextElementSibling.textContent=(100-ai)+'% oficiais · '+ai+'% IA';
});
document.addEventListener('change',e=>{let el=e.target;if(['study-year','study-subject','study-topic','study-difficulty'].includes(el.id)){const f=filters[page];if(el.id==='study-year'){f.year=el.value;f.topic='';if(f.subject&&!candidates(page,f.year).some(r=>classifyQuestion(r,page).subject===f.subject))f.subject=''}else if(el.id==='study-subject'){f.subject=el.value;f.topic=''}else if(el.id==='study-difficulty')f.difficulty=el.value;else f.topic=el.value;f.active=false;filterStep(0);return}if(['book','lang','discbook'].includes(el.id))filters[page].active=false;if(el.id==='sim-mix'){simMix=Number(el.value);write('sim-mix',simMix);render();$('sim-mix')?.focus()}else if(el.id==='study-mix'){filters[page].mix=Number(el.value);filterStep(0);$('study-mix')?.focus()}else if(el.id==='book'){bookId=el.value;setLanguage();setQ(1)}else if(el.id==='lang'){lang=el.value;setQ(q)}else if(el.id==='discbook'){discId=el.value;setDQ(1)}else if(el.id==='essayyear'){essayYear=el.value;render()}else if(el.id==='photoInput'){const file=el.files?.[0];if(!file)return;if(!file.type.startsWith('image/')||file.size>15*1024*1024){alert('Selecione uma imagem de até 15 MB.');el.value='';return}changePhoto(photoKey(),file)}});
document.addEventListener('input',e=>{let el=e.target;if(el.id==='practice-essay-text'){practiceEssay.text=el.value;$('practice-essay-words').textContent=wordCount(el.value)+' palavras';document.querySelector('[data-act="essay-practice-send"]').disabled=!el.value.trim();return}if(el.id==='discText'){saveDiscAnswer(studyRecord(),{text:el.value,...(page==='sim'?{submitted:false}:{})});let b=document.querySelector('[data-act="discconfirm"]');if(b)b.disabled=!el.value.trim()}else if(el.id==='essayText'){drafts[essayYear]=el.value;write('drafts',drafts);$('words').textContent=(el.value.trim()?el.value.trim().split(/\s+/).length:0)+' palavras'}});
let dark=read('dark',false);function theme(){document.documentElement.classList.toggle('dark',dark);$('themeToggle').textContent=dark?'☀':'☾';$('themeToggle').setAttribute('aria-label',dark?'Ativar modo claro':'Ativar modo escuro')}$('themeToggle').onclick=()=>{dark=!dark;write('dark',dark);theme()};
let total=1500,left=1500,deadline=0,timerInt=null,done=false;const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');function paintTimer(){$('timer').textContent=fmt(left);$('clock').textContent=fmt(left);$('timerFill').style.width=(100*(1-left/total))+'%';$('startFocus').disabled=!!timerInt;$('pauseFocus').disabled=!timerInt;$('timerState').textContent=done?'Tempo concluído! Faça uma pausa.':left===0?'Cronômetro zerado.':timerInt?'Sessão em andamento.':'Escolha uma duração ou continue de onde parou.'}function stopTimer(){if(timerInt)clearInterval(timerInt);timerInt=null}function tick(){left=Math.max(0,Math.ceil((deadline-Date.now())/1000));if(left===0){stopTimer();if(!done&&total!==300){sessions++;write('sessions',sessions)}done=true;if(page==='stats')render()}paintTimer()}function openFocus(){$('focusModal').classList.add('open');$('closeFocus').focus();paintTimer()}function closeFocus(){$('focusModal').classList.remove('open');$('focusToggle').focus()}$('focusToggle').onclick=openFocus;$('closeFocus').onclick=closeFocus;$('focusModal').onclick=e=>{if(e.target===$('focusModal'))closeFocus()};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('focusModal').classList.contains('open'))closeFocus()});function setDuration(minutes){stopTimer();total=left=minutes*60;done=false;paintTimer()}
function showCustomDuration(visible){
  $('focusDuration').hidden=!visible;
  $('customFocus').setAttribute('aria-expanded',String(visible));
  if(visible)$('focusMinutes').focus();
}
document.querySelectorAll('[data-min]').forEach(button=>button.onclick=()=>{
  showCustomDuration(false);
  setDuration(Number(button.dataset.min));
});
$('customFocus').onclick=()=>showCustomDuration($('focusDuration').hidden);
$('focusMinutes').value=read('focus-minutes','');
$('focusDuration').onsubmit=event=>{
  event.preventDefault();
  const field=$('focusMinutes'),minutes=field.valueAsNumber;
  if(!field.reportValidity()||!Number.isInteger(minutes))return;
  setDuration(minutes);
  write('focus-minutes',minutes);
  showCustomDuration(false);
  $('startFocus').focus();
};
$('startFocus').onclick=()=>{if(timerInt)return;if(!left)left=total;done=false;deadline=Date.now()+left*1000;timerInt=setInterval(tick,200);paintTimer()};$('pauseFocus').onclick=()=>{if(timerInt)tick();stopTimer();paintTimer()};$('resetFocus').onclick=()=>{stopTimer();left=total;done=false;paintTimer()};$('zeroFocus').onclick=()=>{stopTimer();left=0;done=false;paintTimer()};theme();render();paintTimer();

let competitiveDate=window.studyCompetitive.day(Date.now());
function refreshCompetitiveDate(){
 const date=window.studyCompetitive.day(Date.now());
 if(date===competitiveDate)return;
 competitiveDate=date;
 if(page==='competitive'||page==='home')render();
}
setInterval(refreshCompetitiveDate,1000);
document.addEventListener('visibilitychange',refreshCompetitiveDate);
window.addEventListener('uerj-account-synced',()=>{history=read('history',{});responses=read('disc',{});render()});

window.addEventListener('uerj-enter-home',()=>{pageTrail.length=0;go('home',false)});
