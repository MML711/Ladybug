import React, { useState, useEffect } from "react";

import {
  Container,
  Row,
  Col,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
} from "reactstrap";
import API from "../../utils/API";
import PeoplePicker, { toPeople } from "./PeoplePicker";

const CreateProject = (props) => {
  const [values, setValues] = useState({ name: "", description: "", team: [] });
  const [availableTeamMembers, setAvailableTeamMembers] = useState([]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  useEffect(() => {
    let isRendered = true;

    async function fetchUsers() {
      const users = await API.getUsers();
      if (isRendered === true) setAvailableTeamMembers(users);
    }

    fetchUsers();

    return () => {
      isRendered = false;
    };
  }, []);

  async function submit(event) {
    event.preventDefault();

    try {
      let projectId = await API.createProject(values);

      // Wait for every team member to be added before the list reloads.
      await Promise.all(
        values.team.map((userId) =>
          API.addTeamMember(projectId.id, { userId })
        )
      );
    } catch (err) {
      console.log(err);
    }

    setValues({ name: "", description: "", team: [] });

    props.toggle();
  }

  return (
    <Container fluid>
      <Form onSubmit={submit}>
        <Row>
          <Col>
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
          </Col>
        </Row>
        <Row>
          <Col>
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
          </Col>
        </Row>
        <Row>
          <Col>
            <FormGroup>
              <Label>Team Members</Label>
              <PeoplePicker
                id="team"
                label="Team members"
                people={toPeople(availableTeamMembers)}
                selected={values.team}
                onChange={(team) => setValues((v) => ({ ...v, team }))}
                emptyText="There's no one to add yet."
              />
            </FormGroup>
          </Col>
        </Row>

        <Button color="success" type="submit">
          Submit
        </Button>
      </Form>
    </Container>
  );
};

export default CreateProject;