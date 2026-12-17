import React, { useState } from "react";

import {
  Container,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
} from "reactstrap";
import API from "../../utils/API";
import PeoplePicker, { toPeople } from "./PeoplePicker";

const UpdateProject = (props) => {
  // Read once, when the form opens (a function, so later renders don't
  // read the props again).
  const [values, setValues] = useState(() => ({
    name: props.projectData.name,
    description: props.projectData.description || "",
    team: props.projectTeam,
  }));

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  async function submit(event) {
    event.preventDefault();

    try {
      await API.updateProject(props.projectData.id, values);
      await API.removeAllTeamMembers(props.projectData.id);

      // Wait for every team member to be added before the list reloads.
      await Promise.all(
        values.team.map((userId) =>
          API.addTeamMember(props.projectData.id, { userId })
        )
      );
    } catch (err) {
      console.log(err);
    }

    setValues({ name: "", description: "", team: [] });

    props.resetProjectId();
    props.toggle();
  }

  if (values.team) {
    return (
      <Container fluid>
        <Form onSubmit={submit}>
          <FormGroup>
            <Label
              htmlFor="name"
              className="lease-form-label mandatory-entry"
            >
              Project Name
            </Label>
            <Input
              id="name"
              type="text"
              name="name"
              className="lease-form-input"
              placeholder="Enter project name"
              value={values.name}
              onChange={handleChange}
            />
          </FormGroup>
          <FormGroup>
            <Label for="description">Project Description</Label>
            <Input
              type="textarea"
              name="description"
              id="description"
              placeholder="Enter description"
              value={values.description}
              onChange={handleChange}
              rows="5"
            />
          </FormGroup>
          <FormGroup>
            <Label>Team Members</Label>
            <PeoplePicker
              id="team"
              label="Team members"
              people={toPeople(props.allUsers)}
              selected={values.team}
              onChange={(team) => setValues((v) => ({ ...v, team }))}
              emptyText="There's no one to add yet."
            />
          </FormGroup>

          <Button color="success" type="submit">
            Submit
          </Button>
        </Form>
      </Container>
    );
  } else {
    return <span>Loading...</span>;
  }
};

export default UpdateProject;