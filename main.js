document.addEventListener('DOMContentLoaded', () => {
  // 1. Мобильді мәзір
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      hamburger.textContent = navLinks.classList.contains('open') ? '✕' : '☰';
    });
    document.addEventListener('click', (e) => {
      if (!navLinks.contains(e.target) && e.target !== hamburger && navLinks.classList.contains('open')) {
        navLinks.classList.remove('open');
        hamburger.textContent = '☰';
      }
    });
  }

  // 2. Белсенді сілтеме
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    if (link.getAttribute('href') === currentPage) link.classList.add('active');
  });

  // 3. Scroll анимация
  const faders = document.querySelectorAll('.fade-in, .animate-stagger');
  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); fadeObserver.unobserve(entry.target); }
    });
  }, { threshold: 0.12 });
  faders.forEach(el => fadeObserver.observe(el));

  // 4. Stagger delay
  document.querySelectorAll('.animate-stagger, .card, .feature-card, .stat-card').forEach((el, i) => {
    if (!el.dataset.delay) el.setAttribute('data-delay', (i % 4) + 1);
  });

  // 5. Typing эффект
  const typingEl = document.querySelector('.typing-text');
  if (typingEl) {
    const text = typingEl.textContent; typingEl.textContent = ''; typingEl.classList.add('typing-effect');
    let i = 0; const type = () => { if (i < text.length) { typingEl.textContent += text.charAt(i); i++; setTimeout(type, 40); } };
    setTimeout(type, 500);
  }

  // 6. Сандар анимациясы
  document.querySelectorAll('.count-up').forEach(el => {
    const target = parseInt(el.textContent.replace(/\D/g, ''));
    const suffix = el.textContent.replace(/\d/g, '');
    if (!target) return;
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        let cur = 0; const step = Math.ceil(target / 40);
        const timer = setInterval(() => { cur += step; if (cur >= target) { cur = target; clearInterval(timer); } el.textContent = cur + suffix; }, 25);
        obs.unobserve(el);
      }
    }, { threshold: 0.5 });
    obs.observe(el);
  });

  // 7. Сурет ашылуы
  document.querySelectorAll('.card-img').forEach(img => {
    const obs = new IntersectionObserver(entries => { if (entries[0].isIntersecting) { img.classList.add('revealed'); obs.unobserve(img); } }, { threshold: 0.2 });
    obs.observe(img);
  });

  // 8. Filter батырмалары
  const filterBtns = document.querySelectorAll('.filter-btn');
  if (filterBtns.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const cat = btn.dataset.category;
        document.querySelectorAll('#tourGrid .card').forEach(card => {
          card.classList.remove('filtering-in', 'active-filter');
          if (cat === 'all' || card.dataset.category === cat) {
            card.style.display = 'block';
            setTimeout(() => card.classList.add('filtering-in', 'active-filter'), 10);
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // 🔍 9. ІЗДЕУ ЖҮЙЕСІ (ЖАҢА)
  const searchForm = document.getElementById('searchForm');
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const query = document.getElementById('searchQuery').value.trim();
      const btn = searchForm.querySelector('.search-btn');
      btn.classList.add('loading');
      
      setTimeout(() => {
        const params = new URLSearchParams();
        if (query) params.set('q', query.toLowerCase());
        window.location.href = `services.html?${params.toString()}`;
      }, 500);
    });
  }

  // 🔍 URL параметрі бойынша сүзу (services.html жүктелгенде)
  const tourGrid = document.getElementById('tourGrid');
  if (tourGrid) {
    const params = new URLSearchParams(window.location.search);
    const query = params.get('q');

    if (query) {
      const cards = tourGrid.querySelectorAll('.card');
      let matchCount = 0;
      
      cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        if (text.includes(query)) {
          card.style.display = 'block';
          card.classList.add('active-filter', 'filtering-in');
          matchCount++;
        } else {
          card.style.display = 'none';
        }
      });

      // Нәтиже хабарламасын көрсету
      const badge = document.createElement('div');
      badge.className = 'search-result-badge';
      
      if (matchCount > 0) {
        badge.innerHTML = `🔍 "<strong>${query}</strong>" бойынша <strong>${matchCount} тур</strong> табылды`;
      } else {
        badge.innerHTML = `😔 "<strong>${query}</strong>" бойынша нәтиже табылмады. Басқа сөзбен іздеп көріңіз.`;
        tourGrid.innerHTML += `
          <div class="no-results">
            <h3>Өкінішке орай, турлар табылмады</h3>
            <p>Сіз іздеген бағыт қазірше қолжетімді емес немесе сөзді дұрыс жазып көріңіз.</p>
            <a href="services.html" class="btn btn-outline" style="margin-top:16px;">🌍 Барлық турларды көру</a>
          </div>`;
      }

      const filters = document.querySelector('.filters');
      if (filters) {
        const existing = document.querySelector('.search-result-badge');
        if (existing) existing.remove();
        filters.parentNode.insertBefore(badge, filters.nextSibling);
      }
    }
  }

  // 10. Форма жіберу (демо)
  document.querySelectorAll('form:not(#searchForm)').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const orig = btn.textContent; btn.textContent = 'Өңделуде...'; btn.disabled = true;
      setTimeout(() => { alert('Сұранысыңыз қабылданды! Менеджер 15 мин ішінде хабарласады.'); form.reset(); btn.textContent = orig; btn.disabled = false; }, 1200);
    });
  });

  // 11. "Брондау" батырмасы
  document.querySelectorAll('.book-now').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const name = e.target.closest('.card').querySelector('h3').textContent;
      if (confirm(`"${name}" турын брондағыңыз келе ме?`)) window.location.href = 'contact.html';
    });
  });

  // 12. Жоғарыға көтеру & Header скролл
  const backToTop = document.createElement('button');
  backToTop.className = 'back-to-top'; backToTop.innerHTML = '↑';
  document.body.appendChild(backToTop);
  window.addEventListener('scroll', () => {
    window.scrollY > 400 ? backToTop.classList.add('show') : backToTop.classList.remove('show');
    window.scrollY > 60 ? document.querySelector('header').classList.add('scrolled') : document.querySelector('header').classList.remove('scrolled');
  });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // 13. Loading экран
  const loader = document.createElement('div');
  loader.className = 'page-loader'; loader.innerHTML = '<div class="loader-spinner"></div>';
  document.body.appendChild(loader);
  window.addEventListener('load', () => { setTimeout(() => { loader.style.opacity = '0'; setTimeout(() => loader.remove(), 500); }, 400); });
});