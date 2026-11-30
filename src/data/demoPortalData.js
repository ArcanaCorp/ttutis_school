const today = new Date();
const dateAt = (daysAgo, hour = 7, minute = 30) => {
    const value = new Date(today);
    value.setDate(value.getDate() - daysAgo);
    value.setHours(hour, minute, 0, 0);
    return value.toISOString();
};

const weekdays = [
    { day: 'monday', label: 'Lunes' },
    { day: 'tuesday', label: 'Martes' },
    { day: 'wednesday', label: 'Miércoles' },
    { day: 'thursday', label: 'Jueves' },
    { day: 'friday', label: 'Viernes' },
];

const subjects = [
    ['MAT', 'Matemática', 'Razonamiento lógico, números y resolución de problemas.', 'María Torres'],
    ['COM', 'Comunicación', 'Lectura, escritura y expresión oral.', 'Carlos Rojas'],
    ['CYT', 'Ciencia y Tecnología', 'Indagación científica y pensamiento tecnológico.', 'Ana Salazar'],
    ['CCSS', 'Ciencias Sociales', 'Historia, geografía y ciudadanía.', 'Luis Mendoza'],
    ['ING', 'Inglés', 'Comunicación en una lengua extranjera.', 'Patricia León'],
    ['DPCC', 'Desarrollo Personal', 'Identidad, convivencia y ciudadanía.', 'Rosa Díaz'],
    ['EF', 'Educación Física', 'Actividad física, salud y bienestar.', 'Jorge Paredes'],
    ['AYC', 'Arte y Cultura', 'Expresión y apreciación artística.', 'Elena Castro'],
];

const courses = subjects.map(([code, name, description, teacher], index) => ({
    id: `demo-course-${index + 1}`,
    code,
    name,
    description,
    teacher,
    classroom: 'Aula 5.º A',
    duration: '45 minutos',
    schedule: 'Lunes a viernes',
    area: name,
    progress: {
        evaluations: [
            { id: `demo-eval-${index}-1`, name: 'Actividad de aprendizaje 1', type: 'Tarea', date: '2027-03-12', grade: 15 + (index % 5), maxScore: 20, feedback: 'Buen trabajo.' },
            { id: `demo-eval-${index}-2`, name: 'Evaluación de unidad', type: 'Evaluación', date: '2027-03-19', grade: 14 + (index % 6), maxScore: 20, feedback: 'Sigue esforzándote.' },
        ],
        currentAverage: 15.5 + (index % 4) * 0.5,
        finalGrade: null,
        finalized: false,
        finalFeedback: null,
        periods: [],
        maxScore: 20,
    },
}));

const scheduleSlots = [
    ['07:45', '08:30', 0],
    ['08:30', '09:15', 1],
    ['09:15', '10:00', 2],
    ['10:15', '11:00', 3],
    ['11:00', '11:45', 4],
    ['11:45', '12:30', 5],
    ['12:30', '13:15', 6],
    ['13:15', '14:00', 7],
];

const scheduleDays = weekdays.map((day, dayIndex) => ({
    ...day,
    periods: scheduleSlots.map(([start, end, subjectIndex]) => ({
        start,
        end,
        subject: subjects[(subjectIndex + dayIndex) % subjects.length][1],
        classroom: '5.º A',
        teacher: subjects[(subjectIndex + dayIndex) % subjects.length][3],
    })),
}));

