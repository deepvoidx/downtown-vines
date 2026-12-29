document.documentElement.classList.add('js');
const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open ? 'Close menu' : 'Open menu');
  nav.classList.toggle('open',open);
}
menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
document.addEventListener('click',event=>{
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown',event=>{
  if (event.key==='Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin',event=>{
  if (!event.target.closest('header')) setMenu(false);
});
matchMedia('(max-width:820px)').addEventListener('change',()=>setMenu(false));
const links = [...nav.querySelectorAll('a')];
function trackSection() {
  const current = links.find(a=>{
    const rect = document.querySelector(a.hash).getBoundingClientRect();
    return rect.top <= 102 && rect.bottom > 102;
  });
  for(const link of links) {
    if(link===current) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
trackSection();
window.addEventListener('scroll',trackSection,{passive:true});
const brief = document.querySelector('#brief');
const message = document.querySelector('#message');
const address = document.querySelector('.email a').textContent;
for (const link of document.querySelectorAll('[data-format]')) {
  link.addEventListener('click',()=>{brief.elements.format.value=link.dataset.format;});
}
function draft(){
  const fields = Object.fromEntries(new FormData(brief));
  return [
    'Hi Downtown Vines,','',
    'Brand: '+fields.brand.trim(),
    'Contact: '+fields.email.trim(),
    'Format: '+fields.format,
    'Brief: '+fields.goal.trim(),
    'Budget: '+(fields.budget.trim()||'To discuss')
  ].join('\r\n');
}
async function copyText(text, status, label){
  try {
    await navigator.clipboard.writeText(text);
    status.textContent=label;
  } catch {
    const fallback = document.createElement('textarea');
    fallback.readOnly=true;
    fallback.setAttribute('aria-label','Text to copy');
    fallback.value=text;
    status.textContent='Select and copy the text below.';
    status.append(fallback);
    fallback.select();
  }
}
document.querySelector('#copy').addEventListener('click',()=>{
  copyText(address,document.querySelector('.email span'),'Copied!');
});
document.querySelector('#copyBrief').addEventListener('click',()=>{
  if(brief.reportValidity()) copyText(draft(),message,'Brief copied. Paste it into a message to '+address+'.');
});
brief.addEventListener('submit',e=>{
  e.preventDefault();
  const subject = 'Downtown Vines collaboration with '+brief.elements.brand.value.trim();
  message.textContent='Review and send in your email app. If it didn’t open, use Copy brief and email '+address+'.';
  window.location.href = 'mailto:'+address+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(draft());
});
