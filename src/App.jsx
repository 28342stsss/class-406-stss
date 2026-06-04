import React, { useState, useEffect } from 'react';

// =================================================================
//  ข้อมูลห้อง ม.4/6 โรงเรียนสตรีทุ่งสง ปีการศึกษา 2569
//  แผนการเรียนคณิตศาสตร์ – ภาษาอังกฤษ
//
//  หมายเหตุ:
//   • ชื่อ-นามสกุล และเลขประจำตัวมาจากใบรายชื่อจริง
//     (ถ้าสะกดผิดตรงไหน แก้ในตัวแปร classData ได้เลย
//      โดยเฉพาะชื่อครูที่ปรึกษาท่านแรก อาจสะกดไม่ตรงเป๊ะ)
//   • ช่องชื่อเล่น/หน้าที่/งานอดิเรก/คติประจำใจ ใส่ข้อมูลจริง
//     ของเพื่อนแต่ละคนได้ที่ฟิลด์ nickname, role, hobby, quote
//     ถ้าเว้นว่าง การ์ดจะซ่อนส่วนนั้นให้อัตโนมัติ
// =================================================================

const PALETTE = [
  "#C8553D", "#2C5F5D", "#E8A33D", "#6B4E71", "#588B8B",
  "#A23B72", "#3D5A80", "#B5651D", "#7B6D8D", "#806443",
];

// -----------------------------------------------------------------
//  รูปของนักเรียน — เพิ่มรูปคนไหน ให้ทำ 2 ขั้นตอน
//   1. วางไฟล์รูปไว้ที่  public/photos/ (เช่น public/photos/05.jpg)
//   2. ใส่บรรทัดใหม่ในนี้  เช่น    5: "/photos/05.jpg",
//      โดย key คือเลขที่นักเรียน (ดูคอลัมน์ no)
// -----------------------------------------------------------------
const STUDENT_PHOTOS = {
  1: "/photos/01.jpg",   // หัวหน้าห้อง — ชินกฤต
  // 2: "/photos/02.jpg",
  // 3: "/photos/03.jpg",
  // ...
};

// รูปครูที่ปรึกษา — ลำดับตามใน teachers array (เริ่มที่ 0)
const TEACHER_PHOTOS = {
  // 0: "/photos/teacher-1.jpg",
  // 1: "/photos/teacher-2.jpg",
};

