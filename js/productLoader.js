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
            // Remove initializeCardAnimations() call - will be handled by separate file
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
            // Normalize image path: remove any leading slashes so URL resolves relative
            // to the current page (prevents requests to the server root like /images/...)
            const rawImage = (product.image || '').toString();
            const trimmed = rawImage.replace(/^\/+/, '');
            const resolvedSrc = new URL(trimmed, window.location.href).href;

            // Debug: log the resolvedSrc for troubleshooting in browser console
            try { console.debug('[productLoader] resolvedSrc for', product.name, resolvedSrc); } catch (e) { /* ignore if console missing */ }

            const productCard = `
                <div class="col">
                    <div class="card mx-auto mt-2 rounded-4">
                        <img class="mx-auto card-img rounded-4"
                            src="${resolvedSrc}"
                            width="auto"
                            height="auto"
                            alt="${product.name}"
                        />
                        <div class="card-body text-center mx-auto">
                            <h5 display-7 class="card-title">${product.name}</h5>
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
})
;