# ClassPulse - Marketing Website

Modern, 3D animated marketing website for ClassPulse - Complete Attendance Management System for Colleges & Universities.

**Live Site:** https://classpulse.co.in

## Features

- 🎨 Premium dark theme with glassmorphism effects
- 🌐 3D animated background using Three.js
- 📱 Fully responsive design
- ✨ Smooth scroll animations & FAQ accordion
- 📸 Screenshot galleries for each user role
- 📝 Demo request & contact forms (PHP ready)
- 🗄️ MySQL database with authentication
- 🔐 Admin dashboard for managing content

## Database: classpulse

Tables:
- `users` - Admin authentication
- `screenshots` - App screenshots by user role
- `demo_requests` - Demo form submissions
- `contact_messages` - Contact form submissions
- `site_settings` - Configurable settings

## File Structure

```
├── index.html              # Main marketing website
├── css/
│   ├── style.css           # Premium styles
│   └── animations.css      # Animation classes
├── js/
│   ├── main.js             # Main JavaScript
│   └── 3d-background.js    # Three.js 3D effects
├── admin/
│   ├── login.php           # Admin login
│   ├── dashboard.php       # Admin dashboard
│   ├── screenshots.php     # Screenshot management
│   └── logout.php          # Logout handler
├── api/
│   └── screenshots.php     # Screenshots API
├── includes/
│   ├── config.php          # Configuration
│   ├── Database.php        # DB connection
│   └── Auth.php            # Authentication
├── uploads/
│   └── screenshots/        # Uploaded screenshots
├── submit-demo.php         # Demo form handler
├── submit-contact.php      # Contact form handler
└── database/
    └── setup.sql           # Database schema
```

## Setup

1. Upload files to PHP-enabled web server
2. Create MySQL database named `classpulse`
3. Import `database/setup.sql`
4. Update `includes/config.php` with credentials
5. Create `uploads/screenshots/` directory (chmod 755)
6. Access admin at `/admin/login.php`

## Default Admin

- Email: `admin@classpulse.co.in`
- Password: `Admin@123`
- ⚠️ Change immediately after first login!

## Screenshot Management

1. Login to admin panel
2. Go to Screenshots section
3. Upload screenshots for each user role:
   - Super Admin (web dashboard)
   - Department Admin (web dashboard)
   - Teacher (mobile app)
   - Student (mobile app)
4. Screenshots appear in the User Roles section on homepage
