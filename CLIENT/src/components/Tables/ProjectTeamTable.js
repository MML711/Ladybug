import React from "react";
import { useNavigate } from "react-router-dom";
import AddTeamMember from "../Forms/AddTeamMember";
import PaginationComponent from "./PaginationComponent";
import usePagination from "./usePagination";
import { EmptyRow } from "../EmptyState";
import Avatar from "../Avatar";
import "../../views/Tables.css";
import { formatPhone } from "../../utils/phone";
import API from "../../utils/API";
import { getRole, getUserId } from "../../utils/currentUser";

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
  canManage, // admins, and project managers on this team (from the API)
}) {
  const navigate = useNavigate();

  const teamMembersPerPage = 6;
  const { pageItems: teamMembersData, currentPage, setPage, pageCount, total } =
    usePagination(projectTeam, teamMembersPerPage);

  const removeTeamMember = async (user) => {
    // Only its team can see a project, so a project manager who leaves it
    // loses it. Admins see every project.
    const leaving =
      String(user.user_id) === String(getUserId()) && getRole() !== "admin";
    const sure = window.confirm(
      leaving
        ? "Remove yourself from this project's team? You won't be able to open the project after that."
        : `Remove ${user.first_name} ${user.last_name} from this project's team?`
    );
    if (!sure) return;

    const response = await API.removeTeamMember(projectId, user.user_id);

    if (!response.ok) {
      const { msg } = await response.json().catch(() => ({}));
      alert(msg || "Couldn't remove the team member");
      return;
    }

    if (leaving) {
      navigate("/index");
      return;
    }

    const projectTeamRes = await API.getProjectUsers(projectId);
    setProjectTeam(projectTeamRes);
  };

  return (
    <Card className="shadow">
      <CardHeader className="border-0 d-flex align-items-center justify-content-between">
        <h3 className="mb-0">Team</h3>
        {canManage && (
          <Button
            color="primary"
            onClick={toggleNewMember}
            size="sm"
            className="text-nowrap"
          >
            New Member
          </Button>
        )}
      </CardHeader>

      <Modal isOpen={isNewMemberOpen} toggle={toggleNewMember}>
        <ModalHeader toggle={toggleNewMember}>Add Member</ModalHeader>
        <AddTeamMember
          projectId={projectId}
          toggle={toggleNewMember}
          setProjectTeam={setProjectTeam}
        />
      </Modal>

      <Table className="align-items-center table-flush" responsive>
        <thead className="thead-light">
          <tr>
            <th scope="col">Member</th>
            <th scope="col" />
          </tr>
        </thead>
        <tbody>
          {projectTeam.length === 0 && (
            <EmptyRow colSpan={2} icon="ni ni-single-02">
              {canManage
                ? "No one is on this team yet. Add people with New Member."
                : "No one is on this team yet."}
            </EmptyRow>
          )}
          {teamMembersData.map((user) => {
            return (
              <tr key={user.user_id}>
                {/* Photo, name and contact details stacked in one cell, so
                    they fit the narrow card */}
                <td className="teamMember pr-2">
                  <Media className="align-items-center">
                    <Avatar
                      size="sm"
                      className="mr-3"
                      src={user.profile_picture}
                      firstName={user.first_name}
                      lastName={user.last_name}
                    />
                    <Media body>
                      <div className="font-weight-bold text-sm text-dark text-truncate">
                        {user.first_name} {user.last_name}
                      </div>
                      <a
                        className="d-block text-sm text-truncate"
                        href={`mailto:${user.email}`}
                        title={user.email}
                      >
                        {user.email}
                      </a>
                      {user.phone && (
                        <div className="text-muted text-xs">
                          {formatPhone(user.phone)}
                        </div>
                      )}
                    </Media>
                  </Media>
                </td>
                <td className="text-right pl-0" style={{ width: 1 }}>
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
