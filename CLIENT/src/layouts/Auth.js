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
import { useLocation, Route, Routes, Navigate, useNavigate } from "react-router-dom";
// reactstrap components
import { Card, Container, Row, Col } from "reactstrap";

import routes from "routes.js";
import Logo from "components/Logo";
import ladybug from "assets/img/brand/ladybug-mark.png";

const FEATURES = [
  ["ni ni-folder-17", "Projects with their own teams"],
  ["ni ni-bullet-list-67", "Tickets with a priority, a status and assignees"],
  ["ni ni-chat-round", "A comment thread on every ticket"],
];

// The sign-in and sign-up pages: one card with the brand on the left and the
// form on the right. On small screens only the form is shown.
const Auth = (props) => {
  const mainContent = React.useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  React.useEffect(() => {
    document.documentElement.scrollTop = 0;
    document.scrollingElement.scrollTop = 0;
    mainContent.current.scrollTop = 0;
  }, [location]);

  const getRoutes = (routes) => {
    return routes.map((prop, key) => {
      if (prop.layout === "auth") {
        return (
          <Route path={prop.path} element={<prop.component {...props} navigate={navigate} />} key={key} exact />
        );
      } else {
        return null;
      }
    });
  };

  return (
    <div
      className="main-content position-relative min-vh-100 d-flex flex-column justify-content-center py-5"
      ref={mainContent}
    >
      {/* The top half uses the same background as the signed-in pages */}
      <div
        className="header bg-white position-absolute w-100"
        style={{ top: 0, left: 0, height: "50%" }}
      >
        <span className="mask bg-gradient-default opacity-8" />
      </div>
      <Container className="position-relative">
        <Row className="justify-content-center">
          <Col xl="9" lg="11">
            <Card className="shadow border-0 overflow-hidden">
              <Row noGutters>
                {/* Brand panel, hidden on small screens */}
                <Col
                  md="5"
                  className="d-none d-md-flex flex-column bg-gradient-default text-white p-5 position-relative"
                >
                  <Logo light tagline className="align-self-start" />
                  {/* A large, faint ladybug behind the text */}
                  <img
                    src={ladybug}
                    alt=""
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      right: "1.5rem",
                      top: "50%",
                      transform: "translateY(-50%)",
                      height: "220px",
                      opacity: 0.15,
                    }}
                  />
                  <div className="my-auto py-4 position-relative">
                    <h2 className="text-white mb-4">
                      Track every bug from report to fix.
                    </h2>
                    <ul className="list-unstyled mb-0">
                      {FEATURES.map(([icon, text]) => (
                        <li key={text} className="d-flex mb-2">
                          <i className={`${icon} mt-1 mr-3`} />
                          <span>{text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Col>
                <Col md="7" className="bg-white p-4 p-lg-5">
                  <div className="d-md-none mb-4">
                    <Logo size="sm" />
                  </div>
                  <Routes>
                    {getRoutes(routes)}
                    <Route path="*" element={<Navigate to="/auth/login" replace />} />
                  </Routes>
                </Col>
              </Row>
            </Card>
            <p className="text-center text-muted mt-4 mb-0">
              <small>© {new Date().getFullYear()} Ladybug</small>
            </p>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Auth;