const classData = {
  className: "ม.4/6",
  schoolName: "โรงเรียนสตรีทุ่งสง",
  province: "จังหวัดนครศรีธรรมราช",
  program: "แผนการเรียนคณิตศาสตร์ – ภาษาอังกฤษ",
  year: "2569",
  motto: "เพื่อนกันตลอดไป ไม่ว่าจะอยู่ที่ไหน",

  teachers: [
    {
      prefix: "นางสาว",
      name: "อรเมษฐ์ ทองประพันธ์",
      role: "ครูที่ปรึกษา",
      subject: "",
      quote: "ความพยายามอยู่ที่ไหน ความสำเร็จอยู่ที่นั่น",
      funFact: "",
      color: "#C8553D",
    },
    {
      prefix: "นางสาว",
      name: "อรชุมา บุญไกร",
      role: "ครูที่ปรึกษา",
      subject: "",
      quote: "ทุกวันคือโอกาสใหม่ของการเรียนรู้",
      funFact: "",
      color: "#2C5F5D",
    },
  ],

  // 40 นักเรียน — ลำดับ 1–20 นักเรียนชาย, 21–40 นักเรียนหญิง
  students: [
    { no: 1,  id: "28224", prefix: "นาย",     firstName: "ชินกฤต",       lastName: "สุวรรณแว่นทอง", role: "หัวหน้าห้อง" },
    { no: 2,  id: "28261", prefix: "นาย",     firstName: "พิสิษฐ์",      lastName: "แสนเดช" },
    { no: 3,  id: "28262", prefix: "นาย",     firstName: "วรเดช",        lastName: "มูณีรัตน์" },
    { no: 4,  id: "28303", prefix: "นาย",     firstName: "พันธวิช",      lastName: "ชูโชติ" },
    { no: 5,  id: "28342", prefix: "นาย",     firstName: "ศิวกร",        lastName: "รอดแจ่ม" },
    { no: 6,  id: "28378", prefix: "นาย",     firstName: "ปัณณธร",       lastName: "คงท่าฉาง" },
    { no: 7,  id: "28418", prefix: "นาย",     firstName: "ธิติวุฒิ",      lastName: "ยอดมณี" },
    { no: 8,  id: "28498", prefix: "นาย",     firstName: "ทรงรัฐ",       lastName: "ม่วงสอน" },
    { no: 9,  id: "28499", prefix: "นาย",     firstName: "ธนกฤต",        lastName: "กายฤทธิ์" },
    { no: 10, id: "28504", prefix: "นาย",     firstName: "วนพล",         lastName: "รัตนกิจ" },
    { no: 11, id: "28505", prefix: "นาย",     firstName: "ศรัณย์",       lastName: "ประจงใส" },
    { no: 12, id: "28595", prefix: "นาย",     firstName: "สุพิจักษณ์",   lastName: "รัตนพันธ์" },
    { no: 13, id: "30061", prefix: "นาย",     firstName: "กฤษกร",        lastName: "อินทุใส" },
    { no: 14, id: "30062", prefix: "นาย",     firstName: "ธนากร",        lastName: "ธนาวุฒิ" },
    { no: 15, id: "30063", prefix: "นาย",     firstName: "นฤเบศ",        lastName: "จินดาเรือง" },
    { no: 16, id: "30064", prefix: "นาย",     firstName: "ปกาสิต",       lastName: "พุทศรี" },
    { no: 17, id: "30065", prefix: "นาย",     firstName: "ภรภัทร",       lastName: "วุฒิสม" },
    { no: 18, id: "30066", prefix: "นาย",     firstName: "ราชภูมิ",      lastName: "เสนปาน" },
    { no: 19, id: "30067", prefix: "นาย",     firstName: "วิชยุตม์",     lastName: "รอดสีเสน" },
    { no: 20, id: "30068", prefix: "นาย",     firstName: "ศุภณัฐ",       lastName: "หลงขาว" },
    { no: 21, id: "28266", prefix: "นางสาว", firstName: "กมลพร",        lastName: "สมบูรณ์" },
    { no: 22, id: "28268", prefix: "นางสาว", firstName: "กฤษฎารัตน์",  lastName: "รัตนบุรี" },
    { no: 23, id: "28331", prefix: "นางสาว", firstName: "ศศิวิมล",      lastName: "ทองวล" },
    { no: 24, id: "28355", prefix: "นางสาว", firstName: "ธัญพิชชา",    lastName: "สุวรรณพันธ์" },
    { no: 25, id: "28360", prefix: "นางสาว", firstName: "ปัณฑ์ณิภัค",  lastName: "อินทร์ทอง" },
    { no: 26, id: "28367", prefix: "นางสาว", firstName: "ศิรินทร์รัตน์", lastName: "สุขอนันต์" },
    { no: 27, id: "28399", prefix: "นางสาว", firstName: "นันท์นภัส",   lastName: "บุญรัตน์" },
    { no: 28, id: "28430", prefix: "นางสาว", firstName: "กุลภัสสร์",    lastName: "จันทิปะ" },
    { no: 29, id: "28433", prefix: "นางสาว", firstName: "ณัฐณิชา",      lastName: "ทันเส้ง" },
    { no: 30, id: "28436", prefix: "นางสาว", firstName: "ธภาภัค",       lastName: "อินจันทร์" },
    { no: 31, id: "28437", prefix: "นางสาว", firstName: "ธาราวรัตน์",  lastName: "มีบัว" },
    { no: 32, id: "28441", prefix: "นางสาว", firstName: "พลอยพรรณ",   lastName: "พรหมเรืองโชติ" },
    { no: 33, id: "28442", prefix: "นางสาว", firstName: "พิชญาภา",     lastName: "สุชาติพงศ์" },
    { no: 34, id: "28469", prefix: "นางสาว", firstName: "จันทกานต์",   lastName: "ช่วยบุญชู" },
    { no: 35, id: "28513", prefix: "นางสาว", firstName: "จิรพัชร",     lastName: "อินคำ" },
    { no: 36, id: "28524", prefix: "นางสาว", firstName: "ธิญาดา",      lastName: "ระวัง" },
    { no: 37, id: "30069", prefix: "นางสาว", firstName: "กัญญาภัค",    lastName: "ดิษฐ์คล้าย" },
    { no: 38, id: "30070", prefix: "นางสาว", firstName: "จิราภรณ์",   lastName: "สุขรัตน์" },
    { no: 39, id: "30071", prefix: "นางสาว", firstName: "ณัฐณิชา",      lastName: "คำพุทธ" },
    { no: 40, id: "30072", prefix: "นางสาว", firstName: "เมษยา",        lastName: "สมวงศ์" },
  ].map((s, i) => ({
    nickname: "",
    role: "",
    hobby: "",
    quote: "",
    color: PALETTE[i % PALETTE.length],
    photo: STUDENT_PHOTOS[s.no] || null,
    ...s,
  })),
};

