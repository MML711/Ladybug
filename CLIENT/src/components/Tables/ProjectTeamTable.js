import React from "react";
import AddTeamMember from "../Forms/AddTeamMember";
import PaginationComponent from "./PaginationComponent";
import usePagination from "./usePagination";
import { EmptyRow } from "../EmptyState";
import { formatPhone } from "../../utils/phone";
import API from "../../utils/API";
import { isManager } from "../../utils/currentUser";

// reactstrap components
import {
  Card,
  CardHeader,
  DropdownMenu,
  DropdownItem,
  UncontrolledDropdown,
  DropdownToggle,
  Media,
  Table,
  Button,
  Row,
  Col,
  Modal,
  ModalHeader,
  CardFooter,
} from "reactstrap";

function ProjectTeamTable({
  projectTeam,
  setProjectTeam,
  toggleNewMember,
  isNewMemberOpen,
  projectId,
}) {
  const canManage = isManager();

  const teamMembersPerPage = 6;
  const { pageItems: teamMembersData, currentPage, setPage, pageCount, total } =
    usePagination(projectTeam, teamMembersPerPage);

  const removeTeamMember = async (user) => {
    const sure = window.confirm(
      `Remove ${user.first_name} ${user.last_name} from this project's team?`
    );
    if (!sure) return;

    const response = await API.removeTeamMember(projectId, user.user_id);

    if (!response.ok) {
      const { msg } = await response.json().catch(() => ({}));
      alert(msg || "Couldn't remove the team member");
      return;
    }

    const projectTeamRes = await API.getProjectUsers(projectId);
    setProjectTeam(projectTeamRes);
  };

  return (
    <Card className="shadow">
      <CardHeader className="border-0">
        <Row className="align-items-center">
          <Col>
            <h3 className="mb-0">Team</h3>
          </Col>

          <Col>
            <div className="col text-right">
              {canManage && (
                <Button color="primary" onClick={toggleNewMember} size="sm">
                  New Member
                </Button>
              )}

              <Modal isOpen={isNewMemberOpen} toggle={toggleNewMember}>
                <ModalHeader toggle={toggleNewMember}>Add Member</ModalHeader>
                <AddTeamMember
                  projectId={projectId}
                  toggle={toggleNewMember}
                  setProjectTeam={setProjectTeam}
                />
              </Modal>
            </div>
          </Col>
        </Row>
      </CardHeader>

      <Table className="align-items-center table-flush" responsive>
        <thead className="thead-light">
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Email</th>
            <th scope="col">Phone</th>
            <th scope="col" />
          </tr>
        </thead>
        <tbody>
          {projectTeam.length === 0 && (
            <EmptyRow colSpan={4} icon="ni ni-single-02">
              {canManage
                ? "No one is on this team yet. Add people with New Member."
                : "No one is on this team yet."}
            </EmptyRow>
          )}
          {teamMembersData.map((user) => {
            return (
              <tr key={user.user_id} className="teamRow">
                <th>
                  <Media>
                    {user.first_name} {user.last_name}
                  </Media>
                </th>
                <td>{user.email}</td>
                <td>{formatPhone(user.phone)}</td>
                <td className="text-right">
                  {canManage && (
                    <UncontrolledDropdown>
                      <DropdownToggle
                        className="btn-icon-only text-light"
                        role="button"
                        size="sm"
                        color=""
                        aria-label={`Actions for ${user.first_name} ${user.last_name}`}
                      >
                        <i className="fas fa-ellipsis-v" />
                      </DropdownToggle>
                      <DropdownMenu className="dropdown-menu-arrow" right>
                        <DropdownItem
                          onClick={() => removeTeamMember(user)}
                        >
                          Remove Team Member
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
      {pageCount > 1 && (
        <CardFooter>
          <PaginationComponent
            total={total}
            itemsPerPage={teamMembersPerPage}
            currentPage={currentPage}
            onPageChange={setPage}
          />
        </CardFooter>
      )}
    </Card>
  );
}

export default ProjectTeamTable;
