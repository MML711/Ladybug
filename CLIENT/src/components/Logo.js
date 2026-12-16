// The Ladybug logo: the bug, the name, and optionally "Bug tracker" under it.
// The name is text, not part of an image, so it stays sharp at any size and
// screen readers read it. The font is bundled with the app, not loaded from
// Google.
import "@fontsource/dancing-script/700.css";
import mark from "assets/img/brand/ladybug-mark.png";

// Heights in pixels: the bug image and the name's font size.
const SIZES = {
  sm: { bug: 38, name: 32 }, // sidebar
  md: { bug: 52, name: 42 }, // sign-in and sign-up pages
};

// `light` is for dark backgrounds: white text instead of navy.
const Logo = ({ size = "md", light = false, tagline = false, className = "" }) => {
  const { bug, name } = SIZES[size];
  return (
    <span
      className={`d-inline-flex align-items-center ${className}`}
      style={{ color: light ? "#fff" : "#172b4d" }}
    >
      <img src={mark} alt="" style={{ height: bug }} />
      <span className="d-flex flex-column" style={{ marginLeft: name * 0.3, lineHeight: 1 }}>
        <span style={{ fontFamily: "'Dancing Script', cursive", fontWeight: 700, fontSize: name }}>
          Ladybug
        </span>
        {tagline && (
          <span
            className="text-uppercase font-weight-bold"
            style={{ fontSize: name * 0.24, letterSpacing: "0.22em", opacity: 0.7, marginTop: name * 0.1 }}
          >
            Bug tracker
          </span>
        )}
      </span>
    </span>
  );
};

export default Logo;
