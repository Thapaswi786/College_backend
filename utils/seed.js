require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");
const Department = require("../models/Department");
const Notification = require("../models/Notification");

const seed = async () => {
  await connectDB();
  console.log("🌱 Seeding database...");

  // Clear existing data
  await Promise.all([User.deleteMany(), Student.deleteMany(), Teacher.deleteMany(), Department.deleteMany(), Notification.deleteMany()]);

  // Create Admin
  const admin = await User.create({
    fullName: "Super Admin",
    email: "admin@hogwarts.edu",
    password: "Admin@1234",
    role: "admin",
  });
  console.log("✅ Admin created: admin@hogwarts.edu / Admin@1234");

  // Create Departments
  const departments = await Department.insertMany([
    { name: "Computer Science Engineering", code: "CSE", type: "UG", totalSeats: 60 },
    { name: "Information Technology", code: "IT", type: "UG", totalSeats: 60 },
    { name: "Electronics & Communication", code: "ECE", type: "UG", totalSeats: 60 },
    { name: "Electrical & Electronics", code: "EEE", type: "UG", totalSeats: 60 },
    { name: "Mechanical Engineering", code: "MECH", type: "UG", totalSeats: 60 },
    { name: "Civil Engineering", code: "CIVIL", type: "UG", totalSeats: 60 },
    { name: "ME Computer Science", code: "MECSE", type: "PG", totalSeats: 30 },
    { name: "AI & Data Science", name: "AI & DS", code: "AIDS", type: "PG", totalSeats: 30 },
  ]);
  console.log("✅ Departments seeded");

  // Create Sample Teacher
  const teacherUser = await User.create({
    fullName: "Prof. Albus Dumbledore",
    email: "teacher@hogwarts.edu",
    password: "Teacher@1234",
    role: "teacher",
    department: "CSE",
  });

  await Teacher.create({
    user: teacherUser._id,
    employeeId: "EMP20260001",
    fullName: "Prof. Albus Dumbledore",
    email: "teacher@hogwarts.edu",
    mobileNumber: "9876543210",
    department: "CSE",
    designation: "Professor",
    subjects: ["Data Structures", "Algorithms", "DBMS"],
    qualification: "Ph.D Computer Science",
    experience: 15,
  });
  console.log("✅ Teacher created: teacher@hogwarts.edu / Teacher@1234");

  // Create Sample Student
  const studentUser = await User.create({
    fullName: "Harry Potter",
    email: "student@hogwarts.edu",
    password: "Student@1234",
    role: "student",
    rollNumber: "HU20260001",
    department: "CSE",
  });

  await Student.create({
    user: studentUser._id,
    rollNumber: "HU20260001",
    fullName: "Harry Potter",
    email: "student@hogwarts.edu",
    mobileNumber: "9876543211",
    department: "CSE",
    semester: 3,
    batch: "2024-2028",
    admissionYear: 2024,
    gender: "Male",
  });
  console.log("✅ Student created: student@hogwarts.edu / Student@1234");

  // Create Sample Notifications
  await Notification.insertMany([
    { title: "Welcome to Hogwarts University", message: "Welcome to the new academic year 2026! May your journey be magical.", type: "General", targetRole: "all" },
    { title: "Mid-Semester Exam Schedule", message: "Mid-semester examinations will be held from July 10–20, 2026. Prepare accordingly.", type: "Exam", targetRole: "student" },
    { title: "Fee Payment Reminder", message: "Last date for semester fee payment is June 30, 2026. Pay before due date to avoid penalty.", type: "Fee", targetRole: "student" },
  ]);
  console.log("✅ Notifications seeded");

  console.log("\n🎓 ================================");
  console.log("   DATABASE SEEDED SUCCESSFULLY");
  console.log("🎓 ================================");
  console.log("\n📋 Login Credentials:");
  console.log("   Admin   → admin@hogwarts.edu     / Admin@1234");
  console.log("   Teacher → teacher@hogwarts.edu   / Teacher@1234");
  console.log("   Student → student@hogwarts.edu   / Student@1234\n");

  mongoose.disconnect();
};

seed().catch((err) => { console.error(err); mongoose.disconnect(); });
