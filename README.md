# Task Manager Web App

A responsive task management web application developed using HTML, CSS, and JavaScript.

This project was created for the Web Design course and focuses on task management, user interaction, animations, data persistence, and responsive interface design.

## Features

### Task Management
- Add, edit, delete, and complete tasks
- Change task status
- Save tasks using LocalStorage
- Preserve user data between browser sessions

### Deadline Management
- Real-time remaining time calculation for tasks
- Visual warnings for tasks with less than 24 hours remaining
- Detection of expired tasks
- Automatic sorting based on the nearest deadline

### Search and Filtering
- Live text search
- Filter tasks by priority level:
  - High
  - Medium
  - Low

### User Interface
- Smooth fade-out animation when completing tasks
- Drag and Drop support for changing task order
- Dark and Light theme support
- Dynamic SVG icons
- Optimized date and time input icons for dark mode

### Responsive Design
- Responsive grid layout for desktop screens
- Mobile-friendly layout
- Adaptive spacing and button positioning


## Technologies

- HTML5
- CSS3
- JavaScript (Vanilla JavaScript)
- LocalStorage API


## Technical Overview

### Task Completion Animation

When a task is marked as completed, the application first updates the task status and then applies a transition effect. The task card fades out and moves upward before the task list is re-rendered.

Example:

```javascript
taskElement.style.transition = "opacity 0.4s ease, transform 0.4s ease";
taskElement.style.opacity = "0";
taskElement.style.transform = "translateY(-5px)";