import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Student, Instructor, Course, Enrollment, User } from '../models/index.js';
import { ok, fail } from '../utils/response.js';
import { createMarketingDescription } from '../services/ai.js';

const validId = (id) => /^[0-9a-fA-F]{24}$/.test(id);
const paginate = async (Model, filter, page, perPage, sort = {}) => {
  const current = Math.max(1, Number(page) || 1), size = Math.min(100, Math.max(1, Number(perPage) || 15));
  const [data, total] = await Promise.all([Model.find(filter).sort(sort).skip((current - 1) * size).limit(size), Model.countDocuments(filter)]);
  return { data, meta: { total, current_page: current, last_page: Math.max(1, Math.ceil(total / size)), per_page: size } };
};
const getId = (req, res) => { if (!validId(req.params.id)) { fail(res, 422, 'Identifiant invalide'); return false; } return true; };

export async function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) return fail(res, 422, 'Email et mot de passe obligatoires');
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) return fail(res, 401, 'Identifiants incorrects');
  const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
  return ok(res, { token, user: { id: user.id, name: user.name, email: user.email } }, 'Connexion réussie');
}

export async function listStudents(req, res) {
  const filter = req.query.name ? { name: { $regex: String(req.query.name), $options: 'i' } } : {};
  const result = await paginate(Student, filter, req.query.page, req.query.per_page);
  return res.json({ success: true, data: result.data, meta: result.meta, message: 'Étudiants récupérés' });
}
export async function createStudent(req, res) { const { name, email, phone } = req.body; if (!name || !email || !phone) return fail(res, 422, 'name, email et phone sont obligatoires'); return ok(res, await Student.create({ name, email, phone }), 'Étudiant créé', 201); }
export async function getStudent(req, res) { if (!getId(req,res)) return; const student = await Student.findById(req.params.id); if (!student) return fail(res,404,'Étudiant introuvable'); const enrollments = await Enrollment.find({ student_id: student._id }).populate('course_id'); return ok(res,{ ...student.toObject(), enrollments }); }
export async function updateStudent(req, res) { if (!getId(req,res)) return; const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new:true, runValidators:true }); return student ? ok(res,student,'Étudiant modifié') : fail(res,404,'Étudiant introuvable'); }
export async function deleteStudent(req, res) { if (!getId(req,res)) return; const deleted = await Student.findByIdAndDelete(req.params.id); if (!deleted) return fail(res,404,'Étudiant introuvable'); await Enrollment.deleteMany({ student_id: deleted._id }); return res.status(204).end(); }

export async function listCourses(req, res) { const filter = req.query.instructor_id ? { instructor_id: req.query.instructor_id } : {}; const sort = req.query.sort === 'price' ? { price: 1 } : req.query.sort === '-price' ? { price: -1 } : {}; const result = await paginate(Course,filter,req.query.page,req.query.per_page,sort); return res.json({success:true,data:result.data,meta:result.meta,message:'Cours récupérés'}); }
export async function createCourse(req,res) { const {title,price,duration_hours,instructor_id} = req.body; if (!title || price === undefined || duration_hours === undefined || !instructor_id) return fail(res,422,'title, price, duration_hours et instructor_id sont obligatoires'); if (!validId(instructor_id)) return fail(res,422,'instructor_id invalide'); if (!(await Instructor.exists({_id:instructor_id}))) return fail(res,404,'Formateur introuvable'); return ok(res,await Course.create(req.body),'Cours créé',201); }
export async function getCourse(req,res) { if (!getId(req,res)) return; const course = await Course.findById(req.params.id).populate('instructor_id'); if (!course) return fail(res,404,'Cours introuvable'); const enrollment_count = await Enrollment.countDocuments({course_id:course._id}); return ok(res,{...course.toObject(),enrollment_count}); }
export async function updateCourse(req,res) { if (!getId(req,res)) return; const course = await Course.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true}); return course ? ok(res,course,'Cours modifié') : fail(res,404,'Cours introuvable'); }
export async function deleteCourse(req,res) { if (!getId(req,res)) return; const course = await Course.findById(req.params.id); if (!course) return fail(res,404,'Cours introuvable'); if (await Enrollment.exists({course_id:course._id,status:'active'})) return fail(res,409,'Impossible de supprimer un cours ayant des inscriptions actives'); await course.deleteOne(); await Enrollment.deleteMany({course_id:course._id}); return res.status(204).end(); }
export async function generateDescription(req,res) { if (!getId(req,res)) return; const course = await Course.findById(req.params.id); if (!course) return fail(res,404,'Cours introuvable'); if (course.generated_description) return ok(res,{description:course.generated_description},'Description déjà générée'); const instructor = await Instructor.findById(course.instructor_id); if (!instructor) return fail(res,404,'Formateur introuvable'); const description = await createMarketingDescription(course,instructor); course.generated_description = description; await course.save(); return ok(res,{description},'Description générée'); }
export async function getDescription(req,res) { if (!getId(req,res)) return; const course = await Course.findById(req.params.id); if (!course) return fail(res,404,'Cours introuvable'); if (!course.generated_description) return fail(res,404,'Description non générée'); return ok(res,{description:course.generated_description}); }

export async function listInstructors(req,res) { const result = await paginate(Instructor,{},req.query.page,req.query.per_page); return res.json({success:true,data:result.data,meta:result.meta,message:'Formateurs récupérés'}); }
export async function createInstructor(req,res) { const {name,email,specialty}=req.body; if(!name||!email||!specialty) return fail(res,422,'name, email et specialty sont obligatoires'); return ok(res,await Instructor.create(req.body),'Formateur créé',201); }

export async function createEnrollment(req,res) { const {student_id,course_id}=req.body; if(!student_id||!course_id) return fail(res,422,'student_id et course_id obligatoires'); if(!validId(student_id)||!validId(course_id)) return fail(res,422,'Identifiant invalide'); if(!(await Student.exists({_id:student_id}))) return fail(res,404,'Étudiant introuvable'); if(!(await Course.exists({_id:course_id}))) return fail(res,404,'Cours introuvable'); if(await Enrollment.exists({student_id,course_id})) return fail(res,409,'Cet étudiant est déjà inscrit à ce cours'); return ok(res,await Enrollment.create({student_id,course_id}),'Inscription créée',201); }
export async function completeEnrollment(req,res) { if(!getId(req,res)) return; const enrollment=await Enrollment.findByIdAndUpdate(req.params.id,{status:'completed'},{new:true,runValidators:true}); return enrollment?ok(res,enrollment,'Inscription terminée'):fail(res,404,'Inscription introuvable'); }
export async function listEnrollments(req,res) { const filter={}; if(req.query.status) filter.status=req.query.status; if(req.query.payment_status) filter.payment_status=req.query.payment_status; const result=await paginate(Enrollment,filter,req.query.page,req.query.per_page); return res.json({success:true,data:result.data,meta:result.meta,message:'Inscriptions récupérées'}); }
