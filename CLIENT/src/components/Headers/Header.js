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
