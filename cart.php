<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Cart</title>
    <link rel="stylesheet" href="./styles.css" />
  <link rel="shortcut icon" href="images/So Popped Logo.png" />
      <link
        rel="icon"
        type="image/png"
        sizes="32x32"
  href="images/So Popped Logo.png"
      />
      <link
        rel="icon"
        type="image/png"
        sizes="16x16"
  href="images/So Popped Logo.png"
      />
  <link rel="apple-touch-icon" href="images/So Popped Logo.png" />
  </head>
  <body>
  <!-- NAV (server-side include) -->
  <?php include_once __DIR__ . '/components/navbar.php'; ?>
    <main>
      <div class="container mt-5 pt-5">
        <div class="text-center cart">
            <img
            src="images/cart.png"
            alt="So Popped Logo"
            width="80"
            height="80"
            class="d-inline-block align-text-center"
          />
          <h1 class="display-4 mt-2">Your Cart</h1>
        </div>
        <div class="row g-5 mt-2">
          <div class="order-md-last border-top pt-3">
            <h2 class="d-flex justify-content-between align-items-center mb-3">
              <span class="text-warning">Flavors</span>
              <span class="badge bg-warning rounded-pill">0</span>
            </h2>
            <div class="container p-3 text-lg-center border-secondary-subtle border rounded-3">
              <div class="col p-2">
                <div class="row"><h2 class="pt-3 text-primary">Cart's Empty</h2></div>
                <div class="row"><p class="lead text-body-secondary">
                Looks like you haven't added any flavors to your cart yet.
                Explore our products and find your next favorite flavor!</p></div>
                <div class="row-cols-1 row-cols-lg-5 text-lg-center"><a class="btn btn-warning mb-3" href="products.php" role="button">Shop Now</a></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
    <!-- FOOTER  -->
    <?php include_once __DIR__ . '/components/footer.php'; ?>
    <?php include_once __DIR__ . '/components/login.php'; ?>
    <?php include_once __DIR__ . '/components/signup.php'; ?>
    <script src="./node_modules/jquery/dist/jquery.min.js"></script>
    <script src="./node_modules/bootstrap/dist/js/bootstrap.bundle.min.js"></script>
    <script src="./js/loadComponents.js"></script>
    <script src="./js/authDialogs.js"></script>
  </body>
</html>
