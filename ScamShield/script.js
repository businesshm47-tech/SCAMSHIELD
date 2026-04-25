// Navbar scroll effect
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// Mobile menu
const hamburger = document.querySelector('.hamburger');
const mobileMenu = document.querySelector('.mobile-menu');
const mobileClose = document.querySelector('.mobile-close');
hamburger.addEventListener('click', () => mobileMenu.classList.add('active'));
mobileClose.addEventListener('click', () => mobileMenu.classList.remove('active'));
document.querySelectorAll('.mobile-menu a').forEach(a => {
  a.addEventListener('click', () => mobileMenu.classList.remove('active'));
});

// Scanner logic
const scanInput = document.getElementById('scanInput');
const scanBtn = document.getElementById('scanBtn');
const scanLoader = document.getElementById('scanLoader');
const scanResult = document.getElementById('scanResult');

const dangerousPatterns = [
  "bank", "otp", "password", "account", "verify", "urgent",
  "kyc", "suspended", "login", "upi", "card", "pin", "cvv",
  "blocked", "update your account"
];

const suspiciousPatterns = [
  "free", "win", "offer", "click", "prize", "reward",
  "lottery", "cashback", "bonus", "deal", "limited time"
];

const shortLinks = ["bit.ly", "tinyurl", "t.co", "shorturl", "cutt.ly"];
const badDomains = [".xyz", ".ru", ".tk", ".ml"];

function analyzeInput(text) {
  const lower = text.toLowerCase();
  let score = 0;
  let reasons = [];

  // Check dangerous patterns
  for (const p of dangerousPatterns) {
    if (lower.includes(p)) { score += 30; reasons.push(`Contains dangerous keyword: "${p}"`); }
  }
  // Check suspicious keywords
  for (const p of suspiciousPatterns) {
    if (lower.includes(p)) { score += 10; reasons.push(`Contains suspicious keyword: "${p}"`); }
  }
  // Check short links
  for (const sl of shortLinks) {
    if (lower.includes(sl)) { score += 40; reasons.push(`Uses a URL shortener: "${sl}"`); }
  }
  // Check bad domains
  for (const bd of badDomains) {
    if (lower.includes(bd)) { score += 40; reasons.push(`Suspicious domain extension detected: "${bd}"`); }
  }
  
  // Check for excessive special characters
  if ((text.match(/[!@#$%^&*]/g) || []).length > 3) { score += 15; reasons.push('Excessive special characters'); }
  // Check for IP-based URLs
  if (/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/.test(text)) { score += 25; reasons.push('IP-based URL detected'); }
  // Check for misspelled domains
  if (/paypa[l1]|g[o0]{2}gle|amaz[o0]n|faceb[o0]{2}k|micr[o0]soft/i.test(text)) { score += 35; reasons.push('Possible domain impersonation'); }
  // HTTPS bonus
  if (lower.startsWith('https://') && score < 30) { score = Math.max(0, score - 10); }
  // HTTP penalty
  if (lower.startsWith('http://')) { score += 10; reasons.push('Unencrypted HTTP connection'); }

  score = Math.min(score, 100);

  if (reasons.length === 0) {
    reasons.push('No known threat patterns detected');
    reasons.push('URL structure appears standard');
  }

  if (score >= 60) return { level: 'dangerous', confidence: 75 + Math.floor(Math.random() * 20), title: '⚠ Dangerous — High Risk Detected', reasons };
  if (score >= 25) return { level: 'suspicious', confidence: 55 + Math.floor(Math.random() * 25), title: '⚡ Suspicious — Proceed with Caution', reasons };
  return { level: 'safe', confidence: 80 + Math.floor(Math.random() * 18), title: '✅ Safe — No Threats Detected', reasons };
}

async function runScan() {
  const text = scanInput.value.trim();
  if (!text) { scanInput.style.borderColor = '#ef4444'; setTimeout(() => scanInput.style.borderColor = '', 1500); return; }

  scanResult.className = 'scan-result';
  scanResult.style.display = 'none';
  scanLoader.classList.add('active');
  scanLoader.style.display = 'block';

  try {
    const response = await fetch('http://127.0.0.1:5000/scan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: text })
    });
    
    if (!response.ok) throw new Error('Server error');
    const data = await response.json();
    
    scanLoader.classList.remove('active');
    scanLoader.style.display = 'none';

    // Map backend status to frontend level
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

    document.getElementById('resultIcon').textContent = icon;
    document.getElementById('resultTitle').textContent = title;
    
    // Display reasons and recommendation
    let detailsText = data.reasons.slice(0, 3).join(' • ');
    if(data.recommendation) {
        detailsText += '<br><br><strong>Recommendation:</strong> ' + data.recommendation;
    }
    document.getElementById('resultDetails').innerHTML = detailsText;
    document.getElementById('confidenceScore').textContent = data.confidence + '%';

    const fill = document.getElementById('confidenceFill');
    fill.style.width = '0%';
    scanResult.className = 'scan-result active ' + level;
    scanResult.style.display = 'block'; 
    requestAnimationFrame(() => { fill.style.width = data.confidence + '%'; });
  } catch (error) {
    console.error('Scan error:', error);
    scanLoader.classList.remove('active');
    scanLoader.style.display = 'none';
    alert('Error connecting to scanner API. Is the backend running?');
  }
}

scanBtn.addEventListener('click', runScan);
scanInput.addEventListener('keypress', e => { if (e.key === 'Enter') runScan(); });

// Also hook up hero scanner
const heroScanInput = document.getElementById('heroScanInput');
const heroScanBtn = document.getElementById('heroScanBtn');
const heroScanLoader = document.getElementById('heroScanLoader');
const heroScanResult = document.getElementById('heroScanResult');

if (heroScanBtn) {
  heroScanBtn.addEventListener('click', () => {
    const text = heroScanInput.value.trim();
    if (!text) { 
      heroScanInput.style.borderColor = '#ef4444'; 
      setTimeout(() => heroScanInput.style.borderColor = '', 1500); 
      return; 
    }

    if (heroScanResult) {
      heroScanResult.className = 'scan-result';
      heroScanResult.style.display = 'none';
      heroScanLoader.style.display = 'block';
      heroScanLoader.classList.add('active');

      fetch('http://127.0.0.1:5000/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text })
      })
      .then(res => {
        if (!res.ok) throw new Error('Server error');
        return res.json();
      })
      .then(data => {
        heroScanLoader.style.display = 'none';
        heroScanLoader.classList.remove('active');
        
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

        document.getElementById('heroResultIcon').textContent = icon;
        document.getElementById('heroResultTitle').textContent = title;
        
        let detailsText = data.reasons.slice(0, 3).join(' • ');
        if(data.recommendation) {
            detailsText += '<br><br><strong>Recommendation:</strong> ' + data.recommendation;
        }
        document.getElementById('heroResultDetails').innerHTML = detailsText;
        document.getElementById('heroConfidenceScore').textContent = data.confidence + '%';

        const fill = document.getElementById('heroConfidenceFill');
        fill.style.width = '0%';
        heroScanResult.className = 'scan-result active ' + level;
        heroScanResult.style.display = 'block';
        requestAnimationFrame(() => { fill.style.width = data.confidence + '%'; });
      })
      .catch(error => {
        console.error('Scan error:', error);
        heroScanLoader.classList.remove('active');
        heroScanLoader.style.display = 'none';
        alert('Error connecting to scanner API. Is the backend running?');
      });
    }
  });
  heroScanInput.addEventListener('keypress', e => {
    if (e.key === 'Enter') heroScanBtn.click();
  });
}

// Scroll reveal
const revealEls = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); } });
}, { threshold: 0.15 });
revealEls.forEach(el => observer.observe(el));

