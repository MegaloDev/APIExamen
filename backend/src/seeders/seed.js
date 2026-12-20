import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Student, Instructor, Course, Enrollment, User } from '../models/index.js';
await connectDB();
try {
  await Promise.all([Student.deleteMany({}),Instructor.deleteMany({}),Course.deleteMany({}),Enrollment.deleteMany({}),User.deleteMany({})]);
  const instructors=await Instructor.insertMany([
    {name:'Aina Rakoto',email:'aina@example.com',specialty:'Développement web'},
    {name:'Hery Randria',email:'hery@example.com',specialty:'Réseaux et cybersécurité'},
    {name:'Mialy Andry',email:'mialy@example.com',specialty:'Bases de données'}
  ]);
  const students=await Student.insertMany([
    {name:'Jean Rabe',email:'jean@example.com',phone:'0340000001'},
    {name:'Sarah Noro',email:'sarah@example.com',phone:'0340000002'},
    {name:'Tiana Solo',email:'tiana@example.com',phone:'0340000003'},
    {name:'Fara Lala',email:'fara@example.com',phone:'0340000004'}
  ]);
  const courses=await Course.insertMany([
    {title:'HTML et CSS',description:'Créer des pages web.',price:120,duration_hours:20,instructor_id:instructors[0]._id},
    {title:'JavaScript moderne',description:'Maîtriser JavaScript.',price:180,duration_hours:30,instructor_id:instructors[0]._id},
    {title:'Réseaux fondamentaux',description:'Comprendre les réseaux.',price:150,duration_hours:24,instructor_id:instructors[1]._id},
    {title:'Cybersécurité',description:'Sécuriser les systèmes.',price:220,duration_hours:35,instructor_id:instructors[1]._id},
    {title:'MongoDB',description:'Modéliser les données.',price:160,duration_hours:25,instructor_id:instructors[2]._id}
  ]);
  await Enrollment.insertMany([
    {student_id:students[0]._id,course_id:courses[0]._id,status:'active',payment_status:'paid'},
    {student_id:students[1]._id,course_id:courses[1]._id,status:'pending',payment_status:'unpaid'},
    {student_id:students[2]._id,course_id:courses[2]._id,status:'active',payment_status:'paid'},
    {student_id:students[3]._id,course_id:courses[3]._id,status:'pending',payment_status:'unpaid'},
    {student_id:students[0]._id,course_id:courses[4]._id,status:'completed',payment_status:'paid'},
    {student_id:students[2]._id,course_id:courses[4]._id,status:'active',payment_status:'paid'}
  ]);
  const password=await bcrypt.hash('Examen2027!',12);
  await User.create({name:'Administrateur Test',email:'admin@ecole.test',password});
  console.log('Seed terminé. Connexion : admin@ecole.test / Examen2027!');
} finally { await mongoose.disconnect(); }
