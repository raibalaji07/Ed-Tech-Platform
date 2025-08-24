import { useState, useCallback, useMemo } from "react"
import { toast } from "react-hot-toast"
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai"
import { BiUser, BiEnvelope, BiLock } from "react-icons/bi"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"

import { sendOtp } from "../../../services/operations/authAPI"
import { setSignupData } from "../../../slices/authSlice"
import { ACCOUNT_TYPE } from "../../../utils/constants"
import Tab from "../../Common/Tab"

// Enhanced validation utility functions
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

const validatePassword = (password) => {
  const minLength = password.length >= 8
  const hasUpperCase = /[A-Z]/.test(password)
  const hasLowerCase = /[a-z]/.test(password)
  const hasNumbers = /\d/.test(password)
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password)
  
  return {
    isValid: minLength && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar,
    checks: {
      minLength,
      hasUpperCase,
      hasLowerCase,
      hasNumbers,
      hasSpecialChar
    }
  }
}

const validateName = (name) => {
  return name.trim().length >= 2 && /^[a-zA-Z\s]+$/.test(name.trim())
}

function SignupForm() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { loading } = useSelector((state) => state.auth)

  // Account type state
  const [accountType, setAccountType] = useState(ACCOUNT_TYPE.STUDENT)

  // Form data state
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  })

  // UI state
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [touchedFields, setTouchedFields] = useState({})
  const [showPasswordStrength, setShowPasswordStrength] = useState(false)

  const { firstName, lastName, email, password, confirmPassword } = formData

  // Memoized validation results
  const validationResults = useMemo(() => ({
    firstName: validateName(firstName),
    lastName: validateName(lastName),
    email: validateEmail(email),
    password: validatePassword(password),
    confirmPassword: password === confirmPassword && password.length > 0,
  }), [firstName, lastName, email, password, confirmPassword])

  // Check if form is valid
  const isFormValid = useMemo(() => {
    return Object.values(validationResults).every(result => 
      typeof result === 'boolean' ? result : result.isValid
    ) && firstName.trim() && lastName.trim() && email.trim() && password && confirmPassword
  }, [validationResults, firstName, lastName, email, password, confirmPassword])

  // Handle input field changes with real-time validation
  const handleOnChange = useCallback((e) => {
    const { name, value } = e.target
    setFormData(prevData => ({
      ...prevData,
      [name]: value,
    }))

    // Mark field as touched
    setTouchedFields(prev => ({
      ...prev,
      [name]: true
    }))
  }, [])

  // Handle field blur for validation display
  const handleFieldBlur = useCallback((fieldName) => {
    setTouchedFields(prev => ({
      ...prev,
      [fieldName]: true
    }))
  }, [])

  // Handle form submission with enhanced validation and error handling
  const handleOnSubmit = useCallback(async (e) => {
    e.preventDefault()
    
    if (isSubmitting) return

    // Mark all fields as touched for validation display
    setTouchedFields({
      firstName: true,
      lastName: true,
      email: true,
      password: true,
      confirmPassword: true
    })

    // Comprehensive form validation
    if (!firstName.trim() || !lastName.trim()) {
      toast.error("Please enter both first and last name")
      return
    }

    if (!validateName(firstName.trim())) {
      toast.error("First name must be at least 2 characters and contain only letters")
      return
    }

    if (!validateName(lastName.trim())) {
      toast.error("Last name must be at least 2 characters and contain only letters")
      return
    }

    if (!email.trim()) {
      toast.error("Email address is required")
      return
    }

    if (!validateEmail(email)) {
      toast.error("Please enter a valid email address")
      return
    }

    if (!password) {
      toast.error("Password is required")
      return
    }

    const passwordValidation = validatePassword(password)
    if (!passwordValidation.isValid) {
      toast.error("Password must meet all security requirements")
      return
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match")
      return
    }

    try {
      setIsSubmitting(true)
      
      const signupData = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        password,
        confirmPassword,
        accountType,
      }

      // Store signup data for later use
      dispatch(setSignupData(signupData))
      
      // Send OTP to user for verification
      await dispatch(sendOtp(signupData.email, navigate))

      // Reset form on successful OTP send
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: "",
      })
      setAccountType(ACCOUNT_TYPE.STUDENT)
      setTouchedFields({})
      
    } catch (error) {
      console.error("Signup form submission error:", error)
      toast.error("Failed to send OTP. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }, [firstName, lastName, email, password, confirmPassword, accountType, dispatch, navigate, isSubmitting])

  // Tab configuration
  const tabData = useMemo(() => [
    {
      id: 1,
      tabName: "Student",
      type: ACCOUNT_TYPE.STUDENT,
    },
    {
      id: 2,
      tabName: "Instructor",
      type: ACCOUNT_TYPE.INSTRUCTOR,
    },
  ], [])

  // Field error display helper
  const getFieldError = (fieldName, validation) => {
    if (!touchedFields[fieldName]) return null
    
    switch (fieldName) {
      case 'firstName':
      case 'lastName':
        return !validation ? "Must be at least 2 characters and contain only letters" : null
      case 'email':
        return !validation ? "Please enter a valid email address" : null
      case 'password':
        return !validation.isValid ? "Password does not meet requirements" : null
      case 'confirmPassword':
        return !validation ? "Passwords do not match" : null
      default:
        return null
    }
  }

  return (
    <div className="w-full">
      {/* Account Type Tab */}
      <Tab 
        tabData={tabData} 
        field={accountType} 
        setField={setAccountType}
        className="mb-6"
      />
      
      {/* Enhanced Form */}
      <form onSubmit={handleOnSubmit} className="flex w-full flex-col gap-y-4">
        {/* Name Fields Row */}
        <div className="flex gap-x-4">
          {/* First Name */}
          <label className="flex-1">
            <p className="mb-1 text-[0.875rem] leading-[1.375rem] text-richblack-5 flex items-center gap-1">
              <BiUser className="text-sm" />
              First Name <sup className="text-pink-200">*</sup>
            </p>
            <input
              required
              type="text"
              name="firstName"
              value={firstName}
              onChange={handleOnChange}
              onBlur={() => handleFieldBlur('firstName')}
              placeholder="Enter first name"
              className={`form-style w-full transition-all duration-200 ${
                touchedFields.firstName
                  ? validationResults.firstName
                    ? 'border-green-500 focus:border-green-500'
                    : 'border-red-500 focus:border-red-500'
                  : ''
              }`}
              disabled={isSubmitting}
            />
            {getFieldError('firstName', validationResults.firstName) && (
              <p className="mt-1 text-xs text-red-500">
                {getFieldError('firstName', validationResults.firstName)}
              </p>
            )}
          </label>

          {/* Last Name */}
          <label className="flex-1">
            <p className="mb-1 text-[0.875rem] leading-[1.375rem] text-richblack-5 flex items-center gap-1">
              <BiUser className="text-sm" />
              Last Name <sup className="text-pink-200">*</sup>
            </p>
            <input
              required
              type="text"
              name="lastName"
              value={lastName}
              onChange={handleOnChange}
              onBlur={() => handleFieldBlur('lastName')}
              placeholder="Enter last name"
              className={`form-style w-full transition-all duration-200 ${
                touchedFields.lastName
                  ? validationResults.lastName
                    ? 'border-green-500 focus:border-green-500'
                    : 'border-red-500 focus:border-red-500'
                  : ''
              }`}
              disabled={isSubmitting}
            />
            {getFieldError('lastName', validationResults.lastName) && (
              <p className="mt-1 text-xs text-red-500">
                {getFieldError('lastName', validationResults.lastName)}
              </p>
            )}
          </label>
        </div>

        {/* Email Field */}
        <label className="w-full">
          <p className="mb-1 text-[0.875rem] leading-[1.375rem] text-richblack-5 flex items-center gap-1">
            <BiEnvelope className="text-sm" />
            Email Address <sup className="text-pink-200">*</sup>
          </p>
          <input
            required
            type="email"
            name="email"
            value={email}
            onChange={handleOnChange}
            onBlur={() => handleFieldBlur('email')}
            placeholder="Enter email address"
            className={`form-style w-full transition-all duration-200 ${
              touchedFields.email
                ? validationResults.email
                  ? 'border-green-500 focus:border-green-500'
                  : 'border-red-500 focus:border-red-500'
                : ''
            }`}
            disabled={isSubmitting}
          />
          {getFieldError('email', validationResults.email) && (
            <p className="mt-1 text-xs text-red-500">
              {getFieldError('email', validationResults.email)}
            </p>
          )}
        </label>

        {/* Password Fields Row */}
        <div className="flex gap-x-4">
          {/* Password Field */}
          <label className="relative flex-1">
            <p className="mb-1 text-[0.875rem] leading-[1.375rem] text-richblack-5 flex items-center gap-1">
              <BiLock className="text-sm" />
              Create Password <sup className="text-pink-200">*</sup>
            </p>
            <input
              required
              type={showPassword ? "text" : "password"}
              name="password"
              value={password}
              onChange={handleOnChange}
              onBlur={() => handleFieldBlur('password')}
              onFocus={() => setShowPasswordStrength(true)}
              placeholder="Enter Password"
              className={`form-style w-full !pr-10 transition-all duration-200 ${
                touchedFields.password
                  ? validationResults.password.isValid
                    ? 'border-green-500 focus:border-green-500'
                    : 'border-red-500 focus:border-red-500'
                  : ''
              }`}
              disabled={isSubmitting}
            />
            <span
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-[38px] z-[10] cursor-pointer hover:text-yellow-50 transition-colors"
            >
              {showPassword ? (
                <AiOutlineEyeInvisible fontSize={24} fill="#AFB2BF" />
              ) : (
                <AiOutlineEye fontSize={24} fill="#AFB2BF" />
              )}
            </span>
            
            {/* Password Strength Indicator */}
            {showPasswordStrength && password && (
              <div className="mt-2 p-2 bg-richblack-700 rounded-md text-xs">
                <p className="text-richblack-5 mb-1">Password Requirements:</p>
                <div className="space-y-1">
                  <div className={`flex items-center gap-1 ${validationResults.password.checks.minLength ? 'text-green-400' : 'text-red-400'}`}>
                    <span>{validationResults.password.checks.minLength ? '✓' : '✗'}</span>
                    <span>At least 8 characters</span>
                  </div>
                  <div className={`flex items-center gap-1 ${validationResults.password.checks.hasUpperCase ? 'text-green-400' : 'text-red-400'}`}>
                    <span>{validationResults.password.checks.hasUpperCase ? '✓' : '✗'}</span>
                    <span>One uppercase letter</span>
                  </div>
                  <div className={`flex items-center gap-1 ${validationResults.password.checks.hasLowerCase ? 'text-green-400' : 'text-red-400'}`}>
                    <span>{validationResults.password.checks.hasLowerCase ? '✓' : '✗'}</span>
                    <span>One lowercase letter</span>
                  </div>
                  <div className={`flex items-center gap-1 ${validationResults.password.checks.hasNumbers ? 'text-green-400' : 'text-red-400'}`}>
                    <span>{validationResults.password.checks.hasNumbers ? '✓' : '✗'}</span>
                    <span>One number</span>
                  </div>
                  <div className={`flex items-center gap-1 ${validationResults.password.checks.hasSpecialChar ? 'text-green-400' : 'text-red-400'}`}>
                    <span>{validationResults.password.checks.hasSpecialChar ? '✓' : '✗'}</span>
                    <span>One special character</span>
                  </div>
                </div>
              </div>
            )}
          </label>

          {/* Confirm Password Field */}
          <label className="relative flex-1">
            <p className="mb-1 text-[0.875rem] leading-[1.375rem] text-richblack-5 flex items-center gap-1">
              <BiLock className="text-sm" />
              Confirm Password <sup className="text-pink-200">*</sup>
            </p>
            <input
              required
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              value={confirmPassword}
              onChange={handleOnChange}
              onBlur={() => handleFieldBlur('confirmPassword')}
              placeholder="Confirm Password"
              className={`form-style w-full !pr-10 transition-all duration-200 ${
                touchedFields.confirmPassword
                  ? validationResults.confirmPassword
                    ? 'border-green-500 focus:border-green-500'
                    : 'border-red-500 focus:border-red-500'
                  : ''
              }`}
              disabled={isSubmitting}
            />
            <span
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              className="absolute right-3 top-[38px] z-[10] cursor-pointer hover:text-yellow-50 transition-colors"
            >
              {showConfirmPassword ? (
                <AiOutlineEyeInvisible fontSize={24} fill="#AFB2BF" />
              ) : (
                <AiOutlineEye fontSize={24} fill="#AFB2BF" />
              )}
            </span>
            {getFieldError('confirmPassword', validationResults.confirmPassword) && (
              <p className="mt-1 text-xs text-red-500">
                {getFieldError('confirmPassword', validationResults.confirmPassword)}
              </p>
            )}
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!isFormValid || isSubmitting || loading}
          className={`mt-6 rounded-[8px] py-[12px] px-[12px] font-medium transition-all duration-200 ${
            !isFormValid || isSubmitting || loading
              ? 'bg-richblack-600 text-richblack-300 cursor-not-allowed'
              : 'bg-yellow-50 text-richblack-900 hover:bg-yellow-100 hover:scale-[0.98] active:scale-95'
          }`}
        >
          {isSubmitting || loading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-richblack-300 border-t-transparent rounded-full animate-spin"></div>
              <span>Creating Account...</span>
            </div>
          ) : (
            'Create Account'
          )}
        </button>

        {/* Form Status */}
        <div className="mt-2 text-center">
          <p className="text-xs text-richblack-300">
            By creating an account, you agree to our{' '}
            <span className="text-blue-100 cursor-pointer hover:underline">Terms of Service</span>{' '}
            and{' '}
            <span className="text-blue-100 cursor-pointer hover:underline">Privacy Policy</span>
          </p>
        </div>
      </form>
    </div>
  )
}

export default SignupForm