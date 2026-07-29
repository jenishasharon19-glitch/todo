# TaskFlow PRO - Enterprise SaaS To-Do List Application

A modern, responsive full-width SaaS productivity To-Do List web application built with **HTML5**, **Vanilla CSS3**, and **Vanilla JavaScript (ES6)**. Packaged with **Docker** and continuous integration via **GitHub Actions**, ready for deployment on **Render** or **Docker Hub**.

Designed specifically to be beginner-friendly, well-commented, and suitable for teaching Docker, GitHub Actions, and Web Application Deployment in a classroom environment.

---

## 🌟 Key Features

- 🖥️ **Full-Width SaaS Dashboard**: Top sticky navigation bar (`TaskFlow PRO` logo, nav links, user profile avatar) and 2-column layout.
- 📂 **Multi-View Sidebar Navigation**:
  - **📋 All Tasks**: View all tasks with live counter badges.
  - **☀️ My Day**: Filter tasks assigned for today.
  - **⭐ High Priority**: Filter high-importance tasks.
  - **✅ Completed**: Filter finished tasks.
- 📊 **Productivity Hub**: Dynamic animated progress bar showing live completion percentage.
- 🏷️ **Priority Badges**: Assign priorities (**Low 🟢**, **Medium 🟡**, **High 🔴**).
- 🔍 **Live Search Filter**: Instantly filter tasks by typing in the search box.
- 💾 **LocalStorage Persistence**: Automatic browser storage sync (`localStorage`).
- 📱 **Fully Responsive**: Adapts seamlessly from desktop dashboards to mobile devices.

---

## 📁 Folder Structure

```text
todo-app/
│── index.html              # HTML5 structure, top navbar, sidebar, and dashboard markup
│── style.css               # Vanilla CSS3 styling, glassmorphism design tokens, CSS Grid/Flexbox
│── script.js              # Vanilla JavaScript logic, DOM state, LocalStorage, filter handlers
│── Dockerfile              # Container configuration using official nginx:latest image
│── README.md               # Complete project documentation & classroom guide
└── .github/
    └── workflows/
        └── docker.yml      # GitHub Actions CI workflow (Docker build verification)
```

---

## 🐳 Docker Setup & Commands

### 1. Build the Docker Image
Run the following command in the directory containing the `Dockerfile`:

```bash
docker build -t todo-app .
```

*Explanation:*
- `docker build`: Command to compile an image from a `Dockerfile`.
- `-t todo-app`: Tags (names) the resulting image as `todo-app`.
- `.`: Specifies the current directory as the build context.

### 2. Run the Docker Container
Run the container in detached mode and map port `8080` (or `8081`) on your host machine to container port `80`:

```bash
docker run -d -p 8080:80 todo-app
```

*Explanation:*
- `docker run`: Runs a container from an image.
- `-d`: Runs in **detached mode** (background).
- `-p 8080:80`: Maps host port `8080` to container port `80` (where Nginx serves files).
- `todo-app`: Target Docker image name.

### 3. Open in Browser
Navigate to: `http://localhost:8080`

---

## ⚡ GitHub Actions Continuous Integration (CI)

The repository includes an automated workflow at `.github/workflows/docker.yml`.

### How It Works:
1. **Workflow Name**: `Docker Build Check`
2. **Trigger**: Runs automatically on every `git push` to the `main` branch.
3. **Execution Steps**:
   - **Checkout**: Uses `actions/checkout@v4` to download repository code onto GitHub's cloud runner (Ubuntu VM).
   - **Build Verification**: Runs `docker build -t todo-app .` to verify that the project compiles into a valid Docker container without syntax errors.

---

## 🌐 Live Cloud Deployment (Render.com)

Render automatically hosts your Docker application live on the internet with a free SSL URL.

### 1. Connecting Render:
1. Log into [render.com](https://render.com) using your GitHub account.
2. Click **New +** $\rightarrow$ **Web Service**.
3. Connect your GitHub repository (`Docker_setup`).
4. Click **Create Web Service**.

### 2. Auto-Deployment Flow:
Whenever you execute `git push origin main`:
1. Render detects the push automatically.
2. Render reads the `Dockerfile` and builds the container image in the cloud.
3. Render hosts the live application at a public URL (e.g. `https://docker-setup-29wt.onrender.com`).

*Tip:* To force a fresh build on Render without cache, click **Manual Deploy** $\rightarrow$ **Clear build cache & deploy**.

---

## 🎓 Classroom Teaching Guide Summary

| Layer | Component | Function |
| :--- | :--- | :--- |
| **Frontend UI** | HTML, CSS, JS | UI layout, LocalStorage, priority tags, search filter |
| **Containerization** | Dockerfile (`nginx:latest`) | Packages static web assets into a portable web server |
| **Continuous Integration** | GitHub Actions (`docker.yml`) | Automated build testing in GitHub Cloud on `git push` |
| **Live Cloud Hosting** | Render.com | Runs Docker container in production with live HTTPS URL |
