window.addEventListener("pageswap", ({ activation, viewTransition }) => {
  if (!viewTransition) return;

  const destination = activation?.entry?.url;
  if (!destination || !new URL(destination).pathname.endsWith("/about.html")) {
    viewTransition.skipTransition();
  }
});
