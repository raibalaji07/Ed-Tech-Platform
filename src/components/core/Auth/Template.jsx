import { FcGoogle } from "react-icons/fc"
import { useSelector } from "react-redux"

import frameImg from "../../../assets/Images/frame.png"
import LoginForm from "./LoginForm"
import SignupForm from "./SignupForm"

function Template({ title, description1, description2, image, formType }) {
  const { loading } = useSelector((state) => state.auth)

  return (
    <div className="grid min-h-[calc(100vh-3.5rem)] place-items-center">
      {loading ? (
        <div className="flex flex-col items-center justify-center">
          <div className="spinner mb-4"></div>
          <p className="text-richblack-100">
            {formType === "signup" ? "Creating your account..." : "Signing you in..."}
          </p>
        </div>
      ) : (
        <div className="mx-auto flex w-11/12 max-w-maxContent flex-col-reverse justify-between gap-y-12 py-12 md:flex-row md:gap-y-0 md:gap-x-12">
          {/* Form Section */}
          <div className="mx-auto w-11/12 max-w-[450px] md:mx-0">
            <div className="mb-8">
              <h1 className="text-[1.875rem] font-semibold leading-[2.375rem] text-richblack-5 mb-4">
                {title}
              </h1>
              <p className="text-[1.125rem] leading-[1.625rem]">
                <span className="text-richblack-100">{description1}</span>{" "}
                <span className="font-edu-sa font-bold italic text-blue-100">
                  {description2}
                </span>
              </p>
            </div>
            
            {/* Form Component */}
            <div className="w-full">
              {formType === "signup" ? <SignupForm /> : <LoginForm />}
            </div>

            {/* Social Login Section */}
            <div className="mt-8">
              <div className="flex items-center justify-center gap-4 mb-4">
                <div className="h-[1px] flex-1 bg-richblack-700"></div>
                <span className="text-richblack-300 text-sm">OR</span>
                <div className="h-[1px] flex-1 bg-richblack-700"></div>
              </div>
              
              <button
                className="w-full flex items-center justify-center gap-3 py-3 px-4 border border-richblack-700 rounded-lg text-richblack-100 hover:bg-richblack-800 transition-colors duration-200"
                onClick={() => {
                  // TODO: Implement Google OAuth
                  console.log("Google OAuth not implemented yet")
                }}
              >
                <FcGoogle fontSize={24} />
                <span>Continue with Google</span>
              </button>
            </div>

            {/* Additional Info */}
            {formType === "signup" && (
              <div className="mt-6 p-4 bg-richblack-800 rounded-lg border border-richblack-700">
                <h3 className="text-richblack-5 font-medium mb-2 flex items-center gap-2">
                  <span className="text-green-400">✓</span>
                  What you'll get:
                </h3>
                <ul className="text-sm text-richblack-300 space-y-1">
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">•</span>
                    Access to thousands of courses
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">•</span>
                    Personalized learning path
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">•</span>
                    Progress tracking and certificates
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">•</span>
                    Community access and support
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* Image Section */}
          <div className="relative mx-auto w-11/12 max-w-[450px] md:mx-0">
            <img
              src={frameImg}
              alt="Pattern"
              width={558}
              height={504}
              loading="lazy"
              className="w-full h-auto"
            />
            <img
              src={image}
              alt={formType === "signup" ? "Students studying" : "Student learning"}
              width={558}
              height={504}
              loading="lazy"
              className="absolute -top-4 right-4 z-10 w-full h-auto"
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default Template