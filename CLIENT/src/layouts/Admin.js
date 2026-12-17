/*!

=========================================================
* Argon Dashboard React - v1.2.3
=========================================================

* Product Page: https://www.creative-tim.com/product/argon-dashboard-react
* Copyright 2023 Creative Tim (https://www.creative-tim.com)
* Licensed under MIT (https://github.com/creativetimofficial/argon-dashboard-react/blob/master/LICENSE.md)

* Coded by Creative Tim

=========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

*/
import React from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useLocation, Route, Routes, Navigate } from "react-router-dom";
// reactstrap components
import { Container } from "reactstrap";
// core components
import AdminNavbar from "components/Navbars/AdminNavbar.js";
import AdminFooter from "components/Footers/AdminFooter.js";
import AdminSidebar from "components/Sidebar/AdminSidebar.js";

import routes from "routes.js";
import { getRole } from "utils/currentUser";
import { rememberRole } from "utils/session";
import { AuthContext } from "context/AuthContext";
import API from "utils/API";

// The shell for every signed-in page, whatever the user's role.
const Admin = (props) => {
  const mainContent = React.useRef(null);
  const location = useLocation();
  const { setValues: setNavbarUser } = React.useContext(AuthContext);

  // Once per visit (and straight after signing in): your name, photo and
  // role as the API has them now, since an admin may have changed them. If
  // your role changed, the page reloads so the menus and buttons match it.
  React.useEffect(() => {
    const abortController = new AbortController();
    API.getMe(abortController)
      .then((me) => {
        setNavbarUser(me.first_name, me.last_name, me.profile_picture);
        if (me.user_authority !== getRole()) {
          rememberRole(me.user_authority);
          window.location.reload();
        }
      })
      .catch(() => {}); // the page's own requests report any problem
    return () => abortController.abort();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    document.documentElement.scrollTop = 0;
    document.scrollingElement.scrollTop = 0;
    mainContent.current.scrollTop = 0;
  }, [location]);

  const getRoutes = (routes) => {
    const isAdmin = getRole() === "admin";

    return routes
      .filter((prop) => prop.layout === "app")
      .map((prop, key) => (
        <Route
          path={prop.path}
          element={
            prop.adminOnly && !isAdmin ? (
              <Navigate to="/index" replace />
            ) : (
              <prop.component {...props} />
            )
          }
          key={key}
        />
      ));
  };

  const getBrandText = (path) => {
    for (let i = 0; i < routes.length; i++) {
      if (routes[i].path.indexOf(":") !== -1) {
        if (
          props?.location?.pathname.indexOf(
            routes[i].layout +
              routes[i].path.slice(0, routes[i].path.indexOf(":"))
          ) !== -1
        ) {
          return routes[i].name;
        }
      } else if (
        props?.location?.pathname.indexOf(routes[i].layout + routes[i].path) !==
        -1
      ) {
        return routes[i].name;
      }
    }
    return "Brand";
  };

  return (
    <>
      <AdminSidebar {...props} routes={routes} />
      <div className="main-content" ref={mainContent}>
        <AdminNavbar
          {...props}
          brandText={getBrandText(props?.location?.pathname)}
        />
        <Routes>
          {getRoutes(routes)}
          <Route path="*" element={<Navigate to="/index" replace />} />
        </Routes>
        <Container fluid>
          <AdminFooter />
        </Container>
        {/* Pop-up messages from any page, such as "Your details were saved" */}
        <ToastContainer />
      </div>
    </>
  );
};

export default Admin;
