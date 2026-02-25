import React from "react";
import { AuthContainer } from "../_components/AuthContainer";

const AuthPage = () => {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-xl">
        <AuthContainer />
      </div>
    </div>
  );
};

export default AuthPage;