// =================================================================
//  Helpers & Components
// =================================================================

// คืนค่า "ตัวอักษรแรกที่อ่านได้" จากชื่อไทย (ข้ามสระนำ เ แ โ ใ ไ)
const getInitial = (name) => {
  const leading = ['เ', 'แ', 'โ', 'ใ', 'ไ'];
  if (!name) return "?";
  if (leading.includes(name[0]) && name.length > 1) return name[1];
  return name[0];
};

const Avatar = ({ name, color, size = "md", photo = null }) => {
  const sizes = {
    sm: "w-12 h-12 text-xl",
    md: "w-20 h-20 text-3xl",
    lg: "w-28 h-28 text-4xl",
    xl: "w-40 h-40 text-6xl",
  };

  // มีรูปจริง — แสดงรูป
  if (photo) {
    return (
      <div
        className={`${sizes[size]} relative shrink-0 overflow-hidden rounded-sm`}
        style={{ boxShadow: "4px 4px 0 0 #1A1A1A", border: `3px solid ${color}` }}
      >
        <img
          src={photo}
          alt={name}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  // ไม่มีรูป — แสดงตัวอักษรย่อบนพื้นสี
  return (
    <div
      className={`${sizes[size]} flex items-center justify-center rounded-sm shrink-0`}
      style={{
        backgroundColor: color,
        color: "#F5EFE4",
        fontFamily: "'Bai Jamjuree', serif",
        fontWeight: 700,
        boxShadow: "4px 4px 0 0 #1A1A1A",
      }}
    >
      {getInitial(name)}
    </div>
  );
};

const Decoration = ({ children, className = "", style = {} }) => (
  <span className={`inline-block ${className}`} style={style} aria-hidden="true">
    {children}
  </span>
);

// -----------------------------------------------------------------

const Hero = ({ data }) => (
  <header className="relative px-6 pt-10 pb-8 md:px-16 md:pt-20 md:pb-16 border-b-2 border-stone-900">
    <div className="flex justify-between items-center text-[10px] md:text-xs tracking-[0.3em] uppercase mb-12 md:mb-20"
         style={{ fontFamily: "'Bai Jamjuree', sans-serif" }}>
      <span>Class Portrait — Vol. {data.year}</span>
      <span className="hidden md:inline">{data.schoolName}</span>
      <span>№ 01</span>
    </div>

    <div className="relative">
      <p className="text-sm md:text-base mb-2 italic" style={{ fontFamily: "'Mali', cursive" }}>
        แนะนำให้รู้จักกับ —
      </p>
      <h1 className="leading-[0.85] tracking-tight"
          style={{ fontFamily: "'Bai Jamjuree', serif", fontWeight: 700 }}>
        <span className="block text-[18vw] md:text-[14vw] lg:text-[12rem]">ห้อง</span>
        <span className="block text-[22vw] md:text-[18vw] lg:text-[16rem] italic"
              style={{ color: data.teachers[0].color }}>
          {data.className}
        </span>
      </h1>

      <div className="mt-6 md:mt-10 grid md:grid-cols-2 gap-6 md:gap-10 max-w-5xl">
        <div className="flex items-start gap-3">
          <Decoration className="text-2xl md:text-3xl mt-1">✦</Decoration>
          <p className="text-lg md:text-2xl leading-snug"
             style={{ fontFamily: "'Mali', cursive" }}>
            “{data.motto}”
          </p>
        </div>
        <div className="text-sm md:text-base leading-relaxed"
             style={{ fontFamily: "'Prompt', sans-serif" }}>
          <div className="text-[10px] tracking-[0.3em] uppercase mb-2 opacity-70"
               style={{ fontFamily: "'Bai Jamjuree', sans-serif" }}>
            About this class
          </div>
          {data.schoolName} {data.province}<br />
          {data.program} · ปีการศึกษา {data.year}
        </div>
      </div>
    </div>

    <div className="absolute top-6 right-6 md:top-10 md:right-16 text-right hidden sm:block">
      <div className="text-[10px] tracking-widest uppercase mb-1"
           style={{ fontFamily: "'Bai Jamjuree', sans-serif" }}>
        ปีการศึกษา
      </div>
      <div className="text-3xl md:text-5xl font-bold"
           style={{ fontFamily: "'Bai Jamjuree', serif" }}>
        {data.year}
      </div>
    </div>
  </header>
);

// -----------------------------------------------------------------

const TeacherCard = ({ teacher, index, photo }) => (
  <article className="relative border-2 border-stone-900 bg-[#FAF6EC] p-6 md:p-8"
           style={{ boxShadow: `6px 6px 0 0 ${teacher.color}` }}>
    <div className="absolute -top-3 left-6 bg-stone-900 text-stone-100 px-3 py-1 text-[10px] tracking-[0.3em] uppercase"
         style={{ fontFamily: "'Bai Jamjuree', sans-serif" }}>
      Advisor № {index + 1}
    </div>

    <div className="flex flex-col sm:flex-row gap-6 items-start">
      <div className="relative">
        <Avatar name={teacher.name.split(' ')[0]} color={teacher.color} size="lg" photo={photo} />
        <div className="absolute -bottom-3 -right-3 bg-stone-900 text-stone-100 px-2 py-1 text-[10px] rotate-[-4deg]"
             style={{ fontFamily: "'Mali', cursive" }}>
          ครูของเรา ♡
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-xs italic mb-1" style={{ fontFamily: "'Mali', cursive" }}>
          {teacher.role}
        </p>
        <h3 className="text-2xl md:text-3xl leading-tight mb-3"
            style={{ fontFamily: "'Bai Jamjuree', serif", fontWeight: 700 }}>
          {teacher.prefix} {teacher.name}
        </h3>

        {teacher.quote && (
          <blockquote className="border-l-4 pl-4 py-1 mt-3"
                      style={{ borderColor: teacher.color }}>
            <p className="text-sm md:text-base italic leading-snug"
               style={{ fontFamily: "'Bai Jamjuree', serif" }}>
              “{teacher.quote}”
            </p>
          </blockquote>
        )}

        {teacher.funFact && (
          <div className="mt-4 flex items-start gap-2 text-sm"
               style={{ fontFamily: "'Mali', cursive" }}>
            <span>✎</span>
            <span>{teacher.funFact}</span>
          </div>
        )}
      </div>
    </div>
  </article>
);

const TeachersSection = ({ teachers }) => (
  <section className="px-6 py-12 md:px-16 md:py-20 border-b-2 border-stone-900 relative overflow-hidden">
    <div className="absolute -right-6 -bottom-10 text-[20vw] md:text-[14rem] leading-none opacity-[0.06] pointer-events-none select-none"
         style={{ fontFamily: "'Bai Jamjuree', serif", fontWeight: 700 }}>
      ADVISORS
    </div>

    <div className="flex items-center gap-3 mb-8 md:mb-12 relative">
      <Decoration className="text-2xl" style={{ color: teachers[0].color }}>★</Decoration>
      <span className="text-xs md:text-sm tracking-[0.3em] uppercase"
            style={{ fontFamily: "'Bai Jamjuree', sans-serif" }}>
        Section I — ครูที่ปรึกษา · {teachers.length} ท่าน
      </span>
      <div className="flex-1 h-px bg-stone-900" />
    </div>

    <p className="max-w-2xl mb-10 md:mb-12 text-base md:text-lg leading-relaxed relative"
       style={{ fontFamily: "'Prompt', sans-serif" }}>
      ผู้ที่อยู่เคียงข้างพวกเราตลอดปีการศึกษานี้
      <span className="ml-1" style={{ fontFamily: "'Mali', cursive" }}>
        — คอยดูแล ให้คำปรึกษา และเชื่อในตัวพวกเราเสมอ
      </span>
    </p>

    <div className="grid md:grid-cols-2 gap-6 md:gap-8 relative">
      {teachers.map((t, i) => (
        <TeacherCard key={i} teacher={t} index={i} photo={TEACHER_PHOTOS[i]} />
      ))}
    </div>
  </section>
);

// -----------------------------------------------------------------

const StudentCard = ({ student, index }) => {
  const [hovered, setHovered] = useState(false);
  const rotation = (index % 2 === 0 ? -0.5 : 0.5);
  const hasDetails = student.role || student.hobby;

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative border-2 border-stone-900 bg-[#FAF6EC] p-5 transition-all duration-300 cursor-default"
      style={{
        transform: hovered ? "translate(-3px, -3px) rotate(0deg)" : `rotate(${rotation}deg)`,
        boxShadow: hovered ? `8px 8px 0 0 ${student.color}` : "4px 4px 0 0 #1A1A1A",
      }}
    >
      {/* corner tags */}
      <div className="absolute -top-3 -left-3 bg-stone-900 text-stone-100 px-2 py-1 text-[10px] tracking-widest"
           style={{ fontFamily: "'Bai Jamjuree', sans-serif" }}>
        № {String(student.no).padStart(2, '0')}
      </div>
      <div className="absolute -top-3 -right-3 bg-[#FAF6EC] border-2 border-stone-900 px-2 py-0.5 text-[10px] tracking-widest"
           style={{ fontFamily: "'Bai Jamjuree', sans-serif" }}>
        ID · {student.id}
      </div>

      {/* avatar + nickname/prefix */}
      <div className="flex items-start gap-3 mb-3 mt-2">
        <Avatar name={student.firstName} color={student.color} size="md" photo={student.photo} />
        <div className="flex-1 min-w-0 pt-1">
          <div className="text-[10px] tracking-[0.25em] uppercase opacity-60"
               style={{ fontFamily: "'Bai Jamjuree', sans-serif" }}>
            {student.nickname ? "ชื่อเล่น" : "คำนำหน้า"}
          </div>
          <div className="text-xl md:text-2xl leading-tight italic"
               style={{ fontFamily: "'Bai Jamjuree', serif", fontWeight: 700, color: student.color }}>
            {student.nickname || student.prefix}
          </div>
        </div>
      </div>

      {/* full name */}
      <h3 className="text-sm md:text-base leading-snug border-t border-b border-stone-900 py-2 mb-3"
          style={{ fontFamily: "'Prompt', sans-serif", fontWeight: 600 }}>
        {student.firstName} {student.lastName}
      </h3>

      {/* details (เฉพาะที่มีข้อมูล) */}
      {hasDetails && (
        <dl className="space-y-1 text-xs md:text-sm" style={{ fontFamily: "'Prompt', sans-serif" }}>
          {student.role && (
            <div className="flex gap-2">
              <dt className="text-[10px] tracking-widest uppercase opacity-60 w-16 shrink-0 pt-0.5">หน้าที่</dt>
              <dd>{student.role}</dd>
            </div>
          )}
          {student.hobby && (
            <div className="flex gap-2">
              <dt className="text-[10px] tracking-widest uppercase opacity-60 w-16 shrink-0 pt-0.5">งานอดิเรก</dt>
              <dd>{student.hobby}</dd>
            </div>
          )}
        </dl>
      )}

      {/* quote */}
      {student.quote && (
        <div className="mt-3 pt-3 border-t border-dashed border-stone-400">
          <p className="text-xs md:text-sm leading-snug italic" style={{ fontFamily: "'Mali', cursive" }}>
            “{student.quote}”
          </p>
        </div>
      )}

      {/* invitation if empty */}
      {!student.nickname && !hasDetails && !student.quote && (
        <p className="mt-2 text-[11px] italic opacity-50"
           style={{ fontFamily: "'Mali', cursive" }}>
          ✎ รอเพื่อนๆ มาเขียนเล่าเรื่องตัวเอง
        </p>
      )}
    </article>
  );
};

const StudentsSection = ({ students }) => {
  const boys = students.filter(s => s.prefix === "นาย");
  const girls = students.filter(s => s.prefix === "นางสาว");

  return (
    <section className="px-6 py-12 md:px-16 md:py-20 border-b-2 border-stone-900">
      <div className="flex items-center gap-3 mb-10 md:mb-14">
        <Decoration className="text-2xl">✦</Decoration>
        <span className="text-xs md:text-sm tracking-[0.3em] uppercase"
              style={{ fontFamily: "'Bai Jamjuree', sans-serif" }}>
          Section II — เพื่อนๆ ในห้อง · {students.length} คน
        </span>
        <div className="flex-1 h-px bg-stone-900" />
      </div>

      <p className="max-w-2xl mb-10 md:mb-14 text-base md:text-lg leading-relaxed"
         style={{ fontFamily: "'Prompt', sans-serif" }}>
        ทุกคนในห้องนี้มาจากที่ต่างๆ กัน มีความฝันต่างกัน มีนิสัยต่างกัน
        แต่เราได้มาเจอกันที่นี่ และจะเป็นเพื่อนกันไปอีกนาน
        <span className="ml-1" style={{ fontFamily: "'Mali', cursive" }}>
          — ลองทำความรู้จักกันดูสิ
        </span>
      </p>

      {/* นักเรียนชาย */}
      <div className="mb-12 md:mb-16">
        <div className="flex items-baseline gap-3 mb-6">
          <h3 className="text-xl md:text-2xl"
              style={{ fontFamily: "'Bai Jamjuree', serif", fontWeight: 700 }}>
            นักเรียนชาย
          </h3>
          <span className="text-xs tracking-widest uppercase opacity-60"
                style={{ fontFamily: "'Bai Jamjuree', sans-serif" }}>
            {boys.length} คน · № 01–{String(boys.length).padStart(2, '0')}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 md:gap-7">
          {boys.map((s, i) => (
            <StudentCard key={s.id} student={s} index={i} />
          ))}
        </div>
      </div>

      {/* นักเรียนหญิง */}
      <div>
        <div className="flex items-baseline gap-3 mb-6">
          <h3 className="text-xl md:text-2xl"
              style={{ fontFamily: "'Bai Jamjuree', serif", fontWeight: 700 }}>
            นักเรียนหญิง
          </h3>
          <span className="text-xs tracking-widest uppercase opacity-60"
                style={{ fontFamily: "'Bai Jamjuree', sans-serif" }}>
            {girls.length} คน · № {String(boys.length + 1).padStart(2, '0')}–{students.length}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 md:gap-7">
          {girls.map((s, i) => (
            <StudentCard key={s.id} student={s} index={i + boys.length} />
          ))}
        </div>
      </div>
    </section>
  );
};

// -----------------------------------------------------------------

const Footer = ({ data }) => (
  <footer className="px-6 py-10 md:px-16 md:py-14 bg-stone-900 text-stone-100">
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
      <div>
        <div className="text-[10px] tracking-[0.3em] uppercase opacity-60 mb-2"
             style={{ fontFamily: "'Bai Jamjuree', sans-serif" }}>
          The End — แต่ยังไม่จบ
        </div>
        <div className="text-3xl md:text-5xl leading-none"
             style={{ fontFamily: "'Bai Jamjuree', serif", fontWeight: 700 }}>
          ห้อง {data.className}
          <span className="italic ml-3" style={{ color: data.teachers[0].color }}>'{data.year}</span>
        </div>
        <p className="mt-4 max-w-lg text-sm" style={{ fontFamily: "'Mali', cursive" }}>
          “ขอบคุณทุกความทรงจำ ทุกเสียงหัวเราะ และทุกวันที่เราได้อยู่ด้วยกัน”
        </p>
      </div>

      <div className="text-xs tracking-widest uppercase opacity-60 md:text-right"
           style={{ fontFamily: "'Bai Jamjuree', sans-serif" }}>
        <div>{data.schoolName}</div>
        <div>{data.province}</div>
        <div className="mt-1 normal-case tracking-normal opacity-80"
             style={{ fontFamily: "'Mali', cursive" }}>
          Made with ♡ by Class {data.className}
        </div>
      </div>
    </div>
  </footer>
);

// =================================================================
//  Main App
// =================================================================

export default function App() {
  useEffect(() => {
    const link = document.createElement('link');
    link.href = "https://fonts.googleapis.com/css2?family=Bai+Jamjuree:ital,wght@0,400;0,600;0,700;1,400;1,700&family=Mali:ital,wght@0,400;0,700;1,400&family=Prompt:wght@400;500;600&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
    return () => { document.head.removeChild(link); };
  }, []);

  return (
    <div className="min-h-screen text-stone-900 relative overflow-hidden"
         style={{
           backgroundColor: "#F5EFE4",
           backgroundImage: "radial-gradient(#1a1a1a08 1px, transparent 1px)",
           backgroundSize: "20px 20px",
           fontFamily: "'Prompt', sans-serif",
         }}>
      <div className="pointer-events-none fixed inset-0 opacity-[0.04] mix-blend-multiply"
           style={{
             backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"
           }} />

      <main className="relative max-w-7xl mx-auto bg-[#F5EFE4] shadow-2xl">
        <Hero data={classData} />
        <TeachersSection teachers={classData.teachers} />
        <StudentsSection students={classData.students} />
        <Footer data={classData} />
      </main>
    </div>
  );
}
