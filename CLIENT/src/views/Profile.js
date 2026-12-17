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
import { toast } from "react-toastify";
// core components
import Header from "components/Headers/Header.js";
import Avatar from "components/Avatar";
import EmptyState from "components/EmptyState";
import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "context/AuthContext";
import API from "utils/API";
import { renewToken } from "utils/session";
import { isValidPhone, splitPhone, toStoredPhone } from "utils/phone";
import { MIN_PASSWORD_LENGTH } from "utils/formValidation/registerValidation";
import UpdatePhoto from "components/Forms/UpdatePhoto";
import PhoneField from "components/Forms/PhoneField";

const NO_PASSWORDS = { currentPassword: "", newPassword: "", confirmPassword: "" };

// The form's starting values: the saved profile, with the phone number split
// into its country and the number ("US", "(415) 555-0101").
const toForm = (profile) => {
  const { country, number } = splitPhone(profile.phone);
  return {
    first_name: profile.first_name || "",
    last_name: profile.last_name || "",
    phoneCountry: country,
    phone: number,
  };
};

// Reads the API's answer: the data if it worked, otherwise its message.
const readResponse = async (response, fallback) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.msg || fallback);
  return data;
};

// fetch throws a TypeError when the server can't be reached at all.
const problem = (err) =>
  err instanceof TypeError ? "Couldn't reach the server" : err.message;

