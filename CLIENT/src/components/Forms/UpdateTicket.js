import React, { useState, useMemo } from "react";
import useForm from "./useForm";
import validate from "../../utils/formValidation/ticketValidation";
import { useParams } from "react-router-dom";
import { Container, Form, Button } from "reactstrap";
import TicketFields from "./TicketFields";
import API from "../../utils/API";

const UpdateTicket = (props) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const projectId = useParams().id;

  const initialTicketValues = useMemo(() => {
    return {
      title: props.ticketData.title || "",
      description: props.ticketData.description || "",
      assignees: props.assignedDevs.map((dev) => dev.user_id) || [],
      priority: props.ticketData.priority || "low",
      type: props.ticketData.type || "issue",
      status: props.ticketData.status || "new",
      timeEstimate: props.ticketData.time_estimate || 0,
    };
  }, [
    props.ticketData.title,
    props.ticketData.description,
    props.assignedDevs,
    props.ticketData.priority,
    props.ticketData.type,
    props.ticketData.status,
    props.ticketData.time_estimate,
  ]);

  const { handleChange, setFields, handleSubmit, values, errors } = useForm(
    submit,
    initialTicketValues,
    validate
  );

  async function submit() {
    if (isSubmitting) return;

    setIsSubmitting(true);

    const { assignees } = values;
    try {
      await API.updateTicket(projectId, props.ticketData.id, values);
      await API.removeAllDevAssignments(props.ticketData.id);

      for (let i = 0; i < assignees.length; i++) {
        const devId = { devId: assignees[i] };
        await API.createDevAssignment(props.ticketData.id, devId);
      }

      const projectTicketsRes = await API.getProjectTickets(projectId);

      props.setProjectTickets(projectTicketsRes);

      // Closing unmounts the form, so it starts afresh next time it opens.
      props.toggle();
    } catch (err) {
      console.log(err);
    } finally {
      setIsSubmitting(false);
    }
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

export default UpdateTicket;