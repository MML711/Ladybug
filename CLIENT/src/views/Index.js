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
import { useEffect, useState } from "react";
// node.js library that concatenates classes (strings)
// import classnames from "classnames";
// javascipt plugin for creating charts
import Chart from "chart.js";
// react plugin used to create charts
// import { Line, Bar } from "react-chartjs-2";
// reactstrap components
import {
  // Button,
  // Card,
  // CardHeader,
  // CardBody,
  // NavItem,
  // NavLink,
  // Nav,
  // Progress,
  // Table,
  Container,
  Row,
  Col,
} from "reactstrap";

// core components
import {
  chartOptions,
  parseOptions,
  // chartExample1,
  // chartExample2,
} from "variables/charts.js";

import Header from "components/Headers/Header.js";
import ProjectsTable from "../components/Tables/ProjectsTable";
import TicketsPieChart from "components/Charts/TicketsPieChart";
import API from "../utils/API";

const Index = (props) => {
  // null until loaded, so the charts can tell "loading" from "no tickets".
  const [userTickets, setUserTickets] = useState(null);

  if (window.Chart) {
    parseOptions(Chart, chartOptions());
  }

  useEffect(() => {
    //flag for async useEffect cleanup
    const abortController = new AbortController();

    //TODO: fetch user tickets. create backend and front end route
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
        subtitle="Every project, and your tickets by type, priority and status."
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
