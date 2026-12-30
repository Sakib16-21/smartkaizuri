import type { Locale } from "@/types/api";
import { bn } from "./bn";

/**
 * Secondary English dictionary (mirrors key structure).
 * Bangla (`bn`) always remains the default language.
 */
export const en = {
  brand: {
    name: "Smart Kaizuri",
    subtitle: "Digital Union Parishad",
    fullName: "Kaizuri Union Parishad",
    location: "Shahzadpur, Sirajganj",
    tagline: "Your union, your services, now at your fingertips.",
  },
  nav: {
    home: "Home",
    notices: "Notice Board",
    availability: "Chairman Availability",
    services: "Citizen Services",
    socialCards: "Social Safety Cards",
    holdingTax: "Holding Tax",
    complaints: "Submit Complaint",
    track: "Track Application",
    wards: "Ward Information",
    projects: "Development Projects",
    contacts: "Emergency Contacts",
    login: "Login",
    register: "Register",
    logout: "Logout",
    dashboard: "My Dashboard",
    adminPanel: "Office Panel",
  },
  common: {
    submit: "Submit",
    save: "Save",
    cancel: "Cancel",
    viewDetails: "View Details",
    backHome: "Back to Home",
    loading: "Please wait...",
    placeholderNotice:
      "Sample data: Final information will be published after verification by the Union Parishad office.",
    requiredDocs: "Required Documents",
    serviceFee: "Official Fee",
    availabilityDisclaimer:
      "This status reflects the latest manually reported update. No automated location tracking is used.",
  },
  status: {
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    present: "Present",
    absent: "Absent",
    outOfOffice: "Out of Office",
    onLeave: "On Leave",
    officeClosed: "Office Closed Today",
  },
  auth: {
    loginTitle: "Sign in to your account",
    loginSubtitle:
      "Public information requires no login. Sign in to track your complaints or applications.",
    registerTitle: "Create a citizen account",
    registerSubtitle: "Register using a few simple details.",
    forgotTitle: "Forgot your password?",
    forgotSubtitle: "Enter your registered email to receive a reset link.",
    emailLabel: "Email Address",
    emailPlaceholder: "e.g., name@example.com",
    passwordLabel: "Password",
    passwordPlaceholder: "At least 8 characters",
    confirmPasswordLabel: "Confirm Password",
    fullNameLabel: "Full Name (Bangla preferred)",
    fullNamePlaceholder: "e.g., Md. Rahim Uddin",
    phoneLabel: "Mobile Number (optional)",
    phonePlaceholder: "e.g., 017XXXXXXXX",
    loginButton: "Sign In",
    registerButton: "Complete Registration",
    resetButton: "Send Reset Link",
    noAccount: "Don't have an account?",
    haveAccount: "Already have an account?",
    forgotLink: "Forgot password?",
    resetSent: "Password reset instructions have been sent to your email.",
    configMissing: "Server configuration is not completed yet.",
    genericError: "Sorry, the action could not be completed. Please try again.",
    invalidCredentials: "Invalid email or password. Please try again.",
  },
  errors: {
    unauthorized: "Please log in first to perform this action.",
    forbidden: "You do not have permission to access this resource.",
    notFound: "The requested information was not found.",
    rateLimited: "Too many attempts. Please try again shortly.",
    validationFailed: "Please fill in all required fields correctly.",
  },
} as const;

export function getDictionary(locale: Locale = "bn") {
  return locale === "en" ? en : bn;
}

export { bn };
