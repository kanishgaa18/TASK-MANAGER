
# Smart Tasker - Full Stack Task Management Application

A comprehensive task management application built with Node.js, Express.js, MongoDB, and vanilla JavaScript frontend.

## 🚀 Features

### Authentication & Security
- **Secure User Registration/Login** with email and password
- **JWT Token-based Authentication** for session management
- **Password Hashing** using bcrypt for security
- **Protected Routes** on both frontend and backend

### Task Management
- **Create Tasks** with title, description, date, time, and priority levels
- **Today's Task View** with time-sorted display
- **Task Completion Tracking** with toggle functionality
- **Task Deletion** for completed items
- **Priority System** (Low, Medium, High) with visual indicators

### Calendar Integration
- **Full Monthly Calendar View** with interactive grid
- **Date-specific Task Loading** when clicking calendar days
- **Visual Task Indicators** on calendar dates
- **Month Navigation** with previous/next controls
- **Responsive Calendar Design** for all screen sizes

### User Profile
- **Profile Management** with editable name and email
- **Task Statistics Dashboard** showing:
  - Total tasks created
  - Completed tasks count
  - Upcoming tasks count
- **Account Settings** and logout functionality

### Modern UI/UX
- **Purple/Violet Color Scheme** with gradient accents
- **Responsive Design** that works on all devices
- **Smooth Animations** and hover effects
- **Card-based Layout** for clean organization
- **Background Images** on authentication pages
- **Loading States** and error handling

## 🛠 Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database with Mongoose ODM
- **JWT** - Authentication tokens
- **bcrypt** - Password hashing
- **CORS** - Cross-origin resource sharing

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with custom properties
- **Vanilla JavaScript** - No frameworks, pure JS
- **Fetch API** - HTTP requests to backend
- **Local Storage** - Client-side token management

### Security Features
- Password validation (minimum 6 characters)
- Email format validation
- JWT token expiration (7 days)
- Protected API routes
- Input sanitization and validation
- CORS configuration

## 📁 Project Structure

```
Smart Tasker/
├── backend/
│   ├── server.js              # Main server file
│   ├── config/db.js           # MongoDB connection
│   ├── models/
│   │   ├── User.js            # User schema
│   │   └── Task.js            # Task schema
│   ├── routes/
│   │   ├── user.js            # User routes
│   │   └── task.js            # Task routes
│   ├── controller/
│   │   ├── userController.js  # User business logic
│   │   └── taskController.js  # Task business logic
│   ├── middleware/
│   │   └── auth.js            # JWT authentication
│   └── .env                   # Environment variables
├── public/
│   ├── login.html             # Login page
│   ├── signup.html            # Registration page
│   ├── task.html              # Task management page
│   ├── calendar.html          # Calendar view page
│   ├── profile.html           # User profile page
│   ├── css/
│   │   └── style.css          # All styles
│   └── js/
│       └── script.js          # Frontend JavaScript
├── package.json               # Dependencies and scripts
└── README.md                  # This file
```

## 🔧 Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### Installation

1. **Clone or Download** the project files

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Update `backend/.env` with your configuration:
   ```env
   MONGODB_URI=mongodb://localhost:27017/smart-tasker
   JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-secure
   PORT=5000
   NODE_ENV=development
   ```

4. **Start MongoDB**
   - Local: `mongod`
   - Or use MongoDB Atlas cloud service

5. **Run the Application**
   ```bash
   # Development mode with auto-restart
   npm run dev
   
   # Production mode
   npm start
   ```

6. **Access the Application**
   - Open `http://localhost:5000` in your browser
   - Create an account or login to start using the app

## 📱 Usage Guide

### Getting Started
1. **Register** a new account with name, email, and password
2. **Login** with your credentials
3. **Add your first task** with title, description, date, and time
4. **View tasks** on the Tasks page or Calendar page
5. **Mark tasks complete** when finished
6. **Delete completed tasks** to keep your list clean

### Task Management
- **Add Task**: Fill in the form on the Tasks page
- **Set Priority**: Choose Low, Medium, or High priority
- **Complete Task**: Click "Mark Complete" button
- **Delete Task**: Click "Delete" button (confirmation required)

