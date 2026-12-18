const THEME={name:'electrolux',primary_color:'rgb(244, 245, 247)',primary_color_selected:'rgb(1, 30, 65)',primary_text_color:'rgb(33, 58, 89)',primary_text_color_selected:'rgb(244, 245, 247)',font_family:'Averta',question_load_time:1000};
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
const WAIT=REDUCED?0:THEME.question_load_time;

function poltioWidget(label){
  const dlg=document.createElement('dialog');
  dlg.className='px';
  dlg.setAttribute('aria-label',label);
  dlg.innerHTML=`<div class="pw" style="--p:${THEME.primary_color};--ps:${THEME.primary_color_selected};--pt:${THEME.primary_text_color};--pts:${THEME.primary_text_color_selected};font-family:'${THEME.font_family}',Arial,sans-serif">
    <button class="pw-x" aria-label="Close">×</button><div class="pw-screen" tabindex="-1" aria-live="polite"></div>
    <div class="pw-prog" aria-hidden="true"><i></i></div><div class="pw-foot"></div></div>`;
  document.body.append(dlg);
  const screen=dlg.querySelector('.pw-screen'),bar=dlg.querySelector('.pw-prog i'),foot=dlg.querySelector('.pw-foot');
  let timer;
  dlg.querySelector('.pw-x').onclick=()=>dlg.close();
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{if(!dlg.open)clearTimeout(timer)});
  const w={
    $:s=>dlg.querySelector(s),
    $$:s=>[...dlg.querySelectorAll(s)],
    open(start){clearTimeout(timer);if(!dlg.open)dlg.showModal();start()},
    close(){dlg.close()},
    show(html,progress,back){
      clearTimeout(timer);
      screen.innerHTML=html;
      screen.style.animation='none';screen.offsetHeight;screen.style.animation='';
      bar.style.width=`${Math.round(progress*100)}%`;
      foot.innerHTML=`${back?'<button class="pw-link" data-back>Back</button>':''}<span class="pw-powered">Powered by <b>Poltio</b></span>`;
      if(back)foot.querySelector('[data-back]').onclick=back;
      dlg.scrollTop=0;
      (screen.querySelector('h2')||screen).focus({preventScroll:true});
    },
    pick(onPick){
      const btns=w.$$('.pw-ans');
      btns.forEach(b=>b.onclick=()=>{
        btns.forEach(x=>{x.setAttribute('aria-pressed',x===b);x.disabled=true});
        timer=setTimeout(()=>onPick(b.dataset.a),WAIT);
      });
    },
    loading(text,progress,then){
      w.show(`<div class="pw-load" role="status"><div class="pw-dots"><i></i><i></i><i></i></div><p>${text}</p></div>`,progress);
      timer=setTimeout(then,WAIT);
    }
  };
  return w;
}
const ans=(val,icon,label,sub='')=>`<button class="pw-ans" data-a="${val}" aria-pressed="false">${icon}<span>${label}${sub?`<small>${sub}</small>`:''}</span></button>`;
function toast(msg){const t=document.querySelector('.toast');t.textContent=msg;t.classList.add('show');clearTimeout(t.h);t.h=setTimeout(()=>t.classList.remove('show'),2400)}
function addToBasket(){const i=document.querySelector('.basket i');i.textContent=(+i.textContent||0)+1;i.classList.add('on')}
