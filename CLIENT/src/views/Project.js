import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import "./Tables.css";

// reactstrap components
import { Row, Col, Container } from "reactstrap";

import Header from "../components/Headers/Header";
import SelectedTicket from "../components/Tickets/SelectedTicket";
import ProjectTeamTable from "../components/Tables/ProjectTeamTable";
import ProjectTicketsTable from "../components/Tables/ProjectTicketsTable";

import API from "../utils/API";

const Project = () => {
  const projectId = useParams().id;

  // null until loaded, so empty lists only show once we know they're empty.
  const [projectData, setProjectData] = useState(null);
  const [projectTeam, setProjectTeam] = useState(null);
  const [projectTickets, setProjectTickets] = useState(null);
  const [isNewMemberOpen, setIsNewMemberOpen] = useState(false);
  const [isNewTicketOpen, setIsNewTicketOpen] = useState(false);
  const [isEditTicketOpen, setIsEditTicketOpen] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState("");
  const [selectedTicket, setSelectedTicket] = useState({});
  const [assignedDevs, setAssignedDevs] = useState([]);
  const [comments, setComments] = useState([]);

  const toggleNewMember = () => setIsNewMemberOpen(!isNewMemberOpen);
  const toggleCreateTicket = () => setIsNewTicketOpen(!isNewTicketOpen);
  const toggleEditTicket = () => setIsEditTicketOpen(!isEditTicketOpen);

  // update project team
  useEffect(() => {
    const abortController = new AbortController();

    async function fetchTeam() {
      try {
        const projectTeamRes = await API.getProjectUsers(
          projectId,
          abortController
        );

        setProjectTeam(projectTeamRes);
      } catch (err) {
        if (!abortController.signal.aborted) {
          console.log("Error fetching project team data", err);
        }
      }
    }

    fetchTeam();

    return () => {
      abortController.abort();
    };
  }, [projectId, isNewMemberOpen]);

  // update project data
  useEffect(() => {
    const abortController = new AbortController();

    async function fetchData() {
      try {
        const projectDataRes = await API.getProject(projectId, abortController);
        setProjectData(projectDataRes.data);

        const projectTicketsRes = await API.getProjectTickets(
          projectId,
          abortController
        );
        setProjectTickets(projectTicketsRes);
      } catch (err) {
        if (!abortController.signal.aborted) {
          console.log(`Error requesting project data: ${err}`);
        }
      }
    }
    fetchData();
    return () => {
      abortController.abort();
    };
  }, [projectId]);

  // update ticket data
  useEffect(() => {
    const abortController = new AbortController();

    async function fetchTicket() {
      // No ticket selected (e.g. it was just deleted): clear the details.
      if (!selectedTicketId) {
        setSelectedTicket({});
        setComments([]);
        setAssignedDevs([]);
        return;
      }

      try {
        // Loaded together and shown together, so the details, comments and
        // assignees always belong to the same ticket.
        const [ticket, comments, assignedDevs] = await Promise.all([
          API.getTicket(projectId, selectedTicketId, abortController),
          API.getTicketComments(selectedTicketId, abortController),
          API.getDevAssignments(selectedTicketId, abortController),
        ]);
        setSelectedTicket(ticket);
        setComments(comments);
        setAssignedDevs(assignedDevs);
      } catch (err) {
        if (!abortController.signal.aborted) {
          console.log(`Error requesting project data: ${err}`);
        }
      }
    }

    fetchTicket();

    return () => {
      abortController.abort();
    };
    // projectTickets: after a ticket is edited the list reloads, and so do
    // its details, so they show the changes.
  }, [selectedTicketId, projectId, projectTickets]);

  if (projectData && projectTeam && projectTickets) {
    return (
      <>
        <Header title={projectData.name} subtitle={projectData.description} />
        <Container className="mt--7 vh-70" fluid>
          <Row id={projectData.id}>
            <Col xl="4" className="mt-3">
              <ProjectTeamTable
                projectTeam={projectTeam}
                setProjectTeam={setProjectTeam}
                toggleNewMember={toggleNewMember}
                isNewMemberOpen={isNewMemberOpen}
                projectId={projectId}
              />
            </Col>
            <Col xl="8" className="mt-3">
              <ProjectTicketsTable
                projectId={projectId}
                projectTickets={projectTickets}
                setProjectTickets={setProjectTickets}
                projectTeam={projectTeam}
                selectedTicket={selectedTicket}
                selectedTicketId={selectedTicketId}
                setSelectedTicketId={setSelectedTicketId}
                toggleEditTicket={toggleEditTicket}
                toggleCreateTicket={toggleCreateTicket}
                // Edit Ticket opens once the ticket picked from the "⋮"
                // menu has loaded, never with the one picked before it.
                isEditTicketOpen={
                  isEditTicketOpen &&
                  String(selectedTicket.id) === String(selectedTicketId)
                }
                isNewTicketOpen={isNewTicketOpen}
                assignedDevs={assignedDevs}
              />
            </Col>
          </Row>
          <Row className="mt-5">
            <Col xl="12">
              <SelectedTicket
                hasTickets={projectTickets.length > 0}
                selectedTicket={selectedTicket}
                assignedDevs={assignedDevs}
                comments={comments}
                setComments={setComments}
              />
            </Col>
          </Row>
        </Container>
      </>
    );
  }

  // While loading: the page header with a blank title (a non-breaking space
  // keeps its height), instead of a blank page.
  return <Header title={" "} />;
};

export default Project;