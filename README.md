# TaskFlow - Responsive To-Do List Web Application

A modern, responsive To-Do List web application built using **HTML5**, **Vanilla CSS3**, and **Vanilla JavaScript (ES6)**. Packaged with **Docker** and continuous integration via **GitHub Actions** with automated deployment to **Docker Hub**.

This project is specifically designed to be beginner-friendly, well-commented, and ideal for classroom demonstrations and student hands-on labs.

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
        └── docker.yml      # GitHub Actions CI/CD workflow configuration
```

---

## 🎓 Student Hands-On Lab Guide (Step-by-Step)

Follow these steps for students to complete their own end-to-end CI/CD Docker deployment:

### Step 1: Create Accounts
1. **GitHub Account**: Create an account on [github.com](https://github.com).
2. **Docker Hub Account**: Create a free account on [hub.docker.com](https://hub.docker.com).

### Step 2: Generate Docker Hub Access Token
1. Log into [hub.docker.com](https://hub.docker.com).
2. Click profile icon $\rightarrow$ **Account Settings** $\rightarrow$ **Security**.
3. Click **New Access Token**, name it `github-actions-token`, and copy the generated token string.

### Step 3: Create GitHub Repository & Add Secrets
1. Create a public repository named `todo-app` on GitHub.
2. In your GitHub repository, navigate to:  
   `Settings` $\rightarrow$ `Secrets and variables` $\rightarrow$ `Actions` $\rightarrow$ `New repository secret`.
3. Add Secret 1:
   - **Name:** `DOCKERHUB_USERNAME`
   - **Value:** Your Docker Hub username (e.g. `john_doe`)
4. Add Secret 2:
   - **Name:** `DOCKERHUB_TOKEN`
   - **Value:** Paste the Personal Access Token generated in Step 2.

### Step 4: Push Project to GitHub
In VS Code terminal / Git Bash, run:

```bash
git init
git add .
git commit -m "Initial commit with Docker and GitHub Actions"
git branch -M main
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/todo-app.git
git push -u origin main
```

### Step 5: Observe GitHub Actions & Docker Hub
1. Open your GitHub repository on browser and click the **Actions** tab.
2. Observe GitHub Actions automatically logging into Docker Hub, compiling your image, and pushing it to Docker Hub!
3. Open [hub.docker.com](https://hub.docker.com) to see your new image tagged as `your_username/todo-app:latest`!

### Step 6: Run the Container Locally
Any student can run their own built Docker image on any computer:

```bash
docker run -d -p 8080:80 <YOUR_DOCKERHUB_USERNAME>/todo-app:latest
```

Open browser at `http://localhost:8080` to see your live app running from Docker Hub! 🚀
