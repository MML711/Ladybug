import React, { useState, useEffect } from "react";
import CreateProject from "../Forms/CreateProject";
import UpdateProject from "../Forms/UpdateProject";
import PaginationComponent from "./PaginationComponent";
import usePagination from "./usePagination";

// reactstrap components
import {
  Card,
  CardHeader,
  CardFooter,
  DropdownMenu,
  DropdownItem,
  UncontrolledDropdown,
  DropdownToggle,
  Media,
  Table,
  Button,
  Row,
  Modal,
  ModalHeader,
  Container,
} from "reactstrap";

import { Link } from "react-router-dom";

import API from "../../utils/API";
import { getRole, isManager } from "../../utils/currentUser";
import UsersCell from "./UsersCell";
import { EmptyRow } from "../EmptyState";

const ProjectsTable = () => {
  // Admins and project managers can create projects. Each project then says
  // whether you may manage it (project.can_manage, from the API): admins
  // manage every project, project managers the ones whose team they're on.
  const canCreate = isManager();
  const [projects, setProjects] = useState(null); // null until loaded
  const [isNewProjectOpen, setIsNewProjectOpen] = useState(false);
  const [isEditProjectOpen, setIsEditProjectOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [selectedProjectData, setSelectedProjectData] = useState(null);
  const [selectedProjectTeam, setSelectedProjectTeam] = useState([]);
  const [allUsers, setAllUsers] = useState([]);

  const projectsPerPage = 6;
  const { pageItems: projectData, currentPage, setPage, pageCount, total } =
    usePagination(projects, projectsPerPage);

  const toggleNewProject = () => setIsNewProjectOpen(!isNewProjectOpen);
  const toggleEditProject = () => setIsEditProjectOpen(!isEditProjectOpen);
  const resetProjectId = () => setSelectedProjectId(null);

  //fetch all users
  useEffect(() => {
    let isRendered = true;

    // Everyone, for Edit Project's team picker. Only managers can edit.
    async function fetchUsers() {
      try {
        const users = await API.getUsers();
        if (isRendered === true) setAllUsers(users);
      } catch (err) {
        console.log(err);
      }
    }

    if (canCreate) fetchUsers();

    return () => {
      isRendered = false;
    };
  }, [canCreate]);

  useEffect(() => {
    let isRendered = true;
    async function fetchProject() {
      // Forget the last project's details, so the Edit Project form waits
      // for this one's instead of opening with the old ones.
      setSelectedProjectData(null);

      if (selectedProjectId) {
        try {
          const [projectData, projectTeam] = await Promise.all([
            API.getProject(selectedProjectId),
            API.getProjectUsers(selectedProjectId),
          ]);

          if (isRendered === true) {
            setSelectedProjectTeam(projectTeam.map((user) => user.user_id));
            setSelectedProjectData(projectData);
          }
        } catch (err) {
          console.log(err);
        }
      }
    }

    fetchProject();

    return () => {
      isRendered = false;
    };
  }, [selectedProjectId]);

  useEffect(() => {
    let isRendered = true;
    async function fetchProjects() {
      try {
        const projectsData = await API.getProjects();

        if (isRendered === true) setProjects(projectsData);
      } catch (err) {
        console.error("Couldn't load the projects:", err);
      }
    }

    fetchProjects();

    return () => {
      isRendered = false;
    };
  }, [isNewProjectOpen, selectedProjectId]);

  const deleteProject = async (project) => {
    const sure = window.confirm(
      `Delete "${project.name}"? Its tickets and comments are deleted too. This can't be undone.`
    );
    if (!sure) return;

    try {
      const response = await API.deleteProject(project.id);

      if (!response.ok) {
        const { msg } = await response.json().catch(() => ({}));
        alert(msg || "Couldn't delete the project");
        return;
      }

      setProjects(await API.getProjects());
    } catch (err) {
      console.log(err);
    }
  };

  if (projects) {
    return (
      <>
        <Card className="shadow">
          <CardHeader className="border-0">
            <Row className="ml-2 align-items-center">
              <h3 className="mb-0">Projects</h3>
              <div className="col text-right">
                {canCreate && (
                  <Button color="primary" onClick={toggleNewProject} size="sm">
                    New Project
                  </Button>
                )}

                <Modal isOpen={isNewProjectOpen} toggle={toggleNewProject}>
                  <Container className="m-4 align-self-center" fluid>
                    <ModalHeader toggle={toggleNewProject}>
                      Add New Project
                    </ModalHeader>
                    <CreateProject
                      toggle={toggleNewProject}
                      setProjects={setProjects}
                    />
                  </Container>
                </Modal>
              </div>
            </Row>
          </CardHeader>

          <Table className="align-items-center table-flush" responsive>
            <thead className="thead-light">
              <tr>
                <th scope="col">Project</th>
                <th scope="col">Description</th>
                <th scope="col">Open tickets</th>
                <th scope="col">Team</th>
                <th scope="col" />
              </tr>
            </thead>
            <tbody>
              {projects.length === 0 && (
                <EmptyRow colSpan={5} icon="ni ni-folder-17">
                  {getRole() === "admin"
                    ? "No projects yet. Create the first one with New Project."
                    : canCreate
                    ? "You're not on any project's team yet. Create one with New Project."
                    : "You're not on any project's team yet. A project manager can add you."}
                </EmptyRow>
              )}
              {projectData.map((project) => {
                return (
                  <tr key={project.id}>
                    <th scope="row">
                      <Link to={`/project/${project.id}`}>
                        <Media>
                          <span>{project.name} </span>
                        </Media>
                      </Link>
                    </th>
                    <td
                      style={{
                        whiteSpace: "unset",
                        wordWrap: "break-word",
                      }}
                    >
                      <span>{project.description}</span>
                    </td>
                    {/* Any status but "resolved" (counted by the API). */}
                    <td className={project.open_tickets ? "" : "text-muted"}>
                      {project.open_tickets}
                    </td>
                    <td>
                      <UsersCell
                        projectId={project.id}
                        selectedProjectId={selectedProjectId}
                      />
                    </td>
                    <td className="text-right">
                      {project.can_manage && (
                        <UncontrolledDropdown>
                          <DropdownToggle
                            className="btn-icon-only text-light"
                            role="button"
                            size="sm"
                            color=""
                            // Not event.target.id: a click on the icon
                            // inside the button would give the icon's (none).
                            onClick={() => setSelectedProjectId(project.id)}
                            aria-label={`Actions for ${project.name}`}
                          >
                            <i className="fas fa-ellipsis-v" />
                          </DropdownToggle>
                          <DropdownMenu className="dropdown-menu-arrow" right>
                            <DropdownItem onClick={toggleEditProject}>
                              Edit Project
                            </DropdownItem>
                            <DropdownItem
                              onClick={() => {
                                deleteProject(project);
                              }}
                            >
                              Delete Project
                            </DropdownItem>
                          </DropdownMenu>
                        </UncontrolledDropdown>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
          {/* Opens once the chosen project's details have loaded */}
          <Modal
            isOpen={
              isEditProjectOpen &&
              String(selectedProjectData?.id) === String(selectedProjectId)
            }
            toggle={toggleEditProject}
          >
            <Container className="m-4 align-self-center" fluid>
              <ModalHeader toggle={toggleEditProject}>Edit Project</ModalHeader>
              {/* The form also renders while the window fades out after a
                  save, by which time the project has been cleared. */}
              {selectedProjectData && (
                <UpdateProject
                  key={selectedProjectData.id}
                  toggle={toggleEditProject}
                  setProjects={setProjects}
                  resetProjectId={resetProjectId}
                  projectData={selectedProjectData}
                  projectTeam={selectedProjectTeam}
                  allUsers={allUsers}
                />
              )}
            </Container>
          </Modal>
          {pageCount > 1 && (
            <CardFooter className="py-4">
              <PaginationComponent
                total={total}
                itemsPerPage={projectsPerPage}
                currentPage={currentPage}
                onPageChange={setPage}
              />
            </CardFooter>
          )}
        </Card>
      </>
    );
  }

  // While the projects load: the same card, without rows yet.
  return (
    <Card className="shadow">
      <CardHeader className="border-0">
        <h3 className="mb-0 ml-2">Projects</h3>
      </CardHeader>
      <div style={{ minHeight: 200 }} />
    </Card>
  );
};

export default ProjectsTable;