// Wait for the DOM to be ready before loading components
document.addEventListener('DOMContentLoaded', async () => {
    // Function to load HTML components
    async function loadComponent(elementId, componentPath) {
        try {
            const response = await fetch(componentPath);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const html = await response.text();
            const placeholder = document.getElementById(elementId);
            if (placeholder) {
                placeholder.innerHTML = html;
            } else {
                // If the placeholder doesn't exist on the page, append the fragment to body
                // This ensures modals/dialog fragments will be available even without a placeholder.
                document.body.insertAdjacentHTML('beforeend', html);
            }
        } catch (error) {
            console.error(`Error loading component ${componentPath}:`, error);
        }
    }

    // Function to update navigation state
    function updateNavigation() {
        const currentPage = window.location.pathname.split('/').pop() || 'home.html';
        
        // Update active states
        document.querySelectorAll('.nav-link').forEach(link => {
            const href = link.getAttribute('href');
            if (href === currentPage) {
                link.classList.add('active', 'text-warning');
            } else {
                link.classList.remove('active', 'text-warning');
            }
        });

        // Handle home page specific effects
        const brandLogo = document.querySelector('.navbar-brand');
        if (brandLogo) {
            if (currentPage === 'home.html' || currentPage === '' || !currentPage) {
                brandLogo.id = 'navHome';
            } else {
                brandLogo.removeAttribute('id');
            }
        }
    }

    // Function to update pagination state
    function updatePagination() {
        const currentPage = window.location.pathname.split('/').pop() || 'home.html';
        let pageNum = 1;
        
        if (currentPage.includes('products')) {
            if (currentPage === 'products2.html') pageNum = 2;
            else if (currentPage === 'products3.html') pageNum = 3;
            
            document.querySelectorAll('.page-item').forEach(item => {
                const pageData = item.getAttribute('data-page');
                if (pageData === String(pageNum)) {
                    item.classList.add('active');
                } else {
                    item.classList.remove('active');
                }
            });

            // Update Previous/Next buttons
            const prevBtn = document.getElementById('prev-btn');
            const nextBtn = document.getElementById('next-btn');
            
            if (prevBtn) {
                if (pageNum === 1) {
                    prevBtn.classList.add('disabled');
                    prevBtn.querySelector('a').setAttribute('href', '#');
                } else {
                    prevBtn.classList.remove('disabled');
                    prevBtn.querySelector('a').setAttribute('href', `products${pageNum - 1 === 1 ? '' : pageNum - 1}.html`);
                }
            }
            
            if (nextBtn) {
                if (pageNum === 3) {
                    nextBtn.classList.add('disabled');
                    nextBtn.querySelector('a').setAttribute('href', '#');
                } else {
                    nextBtn.classList.remove('disabled');
                    nextBtn.querySelector('a').setAttribute('href', `products${pageNum + 1}.html`);
                }
            }
        }
    }

    // Utility to append a script and return a promise that resolves when loaded
    function loadScript(src) {
        return new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = src;
            s.onload = resolve;
            s.onerror = reject;
            document.head.appendChild(s);
        });
    }

    // Utility to append a stylesheet
    function loadStyle(href) {
        return new Promise((resolve, reject) => {
            const l = document.createElement('link');
            l.rel = 'stylesheet';
            l.href = href;
            l.onload = resolve;
            l.onerror = reject;
            document.head.appendChild(l);
        });
    }

    // Determine current page
    const currentPage = window.location.pathname.split('/').pop() || 'home.html';
    
    // Load primary components first (navbar/footer)
    await Promise.all([
        loadComponent('navbar-placeholder', '/components/navbar.html'),
        loadComponent('footer-placeholder', '/components/footer.html')
    ]);

    // Only load pagination on products pages
    if (currentPage.includes('products')) {
        await loadComponent('pagination-placeholder', '/components/pagination.html');
    }

    // Update navigation and pagination after components are loaded
    updateNavigation();
    if (currentPage.includes('products')) {
        updatePagination();
    }

    // Load jQuery UI CSS and scripts + jQuery Validation plugin so dialogs/validation work
    // Paths point to node_modules copies present in the project
    try {
        await loadStyle('/node_modules/jquery-ui/themes/base/all.css');
    } catch (e) {
        // fallback: try classic theme path
        try { await loadStyle('/node_modules/jquery-ui/themes/base/jquery-ui.css'); } catch (err) { /* ignore */ }
    }

    // Load jQuery UI and validation scripts (these depend on core jQuery which your pages already include)
    try {
        await loadScript('/node_modules/jquery-ui/dist/jquery-ui.min.js');
        await loadScript('/node_modules/jquery-validation/dist/jquery.validate.min.js');
        await loadScript('/node_modules/jquery-validation/dist/additional-methods.min.js');
    } catch (err) {
        console.warn('Optional UI/validation scripts failed to load:', err);
    }

    // Load auth dialog fragments so they exist in the DOM
    await Promise.all([
        loadComponent('modals-placeholder', '/components/login.html'),
        loadComponent('modals-placeholder', '/components/signup.html')
    ]);

    // Finally load authDialogs.js which initializes the dialogs (it checks for $.ui)
    try {
        await loadScript('/js/authDialogs.js');
    } catch (err) {
        console.error('Failed to load authDialogs.js', err);
    }
});