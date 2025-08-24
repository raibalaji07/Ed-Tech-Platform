import { useEffect } from "react"
import { useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"

import signupImg from "../assets/Images/signup.webp"
import Template from "../components/core/Auth/Template"

function Signup() {
  const { token } = useSelector((state) => state.auth)
  const navigate = useNavigate()

  // Redirect if user is already logged in
  useEffect(() => {
    if (token) {
      navigate("/dashboard/my-profile")
    }
  }, [token, navigate])

  return (
    <Template
      title="Join the millions learning to code with StudyNotion for free"
      description1="Build skills for today, tomorrow, and beyond."
      description2="Education to future-proof your career."
      image={signupImg}
      formType="signup"
    />
  )
}

export default Signup