import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding MedShift database...');

  // Clean existing data
  await prisma.notification.deleteMany();
  await prisma.alertPreference.deleteMany();
  await prisma.shiftApplication.deleteMany();
  await prisma.shift.deleteMany();
  await prisma.doctorProfile.deleteMany();
  await prisma.hospitalProfile.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);
  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const doctorPasswordHash = await bcrypt.hash('doctor123', 10);

  // 1. Admin Account
  const admin = await prisma.user.create({
    data: {
      email: 'admin@medshift.org',
      password: adminPasswordHash,
      role: 'ADMIN',
    },
  });
  console.log('Created Admin:', admin.email);

  // 2. Verified Hospitals (fictional demo facilities)
  const hospitalUser1 = await prisma.user.create({
    data: {
      email: 'vardaan@care.org',
      password: passwordHash,
      role: 'HOSPITAL',
      hospitalProfile: {
        create: {
          facilityName: 'Vardaan Speciality Clinic',
          facilityType: 'CLINIC',
          city: 'Bengaluru',
          fullAddress: '#412, 100ft Road, Indiranagar, Bengaluru - 560038',
          contactPerson: 'Dr. Rajesh Sharma (Medical Supdt.)',
          contactPhone: '+91 98765 43210',
          licenseId: 'KA-HOSP-2023-8819',
          documentUrl: 'license_vardaan_cert.pdf',
          verificationStatus: 'VERIFIED',
        },
      },
    },
    include: { hospitalProfile: true },
  });

  const hospitalUser2 = await prisma.user.create({
    data: {
      email: 'navjeevan@care.org',
      password: passwordHash,
      role: 'HOSPITAL',
      hospitalProfile: {
        create: {
          facilityName: 'Navjeevan Care Nursing Home',
          facilityType: 'NURSING_HOME',
          city: 'Bengaluru',
          fullAddress: '#88 ITPL Main Road, Whitefield, Bengaluru - 560066',
          contactPerson: 'Sister Mary Joseph (HR Ops)',
          contactPhone: '+91 98450 11223',
          licenseId: 'KA-NH-2022-4412',
          documentUrl: 'license_navjeevan_cert.pdf',
          verificationStatus: 'VERIFIED',
        },
      },
    },
    include: { hospitalProfile: true },
  });

  const hospitalUser3 = await prisma.user.create({
    data: {
      email: 'kaveri@care.org',
      password: passwordHash,
      role: 'HOSPITAL',
      hospitalProfile: {
        create: {
          facilityName: 'Kaveri City Hospital',
          facilityType: 'MULTI_SPECIALTY',
          city: 'Bengaluru',
          fullAddress: '#14 8th Cross, Sampige Road, Malleshwaram, Bengaluru - 560003',
          contactPerson: 'Dr. Arvind Swamy (Director Clinical Ops)',
          contactPhone: '+91 97412 88776',
          licenseId: 'KA-MSH-2021-9941',
          documentUrl: 'license_kaveri_cert.pdf',
          verificationStatus: 'VERIFIED',
        },
      },
    },
    include: { hospitalProfile: true },
  });

  // 3. Pending Hospital (for admin verification demo)
  const pendingHospitalUser = await prisma.user.create({
    data: {
      email: 'prana@care.org',
      password: passwordHash,
      role: 'HOSPITAL',
      hospitalProfile: {
        create: {
          facilityName: 'Prana Emergency Clinic',
          facilityType: 'CLINIC',
          city: 'Bengaluru',
          fullAddress: '#701 4th Block, 80ft Road, Koramangala, Bengaluru - 560034',
          contactPerson: 'Ramesh Kumar (Facility Admin)',
          contactPhone: '+91 98112 33445',
          licenseId: 'KA-CLINIC-2024-1102',
          documentUrl: 'prana_registration_pending.pdf',
          verificationStatus: 'PENDING_VERIFICATION',
        },
      },
    },
    include: { hospitalProfile: true },
  });

  // 4. Verified Doctors
  const doctorUser1 = await prisma.user.create({
    data: {
      email: 'doctor.rohan@gmail.com',
      password: doctorPasswordHash,
      role: 'DOCTOR',
      doctorProfile: {
        create: {
          fullName: 'Dr. Rohan Mehta',
          phone: '+91 98711 22334',
          city: 'Bengaluru',
          nmcNumber: 'NMC-2024-88421',
          graduationYear: 2024,
          licenseUrl: 'dr_rohan_mbbs_nmc.pdf',
          verificationStatus: 'VERIFIED',
        },
      },
    },
    include: { doctorProfile: true },
  });

  const doctorUser2 = await prisma.user.create({
    data: {
      email: 'doctor.ananya@gmail.com',
      password: doctorPasswordHash,
      role: 'DOCTOR',
      doctorProfile: {
        create: {
          fullName: 'Dr. Ananya Iyer',
          phone: '+91 99887 76655',
          city: 'Bengaluru',
          nmcNumber: 'NMC-2023-55102',
          graduationYear: 2023,
          licenseUrl: 'dr_ananya_mbbs_nmc.pdf',
          verificationStatus: 'VERIFIED',
        },
      },
    },
    include: { doctorProfile: true },
  });

  // 5. Pending Doctor (for admin verification demo)
  const pendingDoctorUser = await prisma.user.create({
    data: {
      email: 'doctor.vikram@gmail.com',
      password: doctorPasswordHash,
      role: 'DOCTOR',
      doctorProfile: {
        create: {
          fullName: 'Dr. Vikram Sen',
          phone: '+91 97654 32190',
          city: 'Bengaluru',
          nmcNumber: 'NMC-2024-99120',
          graduationYear: 2024,
          licenseUrl: 'dr_vikram_cert.pdf',
          verificationStatus: 'PENDING_VERIFICATION',
        },
      },
    },
    include: { doctorProfile: true },
  });

  // 6. Doctor Alert Preferences
  await prisma.alertPreference.create({
    data: {
      doctorId: doctorUser1.doctorProfile!.id,
      preferredCity: 'Bengaluru',
      minPayRate: 4000,
      shiftType: 'NIGHT',
      daysOfWeek: 'WEEKENDS,MON,TUE,WED,THU,FRI',
      isActive: true,
    },
  });

  await prisma.alertPreference.create({
    data: {
      doctorId: doctorUser2.doctorProfile!.id,
      preferredCity: 'Bengaluru',
      minPayRate: 3000,
      shiftType: 'MORNING',
      department: 'GENERAL_OPD',
      isActive: true,
    },
  });

  // 7. Shifts
  const now = new Date();
  const d1 = new Date(now);
  d1.setDate(now.getDate() + 1);

  const d2 = new Date(now);
  d2.setDate(now.getDate() + 2);

  const d3 = new Date(now);
  d3.setDate(now.getDate() + 3);

  const d4 = new Date(now);
  d4.setDate(now.getDate() + 4);

  const d5 = new Date(now);
  d5.setDate(now.getDate() + 5);

  const d6 = new Date(now);
  d6.setDate(now.getDate() + 6);

  await prisma.shift.createMany({
    data: [
      {
        hospitalId: hospitalUser1.hospitalProfile!.id,
        title: 'Duty Medical Officer - Night Casualty',
        department: 'CASUALTY_ER',
        date: d1,
        startTime: '20:00',
        endTime: '08:00',
        payRate: 4500,
        mealsAccommodation: true,
        isUrgent: true,
        status: 'OPEN',
      },
      {
        hospitalId: hospitalUser2.hospitalProfile!.id,
        title: 'General OPD Coverage - Morning',
        department: 'GENERAL_OPD',
        date: d2,
        startTime: '09:00',
        endTime: '14:00',
        payRate: 3200,
        mealsAccommodation: false,
        isUrgent: false,
        status: 'OPEN',
      },
      {
        hospitalId: hospitalUser3.hospitalProfile!.id,
        title: 'ICU Support Resident - Night Shift',
        department: 'ICU',
        date: d3,
        startTime: '21:00',
        endTime: '09:00',
        payRate: 5500,
        mealsAccommodation: true,
        isUrgent: true,
        status: 'OPEN',
      },
      {
        hospitalId: hospitalUser1.hospitalProfile!.id,
        title: 'Ward In-Charge Officer - Evening',
        department: 'WARD',
        date: d4,
        startTime: '14:00',
        endTime: '21:00',
        payRate: 3500,
        mealsAccommodation: true,
        isUrgent: false,
        status: 'OPEN',
      },
      {
        hospitalId: hospitalUser3.hospitalProfile!.id,
        title: 'Emergency Triage Locum - 24 Hr Duty',
        department: 'CASUALTY_ER',
        date: d5,
        startTime: '08:00',
        endTime: '08:00',
        payRate: 9000,
        mealsAccommodation: true,
        isUrgent: true,
        status: 'OPEN',
      },
      {
        hospitalId: hospitalUser2.hospitalProfile!.id,
        title: 'Weekend Urgent Care MBBS Locum',
        department: 'GENERAL_OPD',
        date: d6,
        startTime: '10:00',
        endTime: '18:00',
        payRate: 4200,
        mealsAccommodation: true,
        isUrgent: false,
        status: 'OPEN',
      },
    ],
  });

  // Add initial notifications for Dr. Rohan for matching seed shifts
  await prisma.notification.create({
    data: {
      userId: doctorUser1.id,
      title: 'New Matching Duty: Night Casualty',
      message: 'Vardaan Speciality Clinic posted a Night shift for ₹4,500/shift in Bengaluru matching your alert preferences.',
      type: 'SHIFT_ALERT',
      isRead: false,
    },
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
