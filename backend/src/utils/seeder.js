const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: __dirname + '/../../.env' });

// Load Models
const User = require('../models/User');
const Student = require('../models/Student');
const SppPayment = require('../models/SppPayment');
const Transaction = require('../models/Transaction');
const Organization = require('../models/Organization');
const { Teacher, SalaryRecord } = require('../models/Teacher');
const connectDB = require('../config/db');

// Seed Data
const users = [
  {
    name: 'Admin Utama',
    email: 'admin@sekolah.com',
    password: 'password123',
    role: 'admin',
    isActive: true
  },
  {
    name: 'Bpk Kepala Sekolah',
    email: 'kepsek@sekolah.com',
    password: 'password123',
    role: 'kepala_sekolah',
    isActive: true
  },
  {
    name: 'Ibu Bendahara',
    email: 'bendahara@sekolah.com',
    password: 'password123',
    role: 'bendahara',
    isActive: true
  }
];

const students = [
  { name: "Andi Saputra", nis: "100123", class: "10A", status: "aktif", phone: "0812345678" },
  { name: "Budi Setiawan", nis: "100124", class: "10B", status: "aktif", phone: "0898765432" },
  { name: "Siti Aminah", nis: "100125", class: "11A", status: "aktif", phone: "0856123456" },
  { name: "Cahyo Purnomo", nis: "100126", class: "10A", status: "nonaktif", phone: "0877998877" },
  { name: "Dewi Lestari", nis: "100127", class: "12C", status: "aktif", phone: "0811223344" },
];

const teachers = [
  { name: "Budi Santoso, S.Pd", position: "Guru Matematika / Wali Kelas", baseSalary: 3000000, allowance: 500000, bpjsDeduction: 100000, koperasiDeduction: 0 },
  { name: "Siti Rahma, M.Pd", position: "Kepala Kurikulum", baseSalary: 4500000, allowance: 1000000, bpjsDeduction: 150000, koperasiDeduction: 150000 },
  { name: "Iwan Fals, S.Or", position: "Guru Olahraga", baseSalary: 2800000, allowance: 200000, bpjsDeduction: 100000, koperasiDeduction: 50000 },
];

const importData = async () => {
  try {
    await connectDB();

    // 1. Wipe all existing collections
    await User.deleteMany();
    await Student.deleteMany();
    await SppPayment.deleteMany();
    await Transaction.deleteMany();
    await Organization.deleteMany();
    await Teacher.deleteMany();
    await SalaryRecord.deleteMany();
    
    console.log('Database Cleared...');

    // 2. Insert Users
    const createdUsers = await User.create(users);
    const adminUser = createdUsers[0]._id;
    const bendaharaUser = createdUsers[2]._id;
    console.log('Users Seeded...');

    // 3. Insert Students
    const createdStudents = await Student.insertMany(students);
    const studentAndi = createdStudents[0]._id;
    const studentSiti = createdStudents[2]._id;
    console.log('Students Seeded...');

    // 4. Insert SPP Data (Simulasikan untuk April 2026)
    await SppPayment.insertMany([
      { student: studentAndi, month: 4, year: 2026, amount: 250000, status: 'lunas', paymentDate: new Date(), receivedBy: bendaharaUser },
      { student: studentSiti, month: 4, year: 2026, amount: 250000, status: 'belum' }
    ]);
    console.log('SPP Payments Seeded...');

    // 5. Insert Teachers
    const createdTeachers = await Teacher.insertMany(teachers);
    console.log('Teachers Seeded...');

    // 6. Insert Organization
    const rootOrg = await Organization.create({
      name: createdUsers[1].name,
      position: "Kepala Sekolah",
      level: 1,
      parentId: null
    });

    const subOrg = await Organization.create({
      name: createdTeachers[1].name,
      position: "Kepala Kurikulum",
      level: 2,
      parentId: rootOrg._id
    });
    console.log('Organizations Seeded...');

    // 7. Insert Finance Transactions
    await Transaction.insertMany([
      { type: 'pemasukan', amount: 50000000, category: 'Dana BOS', description: 'Pencairan Dana BOS Termin I', date: new Date('2026-04-01'), createdBy: bendaharaUser, approvalStatus: 'approved' },
      { type: 'pemasukan', amount: 250000, category: 'SPP', description: 'Pembayaran SPP Andi - 10A (April)', date: new Date(), createdBy: bendaharaUser, approvalStatus: 'approved' },
      { type: 'pengeluaran', amount: 1500000, category: 'Operasional', description: 'Pembelian ATK Sekolah', date: new Date('2026-04-05'), createdBy: bendaharaUser, approvalStatus: 'approved' }
    ]);
    console.log('Finance Transactions Seeded...');

    console.log('=============================');
    console.log('✅ ALL DATA SEEDED SUCCESSFULLY');
    console.log('Admin Email: admin@sekolah.com | Password: password123');
    process.exit();
  } catch (error) {
    console.error(`❌ Error Seeding Data: ${error.message}`);
    process.exit(1);
  }
};

importData();
