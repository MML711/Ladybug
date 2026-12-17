import React, { useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import "./Tables.css";

// core components
import Header from "components/Headers/Header.js";
import EmptyState from "components/EmptyState";

import API from "../utils/API";
import { getUserId } from "../utils/currentUser";
import { rememberRole } from "../utils/session";
import { AuthContext } from "../context/AuthContext";
import { isValidPhone, splitPhone, toStoredPhone } from "../utils/phone";
import PhoneField from "components/Forms/PhoneField";

// reactstrap components
import {
  Card,
  CardHeader,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  ListGroup,
  ListGroupItem,
  Container,
  Row,
  Col,
} from "reactstrap";

const NO_USER = {
  id: "",
  first_name: "",
  last_name: "",
  phone: "",
  email: "",
  user_authority: "",
};

const TOAST_OPTIONS = {
  position: "top-right",
  autoClose: 5000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  progress: undefined,
};

const Administration = () => {
    const [allDevs, setAllDevs] = useState([]);
    const [selectedDev, setSelectedDev] = useState(NO_USER);
    const [values, setValues] = useState({});
    const { userValue, setValues: setNavbarUser } = useContext(AuthContext);

    // Whether the selected person is the admin using this page.
    const isMe = () => String(selectedDev.id) === String(getUserId());

    // The form starts with the selected person's details, the phone number
    // split into its country and the number ("US", "(415) 555-0101").
    useEffect(() => {
      const { country, number } = splitPhone(selectedDev.phone);
      setValues({ ...selectedDev, phoneCountry: country, phone: number });
    }, [selectedDev]);
  
    useEffect(() => {
      const abortController = new AbortController();
  
      const fetchOrganization = async () => {
        try {
          const organization = await API.getUsers(abortController);
  
          setAllDevs(organization);
        } catch (err) {
          if (err.name !== "AbortError") {
            console.error("Couldn't load the users:", err);
          }
        }
      };

      fetchOrganization();
  
      return () => {
        abortController.abort();
      };
    }, []);
  
    const removeUser = async () => {
      const name = `${selectedDev.first_name} ${selectedDev.last_name}`;
      const sure = window.confirm(
        isMe()
          ? "Remove your own account? You'll be signed out and can't sign in again. This can't be undone."
          : `Remove ${name}? Their account is deleted. This can't be undone.`
      );
      if (!sure) return;

      try {
        const response = await API.removeUser(selectedDev.id);
        const { msg } = await response.json().catch(() => ({}));

        if (response.ok) {
          toast.success(`${name} was removed`, TOAST_OPTIONS);
          setSelectedDev(NO_USER);
        } else {
          toast.error(msg || "Couldn't remove the user", TOAST_OPTIONS);
        }

        const organization = await API.getUsers();
        setAllDevs(organization);
      } catch (err) {
        toast.error("Couldn't reach the server", TOAST_OPTIONS);
      }
    };
  
    const handleChange = (e) => {
      let value = e.target.value;
      let name = e.target.name;
  
      setValues({ ...values, [name]: value });
    };
  
    // Same rules as sign-up. The API checks the names, email and role again.
    const validate = () => {
      if (!values.first_name?.trim() || !values.last_name?.trim()) {
        return "First and last name are required";
      }
      if (!/^\S+@\S+\.\S+$/.test(values.email?.trim() || "")) {
        return "Enter a valid email address";
      }
      if (values.phone && !isValidPhone(values.phone, values.phoneCountry)) {
        return "Enter a valid phone number for the country you picked";
      }
      return null;
    };

    const handleSubmit = async (e) => {
      e.preventDefault();

      const error = validate();
      if (error) {
        toast.error(error, TOAST_OPTIONS);
        return;
      }

      const changes = {
        first_name: values.first_name.trim(),
        last_name: values.last_name.trim(),
        phone: values.phone
          ? toStoredPhone(values.phone, values.phoneCountry)
          : null,
        email: values.email.trim(),
        user_authority: values.user_authority,
      };

      // Stepping down: say what happens before doing it. (The API refuses if
      // you're the last admin.)
      const steppingDown = isMe() && changes.user_authority !== "admin";
      if (
        steppingDown &&
        !window.confirm(
          `Make yourself a ${changes.user_authority}? You'll stop being an admin and lose access to this page.`
        )
      ) {
        return;
      }

      try {
        const response = await API.updateUser(selectedDev.id, changes);

        if (!response.ok) {
          const { msg } = await response.json().catch(() => ({}));
          toast.error(msg || "Couldn't save the changes", TOAST_OPTIONS);
          return;
        }

        // You're no longer an admin: this page and its menu item go. A full
        // reload rebuilds the menus for your new role.
        if (steppingDown) {
          rememberRole(changes.user_authority);
          window.location.assign("/index");
          return;
        }

        toast.success(
          `Saved ${changes.first_name} ${changes.last_name}'s details`,
          TOAST_OPTIONS
        );

        // Your own name changed: the navbar shows it straight away.
        if (isMe()) {
          setNavbarUser(changes.first_name, changes.last_name, userValue?.profile_picture);
        }

        // Show the saved details, as the API stored them.
        const organization = await API.getUsers();
        setAllDevs(organization);
        setSelectedDev(
          organization.find((user) => user.id === selectedDev.id) || NO_USER
        );
      } catch (err) {
        toast.error("Couldn't reach the server", TOAST_OPTIONS);
      }
    };
    return (
      <>
        <Header
          title="Administration"
          subtitle="Edit users' details and roles, or remove users."
        />
        {/* Page content */}
        <Container className="mt--7" fluid>
          <Row>
            <Col md="6" className="mb-4">
              <Card className="shadow">
                <CardHeader>
                  <h3 className="mb-0">People</h3>
                </CardHeader>
                {/* Buttons, so people can be picked with the keyboard too */}
                <ListGroup tag="div" className="m-4">
                  {allDevs.map((dev) => {
                    return (
                      <ListGroupItem
                        tag="button"
                        type="button"
                        action
                        className="d-flex justify-content-between align-items-center"
                        key={dev.id}
                        onClick={() => {
                          setSelectedDev(dev);
                        }}
                        active={dev.id === selectedDev.id}
                      >
                        <span>
                          {dev.first_name} {dev.last_name}
                        </span>
                        <small
                          className="text-capitalize"
                          style={{ opacity: 0.7 }}
                        >
                          {dev.user_authority}
                        </small>
                      </ListGroupItem>
                    );
                  })}
                </ListGroup>
              </Card>
            </Col>
            <Col md="6">
              <Card className="shadow">
                <CardHeader>
                  <h3 className="mb-0">Details</h3>
                </CardHeader>
                {selectedDev.id ? (
                  <div>
                    <Row className="m-4 ">
                      <Col md="12">
                        <h2 className="text-primary">
                          {selectedDev.first_name} {selectedDev.last_name}
                        </h2>
                      </Col>
                    </Row>
  
                    <Row className="m-4 ">
                      <Col md="12" className="mb-0">
                        <Form onSubmit={handleSubmit}>
                          <Row>
                            <Col md="6" className="m-0">
                              <FormGroup>
                                <Label for="first_name" className="text-muted">
                                  First Name
                                </Label>
                                <Input
                                  type="text"
                                  name="first_name"
                                  id="first_name"
                                  value={values.first_name}
                                  onChange={handleChange}
                                />
                              </FormGroup>
                            </Col>
                            <Col md="6" className="m-0">
                              <FormGroup>
                                <Label for="last_name" className="text-muted">
                                  Last Name
                                </Label>
                                <Input
                                  type="text"
                                  name="last_name"
                                  id="last_name"
                                  value={values.last_name}
                                  onChange={handleChange}
                                />
                              </FormGroup>
                            </Col>
                          </Row>
                          <FormGroup>
                            <Label for="email" className="text-muted">
                              Email
                            </Label>
                            <Input
                              type="text"
                              name="email"
                              id="email"
                              value={values.email}
                              onChange={handleChange}
                            />
                          </FormGroup>

                          {/* Full width: beside another field, the country
                              picker left too little room for the number. */}
                          <FormGroup>
                            <Label for="phone" className="text-muted">
                              Phone
                            </Label>
                            <PhoneField
                              id="phone"
                              name="phone"
                              autoComplete="off"
                              country={values.phoneCountry}
                              number={values.phone || ""}
                              onChange={({ country, number }) =>
                                setValues((current) => ({
                                  ...current,
                                  phoneCountry: country,
                                  phone: number,
                                }))
                              }
                            />
                          </FormGroup>

                          <FormGroup>
                            <Label for="user_authority" className="text-muted">
                              Role
                            </Label>
                            <Input
                              type="select"
                              name="user_authority"
                              id="user_authority"
                              value={values.user_authority}
                              onChange={handleChange}
                            >
                              <option value="admin">Admin</option>
                              <option value="project manager">
                                Project Manager
                              </option>
                              <option value="developer">Developer</option>
                            </Input>
                          </FormGroup>
                          <div className="d-flex justify-content-between align-items-center">
                            <Button color="success" type="submit">
                              Save changes
                            </Button>
                            <Button
                              color="danger"
                              type="button"
                              onClick={removeUser}
                              size="sm"
                            >
                              Remove user
                            </Button>
                          </div>
                        </Form>
                      </Col>
                    </Row>
                  </div>
                ) : (
                  <EmptyState icon="ni ni-circle-08">
                    Select someone on the left to edit their details or role.
                  </EmptyState>
                )}
              </Card>
            </Col>
          </Row>
        </Container>
      </>
    );
  };
  
  export default Administration;