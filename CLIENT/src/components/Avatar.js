import { useEffect, useState } from "react";

const SIZES = { sm: 36, md: 48, lg: 58, xl: 120 };

// A round profile picture. Shows the person's initials instead when they have
// no picture yet, or when the picture fails to load.
const Avatar = ({ src, firstName, lastName, size = "md", className = "" }) => {
  const [failed, setFailed] = useState(false);

  // Try again whenever the picture changes, e.g. after an upload.
  useEffect(() => setFailed(false), [src]);

  const name = `${firstName || ""} ${lastName || ""}`.trim();
  const initials =
    ((firstName || "").charAt(0) + (lastName || "").charAt(0)).toUpperCase();
  const px = SIZES[size] || SIZES.md;
  const style = { width: px, height: px, fontSize: px * 0.4, flexShrink: 0 };

  if (src && !failed) {
    return (
      <span className={`avatar rounded-circle ${className}`} style={style} title={name}>
        <img
          alt={name || "Profile"}
          src={src}
          onError={() => setFailed(true)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </span>
    );
  }

  return (
    <span
      className={`avatar rounded-circle bg-gradient-primary font-weight-bold ${className}`}
      style={style}
      role="img"
      aria-label={name || "Profile"}
      title={name}
    >
      {initials || <i className="ni ni-single-02" />}
    </span>
  );
};

export default Avatar;