// Animate stats
const statNums = document.querySelectorAll('.stat-num');
const statObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = el.getAttribute('data-count');
      const suffix = el.getAttribute('data-suffix') || '';
      let current = 0;
      const increment = Math.ceil(parseInt(target) / 60);
      const timer = setInterval(() => {
        current += increment;
        if (current >= parseInt(target)) { current = parseInt(target); clearInterval(timer); }
        el.textContent = current.toLocaleString() + suffix;
      }, 25);
      statObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });
statNums.forEach(el => statObserver.observe(el));

// Scanner Helpers
function copyResult(type) {
    const title = document.getElementById(type === 'hero' ? 'heroResultTitle' : 'resultTitle').textContent;
    const details = document.getElementById(type === 'hero' ? 'heroResultDetails' : 'resultDetails').innerText;
    const score = document.getElementById(type === 'hero' ? 'heroConfidenceScore' : 'confidenceScore').textContent;
    
    const text = `ScamShield Analysis:\nStatus: ${title}\nAI Confidence: ${score}\nDetails: ${details}`;
    navigator.clipboard.writeText(text).then(() => {
        alert('Analysis result copied to clipboard!');
    });
}

function clearScanner(type) {
    if (type === 'hero') {
        const heroScanInput = document.getElementById('heroScanInput');
        const heroScanResult = document.getElementById('heroScanResult');
        heroScanInput.value = '';
        heroScanResult.style.display = 'none';
        heroScanResult.classList.remove('active');
        heroScanInput.focus();
    } else {
        const scanInput = document.getElementById('scanInput');
        const scanResult = document.getElementById('scanResult');
        scanInput.value = '';
        scanResult.style.display = 'none';
        scanResult.classList.remove('active');
        scanInput.focus();
    }
}
