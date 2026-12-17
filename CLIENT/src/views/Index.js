import { useEffect, useState } from "react";
import { Container, Row, Col } from "reactstrap";

import Header from "components/Headers/Header.js";
import ProjectsTable from "../components/Tables/ProjectsTable";
import TicketsPieChart from "components/Charts/TicketsPieChart";
import API from "../utils/API";
import { getRole } from "../utils/currentUser";

const Index = (props) => {
  // null until loaded, so the charts can tell "loading" from "no tickets".
  const [userTickets, setUserTickets] = useState(null);

  useEffect(() => {
    // Cancels the request if the page closes before it finishes.
    const abortController = new AbortController();

    async function fetchUserTickets() {
      try {
        const userTicketsRes = await (
          await API.getUserTickets(abortController)
        ).json();

        setUserTickets(userTicketsRes);
      } catch (err) {
        if (!abortController.signal.aborted) {
          console.log("Error fetching user tickets", err);
        }
      }
    }

    fetchUserTickets();
    return () => {
      abortController.abort();
    };
  }, []);

  return (
    <>
      <Header
        title="Dashboard"
        subtitle={
          getRole() === "admin"
            ? "Every project, and your tickets by type, priority and status."
            : "The projects you're on, and your tickets by type, priority and status."
        }
      />
      {/* Page content */}
      <Container className="mt--7 h-100" fluid>
        <Row>
          <Col className="mb-5 mb-xl-0" xl="12">
            <ProjectsTable />
          </Col>
        </Row>

        <Row className="mt-5">
          <Col xl="4" className="mb-2">
            <TicketsPieChart userTickets={userTickets} focus={"type"} />
          </Col>
          <Col xl="4" className="mb-2">
            <TicketsPieChart userTickets={userTickets} focus={"priority"} />
          </Col>
          <Col xl="4" className="mb-2">
            <TicketsPieChart userTickets={userTickets} focus={"status"} />
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default Index;
