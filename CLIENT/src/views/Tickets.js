import React, { useEffect, useState } from "react";
import API from "../utils/API";
import moment from "moment";
import PaginationComponent from "../components/Tables/PaginationComponent";
import usePagination from "../components/Tables/usePagination";
import { EmptyRow } from "../components/EmptyState";
import "./Tables.css";
import { useNavigate } from "react-router-dom";

// reactstrap components
import {
  Card,
  CardHeader,
  CardFooter,
  Media,
  Table,
  Container,
  Row,
} from "reactstrap";

import Header from "components/Headers/Header.js";

const Tickets = (props) => {
  // null until loaded, so "no tickets" only shows once we know there are none.
  const [userTickets, setUserTickets] = useState(null);
  const ticketsPerPage = 10;
  const { pageItems: ticketsData, currentPage, setPage, pageCount, total } =
    usePagination(userTickets, ticketsPerPage);

  // "3 days ago": how long the ticket has been open.
  const opened = (timestamp) => moment(timestamp).fromNow();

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

  let navigate = useNavigate();
  const handleLink = (projectId) => {
    navigate(`/project/${projectId}`);
  };

  return (
    <>
      <Header
        title="My tickets"
        subtitle="Every ticket you've opened, across all projects."
      />
      {/* Page content */}
      <Container className="mt--7" fluid>
        {/* Table */}
        <Row>
          <div className="col">
            <Card className="shadow">
              <CardHeader className="border-0">
                <h3 className="mb-0">Tickets</h3>
              </CardHeader>
              <Table className="align-items-center table-flush" responsive>
                <thead className="thead-light">
                  <tr>
                    <th scope="col">Project</th>
                    <th scope="col">Ticket</th>
                    <th scope="col">Status</th>
                    <th scope="col">Opened</th>
                    <th scope="col">Priority</th>
                  </tr>
                </thead>
                <tbody>
                  {userTickets?.length === 0 && (
                    <EmptyRow colSpan={5} icon="ni ni-bullet-list-67">
                      You haven't opened any tickets yet. Open a project and
                      add one with New Ticket.
                    </EmptyRow>
                  )}
                  {ticketsData.map((ticket) => {
                    return (
                      <tr
                        key={ticket.id}
                        id={ticket.id}
                        className="ticketRow"
                        onClick={() => handleLink(ticket.project_id)}
                      >
                        <th scope="row">
                          <Media>
                            <span className="mb-0 text-sm">
                              {ticket.project_name}
                            </span>
                          </Media>
                        </th>
                        <td>{ticket.title}</td>
                        <td>{ticket.status}</td>
                        <td>{opened(ticket.created_at)}</td>
                        <td>{ticket.priority}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
              {pageCount > 1 && (
                <CardFooter className="py-4">
                  <PaginationComponent
                    total={total}
                    itemsPerPage={ticketsPerPage}
                    currentPage={currentPage}
                    onPageChange={setPage}
                  />
                </CardFooter>
              )}
            </Card>
          </div>
        </Row>
      </Container>
    </>
  );
};

export default Tickets;