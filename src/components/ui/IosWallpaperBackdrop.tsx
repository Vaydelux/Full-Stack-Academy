/**
 * Full-bleed iOS 28 Liquid Glass sculptural silk & luminous mesh wallpaper.
 * Driven purely by `[data-wallpaper]` and `.light`/`.dark` CSS custom properties
 * so frosted Liquid Glass surfaces visibly refract depth, color, and light.
 */
export function IosWallpaperBackdrop() {
  return (
    <div
      aria-hidden="true"
      data-ios-wallpaper-backdrop=""
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      <div className="ios-wallpaper-base absolute inset-0" />
      <div className="ios-wallpaper-orb ios-wallpaper-orb-1" />
      <div className="ios-wallpaper-orb ios-wallpaper-orb-2" />
      <div className="ios-wallpaper-orb ios-wallpaper-orb-3" />
      <div className="ios-wallpaper-orb ios-wallpaper-orb-4" />
      <div className="ios-wallpaper-ribbon absolute inset-0" />
      <div className="ios-wallpaper-sheen absolute inset-0" />
      <div className="ios-wallpaper-grain absolute inset-0 opacity-60" />
    </div>
  );
}

export default IosWallpaperBackdrop;
