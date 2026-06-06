## 🔐 SSO OAuth 2.0 Server

A complete single sign-on (SSO) system built with Node.js, Express, and MongoDB. Implements OAuth 2.0 authentication protocol with comprehensive user management and session handling.

### ✨ Features

- **OAuth 2.0 Authentication**: Full OAuth 2.0 authorization code flow implementation
- **User Management**: Register, login, profile management, and account settings
- **Session Management**: Multi-device session tracking and management
- **Password Security**: Bcrypt password hashing and encryption
- **JWT Tokens**: Access tokens and refresh tokens for secure authentication
- **Web UI**: Full-featured web interface for user interactions
- **RESTful API**: Complete REST API for backend integration
- **CORS Support**: Cross-origin resource sharing enabled
- **MongoDB Integration**: Persistent data storage with MongoDB
- **Email Support**: Email verification capability (configurable)

### 🚀 Quick Start

#### Prerequisites

- Node.js (v14+)
- MongoDB (local or cloud)
- npm or yarn

#### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/cxq114514/sso-oauth2-server.git
   cd sso-oauth2-server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and configure:
   ```env
   MONGODB_URI=mongodb://localhost:27017/sso-oauth2
   PORT=3000
   JWT_SECRET=your_super_secret_jwt_key
   SESSION_SECRET=your_session_secret_key
   ```

4. **Start MongoDB** (if running locally)
   ```bash
   mongod
   ```

5. **Start the server**
   ```bash
   npm start
   ```

   For development with auto-reload:
   ```bash
   npm run dev
   ```

6. **Access the application**
   - Open http://localhost:3000 in your browser
   - Homepage: http://localhost:3000/
   - Register: http://localhost:3000/register
   - Login: http://localhost:3000/login

### 📁 Project Structure

```
sso-oauth2-server/
├── server.js                    # Main application entry point
├── package.json                 # Dependencies and scripts
├── .env.example                 # Environment variables template
├── config/
│   └── database.js             # Database configuration
├── middleware/
│   ├── auth.js                 # Authentication middleware
│   └── errorHandler.js         # Error handling middleware
├── routes/
│   ├── auth.js                 # Authentication routes
│   ├── user.js                 # User management routes
│   └── callback.js             # OAuth callback routes
├── controllers/
│   ├── authController.js       # Authentication logic
│   ├── userController.js       # User management logic
│   └── sessionController.js    # Session management logic
├── models/
│   ├── User.js                 # User data model
│   ├── Session.js              # Session data model
│   └── OAuthClient.js          # OAuth client model
├── public/
│   ├── index.html              # Homepage
│   ├── login.html              # Login page
│   ├── register.html           # Registration page
│   ├── dashboard.html          # User dashboard
│   ├── authorize.html          # Authorization confirmation page
│   ├── css/
│   │   └── style.css           # Stylesheet
│   └── js/
│       └── app.js              # Frontend JavaScript
└── README.md                   # This file
```

### 🔌 API Endpoints

#### Authentication Routes

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login with email and password
- `POST /api/auth/refresh-token` - Refresh access token
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user profile (requires auth)

#### User Routes (Requires Authentication)

- `GET /api/user/:id` - Get user by ID
- `PUT /api/user/profile/update` - Update user profile
- `POST /api/user/password/change` - Change password
- `DELETE /api/user/account/delete` - Delete account

#### Session Routes (Requires Authentication)

- `GET /api/user/sessions/list` - List all active sessions
- `POST /api/user/sessions/revoke/:sessionToken` - Revoke specific session
- `POST /api/user/sessions/revoke-all` - Logout from all devices
- `POST /api/user/sessions/activity` - Update session activity

#### OAuth Routes

- `POST /callback/authorize` - OAuth authorization handler
- `GET /callback` - OAuth callback endpoint

### 📋 Example API Usage

#### Register User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "SecurePassword123!",
    "passwordConfirm": "SecurePassword123!",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

#### Login User
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePassword123!"
  }'
```

#### Get Current User (Authenticated)
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 🔐 Security Features

- **Password Hashing**: Passwords are hashed using bcryptjs with 10 salt rounds
- **JWT Authentication**: Secure token-based authentication
- **Session Management**: Secure session storage with MongoDB
- **CORS Protection**: Configurable cross-origin requests
- **Input Validation**: Email and password validation
- **SQL Injection Prevention**: Using MongoDB prevents SQL injection
- **XSS Protection**: Input sanitization
- **Rate Limiting Ready**: Infrastructure supports rate limiting middleware

### 🛠️ Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/sso-oauth2` |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment mode | `development` |
| `JWT_SECRET` | JWT signing key | `your_super_secret_jwt_key` |
| `JWT_EXPIRE` | JWT expiration time | `24h` |
| `REFRESH_TOKEN_SECRET` | Refresh token key | `your_super_secret_refresh_token_key` |
| `SESSION_SECRET` | Session secret | `your_session_secret_key` |
| `CORS_ORIGIN` | Allowed origins | `http://localhost:3000` |

### 📱 Web UI Features

- **Homepage**: Overview of the SSO system
- **Registration Page**: Create new user accounts with validation
- **Login Page**: Secure login with email and password
- **Dashboard**: User profile and account management
  - Profile information display
  - Change password
  - Session management
  - Account deletion
- **Authorization Page**: OAuth authorization confirmation

### 🧪 Testing

Run tests with:
```bash
npm test
```

### 🚢 Deployment

#### Docker Deployment

Create a `Dockerfile`:
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t sso-oauth2-server .
docker run -p 3000:3000 -e MONGODB_URI=mongodb://mongo:27017/sso-oauth2 sso-oauth2-server
```

#### Heroku Deployment

1. Create a Heroku app
2. Set environment variables
3. Connect your GitHub repository
4. Deploy

### 📚 Additional Resources

- [OAuth 2.0 Specification](https://tools.ietf.org/html/rfc6749)
- [JWT Introduction](https://jwt.io/introduction)
- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)

### 🐛 Troubleshooting

#### MongoDB Connection Failed
- Ensure MongoDB is running
- Check `MONGODB_URI` in `.env`
- Verify network connectivity

#### Port Already in Use
- Change `PORT` in `.env`
- Kill process using the port: `lsof -i :3000` (macOS/Linux)

#### Authentication Errors
- Clear browser localStorage
- Check JWT_SECRET is set correctly
- Verify token in Authorization header

### 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### 📄 License

This project is licensed under the MIT License. See LICENSE file for details.

### 👤 Author

Created by **cxq114514**

### 📞 Support

For issues and questions:
- Open an GitHub issue
- Check existing issues for solutions
- Review documentation

### 🎯 Roadmap

- [ ] Two-factor authentication (2FA)
- [ ] Social media login integration
- [ ] Email verification
- [ ] Password reset functionality
- [ ] User roles and permissions
- [ ] Audit logging
- [ ] Rate limiting
- [ ] GraphQL API support
- [ ] Mobile app support
- [ ] Advanced analytics

---

**Last Updated**: 2024
**Version**: 1.0.0
