# Backend Ledger Management System

A backend application for managing user accounts and financial transactions using Node.js, Express.js, and MongoDB.

## 🚀 Technologies Used

- **Node.js** – JavaScript runtime
- **Express.js** – Backend framework
- **MongoDB** – NoSQL database
- **Mongoose** – MongoDB object modeling
- **JWT** – Authentication
- **Nodemailer** – Email functionality

## ✨ Features

- User authentication and authorization
- Account management
- Transaction management
- Ledger entry management
- Account balance calculation using MongoDB aggregation
- Token blacklist management
- Email service integration

## 📁 Project Structure

```text
Backend_LEDGER/
│
├── src/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── account.controller.js
│   │   ├── auth.controller.js
│   │   └── transaction.controller.js
│   │
│   ├── middleware/
│   │   └── auth.middleware.js
│   │
│   ├── models/
│   │   ├── account.model.js
│   │   ├── blackList.model.js
│   │   ├── ledger.model.js
│   │   ├── transaction.model.js
│   │   └── user.model.js
│   │
│   ├── routes/
│   │   ├── account.routes.js
│   │   ├── auth.routes.js
│   │   └── transaction.routes.js
│   │
│   ├── services/
│   │   └── email.service.js
│   │
│   └── app.js
│
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/CodeTalesWeaver/backend-ledger.git
```

### 2. Navigate to the project directory

```bash
cd backend-ledger
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory and configure the required environment variables.

Example:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Add any additional environment variables required by your email service configuration.

### 5. Start the server

```bash
node server.js
```

## 🔐 Environment Variables

Keep your environment variables and credentials private. Never commit your `.env` file to GitHub.

## 📌 Future Improvements

- Add comprehensive API documentation.
- Implement additional account security features.
- Add automated testing.
- Improve transaction validation and error handling.

## 👩‍💻 Author

**Your Name**

GitHub: https://github.com/CodeTalesWeaver/

---

*This project is developed as a backend development project to practice Node.js, Express.js, MongoDB, authentication, and REST API development.*