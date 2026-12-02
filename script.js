(function () {
  "use strict";

  var EMAIL = "namratakhade27@gmail.com";

  // OPTIONAL: paste your Formspree endpoint here (https://formspree.io) so messages
  // arrive in your inbox without the visitor needing any email app.
  // Example: "https://formspree.io/f/abcdwxyz"
  var FORM_ENDPOINT = "";

  // ---------- Footer year ----------
  document.getElementById("year").textContent = new Date().getFullYear();

  // ---------- Theme toggle ----------
  var root = document.documentElement;
  var toggle = document.getElementById("themeToggle");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    toggle.setAttribute("aria-label", "Switch to " + (theme === "dark" ? "light" : "dark") + " theme");
  }
  applyTheme(root.getAttribute("data-theme") || "dark");

  toggle.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  // ---------- Navbar ----------
  var nav = document.getElementById("mainNav");
  function updateNav() { nav.classList.toggle("scrolled", window.scrollY > 20); }
  updateNav();
  window.addEventListener("scroll", updateNav, { passive: true });

  var menu = document.getElementById("navLinks");
  document.querySelectorAll("#navLinks a").forEach(function (link) {
    link.addEventListener("click", function () {
      if (menu.classList.contains("show")) bootstrap.Collapse.getOrCreateInstance(menu).hide();
    });
  });

  // ---------- Copy email ----------
  var copyBtn = document.getElementById("copyEmail");
  copyBtn.addEventListener("click", function () {
    function done() {
      copyBtn.textContent = "Copied";
      setTimeout(function () { copyBtn.textContent = "Copy"; }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(EMAIL).then(done, function () {
        window.prompt("Copy this email address:", EMAIL);
      });
    } else {
      window.prompt("Copy this email address:", EMAIL);
    }
  });

  // ---------- Contact form ----------
  var form = document.getElementById("contactForm");
  var status = document.getElementById("formStatus");

  function setStatus(html, type) {
    status.className = "form-status " + (type || "");
    status.innerHTML = html;
  }

  function fallbackLinks(subject, body) {
    var gmail = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(EMAIL) +
      "&su=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    var mailto = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    return { gmail: gmail, mailto: mailto };
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var name = document.getElementById("name");
    var email = document.getElementById("email");
    var message = document.getElementById("message");

    var valid = true;
    [name, email, message].forEach(function (field) {
      var ok = field.value.trim() !== "" && field.checkValidity();
      field.classList.toggle("is-invalid", !ok);
      if (!ok) valid = false;
    });
    if (!valid) { setStatus("", ""); return; }

    var subject = "Portfolio enquiry from " + name.value.trim();
    var body = message.value.trim() + "\n\nFrom: " + name.value.trim() + " (" + email.value.trim() + ")";
    var links = fallbackLinks(subject, body);
    var submitBtn = form.querySelector("button[type=submit]");

    // Option A: send through Formspree (works for every visitor, no email app needed)
    if (FORM_ENDPOINT) {
      submitBtn.disabled = true;
      setStatus("Sending...", "");
      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ name: name.value.trim(), email: email.value.trim(), message: message.value.trim() })
      }).then(function (res) {
        if (!res.ok) throw new Error("Request failed");
        form.reset();
        setStatus("Message sent. Thank you, I'll reply soon.", "ok");
      }).catch(function () {
        setStatus('Could not send the message. <a href="' + links.gmail + '" target="_blank" rel="noopener">Write it in Gmail</a> or email ' + EMAIL + ".", "err");
      }).finally(function () { submitBtn.disabled = false; });
      return;
    }

    // Option B (no setup): open a Gmail compose window; fall back to the default email app
    var win = window.open(links.gmail, "_blank", "noopener");
    if (win) {
      setStatus('Gmail opened with your message. Press Send there. Not signed in to Gmail? <a href="' + links.mailto + '">Use your email app</a> or copy ' + EMAIL + ".", "ok");
    } else {
      setStatus('Your browser blocked the new tab. <a href="' + links.gmail + '" target="_blank" rel="noopener">Open Gmail</a> or <a href="' + links.mailto + '">use your email app</a>.', "err");
    }
  });

  form.querySelectorAll("input, textarea").forEach(function (field) {
    field.addEventListener("input", function () { field.classList.remove("is-invalid"); });
  });
})();
