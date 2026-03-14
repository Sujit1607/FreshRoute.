// ===== FreshRoute — Main JavaScript =====

document.addEventListener('DOMContentLoaded', () => {

  // ===== TAB NAVIGATION =====
  const navTabs = document.querySelectorAll('.nav-tab');
  const tabPages = document.querySelectorAll('.tab-page');
  const hamburger = document.getElementById('hamburger');
  const navTabsContainer = document.getElementById('navTabs');

  function switchTab(tabId) {
    // Update nav active state
    navTabs.forEach(t => t.classList.remove('active'));
    const activeTab = document.querySelector(`.nav-tab[data-tab="${tabId}"]`);
    if (activeTab) activeTab.classList.add('active');

    // Switch page
    tabPages.forEach(p => p.classList.remove('active'));
    const activePage = document.getElementById(`page-${tabId}`);
    if (activePage) {
      activePage.classList.add('active');
      // Re-trigger animations
      activePage.querySelectorAll('.reveal').forEach(el => {
        el.classList.remove('visible');
      });
      setTimeout(() => triggerRevealAnimations(), 100);
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Close mobile menu
    navTabsContainer.classList.remove('mobile-open');
    hamburger.classList.remove('open');
  }

  // Nav tab clicks
  navTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      switchTab(tab.dataset.tab);
    });
  });

  // Logo click → Home
  document.getElementById('logo-home').addEventListener('click', (e) => {
    e.preventDefault();
    switchTab('home');
  });

  // data-navigate links (buttons & footer links)
  document.querySelectorAll('[data-navigate]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      switchTab(link.dataset.navigate);
    });
  });

  // ===== HAMBURGER MOBILE MENU =====
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navTabsContainer.classList.toggle('mobile-open');
  });

  // ===== HEADER SCROLL EFFECT =====
  const header = document.getElementById('header');
  const scrollTopBtn = document.getElementById('scrollTop');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    if (window.scrollY > 400) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ===== SCROLL REVEAL ANIMATIONS =====
  function triggerRevealAnimations() {
    const reveals = document.querySelectorAll('.tab-page.active .reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    reveals.forEach(el => observer.observe(el));
  }

  // Initial trigger
  triggerRevealAnimations();

  // ===== COUNTER ANIMATION =====
  function animateCounters() {
    const counters = document.querySelectorAll('.counter');
    counters.forEach(counter => {
      const target = parseInt(counter.dataset.target);
      const duration = 2000;
      const step = target / (duration / 16);
      let current = 0;

      const update = () => {
        current += step;
        if (current < target) {
          counter.textContent = Math.floor(current).toLocaleString();
          requestAnimationFrame(update);
        } else {
          counter.textContent = target.toLocaleString();
        }
      };

      // Start when visible
      const obs = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          update();
          obs.unobserve(counter);
        }
      }, { threshold: 0.5 });

      obs.observe(counter);
    });
  }

  animateCounters();

  // ===== SEARCH FEATURE =====
  const searchInput = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');

  // Searchable content mapping
  const searchableContent = [];

  function buildSearchIndex() {
    searchableContent.length = 0;
    const tabMapping = {
      'page-home': 'Home',
      'page-about': 'About Us',
      'page-services': 'Services',
      'page-how-it-works': 'How It Works',
      'page-farmers': 'Our Farmers',
      'page-pricing': 'Pricing',
      'page-contact': 'Contact Us'
    };

    tabPages.forEach(page => {
      const tabName = tabMapping[page.id] || page.id;
      const tabId = page.id.replace('page-', '');

      // Get all text content from headings, paragraphs, list items
      const elements = page.querySelectorAll('h1, h2, h3, h4, p, li, .section-badge, .produce-tag');
      elements.forEach(el => {
        const text = el.textContent.trim();
        if (text.length > 5 && text.length < 300) {
          searchableContent.push({ tab: tabName, tabId, text });
        }
      });
    });
  }

  buildSearchIndex();

  searchInput.addEventListener('input', () => {
    const query = searchInput.value.trim().toLowerCase();

    if (query.length < 2) {
      searchResults.classList.remove('visible');
      searchResults.innerHTML = '';
      return;
    }

    const matches = searchableContent.filter(item =>
      item.text.toLowerCase().includes(query)
    ).slice(0, 8);

    if (matches.length === 0) {
      searchResults.innerHTML = '<div class="search-no-results">No results found for "' + query + '"</div>';
    } else {
      searchResults.innerHTML = '<h4>Search Results</h4>' +
        matches.map(match => {
          const highlighted = match.text.replace(
            new RegExp(`(${query})`, 'gi'),
            '<mark>$1</mark>'
          );
          return `
            <div class="search-result-item" data-tab="${match.tabId}">
              <div class="result-tab">${match.tab}</div>
              <div class="result-text">${highlighted.substring(0, 120)}${highlighted.length > 120 ? '...' : ''}</div>
            </div>
          `;
        }).join('');

      // Click handlers for results
      searchResults.querySelectorAll('.search-result-item').forEach(item => {
        item.addEventListener('click', () => {
          switchTab(item.dataset.tab);
          searchResults.classList.remove('visible');
          searchInput.value = '';
        });
      });
    }

    searchResults.classList.add('visible');
  });

  // Close search results when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-search') && !e.target.closest('.search-results')) {
      searchResults.classList.remove('visible');
    }
  });

  // ===== CONTACT FORM VALIDATION & HANDLING =====
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Basic validation
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();

    if (!firstName || !lastName || !email || !message) {
      alert('Please fill in all required fields.');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert('Please enter a valid email address.');
      return;
    }

    // Simulate form submission
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;

    setTimeout(() => {
      contactForm.style.display = 'none';
      formSuccess.classList.add('visible');
    }, 1500);
  });

  // ===== KEYBOARD NAVIGATION =====
  document.addEventListener('keydown', (e) => {
    // Escape closes search
    if (e.key === 'Escape') {
      searchResults.classList.remove('visible');
      searchInput.blur();
    }

    // Ctrl+K opens search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      searchInput.focus();
    }
  });

});
