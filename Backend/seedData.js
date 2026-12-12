const mongoose = require('mongoose');
require('dotenv').config();

// Schema (Wahi jo server.js me hai)
const ProjectSchema = new mongoose.Schema({
    title: String,
    desc: String,
    tech: String,
    github: String
});
const Project = mongoose.model('Project', ProjectSchema);

// Aapke Projects ka Data
const projects = [
    {
        title: "Employee Salary Prediction",
        desc: "Machine learning model that predicts employee salaries from demographic data.",
        tech: "Python, Machine Learning",
        github: "https://github.com/Sachin2501/Employee_salary_prediction"
    },
    {
        title: "Amazon Sales Analysis",
        desc: "Power BI dashboard analyzing 89,000+ rows of Amazon sales data.",
        tech: "Power BI, Python, Pandas",
        github: "https://github.com/SanjeevKumar2005/Amazon-Sales-Analysis-PowerBI"
    },
    {
        title: "PG-Life",
        desc: "A full-stack web application to find and book affordable Paying Guest accommodations.",
        tech: "HTML, CSS, JS, PHP, MySQL",
        github: "https://github.com/SanjeevKumar2005/PG-Life-Project"
    }
];

// Database connect aur data insert karne ka logic
mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log("✅ Connected to DB for seeding...");
    await Project.deleteMany(); // Purana data delete karega
    await Project.insertMany(projects); // Naya data daalega
    console.log("✅ 3 Projects successfully added to Database!");
    process.exit(); // Kaam khatam hone par terminal band ho jayega
}).catch(err => {
    console.log("❌ Error: ", err);
    process.exit(1);
});