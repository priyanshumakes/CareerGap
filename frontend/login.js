document.addEventListener("DOMContentLoaded", function () {

    const loginForm =
        document.getElementById("login-form");

    const emailInput =
        document.getElementById("email");

    const passwordInput =
        document.getElementById("password");

    const loginButton =
        document.querySelector(".login-button");

    const passwordToggle =
        document.getElementById("password-toggle");

    const forgotPasswordLink =
        document.getElementById("forgot-password");

    const loginHeading =
        document.getElementById("login-heading");

    const recoveryForm =
        document.getElementById("password-recovery");

    const recoveryHeading =
        document.getElementById("recovery-heading");

    const recoveryEmailInput =
        document.getElementById("recovery-email");

    const recoverySubmitButton =
        document.getElementById("recovery-submit");

    const recoveryStatus =
        document.getElementById("recovery-status");

    const recoveryBackLink =
        document.getElementById("recovery-back");

    const homeBackLink =
        document.getElementById("home-back");

    const signupPrompt =
        document.getElementById("signup-prompt");


    if (
        !loginForm ||
        !emailInput ||
        !passwordInput ||
        !loginButton
    ) {
        console.error(
            "CareerGap login form could not be initialized."
        );

        return;
    }


    // =================================================
    // BOT CHECK (Cloudflare Turnstile)
    // Renders only when a site key is configured in
    // turnstile-config.js; otherwise the renders resolve
    // to null and the forms behave exactly as before.
    // The recovery widget renders lazily the first time
    // the recovery form is shown, because rendering a
    // widget inside a hidden form can size it wrong.
    // =================================================

    let loginTurnstileWidgetId = null;

    let recoveryTurnstileWidgetId = null;

    careerGapTurnstileRender("turnstile-login-container")
        .then(function (widgetId) {
            loginTurnstileWidgetId = widgetId;
        })
        .catch(function () {
            // See the matching note in signup.js: before CAPTCHA
            // is enabled in Supabase a failed widget load must not
            // break sign-in; after it is enabled Supabase rejects
            // tokenless calls itself.
            loginTurnstileWidgetId = null;
        });

    function renderRecoveryTurnstile() {
        if (
            recoveryTurnstileWidgetId !== null ||
            !careerGapTurnstileEnabled()
        ) {
            return;
        }

        careerGapTurnstileRender("turnstile-recovery-container")
            .then(function (widgetId) {
                recoveryTurnstileWidgetId = widgetId;
            })
            .catch(function () {
                recoveryTurnstileWidgetId = null;
            });
    }


    // =================================================
    // SHOW / HIDE PASSWORD
    // =================================================

    if (passwordToggle) {

    const openEye =
        passwordToggle.querySelector(
            ".password-eye-open"
        );

    const closedEye =
        passwordToggle.querySelector(
            ".password-eye-closed"
        );

    passwordToggle.addEventListener(
        "click",
        function () {

            const isPassword =
                passwordInput.type === "password";


            passwordInput.type =
                isPassword
                    ? "text"
                    : "password";


            openEye.classList.toggle(
                "hidden",
                isPassword
            );

            closedEye.classList.toggle(
                "hidden",
                !isPassword
            );


            passwordToggle.setAttribute(
                "aria-label",
                isPassword
                    ? "Hide password"
                    : "Show password"
            );

            passwordToggle.setAttribute(
                "aria-pressed",
                String(isPassword)
            );

        }
    );

}


    // =================================================
    // FORGOT PASSWORD
    // =================================================
    // Recovery is handled entirely by Supabase Auth.
    // The email is only used to ask Supabase to send
    // a reset link, and the response message is
    // deliberately generic so it never reveals whether
    // an account exists for that address.
    // =================================================

    function setRecoveryStatus(message, type) {

        if (!recoveryStatus) {
            return;
        }

        recoveryStatus.textContent = message;

        recoveryStatus.className =
            `recovery-status ${type}`.trim();

    }


    function showRecovery() {

        // Reuse the email the visitor already typed
        // when it looks like a valid address.
        const typedEmail =
            emailInput.value.trim();

        if (
            recoveryEmailInput &&
            typedEmail &&
            typedEmail.includes("@")
        ) {
            recoveryEmailInput.value = typedEmail;
        }

        if (loginForm) {
            loginForm.classList.add("hidden");
        }

        if (loginHeading) {
            loginHeading.classList.add("hidden");
        }

        if (signupPrompt) {
            signupPrompt.classList.add("hidden");
        }

        if (homeBackLink) {
            homeBackLink.classList.add("hidden");
        }

        if (recoveryForm) {
            recoveryForm.classList.remove("hidden");
        }

        if (recoveryHeading) {
            recoveryHeading.classList.remove("hidden");
        }

        if (recoveryBackLink) {
            recoveryBackLink.classList.remove("hidden");
        }

        setRecoveryStatus("", "");

        renderRecoveryTurnstile();

        if (recoveryEmailInput) {
            recoveryEmailInput.focus();
        }

    }


    function showLogin() {

        if (recoveryForm) {
            recoveryForm.classList.add("hidden");
        }

        if (recoveryHeading) {
            recoveryHeading.classList.add("hidden");
        }

        if (recoveryBackLink) {
            recoveryBackLink.classList.add("hidden");
        }

        if (loginForm) {
            loginForm.classList.remove("hidden");
        }

        if (loginHeading) {
            loginHeading.classList.remove("hidden");
        }

        if (signupPrompt) {
            signupPrompt.classList.remove("hidden");
        }

        if (homeBackLink) {
            homeBackLink.classList.remove("hidden");
        }

        setRecoveryStatus("", "");

    }


    if (forgotPasswordLink) {

        forgotPasswordLink.addEventListener(
            "click",
            function (event) {

                event.preventDefault();

            clearLoginError();

                showRecovery();

            }
        );

    }


    if (recoveryBackLink) {

        recoveryBackLink.addEventListener(
            "click",
            function (event) {

                event.preventDefault();

                showLogin();

            }
        );

    }


    if (recoveryForm) {

        recoveryForm.addEventListener(
            "submit",
            async function (event) {

                event.preventDefault();

                const recoveryEmail =
                    recoveryEmailInput
                        ? recoveryEmailInput.value.trim()
                        : "";

                if (
                    !recoveryEmail ||
                    !recoveryEmail.includes("@")
                ) {

                    setRecoveryStatus(
                        "Please enter a valid email address.",
                        "error"
                    );

                    return;

                }


                // When Turnstile is configured a solved token is
                // required; Supabase verifies it server-side once
                // CAPTCHA protection is enabled there.
                const recoveryOptions = {
                    // The redirect target is derived from the
                    // page origin, so local development and
                    // the deployed site each resolve to their
                    // own reset-password page.
                    redirectTo:
                        window.location.origin +
                        "/reset-password.html"
                };

                if (careerGapTurnstileEnabled()) {
                    const captchaToken =
                        careerGapTurnstileToken(
                            recoveryTurnstileWidgetId
                        );

                    if (!captchaToken) {
                        setRecoveryStatus(
                            "Please complete the bot check.",
                            "error"
                        );

                        return;
                    }

                    recoveryOptions.captchaToken = captchaToken;
                }


                if (recoverySubmitButton) {
                    recoverySubmitButton.disabled = true;
                    recoverySubmitButton.textContent =
                        "Sending...";
                }


                let error = null;
                try {
                    const result =
                        await careerGapSupabase.auth
                            .resetPasswordForEmail(
                                recoveryEmail,
                                recoveryOptions
                            );
                    error = result && result.error;
                } catch (thrown) {
                    error = thrown;
                } finally {
                    if (recoverySubmitButton) {
                        recoverySubmitButton.disabled = false;
                        recoverySubmitButton.textContent =
                            "Send reset link";
                    }

                    careerGapTurnstileReset(
                        recoveryTurnstileWidgetId
                    );
                }


                if (error) {

                    setRecoveryStatus(
                        error.message ||
                            "Unable to send the reset link. Please try again.",
                        "error"
                    );

                    return;

                }


                // Generic on purpose: Supabase's response
                // must not be used to guess which email
                // addresses have an account.
                setRecoveryStatus(
                    "If an account exists for that email, " +
                        "a password reset link has been sent.",
                    "success"
                );

            }
        );

    }


    // =================================================
    // LOGIN
    // =================================================

    /* The service is unreachable, not the input. Shown in the card so the
       form stays usable and the button comes out of its loading state. */
    var loginError = document.getElementById("login-error");
    function showLoginError(message) {
        if (!loginError) { return; }
        loginError.textContent = message;
        loginError.hidden = false;
    }
    function clearLoginError() {
        if (!loginError) { return; }
        loginError.textContent = "";
        loginError.hidden = true;
    }
    function isNetworkFailure(error) {
        var text = String((error && error.message) || error || "");
        return /NetworkError|Failed to fetch|fetch failed|Load failed|network|timed out/i.test(text);
    }

    loginForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const email =
                emailInput.value.trim();

            const password =
                passwordInput.value;


            if (!email || !password) {

                showLoginError(
                    "Please enter your email and password."
                );

                return;

            }


            // When Turnstile is configured a solved token is
            // required; Supabase verifies it server-side once
            // CAPTCHA protection is enabled there.
            const signInOptions = {};

            if (careerGapTurnstileEnabled()) {

                const captchaToken =
                    careerGapTurnstileToken(
                        loginTurnstileWidgetId
                    );

                if (!captchaToken) {

                    showLoginError("Please complete the bot check.");

                    return;

                }

                signInOptions.captchaToken = captchaToken;

            }


            loginButton.disabled = true;

            loginButton.textContent = "Signing in...";


            /* A dead network throws here rather than returning an error, so
               the rejection is caught and shown, never left unhandled. */
            let error = null;
            try {
                const result =
                    await careerGapSupabase.auth
                        .signInWithPassword({
                            email: email,
                            password: password,
                            options: signInOptions
                        });
                error = result && result.error;
            } catch (thrown) {
                error = thrown;
            }


            if (error) {

                showLoginError(
                    isNetworkFailure(error)
                        ? "We cannot reach the sign-in service right now. This is not your input - please try again in a moment."
                        : (error.message || "Sign-in failed. Please try again.")
                );

                careerGapTurnstileReset(
                    loginTurnstileWidgetId
                );

                loginButton.disabled = false;

                loginButton.textContent = "Sign In ";
                loginButton.appendChild(Object.assign(document.createElement("span"), { textContent: "→" }));

                return;

            }


            window.location.href =
                "index.html";

        }
    );

});