### Calendar Features
- **Navigate Months**: Use arrow buttons to change months
- **Select Date**: Click any calendar day to view its tasks
- **Visual Indicators**: Days with tasks show a small dot
- **Today Highlight**: Current date is highlighted in purple

### Profile Management
- **Update Info**: Change your name and email in Profile page
- **View Stats**: See your task completion statistics
- **Logout**: Securely end your session

## 🎨 Design Features

### Color Palette
- **Primary Purple**: `#8B5CF6` (buttons, accents)
- **Primary Dark**: `#7C3AED` (hover states)
- **Primary Light**: `#A78BFA` (borders, highlights)
- **Secondary**: `#EDE9FE` (backgrounds)
- **Success Green**: `#10B981`
- **Danger Red**: `#EF4444`
- **Warning Orange**: `#F59E0B`

### Responsive Breakpoints
- **Desktop**: 1200px+ (full layout)
- **Tablet**: 768px-1199px (adjusted grid)
- **Mobile**: 480px-767px (single column)
- **Small Mobile**: <480px (optimized spacing)

### Animations
- **Page Transitions**: Fade in effects
- **Button Hovers**: Subtle lift and shadow
- **Card Interactions**: Scale and shadow changes
- **Loading States**: Spinner animations
- **Smooth Transitions**: 0.3s ease timing

## 🔒 Security Measures

### Authentication
- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure, expiring tokens
- **Token Storage**: Local storage with cleanup
- **Route Protection**: Backend middleware validation

### Data Validation
- **Email Format**: Regex validation
- **Password Length**: Minimum 6 characters
- **Required Fields**: Server-side validation
- **Input Sanitization**: XSS prevention
- **Error Handling**: Secure error messages

### API Security
- **CORS Configuration**: Controlled access
- **Rate Limiting**: Prevent abuse (can be added)
- **Environment Variables**: Secure config storage
- **MongoDB Injection**: Mongoose protection

## 🚀 Deployment Options

### Development
```bash
npm run dev
```

### Production
1. **Set Environment Variables**:
   ```env
   NODE_ENV=production
   MONGODB_URI=your-production-db-url
   JWT_SECRET=your-production-secret
   PORT=80
   ```

2. **Build and Start**:
   ```bash
   npm start
   ```

### Cloud Deployment
- **Heroku**: Add Procfile and environment variables
- **Railway**: Connect GitHub and set environment
- **DigitalOcean**: Use App Platform or Droplets
- **AWS**: Use Elastic Beanstalk or EC2

### Database Options
- **MongoDB Atlas**: Cloud MongoDB service
- **Local MongoDB**: Development and testing
- **Docker**: Containerized deployment

## 📞 API Endpoints

### Authentication
- `POST /api/users/register` - User registration
- `POST /api/users/login` - User login
- `GET /api/users/profile` - Get user profile (protected)
- `PUT /api/users/profile` - Update profile (protected)

### Tasks
- `POST /api/tasks` - Create new task (protected)
- `GET /api/tasks` - Get tasks with filters (protected)
- `GET /api/tasks/today` - Get today's tasks (protected)
- `PUT /api/tasks/:id` - Update task (protected)
- `DELETE /api/tasks/:id` - Delete task (protected)
- `PATCH /api/tasks/:id/toggle` - Toggle completion (protected)

## 🎯 Future Enhancements

### Planned Features
- **Task Categories/Tags** for better organization
- **Due Date Reminders** with notifications
- **Team Collaboration** for shared tasks
- **File Attachments** for task documentation
- **Time Tracking** for productivity analysis
- **Data Export** in various formats
- **Mobile App** using React Native
- **Email Notifications** for important tasks

### Technical Improvements
- **Real-time Updates** using WebSockets
- **Offline Support** with service workers
- **Advanced Filtering** and search functionality
- **API Rate Limiting** for security
- **Automated Testing** with Jest/Mocha
- **Docker Containerization** for easy deployment
- **GraphQL API** alternative to REST

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Support

For support, questions, or feature requests:
- **Email**: support@smarttasker.com
- **Issues**: GitHub Issues page
- **Documentation**: This README file

---

**Smart Tasker** - Making task management simple, beautiful, and efficient! 🎯✨
</lov-write>

         