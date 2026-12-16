import React, { useState } from "react";
import useForm from "./useForm";
import validate from "../../utils/formValidation/ticketValidation";
import { useParams } from "react-router-dom";
import { Container, Form, Button } from "reactstrap";
import TicketFields from "./TicketFields";
import API from "../../utils/API";

const CreateTicket = (props) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const projectId = useParams().id;

  const initialTicketValues = {
    title: "",
    description: "",
    assignees: [],
    priority: "low",
    type: "issue",
    status: "new",
    timeEstimate: 0,
  };

  const { handleChange, setFields, handleSubmit, values, errors } = useForm(
    submit,
    initialTicketValues,
    validate
  );

  async function submit() {
    if (isSubmitting === true) return;

    setIsSubmitting(true);

    const { assignees } = values;

    const { id } = await API.createTicket(projectId, values);

    for (let i = 0; i < assignees.length; i++) {
      const devId = { devId: assignees[i] };
      await API.createDevAssignment(id, devId);
    }

    const projectTicketsRes = await API.getProjectTickets(projectId);

    props.setProjectTickets(projectTicketsRes);

    // Closing unmounts the form, so it starts afresh next time it opens.
    props.toggle();

    setIsSubmitting(false);
  }

  return (
    <Container fluid>
      <Form onSubmit={handleSubmit}>
        <TicketFields
          values={values}
          errors={errors}
          handleChange={handleChange}
          setFields={setFields}
          team={props.team}
        />

        <Button color="success" type="submit">
          Submit
        </Button>
      </Form>
    </Container>
  );
};

export default CreateTicket;