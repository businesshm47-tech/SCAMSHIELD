// Navbar scroll
const navbar=document.querySelector('.navbar');
window.addEventListener('scroll',()=>navbar.classList.toggle('scrolled',window.scrollY>50));

// Mobile menu
const hamburger=document.querySelector('.hamburger');
const mobileMenu=document.querySelector('.mobile-menu');
const mobileClose=document.querySelector('.mobile-close');
hamburger.addEventListener('click',()=>mobileMenu.classList.add('active'));
mobileClose.addEventListener('click',()=>mobileMenu.classList.remove('active'));
document.querySelectorAll('.mobile-menu a').forEach(a=>a.addEventListener('click',()=>mobileMenu.classList.remove('active')));

// Demo scanner
const demoInput=document.getElementById('demoInput');
const demoBtn=document.getElementById('demoBtn');
const demoLoader=document.getElementById('demoLoader');
const demoResult=document.getElementById('demoResult');

function analyze(text){
  const t=text.toLowerCase();
  const dangerous = [
    "bank", "otp", "password", "account", "verify", "urgent",
    "kyc", "suspended", "login", "upi", "card", "pin", "cvv",
    "blocked", "update your account"
  ];
  const suspicious = [
    "free", "win", "offer", "click", "prize", "reward",
    "lottery", "cashback", "bonus", "deal", "limited time"
  ];
  const shortLinks = ["bit.ly", "tinyurl", "t.co", "shorturl", "cutt.ly"];
  const badDomains = [".xyz", ".ru", ".tk", ".ml"];

  let score=0,reasons=[],level='safe';

  for(const w of dangerous){if(t.includes(w)){score+=30;reasons.push(`Dangerous keyword: "${w}"`)}}
  for(const w of suspicious){if(t.includes(w)){score+=12;reasons.push(`Suspicious keyword: "${w}"`)}}
  for(const sl of shortLinks){if(t.includes(sl)){score+=40;reasons.push(`URL shortener: "${sl}"`)}}
  for(const bd of badDomains){if(t.includes(bd)){score+=40;reasons.push(`Suspicious domain: "${bd}"`)}}

  if(/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/.test(t)){score+=20;reasons.push('IP-based URL detected')}
  if(t.startsWith('http://')){score+=10;reasons.push('Unencrypted HTTP')}
  if((t.match(/[!@#$%^&*]/g)||[]).length>3){score+=10;reasons.push('Excessive special characters')}
  score=Math.min(score,100);
  if(!reasons.length){reasons.push('No threat patterns detected');reasons.push('Content appears standard')}
  if(score>=50)level='dangerous';
  else if(score>=20)level='suspicious';
  const conf=level==='dangerous'?75+Math.floor(Math.random()*20):level==='suspicious'?55+Math.floor(Math.random()*25):80+Math.floor(Math.random()*18);
  const titles={safe:'✅ Safe — No Threats Detected',suspicious:'⚡ Suspicious — Proceed with Caution',dangerous:'⚠ Dangerous — High Risk Detected'};
  return{level,confidence:conf,title:titles[level],reasons};
}

async function runDemo() {
  const text = demoInput.value.trim();
  if (!text) { 
    demoInput.style.borderColor = '#ef4444'; 
    setTimeout(() => demoInput.style.borderColor = '', 1500); 
    return; 
  }
  
  demoResult.className = 'demo-result';
  demoResult.style.display = 'none';
  demoLoader.classList.add('active');
  
  try {
    const response = await fetch('http://127.0.0.1:5000/scan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: text })
    });
    
    if (!response.ok) throw new Error('Server error');
    const data = await response.json();
    
    demoLoader.classList.remove('active');

    let level = 'safe';
    let title = '✅ Safe — No Threats Detected';
    let icon = '✓';
    
    if (data.status === 'Dangerous') {
        level = 'dangerous';
        title = '⚠ Dangerous — High Risk Detected';
        icon = '✕';
    } else if (data.status === 'Suspicious') {
        level = 'suspicious';
        title = '⚡ Suspicious — Proceed with Caution';
        icon = '!';
    }

    document.getElementById('drIcon').textContent = icon;
    document.getElementById('drTitle').textContent = title;
    document.getElementById('drDetails').textContent = data.reasons.slice(0, 3).join(' • ');
    document.getElementById('drScore').textContent = data.confidence + '%';
    
    const fill = document.getElementById('drFill');
    fill.style.width = '0%';
    demoResult.className = 'demo-result show ' + level;
    demoResult.style.display = 'block';
    requestAnimationFrame(() => fill.style.width = data.confidence + '%');
    
  } catch (error) {
    console.error('Scan error:', error);
    demoLoader.classList.remove('active');
    alert('Error connecting to scanner API. Is the backend running?');
  }
}

demoBtn.addEventListener('click',runDemo);
demoInput.addEventListener('keypress',e=>{if(e.key==='Enter')runDemo()});

// Scroll reveal
const revealEls=document.querySelectorAll('.reveal');
const observer=new IntersectionObserver(entries=>{
  entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')});
},{threshold:.15});
revealEls.forEach(el=>observer.observe(el));
