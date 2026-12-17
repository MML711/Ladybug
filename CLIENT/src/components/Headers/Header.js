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

// reactstrap components
import { Container, Row, Col } from "reactstrap";
import HeaderLadybug from "./HeaderLadybug";

// The banner at the top of every signed-in page: the page title on a dark blue
// background, with a faint ladybug on the right. The page's cards overlap its
// bottom edge (they start with className="mt--7").
const Header = ({ title, subtitle }) => {
  return (
    <div className="header bg-white pb-8 pt-5 pt-md-8">
      <HeaderLadybug />
      <span className="mask bg-gradient-default opacity-8" />
      <Container fluid>
        <Row>
          <Col lg="7" md="10">
            <h1 className="display-3 text-white mb-0">{title}</h1>
            {subtitle && <p className="text-white mt-1 mb-0">{subtitle}</p>}
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Header;
