# My Frelence 🚀

**My Frelence** is a modern software agency website built with Next.js, TypeScript, MongoDB, and Tailwind CSS.

It helps clients explore services, view projects, and submit project inquiries. It also provides an admin panel to manage projects and client inquiries.

## ✨ Features

- Modern and responsive UI
- Software agency services showcase
- Project portfolio
- Client inquiry form
- MongoDB database integration
- Admin authentication using JWT
- Admin dashboard
- Project management
- Client inquiry management
- Email notifications *(include only if implemented)*

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Next.js | Frontend & Backend |
| TypeScript | Programming Language |
| Tailwind CSS | Styling |
| MongoDB | Database |
| Mongoose | Database Management |
| JWT | Authentication |
| React | UI Components |

## 📁 Project Structure

```text
my-frelence/
├── public/
├── src/
│   ├── app/
│   │   ├── api/
│   │   ├── admin/
│   │   └── page.tsx
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   └── models/
├── .env.example
├── package.json
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/my-frelence.git
```

### 2. Navigate to the project

```bash
cd my-frelence
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the project root.

Add your required environment variables:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
ADMIN_SETUP_SECRET=your_admin_setup_secret
```

Add email-related variables only if email integration is implemented.

### 5. Run the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## 🔐 Security

- Environment variables are not committed to GitHub.
- Passwords are securely hashed.
- Admin routes use JWT authentication.

## 👨‍💻 Developer