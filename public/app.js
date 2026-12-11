// The static site uses the same renderer for query strings and client navigation.
const staticBase=document.querySelector('meta[name="pmr-static-base"]')?.content;
const staticRenderer=staticBase===undefined?null:await import('./modules/static-page.js');
const documentsPath=(staticBase??'')+'/documents/';
let activeNavigation;
function enhance(){document.querySelectorAll("[data-demo-submit]").forEach(b=>b.disabled=false)}
enhance();
function closeMenus(){document.querySelectorAll('.menu-toggle,.mobile-toggle').forEach(b=>{b.setAttribute('aria-expanded','false');const p=document.getElementById(b.getAttribute('aria-controls'));if(p)p.hidden=true})}
async function loadPage(url,signal){
 if(staticRenderer)return staticRenderer.renderStaticPage(new URL(url,location.origin),staticBase).html;
 const response=await fetch(url,{signal,headers:{'X-PMR-Navigation':'1'}});
 if(!response.ok&&response.status!==404)throw new Error('navigation');
 return response.text();
}
async function navigate(url,{replace=false,pop=false}={}){
 activeNavigation?.abort();const controller=new AbortController();activeNavigation=controller;document.documentElement.classList.add('loading');
 try{const html=await loadPage(url,controller.signal);if(controller.signal.aborted)return;const doc=new DOMParser().parseFromString(html,'text/html');if(!doc.querySelector('main'))throw new Error('document');document.title=doc.title;document.querySelector('meta[name=description]').content=doc.querySelector('meta[name=description]').content;document.querySelector('main').replaceWith(doc.querySelector('main'));document.querySelector('header').replaceWith(doc.querySelector('header'));enhance();if(!pop){history[replace?'replaceState':'pushState']({},'',url);window.scrollTo(0,0)}else window.scrollTo(0,0);document.querySelector('main').focus({preventScroll:true});document.querySelector('.route-status').textContent='Открыта страница: '+document.title;document.querySelector('.route-error')?.remove();
 }catch(error){if(error.name!=='AbortError'){const old=document.querySelector('.route-error');old?.remove();const message=document.createElement('div');message.className='route-error';message.setAttribute('role','alert');message.textContent=staticRenderer?'Не удалось открыть страницу. ':'Не удалось открыть страницу. Проверьте, запущен ли локальный сервер. ';const retry=document.createElement('button');retry.className='button secondary';retry.textContent='Повторить';retry.onclick=()=>navigate(url);message.append(retry);document.body.append(message)}}finally{if(activeNavigation===controller)document.documentElement.classList.remove('loading')}
}
document.addEventListener('click',e=>{
 const toggle=e.target.closest('.menu-toggle,.mobile-toggle');if(toggle){const open=toggle.getAttribute('aria-expanded')==='true';closeMenus();toggle.setAttribute('aria-expanded',String(!open));document.getElementById(toggle.getAttribute('aria-controls')).hidden=open;return}
 if(!e.target.closest('.header'))closeMenus();
 const tab=e.target.closest('[data-tab]');if(tab){activateTab(tab);return}
 const gallery=e.target.closest('[data-gallery]');if(gallery){const dialog=document.querySelector('#gallery-dialog'),img=dialog.querySelector('img');img.src=gallery.dataset.gallery;img.alt=gallery.querySelector('img')?.alt||'Демонстрационная иллюстрация';dialog.showModal();return}
 if(e.target.closest('[data-close-gallery]')){document.querySelector('#gallery-dialog').close();return}
 const a=e.target.closest('a');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0||a.hasAttribute('download')||a.target)return;const u=new URL(a.href);if(u.origin!==location.origin||u.hash||u.pathname.startsWith(documentsPath)||(staticBase && !u.pathname.startsWith(staticBase+'/')))return;e.preventDefault();closeMenus();navigate(u.pathname+u.search);
});
function activateTab(tab){const parent=tab.closest('[role=tablist]');parent.querySelectorAll('[role=tab]').forEach(t=>{const selected=t===tab;t.setAttribute('aria-selected',String(selected));t.tabIndex=selected?0:-1;document.getElementById(t.getAttribute('aria-controls')).hidden=!selected})}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const expanded=document.querySelector('[aria-expanded=true]');closeMenus();expanded?.focus()}const tab=e.target.closest('[role=tab]');if(tab&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const tabs=[...tab.parentElement.querySelectorAll('[role=tab]')],index=tabs.indexOf(tab);const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(index+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;activateTab(tabs[next]);tabs[next].focus()}});
document.addEventListener('submit',e=>{const form=e.target;if(form.id==='contact-form'){e.preventDefault();const file=form.elements.attachment.files[0];if(file&&(file.size>10*1024*1024||! /\.(pdf|docx|txt)$/i.test(file.name))){form.querySelector('.file-error').textContent='Выберите PDF, DOCX или TXT размером до 10 МБ.';return}form.querySelector('.file-error').textContent='';form.querySelector('.form-status').textContent='Проверка пройдена. В рабочей версии здесь будет отправка запроса. В демо данные не отправлены и не сохранены.';form.reset();return}if(form.method.toLowerCase()==='get'){e.preventDefault();const u=new URL(form.action);u.search=new URLSearchParams(new FormData(form)).toString();navigate(u.pathname+u.search)}});
document.addEventListener('change',e=>{if(e.target.name==='attachment'){const f=e.target.files[0],message=e.target.closest('form').querySelector('.file-error');const invalid=f&&(f.size>10*1024*1024||! /\.(pdf|docx|txt)$/i.test(f.name));message.textContent=invalid?'Выберите PDF, DOCX или TXT размером до 10 МБ.':'';e.target.setCustomValidity(invalid?'Неверный тип или размер файла':'')}});
if(staticRenderer&&location.search&&document.querySelector('main').querySelector('.filters,.search-form,#contact-form')){
 await navigate(location.pathname+location.search,{pop:true});
}
window.addEventListener('popstate',()=>navigate(location.pathname+location.search,{pop:true}));
document.querySelector('#gallery-dialog').addEventListener('click',e=>{if(e.target.tagName==='DIALOG')e.target.close()});
