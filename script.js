// PERSONALIZE THESE SETTINGS BEFORE PUBLISHING
const CONFIG = {
  // Example: "hello@yourdomain.com"
  email: "YOUR_EMAIL@example.com",
  // WhatsApp number with country code, digits only. Example Bangladesh: 8801XXXXXXXXX
  whatsapp: "YOUR_WHATSAPP_NUMBER",
  // Optional secure form endpoint from Formspree, your own backend, etc.
  // Leave empty to use the mailto fallback.
  formEndpoint: "",
  // Replace # links in the HTML with your real social profile URLs.
};

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
menuToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});
navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

const themeToggle = document.getElementById("themeToggle");
const savedTheme = localStorage.getItem("meharin-theme");
if (savedTheme === "dark") document.body.classList.add("dark");
themeToggle.textContent = document.body.classList.contains("dark") ? "☀" : "☾";
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const dark = document.body.classList.contains("dark");
  themeToggle.textContent = dark ? "☀" : "☾";
  localStorage.setItem("meharin-theme", dark ? "dark" : "light");
});

document.getElementById("year").textContent = new Date().getFullYear();
window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  document.getElementById("scrollProgress").style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
});

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

document.querySelectorAll(".filter-btn").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    button.classList.add("active");
    const filter = button.dataset.filter;
    document.querySelectorAll(".project-card").forEach(card => {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
    });
  });
});

const modal = document.getElementById("projectModal");
const closeModal = () => { modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); };
document.querySelectorAll(".project-view").forEach(button => button.addEventListener("click", () => {
  document.getElementById("modalTitle").textContent = button.dataset.title;
  document.getElementById("modalDesc").textContent = button.dataset.desc;
  modal.classList.add("open"); modal.setAttribute("aria-hidden", "false");
  document.getElementById("modalClose").focus();
}));
document.getElementById("modalClose").addEventListener("click", closeModal);
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

const whatsappText = document.getElementById("whatsappText");
if (CONFIG.whatsapp && CONFIG.whatsapp !== "YOUR_WHATSAPP_NUMBER") {
  whatsappText.href = `https://wa.me/${CONFIG.whatsapp}`;
  whatsappText.textContent = "Chat with me on WhatsApp";
  whatsappText.target = "_blank";
  whatsappText.rel = "noopener noreferrer";
} else {
  whatsappText.addEventListener("click", e => { e.preventDefault(); alert("Please add your WhatsApp number in script.js first."); });
}

document.getElementById("contactForm").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.currentTarget;
  const message = document.getElementById("formMessage");
  if (!form.reportValidity()) return;
  const data = Object.fromEntries(new FormData(form).entries());
  const submit = form.querySelector("button[type=submit]");
  submit.disabled = true; submit.textContent = "Sending...";
  try {
    if (CONFIG.formEndpoint) {
      const response = await fetch(CONFIG.formEndpoint, {
        method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error("Submission failed");
      message.textContent = "Thank you! Your message has been sent.";
      form.reset();
    } else if (CONFIG.email !== "YOUR_EMAIL@example.com") {
      const subject = encodeURIComponent(data.subject);
      const body = encodeURIComponent(`Name: ${data.name}\nEmail: ${data.email}\n\n${data.message}`);
      window.location.href = `mailto:${CONFIG.email}?subject=${subject}&body=${body}`;
      message.textContent = "Your email app should open with the message ready. Send it there to complete delivery.";
    } else {
      message.textContent = "Please configure CONFIG.email or CONFIG.formEndpoint in script.js before accepting messages.";
    }
  } catch (err) {
    message.textContent = "Sorry, your message could not be sent. Please try again or contact me directly.";
  } finally {
    submit.disabled = false; submit.innerHTML = 'Send Message <span>↗</span>';
  }
});
