$(document).ready(function() {
    const ITEMS_PER_PAGE = 6;
    let products = [];
    let currentPage = 1;
    
    // Load products from JSON
    function loadProducts() {
        $.getJSON('./js/products.json', function(data) {
            products = data.products;
            displayProducts(currentPage);
            updatePagination();
            initializeCardAnimations();
        }).fail(function(jqXHR, textStatus, errorThrown) {
            console.error("Failed to load products:", errorThrown);
        });
    }
    
    // Display products for current page
    function displayProducts(page) {
        const start = (page - 1) * ITEMS_PER_PAGE;
        const pageProducts = products.slice(start, start + ITEMS_PER_PAGE);
        
        const productContainer = $('.row.row-cols-2');
        productContainer.empty();
        
        pageProducts.forEach(product => {
            const productCard = `
                <div class="col">
                    <div class="card mx-auto mt-2 rounded-4">
                        <img class="mx-auto card-img rounded-4"
                            src="${product.image}"
                            width="auto"
                            height="auto"
                            alt="${product.name}"
                        />
                        <div class="card-body text-center mx-auto">
                            <h5 class="card-title">${product.name}</h5>
                        </div>
                    </div>
                </div>
            `;
            productContainer.append(productCard);
        });

        // Scroll to top of products section
        $('.container-fluid.bg-body').get(0)?.scrollIntoView({ behavior: 'smooth' });
    }

    // Update pagination state
    function updatePagination() {
        const totalPages = Math.ceil(products.length / ITEMS_PER_PAGE);
        
        // Update page numbers
        $('.page-item').removeClass('active disabled');
        $(`.page-item[data-page="${currentPage}"]`).addClass('active');
        
        // Update prev/next buttons
        if (currentPage === 1) {
            $('#prev-btn').addClass('disabled');
        }
        if (currentPage === totalPages) {
            $('#next-btn').addClass('disabled');
        }
    }

    // Initialize card animations
    function initializeCardAnimations() {
        $('.row').each(function() {
            $(this).find('.card').each(function(index) {
                $(this).css('--card-index', index);
            });
        });

        // Fallback: IntersectionObserver for Safari/iOS
        if (!CSS.supports("animation-timeline: --card-timeline")) {
            const io = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        $(entry.target).addClass('animate');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.2 });

            $('.card').each(function() {
                io.observe(this);
            });
        }
    }

    // Handle pagination clicks
    $(document).on('click', '.page-link', function(e) {
        e.preventDefault();
        const pageItem = $(this).parent();
        
        if (pageItem.hasClass('disabled')) return;
        
        let newPage = currentPage;
        const clickedPage = $(this).data('page'); // Get data-page from the anchor tag
        
        if (clickedPage === 'prev') {
            if (currentPage > 1) {
                newPage = currentPage - 1;
            }
        } else if (clickedPage === 'next') {
            if (currentPage < Math.ceil(products.length / ITEMS_PER_PAGE)) {
                newPage = currentPage + 1;
            }
        } else {
            // For numbered pages, get the page number from the parent li's data-page
            newPage = pageItem.data('page');
        }
        
        if (newPage !== currentPage) {
            currentPage = newPage;
            displayProducts(currentPage);
            updatePagination();
        }
    });
    
    // Start loading products
    loadProducts();

    // Watch for DOM changes and reinitialize card animations
    const observer = new MutationObserver(initializeCardAnimations);
    observer.observe(document.body, { childList: true, subtree: true });
})
;