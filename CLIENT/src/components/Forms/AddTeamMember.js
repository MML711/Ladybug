import React, { useState, useEffect } from "react";
import API from "../../utils/API";
import { Container, Form, FormGroup, Label, Button } from "reactstrap";
import PeoplePicker, { toPeople } from "./PeoplePicker";

const AddTeamMember = (props) => {
  const { projectId } = props;
  const [dbUsers, setDbUsers] = useState(null); // null until loaded
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const abortController = new AbortController();

    async function fetchData() {
      try {
        // Everyone who isn't on this project's team yet
        setDbUsers(await API.getAvailableUsers(projectId, abortController));
      } catch (err) {
        if (!abortController.signal.aborted) {
          console.error("Couldn't load the people to add:", err);
        }
      }
    }

    fetchData();

    return () => {
      abortController.abort();
    };
  }, [projectId]);

  const submit = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    // Wait for everyone to be added before the team list reloads.
    await Promise.all(
      selectedUsers.map((userId) => API.addTeamMember(projectId, { userId }))
    );

    props.setProjectTeam(await API.getProjectUsers(projectId));
    props.toggle();
  };

  return (
    <Container>
      <Form onSubmit={submit}>
        <FormGroup>
          <Label>People not on this team yet</Label>
          {dbUsers && (
            <PeoplePicker
              id="availableUsers"
              label="People to add to the team"
              people={toPeople(dbUsers)}
              selected={selectedUsers}
              onChange={setSelectedUsers}
              emptyText="Everyone is already on this team."
            />
          )}
          <div>
            <Button
              type="submit"
              color="success"
              className="mt-4"
              disabled={selectedUsers.length === 0 || isSaving}
            >
              Add to team
            </Button>
          </div>
        </FormGroup>
      </Form>
    </Container>
  );
};

export default AddTeamMember;
