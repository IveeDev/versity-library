"use client";

import AuthForm from "@/components/AuthForm";
import { signUpWithCredentials } from "@/lib/actions/auth";
import { signUpSchema } from "@/lib/validations";

const SignUp = () => {
  return (
    <AuthForm
      type="SIGN_UP"
      schema={signUpSchema}
      defaultValues={{
        fullName: "",
        email: "",
        password: "",
        universityId: 0,
        universityCard: "",
      }}
      onSubmit={signUpWithCredentials}
    />
  );
};

export default SignUp;
