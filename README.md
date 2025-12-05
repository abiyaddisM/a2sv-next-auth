# A2SV NextAuth Authentication


## Features

- **User Signup** - Register with name, email, and password
- **Email Verification** - OTP-based email verification with countdown timer
- **User Signin** - NextAuth credentials-based authentication
- **Session Management** - JWT-based sessions with access token storage
- **Form Validation** - Client-side validation for all input fields

## Authentication Pages

### Signup Page (`/signup`)

Users can create a new account by providing their full name, email, password, and confirming their password.


![Signup Page](./public/signup_page.png)

---

### Email Verification Page (`/verify-email`)

After signup, users must verify their email with a 4-digit OTP code.


![Email Verification Page](./public/verify_email_page.png)

---

### Signin Page (`/signin`)

Verified users can sign in with their email and password.



![Signin Page](./public/signin_page.png)

---
