
// ======= Navegação mobile =======
const burger = document.getElementById('burger');
const links = document.getElementById('navLinks');
burger?.addEventListener('click', ()=>{
    const visible = getComputedStyle(links).display !== 'none';
    links.style.display = visible ? 'none' : 'flex';
});

// Scroll suave
document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', (e)=>{
    const id = a.getAttribute('href');
    if(id && id !== '#'){
        e.preventDefault();
        document.querySelector(id)?.scrollIntoView({behavior:'smooth'});
        if (window.innerWidth < 900) links.style.display = 'none';
    }
    });
});

// Ano no rodapé
document.getElementById('year').textContent = new Date().getFullYear();

// ======= DATA de cases (cada obra com Antes/Durante/Depois) =======
const CASES = [
    {
    obra: 'Loja A — Shopping Iguatemi',
    tag: 'Reforma completa',
    imagens: {
        antes: 'https://images.unsplash.com/photo-1600585152220-90363fe7e115?q=80&w=1600&auto=format&fit=crop',
        durante: 'https://images.unsplash.com/photo-1581092795360-fd1ca04f0952?q=80&w=1600&auto=format&fit=crop',
        depois: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?q=80&w=1600&auto=format&fit=crop'
    }
    },
    {
    obra: 'Loja B — Shopping RioMar',
    tag: 'Adequações/retrofit',
    imagens: {
        antes: 'https://images.unsplash.com/photo-1523419409543-05aece90a1f7?q=80&w=1600&auto=format&fit=crop',
        durante: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=1600&auto=format&fit=crop',
        depois: 'https://images.unsplash.com/photo-1509395176047-4a66953fd231?q=80&w=1600&auto=format&fit=crop'
    }
    },
    {
    obra: 'Loja C — Shopping Benfica',
    tag: 'Manutenção rápida',
    imagens: {
        antes: 'https://images.unsplash.com/photo-1521783988139-893ce3c9b2a1?q=80&w=1600&auto=format&fit=crop',
        durante: 'https://images.unsplash.com/photo-1517760444937-f6397edcbbcd?q=80&w=1600&auto=format&fit=crop',
        depois: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?q=80&w=1600&auto=format&fit=crop'
    }
    }
];

// ======= Render de filtro e cards =======
const obraFilter = document.getElementById('obraFilter');
const casesWrap = document.getElementById('casesWrap');

function populateFilter(){
    const options = ['Todas', ...new Set(CASES.map(c=>c.obra))];
    obraFilter.innerHTML = options.map(o=>`<option value="${o}">${o}</option>`).join('');
}

function createCaseCard(caseData){
    const stages = ['antes','durante','depois'];
    const card = document.createElement('div');
    card.className = 'card case-card';
    card.innerHTML = `
    <div style="font-weight:800;margin-bottom:.5rem">${caseData.obra}</div>
    <div class="stage" role="tablist">
        ${stages.map((s,i)=>`<button data-stage="${s}" aria-selected="${i===0}" class="${i===0?'active':''}">${s[0].toUpperCase()+s.slice(1)}</button>`).join('')}
    </div>
    <div class="imgwrap" style="margin-top:8px">
        <img alt="${caseData.obra}" src="${caseData.imagens.antes}" />
    </div>
    <div class="muted" style="margin-top:.5rem" data-caption>Antes: início da intervenção</div>
    <div class="controls">
        <button data-prev>◀</button>
        <button data-next>▶</button>
    </div>
    `;
    const img = card.querySelector('img');
    const caption = card.querySelector('[data-caption]');
    const btns = card.querySelectorAll('.stage button');
    let idx = 0; // 0=antes,1=durante,2=depois

    function setStage(i){
    idx = (i+3)%3;
    const key = stages[idx];
    img.src = caseData.imagens[key];
    btns.forEach((b,j)=>b.classList.toggle('active', j===idx));
    const cap = key==='antes'?'Antes: loja antes da obra':(key==='durante'?'Durante: obra em execução':'Depois: entrega finalizada');
    caption.textContent = cap;
    }

    card.querySelector('[data-prev]').addEventListener('click', ()=> setStage(idx-1));
    card.querySelector('[data-next]').addEventListener('click', ()=> setStage(idx+1));
    btns.forEach((b,i)=> b.addEventListener('click', ()=> setStage(i)) );
    return card;
}

function renderCases(){
    const sel = obraFilter.value;
    casesWrap.innerHTML = '';
    const list = CASES.filter(c => sel==='Todas' || c.obra===sel);
    list.forEach(c=> casesWrap.appendChild(createCaseCard(c)) );
}

populateFilter();
obraFilter.addEventListener('change', renderCases);
renderCases();

// ======= Contato (envio simulado + link WhatsApp dinâmico) =======
const form = document.getElementById('formContato');
const msg = document.getElementById('formMsg');
const wa = document.getElementById('waLink');

function buildWa(data){
    const base = 'https://wa.me/5585999990000'; // ALTERE
    const texto = `Olá! Sou ${data.nome||''}. Quero orçamento para loja no ${data.shopping||'shopping'} (prazo: ${data.prazo||'a definir'}). ${data.mensagem||''}`;
    return base + '?text=' + encodeURIComponent(texto);
}

form.addEventListener('input', ()=>{
    const data = Object.fromEntries(new FormData(form).entries());
    wa.href = buildWa(data);
});

form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const out = document.getElementById('formMsg');
    if(!data.nome || !data.email || !data.telefone || !data.mensagem){
    out.textContent = 'Preencha nome, e-mail, telefone e a descrição da necessidade.'; out.className = 'err'; return;
    }
    setTimeout(()=>{
    out.textContent = 'Recebemos seu pedido! Em breve entraremos em contato.'; out.className = 'ok';
    form.reset(); wa.href = buildWa({});
    }, 500);
    // Para envio real, descomente e aponte para seu endpoint:
    // fetch('/api/orcamento', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data)})
});
