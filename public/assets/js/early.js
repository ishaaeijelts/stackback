// Runs before the page renders (loaded in <head>, no defer). Kept tiny on purpose.
document.documentElement.classList.add('js');
// Do not allow other sites to show stackback.nl inside a frame (clickjacking).
if (window.top !== window.self) {
  try { window.top.location = window.self.location.href; } catch (e) { document.documentElement.style.display = 'none'; }
}
