// authDialogs.js - initialize jQuery UI dialogs, validation and UI behaviors
(function ($) {
  $(function () {
    function setupDialogs() {
      // Only initialize if jQuery UI is available
      if (!$.ui || !$.ui.dialog) return;

      // ===== DIALOG SETUP =====
      // Helper to compute available height under the navbar
      function dialogMaxHeightOffset() {
        const nav = document.querySelector(".navbar");
        const navHeight = nav ? nav.getBoundingClientRect().height : 0;
        // leave some breathing room (20px)
        return Math.max(120, navHeight + 40);
      }

      // Create a responsive dialog options object
      function dialogOptions(width) {
        const maxH = window.innerHeight - dialogMaxHeightOffset();
        return {
          autoOpen: false,
          modal: true,
          width: Math.min(width, window.innerWidth - 40),
          height: "auto",
          maxHeight: maxH,
          draggable: true,
          resizable: true,
          classes: {
            "ui-dialog": "rounded-3", // Add custom class if needed
            "ui-widget-overlay": "custom-overlay", // Add custom class to overlay
          },
          open: function () {
            // position below navbar center horizontally
            const nav = document.querySelector(".navbar");
            const topOffset = nav
              ? nav.getBoundingClientRect().height + 10
              : 10;
            $(this)
              .parent()
              .css({ top: topOffset + "px" });
          },
        };
      }

      // Initialize dialogs
      $("#loginDialog").dialog(dialogOptions(400));
      $("#signupDialog").dialog(dialogOptions(520));

      // ===== UI BEHAVIORS =====
      // Open login when navbar button clicked (delegated)
      $(document).on(
        "click",
        '[data-bs-target="#loginModal"], #loginBtn',
        function (e) {
          e.preventDefault();
          $("#loginDialog").dialog("open");
        }
      );

      // Link from login -> signup
      $(document).on("click", "#openSignup", function (e) {
        e.preventDefault();
        $("#loginDialog").dialog("close");
        $("#signupDialog").dialog("open");
      });

      // Toggle password visibility
      $(document).on("click", "#toggleLoginPassword", function () {
        const $inp = $("#loginPassword");
        const $btn = $(this);
        const isPassword = $inp.attr("type") === "password";

        $inp.attr("type", isPassword ? "text" : "password");

        // Update the emoji based on visibility state
        if (isPassword) {
          $btn.text("🙉"); // Show (password is now visible)
        } else {
          $btn.text("🙈"); // Hide (password is now hidden)
        }
      });

      $(document).on("click", "#toggleSignupPassword", function () {
        const $inp = $("#signupPassword");
        const $btn = $(this);
        const isPassword = $inp.attr("type") === "password";

        $inp.attr("type", isPassword ? "text" : "password");

        // Update the emoji based on visibility state
        if (isPassword) {
          $btn.text("🙉"); // Show (password is now visible)
        } else {
          $btn.text("🙈"); // Hide (password is now hidden)
        }
      });

      $(document).on("click", "#toggleSignupPassword2", function () {
        const $inp = $("#signupPassword2");
        const $btn = $(this);
        const isPassword = $inp.attr("type") === "password";

        $inp.attr("type", isPassword ? "text" : "password");

        // Update the emoji based on visibility state
        if (isPassword) {
          $btn.text("🙉"); // Show (password is now visible)
        } else {
          $btn.text("🙈"); // Hide (password is now hidden)
        }
      });

      // Phone input formatting (for user experience, not validation)
      $(document).on("input", "#signupPhone", function () {
        let v = $(this).val().replace(/\D/g, ""); // remove non-digits
        if (v.length >= 8) {
          v =
            v.substring(0, 4) +
            "-" +
            v.substring(4, 7) +
            "-" +
            v.substring(7, 11);
        } else if (v.length >= 5) {
          v = v.substring(0, 4) + "-" + v.substring(4, 7);
        }
        $(this).val(v);
      });

      // Email input restriction: allow only letters, numbers, @, ., and _ on keydown
      function emailKeyFilter(e) {
        const allowed = /[A-Za-z0-9@._]/;
        const key = e.key;
        // Allow control keys (backspace, delete, arrows, etc.)
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (key.length === 1 && !allowed.test(key)) {
          e.preventDefault();
        }
      }
      // Apply to all email fields: login, signup, and contact forms
      $(document).on(
        "keydown",
        '#loginEmail, #signupEmail, #contactForm input[type="email"]',
        emailKeyFilter
      );

      // ===== VALIDATION SETUP =====
      if ($.validator) {
        // Add custom validation methods
        $.validator.addMethod(
          "emailChars",
          function (value, element) {
            return this.optional(element) || /^[A-Za-z0-9_.@]+$/.test(value);
          },
          "Email can only contain letters, numbers, underscores, periods, and @ symbol"
        );

        // Enhanced email validation that checks for TLD, multiple @, and missing @
        $.validator.addMethod(
          "emailFormat",
          function (value, element) {
            if (this.optional(element)) return true;

            // Check if email has @ symbol
            if (!value.includes("@")) {
              return false;
            }

            // Check for multiple @ symbols
            if ((value.match(/@/g) || []).length > 1) {
              return false;
            }

            // Check for valid TLD (at least one dot after @ with 2+ characters after)
            const parts = value.split("@");
            if (parts.length !== 2) return false;

            const domain = parts[1];
            if (!domain.includes(".") || domain.split(".").pop().length < 2) {
              return false;
            }

            return true;
          },
          function (value, element) {
            if (!value.includes("@")) {
              return "Email must contain an @ symbol";
            }
            if ((value.match(/@/g) || []).length > 1) {
              return "Email cannot contain multiple @ symbols";
            }
            const parts = value.split("@");
            if (parts.length === 2) {
              const domain = parts[1];
              if (!domain.includes(".") || domain.split(".").pop().length < 2) {
                return "Email must have a valid domain with a top-level domain (e.g., .com, .org)";
              }
            }
            return "Please enter a valid email address";
          }
        );

        $.validator.addMethod(
          "phoneFormat",
          function (value, element) {
            return this.optional(element) || /^\d{4}-\d{3}-\d{4}$/.test(value);
          },
          "Please enter phone in format: 0000-000-0000"
        );

        // Set defaults to work with Bootstrap classes and validate-msg div
        $.validator.setDefaults({
          errorClass: "is-invalid",
          validClass: "is-valid",
          errorElement: "div",
          // Custom error placement to use the validate-msg div
          errorPlacement: function (error, element) {
            // Add the error class to the input
            element.addClass("is-invalid").removeClass("is-valid");

            // Find the validate-msg div (specifically target the one with id="validate-msg")
            let $validateMsg = element.closest("form").find("#validate-msg");

            // If validate-msg div exists, use it
            if ($validateMsg && $validateMsg.length) {
              $validateMsg.text(error.text()).removeClass("d-none").show();
            } else {
              // Fallback to original placement if no validate-msg div found
              error.addClass("invalid-feedback");
              if (element.parent(".input-group").length) {
                error.insertAfter(element.parent());
              } else {
                error.insertAfter(element);
              }
            }
          },
          highlight: function (element, errorClass, validClass) {
            $(element).addClass(errorClass).removeClass(validClass);

            // Show the validate-msg div if it exists
            let $validateMsg = $(element).closest("form").find("#validate-msg");
            if ($validateMsg && $validateMsg.length) {
              $validateMsg.removeClass("d-none").show();
            }
          },
          unhighlight: function (element, errorClass, validClass) {
            $(element).removeClass(errorClass).addClass(validClass);

            // Check if there are other errors in the form
            let $form = $(element).closest("form");
            let validator = $form.data("validator") || $form.validate();

            if (validator && validator.numberOfInvalids() === 0) {
              // Hide the validate-msg div if no more errors
              let $validateMsg = $form.find("#validate-msg");
              if ($validateMsg && $validateMsg.length) {
                $validateMsg.addClass("d-none").hide();
              }
            }
          },
        });

        // Login form validation
        $("#loginForm").validate({
          rules: {
            email: {
              required: true,
              email: true,
              emailChars: true,
              emailFormat: true,
            },
            password: { required: true },
          },
          messages: {
            email: {
              required: "Please enter your email address",
              email: "Please enter a valid email address",
              emailChars:
                "Email can only contain letters, numbers, underscores, periods, and @ symbol",
              emailFormat: "Email must have a valid format with @ and domain",
            },
            password: {
              required: "Please enter your password",
            },
          },
          submitHandler: function (form) {
            // placeholder - perform login
            alert("Login submitted");
            $("#loginDialog").dialog("close");
          },
        });

        // Signup form validation
        $("#signupForm").validate({
          rules: {
            name: { required: true },
            last: { required: true },
            email: {
              required: true,
              email: true,
              emailChars: true,
              emailFormat: true,
            },
            phone: {
              required: true,
              phoneFormat: true,
            },
            password: { required: true, minlength: 6 },
            password2: { required: true, equalTo: "#signupPassword" },
          },
          messages: {
            name: {
              required: "Please enter your first name",
            },
            last: {
              required: "Please enter your last name",
            },
            email: {
              required: "Please enter your email address",
              email: "Please enter a valid email address",
              emailChars:
                "Email can only contain letters, numbers, underscores, periods, and @ symbol",
              emailFormat: "Email must have a valid format with @ and domain",
            },
            phone: {
              required: "Please enter your phone number",
              phoneFormat: "Please enter phone in format: 0000-000-0000",
            },
            password: {
              required: "Please enter a password",
              minlength: "Password must be at least 6 characters long",
            },
            password2: {
              required: "Please confirm your password",
              equalTo: "Passwords do not match",
            },
          },
          submitHandler: function (form) {
            alert("Signup submitted");
            $("#signupDialog").dialog("close");
          },
        });

        // Contact form validation
        $("#contactForm").validate({
          rules: {
            name: {
              required: true,
              minlength: 2,
            },
            email: {
              required: true,
              email: true,
              emailChars: true,
              emailFormat: true,
            },
            message: {
              required: true,
              minlength: 10,
            },
          },
          messages: {
            name: {
              required: "Please enter your name",
              minlength: "Name must be at least 2 characters long",
            },
            email: {
              required: "Please enter your email",
              email: "Please enter a valid email address",
              emailChars:
                "Email can only contain letters, numbers, underscores, periods, and @ symbol",
              emailFormat: "Email must have a valid format with @ and domain",
            },
            message: {
              required: "Please enter your message",
              minlength: "Message must be at least 10 characters long",
            },
          },
          submitHandler: function (form) {
            // placeholder: send contact message
            alert("Message sent — Salamats Ateee!");
            form.reset();
            // Hide the validate-msg div after successful submission
            $("#validate-msg").addClass("d-none").hide();
          },
        });

        // Form submission handling to hide validate-msg div and remove success colors
        $(document).on("submit", "form", function () {
          let $validateMsg = $(this).find("#validate-msg");
          if ($validateMsg.length) {
            $validateMsg.addClass("d-none").hide();
          }

          // Remove success colors from all inputs in the form
          $(this).find("input, textarea, select").removeClass("is-valid");
        });

        // Handle input changes to remove success color when field is empty
        $(document).on(
          "input blur",
          "form input, form textarea, form select",
          function () {
            const $input = $(this);
            const $form = $input.closest("form");
            const validator = $form.data("validator");

            // If input is empty, remove the success color
            if ($input.val() === "") {
              $input.removeClass("is-valid");
            } else if (validator && validator.element($input) === true) {
              // If input has value and passes validation, add success color
              $input.addClass("is-valid").removeClass("is-invalid");
            }
          }
        );
      }
    }

    // ===== INITIALIZATION =====
    // If jQuery UI already loaded, init now
    if ($.ui && $.ui.dialog) setupDialogs();

    // Otherwise watch for script load and init
    $(document).on("jquery-ui-loaded", function () {
      setupDialogs();
    });

    // ===== WINDOW EVENTS =====
    // Recompute dialog sizes/positions on window resize
    $(window).on("resize", function () {
      if ($.ui && $.ui.dialog) {
        $(".ui-dialog-content").each(function () {
          const $d = $(this);
          const api = $d.dialog("instance");
          if (api) {
            const opts = dialogOptions(api.options.width || 400);
            $d.dialog("option", "maxHeight", opts.maxHeight);
            $d.dialog(
              "option",
              "width",
              Math.min(opts.width, window.innerWidth - 40)
            );
            // reposition below navbar
            const nav = document.querySelector(".navbar");
            const topOffset = nav
              ? nav.getBoundingClientRect().height + 10
              : 10;
            $d.parent().css({ top: topOffset + "px" });
          }
        });
      }
    });
  });
})(jQuery);
