/**
 * Full-bleed CSS/26 editorial ambience layer — a radial-masked grid,
 * one restrained accent glow, and film grain over the token background.
 * Driven purely by tokens: `[data-wallpaper]` retunes the accent family,
 * `.light`/`.dark` resolve every surface via `light-dark()`.
 */
export function EditorialBackdrop() {
  return (
    <div
      aria-hidden="true"
      data-editorial-backdrop=""
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      <div className="ios-wallpaper-base absolute inset-0" />
      <div className="ed-gridback absolute inset-0" />
      <div className="ios-wallpaper-orb ios-wallpaper-orb-4" />
      <div className="ios-wallpaper-ribbon absolute inset-0" />
      <div className="ios-wallpaper-sheen absolute inset-0" />
      <div className="ios-wallpaper-grain absolute inset-0 opacity-60" />
    </div>
  );
}

export default EditorialBackdrop;
