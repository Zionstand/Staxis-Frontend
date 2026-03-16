import { Suspense } from "react";
import { AuthContainer } from "../_components/AuthContainer";

const AuthPage = () => {
  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4">
      <div className="w-full max-w-xl">
        <Suspense>
          <AuthContainer />
        </Suspense>
      </div>
    </div>
  );
};

export default AuthPage;
