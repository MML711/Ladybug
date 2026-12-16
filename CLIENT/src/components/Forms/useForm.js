import { useState, useEffect } from "react";

const useForm = (callback, initialValues, validate) => {
  const [values, setValues] = useState(initialValues);

  //new state for errors
  const [errors, setErrors] = useState({});

  const [isSubmitting, setIsSubmitting] = useState(false); //isolates the submit callback function to only run if there is an error change.

  // For ordinary inputs: <Input name="title" onChange={handleChange} />
  const handleChange = (event) => {
    const { name, type, value, checked } = event.target;

    setValues((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // For fields that aren't a single input (the phone number and its
  // country, a list of people): setFields({ assignees: [3, 5] })
  const setFields = (changes) =>
    setValues((current) => ({ ...current, ...changes }));

  const handleSubmit = (event) => {
    event.preventDefault();

    validate(values).then((res) => {
      setIsSubmitting(true);
      setErrors(res); //handle validation
    });
  };

  useEffect(() => {
    if (Object.keys(errors).length === 0 && isSubmitting) {
      callback();
    }
  }, [errors]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    handleChange,
    setFields,
    handleSubmit,
    values,
    errors,
  };
};

export default useForm;