/**
 * MTB Login page UX enhancement module.
 *
 * @module     theme_mtb/login
 * @copyright  2026 Management Training Bureau
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define(['jquery'], function($) {
    return {
        init: function() {
            var username = $('#username');
            var password = $('#password');
            var loginForm = $('#login');
            var loginBtn = $('#loginbtn');
            var loginCard = $('.login-container');

            if (!password.length || !loginForm.length) {
                return;
            }

            // 1. Password Visibility Toggle
            // Wrap password field in a relative container
            password.wrap('<div class="password-toggle-wrapper" style="position: relative; width: 100%;"></div>');
            
            // Append eye icon toggle button
            var toggleBtn = $(
                '<button type="button" class="btn password-toggle-btn" ' +
                'style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); ' +
                'background: none; border: none; padding: 0; z-index: 10; cursor: pointer; color: #64748B;">' +
                '<i class="fa fa-eye" aria-hidden="true"></i>' +
                '</button>'
            );
            password.after(toggleBtn);

            // Handle toggle click
            toggleBtn.on('click', function() {
                var isPassword = password.attr('type') === 'password';
                password.attr('type', isPassword ? 'text' : 'password');
                
                var icon = toggleBtn.find('i');
                if (isPassword) {
                    icon.removeClass('fa-eye').addClass('fa-eye-slash');
                } else {
                    icon.removeClass('fa-eye-slash').addClass('fa-eye');
                }
            });

            // 2. Client-side Validation & Card Shake
            loginForm.on('submit', function(e) {
                var isValid = true;

                // Reset custom error classes
                username.removeClass('is-invalid-custom');
                password.removeClass('is-invalid-custom');

                if ($.trim(username.val()) === '') {
                    username.addClass('is-invalid-custom');
                    isValid = false;
                }
                if ($.trim(password.val()) === '') {
                    password.addClass('is-invalid-custom');
                    isValid = false;
                }

                if (!isValid) {
                    e.preventDefault(); // Stop form submission
                    
                    // Trigger card shake animation
                    loginCard.addClass('shake-card');
                    
                    // Remove class after animation finishes so it can be re-triggered
                    setTimeout(function() {
                        loginCard.removeClass('shake-card');
                    }, 500);
                }
                // NOTE: Do NOT manually disable #loginbtn here.
                // Moodle's core_form/submit module (already initialised by loginform.mustache)
                // handles submit-button disabling safely via the beforeunload event pattern.
                // Manually calling .prop('disabled', true) inside a setTimeout races the
                // browser's form serialization and strips POST fields (including logintoken),
                // causing authenticate_user_login() to reject the login with AUTH_LOGIN_FAILED.
            });
        }
    };
});
