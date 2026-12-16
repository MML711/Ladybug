import React, { useState, useMemo } from "react";
import AddTeamMember from "../Forms/AddTeamMember";
import PaginationComponent from "./PaginationComponent";
import parsePhoneNumber from "libphonenumber-js";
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

  //pagination
  const [totalTeamMembers, setTotalTeamMembers] = useState(0);
  const [currentTeamMembersPage, setCurrentTeamMembersPage] = useState(1);
  const teamMembersPerPage = 6;

  //pagination for team table
  const teamMembersData = useMemo(() => {
    let computedTeamMembers = projectTeam;

    setTotalTeamMembers(computedTeamMembers.length);

    //current page slice
    return computedTeamMembers.slice(
      (currentTeamMembersPage - 1) * teamMembersPerPage,
      (currentTeamMembersPage - 1) * teamMembersPerPage + teamMembersPerPage
    );
  }, [projectTeam, currentTeamMembersPage]);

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

              <Modal isOpen={isNewMemberOpen} onClose={toggleNewMember}>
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
          {teamMembersData.map((user) => {
            return (
              <tr key={user.user_id} className="teamRow">
                <th>
                  <Media>
                    {user.first_name} {user.last_name}
                  </Media>
                </th>
                <td>{user.email}</td>
                <td>{parsePhoneNumber(user.phone, "US").formatNational()}</td>
                <td className="text-right">
                  {canManage && (
                    <UncontrolledDropdown>
                      <DropdownToggle
                        className="btn-icon-only text-light"
                        href="#pablo"
                        role="button"
                        size="sm"
                        color=""
                        onClick={(e) => e.preventDefault()}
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
      <CardFooter>
        <PaginationComponent
          total={totalTeamMembers}
          itemsPerPage={teamMembersPerPage}
          currentPage={currentTeamMembersPage}
          onPageChange={(page) => setCurrentTeamMembersPage(page)}
        />
      </CardFooter>
    </Card>
  );
}

export default ProjectTeamTable;
