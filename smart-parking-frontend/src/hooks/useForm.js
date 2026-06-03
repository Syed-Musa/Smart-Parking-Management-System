import { useCallback, useState } from "react";

export function useForm({ initialValues, validate }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const runValidation = useCallback(
    (nextValues) => {
      const nextErrors = validate(nextValues);
      setErrors(nextErrors);
      return nextErrors;
    },
    [validate]
  );

  const setFieldValue = useCallback(
    (name, value) => {
      setValues((prev) => {
        const next = { ...prev, [name]: value };
        if (touched[name]) runValidation(next);
        return next;
      });
    },
    [touched, runValidation]
  );

  const setFieldTouched = useCallback(
    (name) => {
      setTouched((prev) => ({ ...prev, [name]: true }));
      setValues((current) => {
        runValidation(current);
        return current;
      });
    },
    [runValidation]
  );

  const validateAll = useCallback(() => {
    const nextErrors = runValidation(values);
    setTouched(
      Object.keys(values).reduce((acc, key) => {
        acc[key] = true;
        return acc;
      }, {})
    );
    return nextErrors;
  }, [runValidation, values]);

  const resetForm = useCallback(
    (nextValues = initialValues) => {
      setValues(nextValues);
      setErrors({});
      setTouched({});
    },
    [initialValues]
  );

  const getFieldError = useCallback(
    (name) => (touched[name] ? errors[name] : undefined),
    [touched, errors]
  );

  const isValid = Object.keys(errors).length === 0;

  return {
    values,
    errors,
    touched,
    isValid,
    setValues,
    setFieldValue,
    setFieldTouched,
    validateAll,
    resetForm,
    getFieldError,
  };
}