const Profile = () => {
  const { userValue, setValues: setNavbarUser } = useContext(AuthContext);
  const [profile, setProfile] = useState(null); // as saved; null until loaded
  const [loadError, setLoadError] = useState(null);
  const [form, setForm] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [passwords, setPasswords] = useState(NO_PASSWORDS);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isEditPhotoOpen, setIsEditPhotoOpen] = useState(false);

  const toggleNewPhoto = () => setIsEditPhotoOpen(!isEditPhotoOpen);

  useEffect(() => {
    const abortController = new AbortController();

    const fetchProfile = async () => {
      try {
        const saved = await API.getMe(abortController);
        setProfile(saved);
        setForm(toForm(saved));
      } catch (err) {
        if (!abortController.signal.aborted) setLoadError(err.message);
      }
    };

    fetchProfile();

    return () => {
      abortController.abort();
    };
  }, []);

  // Show the new picture here and in the navbar straight away.
  const onPhotoUploaded = (url) => {
    setProfile((current) => ({ ...current, profile_picture: url }));
    setNavbarUser(profile.first_name, profile.last_name, url);
  };

  const onFieldChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const onPasswordChange = (event) => {
    const { name, value } = event.target;
    setPasswords((current) => ({ ...current, [name]: value }));
  };

  // The phone number as it would be saved, or as typed if it isn't valid.
  const phoneToSave = () =>
    form.phone
      ? toStoredPhone(form.phone, form.phoneCountry) ?? form.phone
      : null;

  const hasChanges =
    profile !== null &&
    (form.first_name.trim() !== profile.first_name ||
      form.last_name.trim() !== profile.last_name ||
      phoneToSave() !== (profile.phone || null));

  const saveDetails = async (event) => {
    event.preventDefault();

    // Same rules as sign-up. The API checks them again.
    if (!form.first_name.trim() || !form.last_name.trim()) {
      toast.error("First and last name are required");
      return;
    }
    if (form.phone && !isValidPhone(form.phone, form.phoneCountry)) {
      toast.error("Enter a valid phone number for the country you picked");
      return;
    }

    setIsSaving(true);
    try {
      const saved = await readResponse(
        await API.updateMe({
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          phone: phoneToSave(),
        }),
        "Couldn't save your details"
      );
      setProfile(saved);
      setForm(toForm(saved));
      setNavbarUser(saved.first_name, saved.last_name, saved.profile_picture);
      toast.success("Your details were saved");
    } catch (err) {
      toast.error(problem(err));
    } finally {
      setIsSaving(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    const { currentPassword, newPassword, confirmPassword } = passwords;

    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      toast.error(`Your new password must be at least ${MIN_PASSWORD_LENGTH} characters`);
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("The new passwords don't match");
      return;
    }

    setIsChangingPassword(true);
    try {
      const { token } = await readResponse(
        await API.changeMyPassword({ currentPassword, newPassword }),
        "Couldn't change your password"
      );
      // The old token no longer works, so carry on with the new one.
      renewToken(token);
      setPasswords(NO_PASSWORDS);
      toast.success(
        "Your password was changed. Anywhere else you were signed in has been signed out."
      );
    } catch (err) {
      toast.error(problem(err));
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (loadError) {
    return (
      <>
        <Header title="Profile" />
        <Container className="mt--7" fluid>
          <Card className="shadow">
            <EmptyState icon="ni ni-single-02">
              Couldn't load your profile: {loadError}. Please try again.
            </EmptyState>
          </Card>
        </Container>
      </>
    );
  }

  // While loading: the page header with a blank title (a non-breaking space
  // keeps its height), instead of empty fields.
  if (!profile) return <Header title={" "} />;

  return (
    <>
      <Header
        title={`Hello ${userValue?.first_name || profile.first_name}`}
        subtitle="Your details, photo and password."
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
                      src={profile.profile_picture}
                      firstName={profile.first_name}
                      lastName={profile.last_name}
                    />
                    <div className="ml-4">
                      <h3 className="mb-0">
                        {profile.first_name} {profile.last_name}
                      </h3>
                      <span className="text-muted text-capitalize">
                        {profile.user_authority}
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
                        currentPicture={profile.profile_picture}
                        firstName={profile.first_name}
                        lastName={profile.last_name}
                        onUploaded={onPhotoUploaded}
                      />
                    )}
                  </ModalBody>
                </Modal>
              </CardHeader>
              <CardBody>
                <Form onSubmit={saveDetails}>
                  <h6 className="heading-small text-muted mb-4">
                    Your details
                  </h6>
                  <div className="pl-lg-4">
                    <Row>
                      <Col lg="6">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="first_name"
                          >
                            First name
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="first_name"
                            name="first_name"
                            autoComplete="given-name"
                            maxLength={100}
                            value={form.first_name}
                            onChange={onFieldChange}
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="6">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="last_name"
                          >
                            Last name
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="last_name"
                            name="last_name"
                            autoComplete="family-name"
                            maxLength={100}
                            value={form.last_name}
                            onChange={onFieldChange}
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                    <Row>
                      <Col lg="6">
                        <FormGroup>
                          <label className="form-control-label" htmlFor="phone">
                            Phone number
                          </label>
                          <PhoneField
                            alternative
                            id="phone"
                            name="phone"
                            placeholder="Phone number"
                            country={form.phoneCountry}
                            number={form.phone}
                            onChange={({ country, number }) =>
                              setForm((current) => ({
                                ...current,
                                phoneCountry: country,
                                phone: number,
                              }))
                            }
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                    <Button
                      color="primary"
                      type="submit"
                      disabled={!hasChanges || isSaving}
                    >
                      {isSaving ? "Saving…" : "Save changes"}
                    </Button>
                  </div>
                </Form>

                <hr className="my-4" />

                <h6 className="heading-small text-muted mb-4">Account</h6>
                <div className="pl-lg-4">
                  <Row>
                    <Col lg="6">
                      <FormGroup>
                        <label className="form-control-label" htmlFor="email">
                          Email address
                        </label>
                        <Input
                          className="form-control-alternative"
                          id="email"
                          type="email"
                          value={profile.email}
                          readOnly
                        />
                      </FormGroup>
                    </Col>
                    <Col lg="6">
                      <FormGroup>
                        <label className="form-control-label" htmlFor="role">
                          Role
                        </label>
                        <Input
                          className="form-control-alternative text-capitalize"
                          id="role"
                          value={profile.user_authority}
                          readOnly
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  {/* Email and role are changed in one place, Administration,
                      for everyone: admins change their own there too. */}
                  <p className="text-muted text-sm mb-0">
                    {profile.user_authority === "admin" ? (
                      <>
                        As an admin, you change these on the{" "}
                        <Link to="/administration">Administration</Link> page,
                        like anyone else's.
                      </>
                    ) : (
                      "Only an admin can change your email or role."
                    )}
                  </p>
                </div>
              </CardBody>
            </Card>

            <Card className="bg-secondary shadow mt-4">
              <CardHeader className="bg-white border-0">
                <h3 className="mb-0">Password</h3>
              </CardHeader>
              <CardBody>
                <Form onSubmit={changePassword}>
                  {/* Tells password managers whose password this is. */}
                  <input
                    type="text"
                    name="username"
                    autoComplete="username"
                    value={profile.email}
                    readOnly
                    hidden
                  />
                  <div className="pl-lg-4">
                    <Row>
                      <Col lg="4">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="currentPassword"
                          >
                            Current password
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="currentPassword"
                            name="currentPassword"
                            type="password"
                            autoComplete="current-password"
                            value={passwords.currentPassword}
                            onChange={onPasswordChange}
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="4">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="newPassword"
                          >
                            New password
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="newPassword"
                            name="newPassword"
                            type="password"
                            autoComplete="new-password"
                            value={passwords.newPassword}
                            onChange={onPasswordChange}
                          />
                        </FormGroup>
                      </Col>
                      <Col lg="4">
                        <FormGroup>
                          <label
                            className="form-control-label"
                            htmlFor="confirmPassword"
                          >
                            Confirm new password
                          </label>
                          <Input
                            className="form-control-alternative"
                            id="confirmPassword"
                            name="confirmPassword"
                            type="password"
                            autoComplete="new-password"
                            value={passwords.confirmPassword}
                            onChange={onPasswordChange}
                          />
                        </FormGroup>
                      </Col>
                    </Row>
                    <p className="text-muted text-sm">
                      At least {MIN_PASSWORD_LENGTH} characters. Changing it
                      signs you out everywhere else; you stay signed in here.
                    </p>
                    <Button
                      color="primary"
                      type="submit"
                      disabled={
                        isChangingPassword ||
                        !passwords.currentPassword ||
                        !passwords.newPassword
                      }
                    >
                      {isChangingPassword ? "Changing…" : "Change password"}
                    </Button>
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
