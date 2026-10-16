const progressBar = document.getElementById("progressBar");
const card = document.getElementById("card");

window.addEventListener("scroll", () => {
  const scrollY = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollRatio = scrollY / docHeight;

  const startHue = 220 + scrollRatio * 140;
  const endHue = startHue + 40;

  document.body.style.background = `linear-gradient(135deg, hsl(${startHue}, 75%, 50%), hsl(${endHue}, 75%, 50%))`;
  progressBar.style.width = `${scrollRatio * 100}%`;
});

card.addEventListener("mousemove", (e) => {
  const rect = card.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  const centerX = rect.width / 2;
  const centerY = rect.height / 2;

  const rotateX = ((y - centerY) / centerY) * -10;
  const rotateY = ((x - centerX) / centerX) * 10;

  card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
});

card.addEventListener("mouseleave", () => {
  card.style.transform = `rotateX(0deg) rotateY(0deg)`;
});
