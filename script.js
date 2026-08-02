// ==================== DETECT TOUCH DEVICE ====================
const isTouchDevice = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

// ==================== PARTICLE NETWORK ====================
const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let mouse = { x: null, y: null, radius: 150 };

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

class Particle {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.vx = (Math.random() - 0.5) * 0.5;
    this.vy = (Math.random() - 0.5) * 0.5;
    this.size = Math.random() * 2 + 1;
    this.baseX = this.x;
    this.baseY = this.y;
    this.density = (Math.random() * 30) + 1;
  }
  update() {
    let dx = mouse.x - this.x;
    let dy = mouse.y - this.y;
    let distance = Math.sqrt(dx*dx + dy*dy);
    if (distance < mouse.radius && mouse.x !== null) {
      let forceDirectionX = dx / distance;
      let forceDirectionY = dy / distance;
      let force = (mouse.radius - distance) / mouse.radius;
      this.x -= forceDirectionX * force * this.density;
      this.y -= forceDirectionY * force * this.density;
    } else {
      if (this.x !== this.baseX) { let ddx = this.x - this.baseX; this.x -= ddx / 20; }
      if (this.y !== this.baseY) { let ddy = this.y - this.baseY; this.y -= ddy / 20; }
    }
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
    if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = document.body.classList.contains('dark-mode') ? 'rgba(96,165,250,0.4)' : 'rgba(30,58,95,0.35)';
    ctx.fill();
  }
}

function initParticles() {
  particles = [];
  let count = Math.min((canvas.width * canvas.height) / 9000, 120);
  for (let i = 0; i < count; i++) particles.push(new Particle());
}
initParticles();

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < particles.length; i++) {
    particles[i].update();
    particles[i].draw();
    for (let j = i; j < particles.length; j++) {
      let dx = particles[i].x - particles[j].x;
      let dy = particles[i].y - particles[j].y;
      let distance = Math.sqrt(dx*dx + dy*dy);
      if (distance < 120) {
        ctx.beginPath();
        ctx.strokeStyle = document.body.classList.contains('dark-mode')
          ? `rgba(96,165,250,${0.12 - distance/1000})`
          : `rgba(30,58,95,${0.12 - distance/1000})`;
        ctx.lineWidth = 1;
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.stroke();
      }
    }
  }
  requestAnimationFrame(animateParticles);
}
animateParticles();

// ==================== MOUSE & TOUCH FOR PARTICLES ====================
function updateMouse(x, y) {
  mouse.x = x;
  mouse.y = y;
}
document.addEventListener('mousemove', e => updateMouse(e.clientX, e.clientY));
document.addEventListener('touchmove', e => {
  if (e.touches.length > 0) updateMouse(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: true });
document.addEventListener('touchend', () => { mouse.x = null; mouse.y = null; });

// ==================== CUSTOM CURSOR (Desktop only) ====================
const cursor = document.getElementById('cursor');
const trails = [document.getElementById('trail1'), document.getElementById('trail2'), document.getElementById('trail3')];
let cursorX = 0, cursorY = 0;
let trailPositions = trails.map(() => ({ x: 0, y: 0 }));

if (!isTouchDevice) {
  document.addEventListener('mousemove', e => { cursorX = e.clientX; cursorY = e.clientY; });
  function animateCursor() {
    cursor.style.left = cursorX - 7 + 'px';
    cursor.style.top = cursorY - 7 + 'px';
    trails.forEach((trail, i) => {
      trailPositions[i].x += (cursorX - trailPositions[i].x) * (0.25 - i * 0.06);
      trailPositions[i].y += (cursorY - trailPositions[i].y) * (0.25 - i * 0.06);
      trail.style.left = trailPositions[i].x - 4 + 'px';
      trail.style.top = trailPositions[i].y - 4 + 'px';
    });
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  const interactiveElements = document.querySelectorAll('a, button, .portfolio-item, .service-card, input, textarea, .badge');
  interactiveElements.forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
  });
}

