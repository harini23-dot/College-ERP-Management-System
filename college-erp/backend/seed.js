// Run: node seed.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Student = require('./models/Student');
const Faculty = require('./models/Faculty');
const Subject = require('./models/Subject');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');

    // Clear existing data
    await User.deleteMany({});
    await Student.deleteMany({});
    await Faculty.deleteMany({});
    await Subject.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create Admin
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@college.edu',
      password: 'admin123',
      role: 'admin'
    });
    console.log('✅ Admin created: admin@college.edu / admin123');

    // Create Faculty
    const facultyUser = await User.create({
      name: 'Dr. Rajesh Kumar',
      email: 'faculty@college.edu',
      password: 'faculty123',
      role: 'faculty',
      phone: '9876543210'
    });
    const facultyProfile = await Faculty.create({
      user: facultyUser._id,
      employeeId: 'EMP001',
      department: 'CSE',
      designation: 'Associate Professor',
      qualification: 'Ph.D Computer Science',
      specialization: 'Machine Learning',
      experience: 10
    });
    console.log('✅ Faculty created: faculty@college.edu / faculty123');

    // Create more faculty
    const f2User = await User.create({ name: 'Prof. Priya Sharma', email: 'priya@college.edu', password: 'faculty123', role: 'faculty' });
    const f2Profile = await Faculty.create({ user: f2User._id, employeeId: 'EMP002', department: 'CSE', designation: 'Assistant Professor', qualification: 'M.Tech', specialization: 'Web Technologies', experience: 5 });

    // Create Subjects
    const subjects = await Subject.insertMany([
      { name: 'Data Structures & Algorithms', code: 'CSE301', department: 'CSE', semester: 3, credits: 4, type: 'Theory', faculty: facultyProfile._id, maxInternal: 40, maxExternal: 60 },
      { name: 'Database Management Systems', code: 'CSE302', department: 'CSE', semester: 3, credits: 3, type: 'Theory', faculty: f2Profile._id, maxInternal: 40, maxExternal: 60 },
      { name: 'Operating Systems', code: 'CSE303', department: 'CSE', semester: 3, credits: 3, type: 'Theory', faculty: facultyProfile._id, maxInternal: 40, maxExternal: 60 },
      { name: 'DBMS Lab', code: 'CSE304', department: 'CSE', semester: 3, credits: 2, type: 'Lab', faculty: f2Profile._id, maxInternal: 50, maxExternal: 50 },
      { name: 'Web Technologies', code: 'CSE305', department: 'CSE', semester: 3, credits: 3, type: 'Theory', faculty: f2Profile._id, maxInternal: 40, maxExternal: 60 },
    ]);
    console.log('✅ Subjects created');

    // Update faculty assigned subjects
    await Faculty.findByIdAndUpdate(facultyProfile._id, { assignedSubjects: [subjects[0]._id, subjects[2]._id] });
    await Faculty.findByIdAndUpdate(f2Profile._id, { assignedSubjects: [subjects[1]._id, subjects[3]._id, subjects[4]._id] });

    // Create Students
    const studentNames = [
      'Arjun Sharma', 'Priya Nair', 'Rahul Gupta', 'Anjali Singh', 'Vikram Patel',
      'Sneha Reddy', 'Karthik Menon', 'Divya Krishnan', 'Ravi Teja', 'Meera Iyer'
    ];

    for (let i = 0; i < studentNames.length; i++) {
      const name = studentNames[i];
      const email = name.toLowerCase().replace(' ', '.') + '@student.edu';
      const sUser = await User.create({ name, email, password: 'student123', role: 'student', phone: `98765432${i}0` });
      await Student.create({
        user: sUser._id,
        regNumber: `20CS3${String(i + 1).padStart(3, '0')}`,
        department: 'CSE',
        semester: 3,
        batch: '2022-2026',
        section: i < 5 ? 'A' : 'B',
        gender: i % 2 === 0 ? 'Male' : 'Female',
        fatherName: 'Parent ' + name,
        enrolledSubjects: subjects.map(s => s._id)
      });
    }
    console.log(`✅ ${studentNames.length} students created`);

    // Create test student login
    const testSUser = await User.create({ name: 'Test Student', email: 'student@college.edu', password: 'student123', role: 'student' });
    await Student.create({
      user: testSUser._id,
      regNumber: '20CS3000',
      department: 'CSE',
      semester: 3,
      batch: '2022-2026',
      section: 'A',
      gender: 'Male',
      enrolledSubjects: subjects.map(s => s._id)
    });
    console.log('✅ Test student created: student@college.edu / student123');

    console.log('\n🎉 Database seeded successfully!\n');
    console.log('Login credentials:');
    console.log('  Admin:   admin@college.edu   / admin123');
    console.log('  Faculty: faculty@college.edu / faculty123');
    console.log('  Student: student@college.edu / student123');
    console.log('');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
};

seed();
