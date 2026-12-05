(()=>{'use strict';
const root=document.getElementById('mentor-directory');if(!root)return;
const status=document.getElementById('mentor-status'),list=document.getElementById('mentor-list'),filters=document.getElementById('mentor-filters');
const categories=['All','Body','Mind','Balance','Purpose'];let mentors=[],active='All';
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(){filters.innerHTML=categories.map(c=>'<button type="button" class="mentor-filter'+(active===c?' selected':'')+'" data-category="'+c+'" aria-pressed="'+(active===c)+'">'+c+'</button>').join('');
const shown=mentors.filter(m=>active==='All'||m.specialty?.toLowerCase().includes(active.toLowerCase()));
list.innerHTML=shown.length?shown.map(m=>'<article class="mentor-entry"><div class="mentor-entry-top"><span class="eyebrow">'+escapeHtml(m.specialty||'Mentorship')+'</span><span class="mentor-format">'+escapeHtml(m.format||'')+'</span></div><h3>'+escapeHtml(m.display_name||m.headline||'Treksor mentor')+'</h3><p class="mentor-headline">'+escapeHtml(m.headline||'')+'</p><p>'+escapeHtml(m.description||'')+'</p>'+(m.experience?'<p class="mentor-experience">'+escapeHtml(m.experience)+'</p>':'')+'<a class="mentor-connect" href="/community/#join">CONNECT WITH MENTOR</a></article>').join(''):'<p class="mentor-empty">No approved mentors in this category yet. New mentors will appear here after review.</p>';
status.textContent=shown.length+' approved '+(shown.length===1?'mentor':'mentors')+' available';}
filters.addEventListener('click',event=>{const button=event.target.closest('[data-category]');if(!button)return;active=button.dataset.category;render()});
async function init(){if(!window.supabase){status.textContent='Mentor directory is temporarily unavailable.';return}
try{const sb=window.supabase.createClient('https://niakfwerfqmrmhuypkpd.supabase.co','sb_publishable_WxFupUF8wM6SuEcTXYuqHw_dRoSpLs8');
const {data,error}=await sb.from('web_mentors').select('user_id,headline,specialty,description,experience,format').eq('approved',true).order('created_at',{ascending:false}).limit(100);if(error)throw error;
mentors=data||[];if(mentors.length){const ids=mentors.map(m=>m.user_id);const {data:profiles}=await sb.from('web_profiles').select('user_id,display_name').in('user_id',ids);const names=new Map((profiles||[]).map(p=>[p.user_id,p.display_name]));mentors=mentors.map(m=>({...m,display_name:names.get(m.user_id)}))}render()
}catch{status.textContent='Unable to load mentors right now.';list.innerHTML='<p class="mentor-empty">Please try again later.</p>'}}
init();
})();