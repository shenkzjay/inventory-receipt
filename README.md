# 🌐 Web Application Setup Guide

Quick-start guide to run this HTML/CSS/JavaScript application locally using XAMPP with Google Sheets integration.

---

## Prerequisites

- [XAMPP](https://www.apachefriends.org/) installed on your system
- Google Sheets URL

---

## 🚀 Setup Instructions

### Install & Configure XAMPP

1. Download and install XAMPP from [Apache Friends](https://www.apachefriends.org/)
2. Launch **XAMPP Control Panel**
3. Start the **Apache** module (wait for "Running" status)
   > 💡 _If Apache fails to start:_
   >
   > - Close applications using port 80 (Skype, Zoom, IIS)
   > - Change Apache port via `Config > httpd.conf` (search `Listen 80`)

### Deploy Project Files

Copy your entire project folder into XAMPP's `htdocs` directory:

- **Windows:** `C:\xampp\htdocs\your-project-name\`

#### 🔑 Step B: Create Configuration File

1. In your project folder (`htdocs/your-project-name/`), create a new file named `config.js`
2. Add this content (replace with YOUR copied URL):

```javascript
// config.js - Google Sheets Data Source Configuration
const config = {
  sheetUrl: "place your google sheet url here",
};
```
