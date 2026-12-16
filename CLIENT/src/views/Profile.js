/*!

=========================================================
* Argon Dashboard React - v1.2.3
=========================================================

* Product Page: https://www.creative-tim.com/product/argon-dashboard-react
* Copyright 2023 Creative Tim (https://www.creative-tim.com)
* Licensed under MIT (https://github.com/creativetimofficial/argon-dashboard-react/blob/master/LICENSE.md)

* Coded by Creative Tim

=========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

*/

// reactstrap components
import {
  Button,
  Card,
  CardHeader,
  CardBody,
  FormGroup,
  Form,
  Input,
  Container,
  Row,
  Col,
  Modal,
  ModalHeader,
  ModalBody,
} from "reactstrap";
// core components
import Header from "components/Headers/Header.js";
import Avatar from "components/Avatar";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "context/AuthContext";
import API from "utils/API";
import { formatPhone } from "utils/phone";
import UpdatePhoto from "components/Forms/UpdatePhoto";

const Profile = () => {
  const { userValue, setValues: setNavbarUser } = useContext(AuthContext);
  const [values, setValues] = useState({});
  const [isEditPhotoOpen, setIsEditPhotoOpen] = useState(false);

  const toggleNewPhoto = () => setIsEditPhotoOpen(!isEditPhotoOpen);

  useEffect(() => {
    const abortController = new AbortController();

    const fetchProfile = async () => {
      try {
        const profile = await API.getUser(abortController);

        setValues(profile);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Couldn't load the profile:", err);
        }
      }
    };

    fetchProfile();

    return () => {
      abortController.abort();
    };
  }, []);

  // Show the new picture here and in the navbar straight away.
  const onPhotoUploaded = (url) => {
    setValues((current) => ({ ...current, profile_picture: url }));
    setNavbarUser(values.first_name, values.last_name, url);
  };

  return (
    <>
      <Header
        title={`Hello ${userValue?.first_name || ""}`}
        subtitle="Your details and role. If any of them need to change, please contact an admin."
      />
      {/* Page content */}
      <Container className="mt--7" fluid>
        <Row>
          <Col className="order-xl-1" xl="10">
            <Card className="bg-secondary shadow">
              <CardHeader className="bg-white border-0">
                <Row className="align-items-center">
                  <Col className="d-flex align-items-center">
                    <Avatar
                      size="xl"
                      src={values.profile_picture}
                      firstName={values.first_name}
                      lastName={values.last_name}
                    />
                    <div className="ml-4">
                      <h3 className="mb-0">
                        {values.first_name} {values.last_name}
                      </h3>
                      <span className="text-muted text-capitalize">
                        {values.user_authority}
                      </span>
                    </div>
                  </Col>
                  <Col xs="auto">
                    <Button color="info" onClick={toggleNewPhoto}>
                      Edit photo
                    </Button>
                  </Col>
                </Row>
                <Modal isOpen={isEditPhotoOpen} toggle={toggleNewPhoto} centered>
                  <ModalHeader toggle={toggleNewPhoto}>
                    Change your photo
                  </ModalHeader>
                  <ModalBody>
                    {isEditPhotoOpen && (
                      <UpdatePhoto
                        toggle={toggleNewPhoto}
                        currentPicture={values.profile_picture}
                        firstName={values.first_name}
                        lastName={values.last_name}
                        onUploaded={onPhotoUploaded}
                      />
                    )}
                  </ModalBody>
                </Modal>
              </CardHeader>
              <CardBody>
                <Form>
                  <h6 className="heading-small text-muted mb-4">
                    User information
                  </h6>
                  <div className="pl-lg-4">
                    <Row>
                      <Col lg="6">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-first-name"
                          >
                            First name
                          </label>
                          <Input
                            className="form-control-alternative"
                            defaultValue={values.first_name}
                            id="input-first-name"
                            placeholder="First name"
                            type="text"
                            readOnly={true}
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="6">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-last-name"
                          >
                            Last name
                          </label>
                          <Input
                            className="form-control-alternative"
                            defaultValue={values.last_name}
                            id="input-last-name"
                            placeholder="Last name"
                            type="text"
                            readOnly={true}
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                    <Row>
                      <Col lg="6">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-email"
                          >
                            Email address
                          </label>
                          <Input
                            className="form-control-alternative"
                            defaultValue={values.email}
                            id="input-email"
                            placeholder="jesse@example.com"
                            type="email"
                            readOnly={true}
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="6">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-phone-number"
                          >
                            Phone number
                          </label>
                          <Input
                            className="form-control-alternative"
                            defaultValue={formatPhone(values.phone)}
                            id="input-phone-number"
                            placeholder="Phone number"
                            type="text"
                            readOnly={true}
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="6">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="input-user-authority"
                          >
                            Role
                          </label>
                          <Input
                            className="form-control-alternative text-capitalize"
                            defaultValue={values.user_authority}
                            id="input-user-authority"
                            placeholder="Role"
                            type="text"
                            readOnly={true}
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                  </div>
                </Form>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default Profile;
