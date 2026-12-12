import { useEffect, useState } from "react";
import { FiUser, FiX } from "react-icons/fi";
import Button from "../UI/Button";

const initialForm = {
  name: "",
  email: "",
  password: "",
};

const AuthModal = ({ isOpen, mode = "signin", onClose, onSubmit, onModeChange }) => {
  const [formValues, setFormValues] = useState(initialForm);

  useEffect(() => {
    if (isOpen) {
      setFormValues(initialForm);
    }
  }, [isOpen, mode]);

  if (!isOpen) {
    return null;
  }

  const isRegisterMode = mode === "register";

  return (
    <div className="authModalOverlay" onClick={onClose}>
      <div className="authModalPanel" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="authModalCloseBtn" onClick={onClose}>
          <FiX />
        </button>

        <div className="authModalHeader">
          <span className="sectionEyebrow">{isRegisterMode ? "Create account" : "Welcome back"}</span>
          <h3>{isRegisterMode ? "Register to place orders" : "Sign in to continue"}</h3>
          <p>
            {isRegisterMode
              ? "Create a simple account so customers can buy products and track their orders."
              : "Sign in first if you want to buy products, checkout, and manage your orders."}
          </p>
        </div>

        <form
          className="authModalForm"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(formValues, mode);
          }}
        >
          {isRegisterMode ? (
            <label className="authField">
              <span>Full name</span>
              <input
                type="text"
                value={formValues.name}
                onChange={(event) =>
                  setFormValues((current) => ({ ...current, name: event.target.value }))
                }
                placeholder="Your full name"
                required
              />
            </label>
          ) : null}

          <label className="authField">
            <span>Email</span>
            <input
              type="email"
              value={formValues.email}
              onChange={(event) =>
                setFormValues((current) => ({ ...current, email: event.target.value }))
              }
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="authField">
            <span>Password</span>
            <input
              type="password"
              value={formValues.password}
              onChange={(event) =>
                setFormValues((current) => ({ ...current, password: event.target.value }))
              }
              placeholder="Enter password"
              required
            />
          </label>

          <Button className="authSubmitBtn" type="submit">
            <FiUser />
            {isRegisterMode ? "Register" : "Sign in"}
          </Button>
        </form>

        <button
          type="button"
          className="authSwitchBtn"
          onClick={() => onModeChange(isRegisterMode ? "signin" : "register")}
        >
          {isRegisterMode ? "Already have an account? Sign in" : "Need an account? Register"}
        </button>
      </div>
    </div>
  );
};

export default AuthModal;
