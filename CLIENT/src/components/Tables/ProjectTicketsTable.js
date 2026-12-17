import React from "react";
import "../../views/Tables.css";

// reactstrap components
import {
  Card,
  CardHeader,
  DropdownMenu,
  DropdownItem,
  UncontrolledDropdown,
  DropdownToggle,
  Table,
  Button,
  Row,
  Col,
  Container,
  Modal,
  ModalHeader,
  CardFooter,
} from "reactstrap";

import PaginationComponent from "./PaginationComponent";
import usePagination from "./usePagination";
import { EmptyRow } from "../EmptyState";
import RelativeTime from "../RelativeTime";
import CreateTicket from "../Forms/CreateTicket";
import UpdateTicket from "../Forms/UpdateTicket";
import API from "../../utils/API";

const ProjectTicketsTable = ({
  projectId,
  projectTickets,
  setProjectTickets,
  projectTeam,
  selectedTicket,
  selectedTicketId,
  setSelectedTicketId,
  toggleCreateTicket,
  toggleEditTicket,
  isNewTicketOpen,
  isEditTicketOpen,
  assignedDevs,
}) => {

  const ticketsPerPage = 6;
  const { pageItems: ticketsData, currentPage, setPage, pageCount, total } =
    usePagination(projectTickets, ticketsPerPage);

  const deleteTicket = async (ticket) => {
    const sure = window.confirm(
      `Delete the ticket "${ticket.title}" and its comments? This can't be undone.`
    );
    if (!sure) return;

    const response = await API.deleteTicket(projectId, ticket.id);

    if (!response.ok) {
      const { msg } = await response.json().catch(() => ({}));
      alert(msg || "Couldn't delete the ticket");
      return;
    }

    // Opening the "⋮" menu selected this ticket; it's gone now.
    setSelectedTicketId("");

    const projectTicketsRes = await API.getProjectTickets(projectId);
    setProjectTickets(projectTicketsRes);
  };

  return (
    <Card className="shadow">
      <CardHeader>
        <Row className="align-items-center">
          <Col>
            <h3 className="mb-0">Tickets</h3>
          </Col>
          <Col>
            <div className="col text-right">
              <Button color="primary" onClick={toggleCreateTicket} size="sm">
                New Ticket
              </Button>

              <Modal isOpen={isNewTicketOpen} toggle={toggleCreateTicket}>
                <Container className="m-4 align-self-center" fluid>
                  <ModalHeader toggle={toggleCreateTicket}>
                    Create Ticket
                  </ModalHeader>
                  <CreateTicket
                    team={projectTeam}
                    toggle={toggleCreateTicket}
                    setProjectTickets={setProjectTickets}
                  />
                </Container>
              </Modal>
            </div>
          </Col>
        </Row>
      </CardHeader>
      <Table className="align-items-center table-flush" responsive>
        <thead className="thead-light">
          <tr>
            <th scope="col">Ticket Title</th>
            <th scope="col">Description</th>
            <th scope="col">Opened by</th>
            <th scope="col" />
          </tr>
        </thead>
        <tbody>
          {projectTickets.length === 0 && (
            <EmptyRow colSpan={4} icon="ni ni-bullet-list-67">
              No tickets yet. Add the first one with New Ticket.
            </EmptyRow>
          )}
          {ticketsData.map((ticket) => {
            // The ticket shown in Ticket details below
            const isSelected = String(ticket.id) === String(selectedTicketId);

            return (
              <tr
                key={ticket.id}
                id={ticket.id}
                className={isSelected ? "ticketRow is-selected" : "ticketRow"}
                aria-current={isSelected ? "true" : undefined}
                onClick={() => {
                  setSelectedTicketId(ticket.id);
                }}
              >
                <th className="ticketTitle">{ticket.title}</th>
                <td>
                  {/* The first two lines; Ticket details shows all of it. */}
                  <div className="ticketDescription" title={ticket.description}>
                    {ticket.description}
                  </div>
                </td>
                {/* Who opened it, and when underneath: one column, so the
                    table still fits beside the team card. */}
                <td key={ticket.user_id}>
                  {ticket.first_name} {ticket.last_name}
                  <small className="d-block text-muted">
                    <RelativeTime value={ticket.created_at} />
                  </small>
                </td>
                <td className="text-right">
                  {/* can_edit and can_delete come from the API: the
                      ticket's author, its assignees (edit only) and the
                      project's managers. */}
                  {(ticket.can_edit || ticket.can_delete) && (
                    <UncontrolledDropdown>
                      <DropdownToggle
                        className="btn-icon-only text-light"
                        role="button"
                        size="sm"
                        color=""
                        onClick={() => {
                          setSelectedTicketId(ticket.id);
                        }}
                        aria-label={`Actions for ${ticket.title}`}
                      >
                        <i className="fas fa-ellipsis-v" />
                      </DropdownToggle>
                      <DropdownMenu className="dropdown-menu-arrow" right>
                        {ticket.can_edit && (
                          <DropdownItem onClick={toggleEditTicket}>
                            Edit Ticket
                          </DropdownItem>
                        )}

                        {ticket.can_delete && (
                          <DropdownItem
                            onClick={() => {
                              deleteTicket(ticket);
                            }}
                          >
                            Delete Ticket
                          </DropdownItem>
                        )}
                      </DropdownMenu>
                    </UncontrolledDropdown>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
      <Modal isOpen={isEditTicketOpen} toggle={toggleEditTicket}>
        <Container className="m-4 align-self-center" fluid>
          <ModalHeader toggle={toggleEditTicket}>Edit Ticket</ModalHeader>
          <UpdateTicket
            team={projectTeam}
            ticketData={selectedTicket}
            toggle={toggleEditTicket}
            setProjectTickets={setProjectTickets}
            assignedDevs={assignedDevs}
          />
        </Container>
      </Modal>
      {pageCount > 1 && (
        <CardFooter>
          <PaginationComponent
            total={total}
            itemsPerPage={ticketsPerPage}
            currentPage={currentPage}
            onPageChange={setPage}
          />
        </CardFooter>
      )}
    </Card>
  );
};

export default ProjectTicketsTable;