// ==================== MAGNETIC BUTTONS ====================
const magneticElements = document.querySelectorAll('.magnetic');
function handleMagnetic(e, el) {
  const rect = el.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  const x = clientX - rect.left - rect.width / 2;
  const y = clientY - rect.top - rect.height / 2;
  el.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
}
magneticElements.forEach(el => {
  el.addEventListener('mousemove', e => handleMagnetic(e, el));
  el.addEventListener('touchmove', e => handleMagnetic(e, el), { passive: true });
  el.addEventListener('mouseleave', () => { el.style.transform = 'translate(0,0)'; });
  el.addEventListener('touchend', () => { el.style.transform = 'translate(0,0)'; });
});

// ==================== 3D TILT CARDS ====================
const tiltCards = document.querySelectorAll('.tilt-card');
function handleTilt(e, card) {
  const rect = card.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  const centerX = rect.width / 2;
  const centerY = rect.height / 2;
  const rotateX = (y - centerY) / 10;
  const rotateY = (centerX - x) / 10;
  card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px) scale(1.02)`;
}
tiltCards.forEach(card => {
  card.addEventListener('mousemove', e => handleTilt(e, card));
  card.addEventListener('touchmove', e => handleTilt(e, card), { passive: true });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0) scale(1)';
  });
  card.addEventListener('touchend', () => {
    card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0) scale(1)';
  });
});

// ==================== HERO IMAGE PARALLAX ====================
const heroImg = document.getElementById('hero-img');
function handleParallax(x, y) {
  const px = (window.innerWidth / 2 - x) / 25;
  const py = (window.innerHeight / 2 - y) / 25;
  if (heroImg) heroImg.style.transform = `translateX(${px}px) translateY(${py}px)`;
}
document.addEventListener('mousemove', e => handleParallax(e.pageX, e.pageY));
document.addEventListener('touchmove', e => {
  if (e.touches.length > 0) handleParallax(e.touches[0].pageX, e.touches[0].pageY);
}, { passive: true });

// ==================== SPOTLIGHT EFFECT ====================
const spotlightSection = document.querySelector('.spotlight-section');
function updateSpotlight(x, y) {
  if (spotlightSection) {
    spotlightSection.style.setProperty('--spotlight-x', x + 'px');
    spotlightSection.style.setProperty('--spotlight-y', y + 'px');
  }
}
document.addEventListener('mousemove', e => updateSpotlight(e.clientX, e.clientY));
document.addEventListener('touchmove', e => {
  if (e.touches.length > 0) updateSpotlight(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: true });

// ==================== MOBILE MENU ====================
const menuIcon = document.getElementById('menu-icon');
const navlist = document.getElementById('navlist');
menuIcon.addEventListener('click', () => {
  navlist.classList.toggle('active');
  menuIcon.classList.toggle('bx-x');
  menuIcon.classList.toggle('bx-menu');
});
document.querySelectorAll('.navlist a').forEach(link => {
  link.addEventListener('click', () => {
    navlist.classList.remove('active');
    menuIcon.classList.add('bx-menu');
    menuIcon.classList.remove('bx-x');
  });
});

// ==================== ACTIVE NAV ON SCROLL ====================
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.navlist a');
const header = document.getElementById('header');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    if (scrollY >= sectionTop - 200) current = section.getAttribute('id');
  });
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href').slice(1) === current) link.classList.add('active');
  });
  header.classList.toggle('scrolled', scrollY > 50);

  // Progress bar
  const scrolled = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
  document.querySelector('.progress-bar').style.width = scrolled + '%';
});

// ==================== TYPING EFFECT ====================
const words = ['Data Engineering', 'ETL Pipelines', 'Cloud Analytics', 'Big Data Solutions'];
let wordIndex = 0, charIndex = 0, isDeleting = false;
const typeElement = document.getElementById('type-text');
function typeEffect() {
  const currentWord = words[wordIndex];
  if (isDeleting) {
    typeElement.textContent = currentWord.substring(0, charIndex - 1);
    charIndex--;
  } else {
    typeElement.textContent = currentWord.substring(0, charIndex + 1);
    charIndex++;
  }
  let typeSpeed = isDeleting ? 40 : 80;
  if (!isDeleting && charIndex === currentWord.length) { typeSpeed = 2000; isDeleting = true; }
  else if (isDeleting && charIndex === 0) { isDeleting = false; wordIndex = (wordIndex + 1) % words.length; typeSpeed = 500; }
  setTimeout(typeEffect, typeSpeed);
}
typeEffect();

// ==================== SCROLL ANIMATIONS ====================
const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible', 'in-view');
      const skillBars = entry.target.querySelectorAll('.skill-progress');
      skillBars.forEach(bar => { bar.style.width = bar.getAttribute('data-width'); });
    }
  });
}, observerOptions);

document.querySelectorAll('.section-title, .about-img, .about-content, .service-card, .skill-item, .portfolio-item, .contact-info, .contact-form, .timeline-item, section').forEach(el => {
  observer.observe(el);
});

// ==================== REVEAL TEXT ====================
document.querySelectorAll('.reveal-text').forEach(el => {
  const text = el.textContent;
  el.innerHTML = text.split('').map((char, i) =>
    `<span style="transition-delay:${i * 0.04}s">${char === ' ' ? '&nbsp;' : char}</span>`
  ).join('');
  new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }).observe(el);
});

// ==================== COUNTER ANIMATION ====================
const counters = document.querySelectorAll('.counter');
function countUp(counter) {
  const target = +counter.getAttribute('data-target');
  const count = +counter.innerText.replace('+', '');
  const inc = target / 80;
  if (count < target) {
    counter.innerText = Math.ceil(count + inc);
    setTimeout(() => countUp(counter), 25);
  } else {
    counter.innerText = target + '+';
  }
}
new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.counter').forEach(c => countUp(c));
      observer.unobserve(entry.target);
    }
  });
}).observe(document.querySelector('.stats-row'));

// ==================== DARK MODE TOGGLE ====================
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = themeToggle.querySelector('i');
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  themeIcon.classList.toggle('bx-moon');
  themeIcon.classList.toggle('bx-sun');
  localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
});
if (localStorage.getItem('theme') === 'dark') {
  document.body.classList.add('dark-mode');
  themeIcon.classList.replace('bx-moon', 'bx-sun');
}

// ==================== AUDIO TOGGLE ====================
const audioBtn = document.getElementById('audio-btn');
const bgMusic = document.getElementById('bg-music');
let isPlaying = false;
audioBtn.addEventListener('click', () => {
  if (isPlaying) { bgMusic.pause(); audioBtn.innerHTML = '<i class="bx bx-music"></i>'; }
  else { bgMusic.play().catch(() => {}); audioBtn.innerHTML = '<i class="bx bx-pause"></i>'; }
  isPlaying = !isPlaying;
});

// ==================== QUOTE ROTATOR ====================
const quotes = [
  { text: "The best way to predict the future is to create it.", author: "Peter Drucker" },
  { text: "Data is the new oil. It is valuable, but if unrefined it cannot really be used.", author: "Clive Humby" },
  { text: "Without data, you are just another person with an opinion.", author: "W. Edwards Deming" },
  { text: "In God we trust. All others must bring data.", author: "W. Edwards Deming" }
];
let quoteIndex = 0;
const quoteText = document.getElementById('quote-text');
const quoteAuthor = document.getElementById('quote-author');

function rotateQuote() {
  quoteText.style.opacity = 0;
  setTimeout(() => {
    quoteText.textContent = `"${quotes[quoteIndex].text}"`;
    quoteAuthor.textContent = `- ${quotes[quoteIndex].author}`;
    quoteText.style.opacity = 1;
    quoteIndex = (quoteIndex + 1) % quotes.length;
  }, 500);
}
setInterval(rotateQuote, 6000);

// ==================== 3D GLOBE ====================
const globeCanvas = document.getElementById('globe-canvas');
if (globeCanvas) {
  const gCtx = globeCanvas.getContext('2d');
  let globeRotation = 0;
  function drawGlobe() {
    gCtx.clearRect(0, 0, 320, 320);
    const cx = 160, cy = 160, r = 120;
    gCtx.beginPath();
    gCtx.arc(cx, cy, r, 0, Math.PI * 2);
    gCtx.fillStyle = document.body.classList.contains('dark-mode') ? '#1e293b' : '#1e3a5f';
    gCtx.fill();
    gCtx.strokeStyle = document.body.classList.contains('dark-mode') ? 'rgba(96,165,250,0.15)' : 'rgba(255,255,255,0.1)';
    gCtx.lineWidth = 1;
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2 + globeRotation;
      gCtx.beginPath();
      gCtx.ellipse(cx, cy, r * Math.abs(Math.cos(angle)), r, 0, 0, Math.PI * 2);
      gCtx.stroke();
    }
    for (let i = -3; i <= 3; i++) {
      const y = cy + (i / 3) * r * 0.8;
      const rx = Math.sqrt(r*r - (y-cy)*(y-cy));
      if (rx > 0) {
        gCtx.beginPath();
        gCtx.ellipse(cx, y, rx, rx * 0.3, 0, 0, Math.PI * 2);
        gCtx.stroke();
      }
    }
    // Location dot - Tamil Nadu, India
    gCtx.beginPath();
    gCtx.arc(cx + 35, cy - 25, 5, 0, Math.PI * 2);
    gCtx.fillStyle = '#dc2626';
    gCtx.fill();
    gCtx.beginPath();
    gCtx.arc(cx + 35, cy - 25, 10, 0, Math.PI * 2);
    gCtx.strokeStyle = 'rgba(220,38,38,0.4)';
    gCtx.lineWidth = 2;
    gCtx.stroke();
    globeRotation += 0.008;
    requestAnimationFrame(drawGlobe);
  }
  drawGlobe();
}

// ==================== CHAT WIDGET ====================
const chatWidget = document.getElementById('chat-widget');
const chatToggle = document.getElementById('chat-toggle');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');

chatToggle.addEventListener('click', () => {
  chatWidget.classList.toggle('active');
});

function addMessage(text, isUser) {
  const msg = document.createElement('div');
  msg.className = `chat-msg ${isUser ? 'user' : 'bot'}`;
  msg.textContent = text;
  chatMessages.appendChild(msg);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function handleChat() {
  const text = chatInput.value.trim();
  if (!text) return;
  addMessage(text, true);
  chatInput.value = '';
  setTimeout(() => {
    const replies = [
      "Thanks for reaching out! I will get back to you soon.",
      "I am currently open to Data Engineer opportunities!",
      "Would you like to discuss a data pipeline project?",
      "Feel free to email me at yogacivil1012@gmail.com"
    ];
    addMessage(replies[Math.floor(Math.random() * replies.length)], false);
  }, 1000);
}

chatSend.addEventListener('click', handleChat);
chatInput.addEventListener('keypress', e => { if (e.key === 'Enter') handleChat(); });

// ==================== PORTFOLIO TOUCH SUPPORT ====================
document.querySelectorAll('.portfolio-item').forEach(item => {
  item.addEventListener('touchstart', () => item.classList.add('touched'), { passive: true });
  item.addEventListener('touchend', () => setTimeout(() => item.classList.remove('touched'), 1500), { passive: true });
});

// ==================== MATRIX RAIN ====================
const matrixCanvas = document.createElement('canvas');
matrixCanvas.id = 'matrix-canvas';
document.querySelector('.experience')?.appendChild(matrixCanvas);
if (matrixCanvas.parentElement) {
  const mCtx = matrixCanvas.getContext('2d');
  matrixCanvas.width = matrixCanvas.parentElement.offsetWidth;
  matrixCanvas.height = matrixCanvas.parentElement.offsetHeight;
  const matrixChars = '01';
  const matrixDrops = [];
  const matrixColumns = Math.floor(matrixCanvas.width / 14);
  for (let i = 0; i < matrixColumns; i++) matrixDrops[i] = Math.random() * -100;

  function drawMatrix() {
    mCtx.fillStyle = document.body.classList.contains('dark-mode')
      ? 'rgba(15,23,42,0.05)' : 'rgba(232,240,254,0.05)';
    mCtx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
    mCtx.fillStyle = document.body.classList.contains('dark-mode') ? '#60a5fa' : '#1e3a5f';
    mCtx.font = '12px monospace';
    for (let i = 0; i < matrixDrops.length; i++) {
      const text = matrixChars[Math.floor(Math.random() * matrixChars.length)];
      mCtx.fillText(text, i * 14, matrixDrops[i] * 14);
      if (matrixDrops[i] * 14 > matrixCanvas.height && Math.random() > 0.975) matrixDrops[i] = 0;
      matrixDrops[i]++;
    }
    requestAnimationFrame(drawMatrix);
  }
  drawMatrix();
}

// ==================== SMOOTH SCROLL ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

console.log('Yogaraj T Portfolio loaded with all 20+ interactive features!');
