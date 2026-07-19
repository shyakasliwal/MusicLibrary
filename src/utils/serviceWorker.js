export async function removeLegacyMockWorker() {
  if (!('serviceWorker' in navigator)) {
    return false;
  }

  const controllerUrl = navigator.serviceWorker.controller?.scriptURL;
  const controlledByMockWorker =
    controllerUrl && new URL(controllerUrl).pathname.endsWith('/mockServiceWorker.js');
  const registrations = await navigator.serviceWorker.getRegistrations();
  const mockRegistrations = registrations.filter((registration) => {
    const scriptUrl =
      registration.active?.scriptURL ??
      registration.waiting?.scriptURL ??
      registration.installing?.scriptURL;

    return scriptUrl && new URL(scriptUrl).pathname.endsWith('/mockServiceWorker.js');
  });

  await Promise.all(mockRegistrations.map((registration) => registration.unregister()));
  return Boolean(controlledByMockWorker);
}