const announcements = [
    {
        id: 'demo-announcement-1',
        title: 'Bienvenidos al año escolar 2027',
        message: 'Iniciamos un nuevo año lleno de aprendizajes y oportunidades. Recuerda revisar tu horario y llegar puntualmente.',
        body: 'Iniciamos un nuevo año lleno de aprendizajes y oportunidades. Recuerda revisar tu horario y llegar puntualmente.',
        type: 'Anuncio institucional',
        date: dateAt(0, 8, 0),
        created_at: dateAt(0, 8, 0),
        visible_from: dateAt(0, 8, 0),
        priority: 'high',
        isRead: false,
        attachments: [],
    },
    {
        id: 'demo-announcement-2',
        title: 'Evaluaciones de la próxima semana',
        message: 'Organiza tus tiempos de estudio. La próxima semana se realizarán evaluaciones de Matemática y Comunicación.',
        body: 'Organiza tus tiempos de estudio. La próxima semana se realizarán evaluaciones de Matemática y Comunicación.',
        type: 'Académico',
        date: dateAt(1, 10, 0),
        created_at: dateAt(1, 10, 0),
        visible_from: dateAt(1, 10, 0),
        priority: 'medium',
        isRead: true,
        attachments: [],
    },
    {
        id: 'demo-announcement-3',
        title: 'Jornada deportiva',
        message: 'Este viernes tendremos actividades deportivas. Asiste con el uniforme de educación física.',
        body: 'Este viernes tendremos actividades deportivas. Asiste con el uniforme de educación física.',
        type: 'Actividad',
        date: dateAt(3, 12, 0),
        created_at: dateAt(3, 12, 0),
        visible_from: dateAt(3, 12, 0),
        priority: 'low',
        isRead: true,
        attachments: [],
    },
];

const attendance = Array.from({ length: 10 }, (_, index) => {
    const day = new Date(today);
    day.setDate(day.getDate() - index);
    while ([0, 6].includes(day.getDay())) day.setDate(day.getDate() - 1);
    const status = index === 2 ? 'LATE' : index === 6 ? 'ABSENCE' : 'PRESENT';
    return {
        id: `demo-attendance-${index + 1}`,
        event_type: 'ENTRY',
        occurred_at: dateAt(index, status === 'LATE' ? 7 : 7, status === 'LATE' ? 58 : 25),
        attendance_local_date: day.toISOString().slice(0, 10),
        date: day.toISOString().slice(0, 10),
        attendance_status: status,
        status,
        justification_status: 'NOT_REQUIRED',
        justification_notes: null,
    };
});

export const DEMO_STUDENT = {
    id: 'demo-student-0001',
    institution_id: 'demo-institution-0001',
    first_names: 'Alex',
    last_names: 'Ramírez Soto',
    student_code: 'DEMO0001',
    status: 'ACTIVE',
};

export const DEMO_INSTITUTION = {
    id: 'demo-institution-0001',
    legal_name: 'Colegio Demo TTUTIS',
    trade_name: 'Colegio Demo TTUTIS',
    grading_settings: { scale: 20, method: 'WEIGHTED' },
};

export const DEMO_ENROLLMENT = {
    id: 'demo-enrollment-0001',
    student_id: DEMO_STUDENT.id,
    classroom_id: 'demo-classroom-5a',
    academic_year_id: 'demo-year-2027',
    status: 'ACTIVE',
    classrooms: {
        id: 'demo-classroom-5a',
        level: 'SECONDARY',
        grade_label: '5.º',
        section_name: 'A',
    },
    academic_years: { id: 'demo-year-2027', name: '2027' },
};

export const DEMO_PORTAL_DATA = {
    portalRole: 'STUDENT',
    student: DEMO_STUDENT,
    institution: DEMO_INSTITUTION,
    currentEnrollment: DEMO_ENROLLMENT,
    enrollments: [DEMO_ENROLLMENT],
    attendance,
    announcements,
    recommendations: [
        { id: 'demo-recommendation-1', title: 'Aprende con curiosidad', description: 'Dedica unos minutos cada día a descubrir algo nuevo.' },
        { id: 'demo-recommendation-2', title: 'Organiza tu semana', description: 'Planifica tus tareas y reserva tiempo para repasar.' },
    ],
    promotions: [
        { id: 'demo-promotion-1', title: 'Biblioteca escolar', description: 'Descubre nuevos libros y recursos para tus proyectos.' },
        { id: 'demo-promotion-2', title: 'Clubes estudiantiles', description: 'Participa en actividades y comparte tus talentos.' },
    ],
    academic: {
        courses,
        schedule: {
            days: scheduleDays,
            breaks: [{ start: '10:00', end: '10:15', label: 'Recreo' }],
            grade: '5.º',
            section: 'A',
            academicYear: '2027',
        },
        periods: [],
        finalResults: [],
        assessments: [],
        grades: [],
    },
};
