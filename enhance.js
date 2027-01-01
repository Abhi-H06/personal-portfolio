'use strict';
(() => {
 const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)), config=window.PORTFOLIO_PROFILE||{};
 const email=config.email||'', emailHref='mailto:'+email;
 const resume=$('#resume-link'); if(config.resumePath){resume.href=config.resumePath;resume.setAttribute('download','');resume.textContent='Download CV ↓'}else{resume.href=emailHref+'?subject=CV%20request';}
 if(email)$('#email-link').href=emailHref;
 if(config.portraitPath){const img=$('#portrait');img.onload=()=>{$('#portrait-wrap').hidden=false};img.src=config.portraitPath;}
 const ed=[config.college,config.graduationYear&&('Expected graduation: '+config.graduationYear)].filter(Boolean);if(ed.length){const date=document.querySelector('#education .education-date'),school=document.querySelector('#education h3');if(date){if(config.college)school.textContent=config.college;if(config.graduationYear)date.textContent='Expected graduation: '+config.graduationYear;}else{$('#education-detail').textContent=ed.join(' · ');$('#education-detail').hidden=false;}$('#education-meta').textContent=ed.join(' · ');}
 const research=$('#research-extra');const info=[config.researchRole&&'Role: '+config.researchRole,config.researchSupervisor&&'Supervisor / lab: '+config.researchSupervisor].filter(Boolean);if(info.length){research.textContent=info.join(' · ');research.hidden=false;}if(config.publicationUrl&&/^https:\/\//.test(config.publicationUrl)){const a=document.createElement('a');a.href=config.publicationUrl;a.className='text-link';a.textContent='Read publication ↗';research.append(document.createElement('br'),a);research.hidden=false;}
 if(Number.isInteger(config.leetcodeSnapshot?.solved)&&config.leetcodeSnapshot.solved>=0&&/^\d{4}-\d{2}-\d{2}$/.test(config.leetcodeSnapshot.date)){const el=$('#solved');el.textContent=config.leetcodeSnapshot.solved;el.classList.remove('metric-text');$('#solved-source').textContent='Verified snapshot · '+config.leetcodeSnapshot.date;}
 // Lightweight typewriter; accessible description is static, and motion can be disabled.
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'), typed=$('#typed-phrase'), phrases=['I build fraud-detection prototypes.','I explore AI and 6G research.','I practice data structures and algorithms.'];let timer=0,idx=0,n=phrases[0].length,erase=true;
 function type(){clearTimeout(timer);if(reduced.matches||document.hidden){typed.textContent=phrases[0];idx=0;n=phrases[0].length;erase=true;return;}if(erase){n--;typed.textContent=phrases[idx].slice(0,Math.max(0,n));if(n<=0){idx=(idx+1)%phrases.length;erase=false;timer=setTimeout(type,220);}else timer=setTimeout(type,29);}else{n++;typed.textContent=phrases[idx].slice(0,n);if(n>=phrases[idx].length){erase=true;timer=setTimeout(type,2500);}else timer=setTimeout(type,42);}}
 function start(){clearTimeout(timer);typed.textContent=phrases[0];idx=0;n=phrases[0].length;erase=true;if(!reduced.matches&&!document.hidden)timer=setTimeout(type,2500);}start();reduced.addEventListener('change',start);document.addEventListener('visibilitychange',start);
 // Contact opens a mail draft, never claims to send a message.
 $('#contact-form').addEventListener('submit',e=>{e.preventDefault();const name=$('#contact-name').value.trim(),message=$('#contact-message').value.trim();if(!name||!message)return;const body=`Hello Abhishek,\n\n${message}\n\nRegards,\n${name}`;$('#contact-status').textContent='Opening your email app. If it does not open, use the floating email icon or LinkedIn.';location.href=emailHref+'?subject='+encodeURIComponent('Portfolio inquiry from '+name)+'&body='+encodeURIComponent(body);});
 // Simulated terminal: allowlisted commands and text-only output; no evaluation or backend.
 const d=$('#terminal-dialog'),out=$('#terminal-output'),input=$('#terminal-input');
 const commands={
 help:['Commands: about, projects, skills, research, education, certifications, contact, resume, github, clear, exit.'],
 about:['Abhishek Hegde — CS (Data Science) engineering student in Bengaluru. Building projects in ML and software security.',['About me','#about']],
 projects:['QuantForge Pro, CampusOps, FraudShield AI NEXUS and the ESP32 Structural Durability Alerting System. Explore the project section for details.',['FraudShield case study','fraudshield.html'],['Project showcase','#projects']],
 skills:['Python, Java, C, C++, JavaScript, SQL, React, FastAPI, MongoDB, MySQL, SQLite, XGBoost, scikit-learn, SHAP and Git.',['Technology stack','#skills']],
 research:['Ongoing exploration of AI and 6G RAN for human-wildlife conflict.',['Research','#research']],
 education:['RNS Institute of Technology — Computer Science (Data Science), expected graduation 2028.',['Education','#education']],
 contact:['Connect with me by email or LinkedIn.',['Contact section','#contact'],['Email',emailHref]],
 resume:[config.resumePath?'Download the provided CV.':'A CV has not yet been uploaded. You can request it by email.',['CV',resume.getAttribute('href')]],
 github:['Explore public source code and repositories.',['GitHub','https://github.com/Abhi-H06']],
 whoami:['visitor@obsidian — you are exploring Abhishek’s portfolio.']
 };
 function append(text,cls=''){const p=document.createElement('p');p.className=cls;p.textContent=text;out.append(p);}
 function boot(){out.replaceChildren();append('OBSIDIAN X / PORTFOLIO SHELL','terminal-accent');append('Type help for available commands. No system commands are executed.');}
 function open(){if(document.querySelector('dialog[open]'))return;d.showModal();if(!out.children.length)boot();input.focus();}
 function run(raw){const key=raw.trim().toLowerCase();if(!key)return;if(key==='exit'){d.close();return;}if(key==='clear'){boot();return;}append('visitor@obsidian:~$ '+raw,'terminal-accent');if(!Object.hasOwn(commands,key)){append('Unknown command. Type help.');}else{const [message,...links]=commands[key];append(message);for(const [label,href] of links){const a=document.createElement('a');a.href=href;a.textContent=label+' ↗';a.onclick=()=>{if(href.startsWith('#'))d.close()};out.append(a);}}while(out.children.length>90)out.firstElementChild.remove();out.scrollTop=out.scrollHeight;}
 $$('[data-terminal-open]').forEach(b=>b.addEventListener('click',open));$$('[data-terminal-command]').forEach(b=>b.addEventListener('click',()=>{run(b.dataset.terminalCommand);input.focus()}));$('#terminal-form').addEventListener('submit',e=>{e.preventDefault();run(input.value);input.value='';});
})();
