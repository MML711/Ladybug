import ladybug from "assets/img/brand/ladybug-mark.png";

// A faint ladybug on the right of a page header. Put it before the header's
// mask, so the mask's blue tints it. Hidden on small screens, where it would
// sit behind the title.
const HeaderLadybug = () => (
  <img
    src={ladybug}
    alt=""
    aria-hidden="true"
    className="d-none d-lg-block"
    style={{ position: "absolute", right: "4rem", bottom: "7rem", height: "130px" }}
  />
);

export default HeaderLadybug;
