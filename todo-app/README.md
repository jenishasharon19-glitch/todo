# TaskFlow - Responsive To-Do List Web Application

A modern, responsive To-Do List web application built using **HTML5**, **Vanilla CSS3**, and **Vanilla JavaScript (ES6)**. Packaged with **Docker** and continuous integration via **GitHub Actions**.

This project is specifically designed to be beginner-friendly, well-commented, and ideal for classroom demonstrations on web development, containerization with Docker, and CI/CD pipelines with GitHub Actions.

---

## 🌟 Features

- ➕ **Add New Task**: Easily input tasks with built-in validation (prevents empty tasks).
- ✅ **Mark as Completed**: Toggle task completion status with visual strike-through styling.
- 🗑️ **Delete Individual Task**: Remove completed or unwanted tasks.
- 🧹 **Clear All Tasks**: One-click action to reset your task list with confirmation.
- 💾 **Local Storage Persistence**: Tasks remain saved in your browser even after refreshing or closing the page.
- 📊 **Task Counter & Filters**: View total, active, and completed task counts, and filter tasks by status (All, Active, Completed).
- 📱 **Fully Responsive UI**: Modern glassmorphic aesthetic designed for seamless display across mobile, tablet, and desktop viewports.

---

## 📁 Folder Structure

```text
todo-app/
│── index.html              # HTML5 structure, semantic markup, and input elements
│── style.css               # Vanilla CSS3 styling, custom properties, responsive design
│── script.js              # Vanilla JavaScript logic, DOM manipulation, LocalStorage sync
│── Dockerfile              # Docker container configuration using nginx:latest
│── README.md               # Project documentation & classroom guide
└── .github/
    └── workflows/
        └── docker.yml      # GitHub Actions CI workflow configuration
```

---

## 🐳 Docker Setup & Commands

This application is containerized using Nginx web server to serve static assets efficiently.

### 1. Build the Docker Image

Run the following command in the directory containing the `Dockerfile`:

```bash
docker build -t todo-app .
```

*Explanation:*
- `docker build`: Command to build an image from a Dockerfile.
- `-t todo-app`: Tags (names) the resulting Docker image as `todo-app`.
- `.`: Specifies the current directory as the build context.

### 2. Run the Docker Container

Execute the container in detached mode and map port `8080` on your host machine to port `80` inside the container:

```bash
docker run -d -p 8080:80 todo-app
```

*Explanation:*
- `docker run`: Command to run a container from an image.
- `-d`: Runs the container in **detached mode** (in the background).
- `-p 8080:80`: Maps host port `8080` to container port `80` (where Nginx is listening).
- `todo-app`: Name of the Docker image to run.

### 3. Access the Application

Open your browser and navigate to:

```text
http://localhost:8080
```

---

## ⚙️ GitHub Actions Explanation

The project includes a GitHub Actions Continuous Integration (CI) workflow located at `.github/workflows/docker.yml`.

### How It Works:
1. **Workflow Name**: `Docker Build`
2. **Trigger**: Automatically fires on every `push` to the `main` branch.
3. **Execution Steps**:
   - **Checkout Repository**: Uses `actions/checkout@v4` to download the repository code onto the runner.
   - **Build Docker Image**: Executes `docker build -t todo-app .` to verify that the application compiles into a valid Docker image without errors.

---

## 🎓 Classroom Teaching Notes

1. **HTML/CSS/JS Basics**: Clean separation of concern without any external dependencies or libraries.
2. **LocalStorage**: Demonstrates client-side persistence using `localStorage.getItem()` and `localStorage.setItem()`.
3. **Nginx Containerization**: Demonstrates how static front-end applications are served in production using web servers inside Docker containers.
4. **CI Automation**: Introduces students to how cloud platforms run automated tests and build checks on code pushes.
