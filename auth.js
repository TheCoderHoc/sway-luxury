(function () {
  'use strict';

  /* ─── HELPERS ─── */

  function siteBase() {
    var h = window.location.href;
    return h.substring(0, h.lastIndexOf('/') + 1);
  }

  function getInitials(user) {
    var f = (user.firstName || '')[0] || '';
    var l = (user.lastName  || '')[0] || '';
    if (f || l) return (f + l).toUpperCase();
    var addr = (user.emailAddresses || [])[0];
    return ((addr && addr.emailAddress) || 'U')[0].toUpperCase();
  }

  function clerkError(err) {
    if (err && err.errors && err.errors[0]) {
      return err.errors[0].longMessage || err.errors[0].message;
    }
    return (err && err.message) ? err.message : 'Something went wrong. Please try again.';
  }

  function el(id) { return document.getElementById(id); }

  function setErr(id, msg) {
    var e = el(id);
    if (e) e.textContent = msg || '';
  }

  function setBusy(btnId, busy, label) {
    var b = el(btnId);
    if (!b) return;
    b.disabled = busy;
    b.textContent = busy ? 'Please wait…' : label;
  }

  async function ensureClerkReady() {
    if (!window.Clerk) throw new Error('Clerk SDK did not load.');
    await window.Clerk.load();
    return window.Clerk;
  }

  async function clerkClient() {
    var clerk = await ensureClerkReady();
    if (!clerk.client) throw new Error('Clerk client is not ready. Reload the page and try again.');
    return clerk.client;
  }

  window.waitForClerkUser = async function (timeoutMs) {
    var clerk = await ensureClerkReady();
    var deadline = Date.now() + (timeoutMs || 5000);

    while (Date.now() < deadline) {
      if (clerk.user) return clerk.user;
      await new Promise(function (resolve) { setTimeout(resolve, 150); });
    }

    return clerk.user || null;
  };

  function callbackUrl(query) {
    var url = new URL('sso-callback.html', siteBase());
    if (query) {
      Object.keys(query).forEach(function (key) {
        url.searchParams.set(key, query[key]);
      });
    }
    return url.href;
  }

  /* ─── MODAL ─── */

  window.openModal = function (id) {
    var m = el(id);
    if (!m) return;
    m.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  window.closeModal = function (id) {
    var m = el(id);
    if (!m) return;
    m.classList.remove('open');
    document.body.style.overflow = '';
  };

  function showView(id) {
    ['signInView', 'signUpView', 'verifyView'].forEach(function (v) {
      var e = el(v);
      if (e) e.classList.toggle('active', v === id);
    });
  }

  window.switchToSignIn = function (e) { if (e) e.preventDefault(); showView('signInView'); };
  window.switchToSignUp = function (e) { if (e) e.preventDefault(); showView('signUpView'); };

  /* ─── POST-AUTH REDIRECT ─── */

  async function redirectAfterAuth() {
    var user = window.Clerk.user;
    var isAdmin = user && user.publicMetadata && user.publicMetadata.role === 'admin';
    window.location.href = isAdmin ? 'admin-dashboard.html' : 'client-dashboard.html';
  }

  /* ─── SIGN IN ─── */

  window.handleClientLogin = async function (e) {
    e.preventDefault();
    var email    = (el('clientEmail')    || {}).value || '';
    var password = (el('clientPassword') || {}).value || '';
    setErr('signInError', '');
    setBusy('clientSubmitBtn', true, 'Sign In');
    try {
      var client = await clerkClient();
      var res = await client.signIn.create({ identifier: email.trim(), password: password });
      if (res.status === 'complete') {
        await window.Clerk.setActive({ session: res.createdSessionId });
        await redirectAfterAuth();
      } else {
        setErr('signInError', 'Verification required — please try again.');
      }
    } catch (err) {
      setErr('signInError', clerkError(err));
    } finally {
      setBusy('clientSubmitBtn', false, 'Sign In');
    }
  };

  /* ─── SIGN UP ─── */

  window.handleClientSignUp = async function (e) {
    e.preventDefault();
    var firstName = (el('signupFirst')    || {}).value || '';
    var lastName  = (el('signupLast')     || {}).value || '';
    var email     = (el('signupEmail')    || {}).value || '';
    var password  = (el('signupPassword') || {}).value || '';
    var confirm   = (el('signupConfirm')  || {}).value || '';
    setErr('signUpError', '');

    if (password !== confirm) { setErr('signUpError', 'Passwords do not match.'); return; }

    setBusy('signupSubmitBtn', true, 'Create Account');
    try {
      var client = await clerkClient();
      var res = await client.signUp.create({
        firstName: firstName.trim(),
        lastName:  lastName.trim(),
        emailAddress: email.trim(),
        password: password,
      });
      if (res.status === 'complete') {
        await window.Clerk.setActive({ session: res.createdSessionId });
        window.location.href = 'client-dashboard.html';
      } else if (res.status === 'missing_requirements') {
        await client.signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
        showView('verifyView');
      }
    } catch (err) {
      setErr('signUpError', clerkError(err));
    } finally {
      setBusy('signupSubmitBtn', false, 'Create Account');
    }
  };

  /* ─── EMAIL VERIFICATION ─── */

  window.handleVerifyEmail = async function (e) {
    e.preventDefault();
    var code = (el('verifyCode') || {}).value || '';
    setErr('verifyError', '');
    setBusy('verifyBtn', true, 'Verify Email');
    try {
      var client = await clerkClient();
      var res = await client.signUp.attemptEmailAddressVerification({ code: code.trim() });
      if (res.status === 'complete') {
        await window.Clerk.setActive({ session: res.createdSessionId });
        window.location.href = 'client-dashboard.html';
      }
    } catch (err) {
      setErr('verifyError', clerkError(err));
    } finally {
      setBusy('verifyBtn', false, 'Verify Email');
    }
  };

  /* ─── GOOGLE OAUTH ─── */

  window.handleGoogleSignIn = async function () {
    setErr('signInError', '');
    setErr('signUpError', '');

    if (window.location.protocol === 'file:') {
      var fileMsg = 'Google sign-in must run from a real web origin. Start a local server and open http://localhost instead of this file directly.';
      setErr('signInError', fileMsg);
      setErr('signUpError', fileMsg);
      return;
    }

    try {
      var client = await clerkClient();
      if (!client.signIn) {
        throw new Error('Clerk signIn resource is not ready. Reload the page and try again.');
      }
      await client.signIn.authenticateWithRedirect({
        strategy: 'oauth_google',
        redirectUrl: callbackUrl(),
        redirectUrlComplete: callbackUrl({ complete: '1' })
      });
    } catch (err) {
      console.error('[auth] Google sign-in failed:', err);
      var msg = clerkError(err);
      setErr('signInError', msg);
      setErr('signUpError', msg);
    }
  };

  /* ─── SIGN OUT ─── */

  window.handleSignOut = async function () {
    await window.Clerk.signOut();
    window.location.href = 'index.html';
  };

  /* ─── NAV UPDATE ─── */

  function updateNav() {
    var clerk = window.Clerk;
    var user  = clerk.user;

    /* Desktop account button */
    var btn = el('navAccountBtn');
    if (btn) {
      if (user) {
        var isAdmin = user.publicMetadata && user.publicMetadata.role === 'admin';
        btn.dataset.tip = isAdmin ? 'Admin Panel' : 'My Account';
        btn.href = isAdmin ? 'admin-dashboard.html' : 'client-dashboard.html';
        btn.onclick = null;
        btn.innerHTML = '<span class="nav-user-initials">' + getInitials(user) + '</span>';
      } else {
        btn.dataset.tip = 'Sign In';
        btn.href = '#';
        btn.onclick = function (e) {
          e.preventDefault();
          if (el('clientModal')) {
            openModal('clientModal');
          } else {
            window.location.href = 'index.html?signin=1';
          }
        };
        btn.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>';
      }
    }

    /* Mobile account button */
    var mBtn = el('mobileAccountBtn');
    if (mBtn) {
      if (user) {
        var isAdm = user.publicMetadata && user.publicMetadata.role === 'admin';
        mBtn.href = isAdm ? 'admin-dashboard.html' : 'client-dashboard.html';
        mBtn.onclick = null;
      } else {
        mBtn.href = '#';
        mBtn.onclick = function (e) {
          e.preventDefault();
          /* close mobile nav first */
          var ov = el('mobileNavOverlay'), hb = el('hamburgerBtn');
          if (ov) ov.classList.remove('open');
          if (hb) hb.classList.remove('open');
          document.body.classList.remove('nav-open');
          if (el('clientModal')) {
            openModal('clientModal');
          } else {
            window.location.href = 'index.html?signin=1';
          }
        };
      }
    }
  }

  /* ─── INIT ─── */

  window.addEventListener('load', async function () {
    if (!window.Clerk) { console.error('[auth] Clerk SDK not found'); return; }
    try {
      await window.Clerk.load();
      updateNav();

      /* Auto-open modal when redirected from a protected page */
      if (new URLSearchParams(window.location.search).get('signin') === '1') {
        if (el('clientModal')) openModal('clientModal');
      }
    } catch (err) {
      console.error('[auth] Init failed:', err);
    }
  });

})();
