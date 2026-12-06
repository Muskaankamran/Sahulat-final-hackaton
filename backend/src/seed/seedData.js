require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const ProviderProfile = require('../models/ProviderProfile');
const Category = require('../models/Category');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const Wallet = require('../models/Wallet');
const Counter = require('../models/Counter');
const Notification = require('../models/Notification');

const CATEGORIES = [
  {
    name: 'Home Cleaning',
    slug: 'home-cleaning',
    description: 'Deep house cleaning, sofa shampooing, kitchen & bathroom sanitization',
    icon: 'Sparkles',
  },
  {
    name: 'Plumbing',
    slug: 'plumbing',
    description: 'Leak repair, pipe installation, geyser servicing, and bathroom fittings',
    icon: 'Wrench',
  },
  {
    name: 'Electrical',
    slug: 'electrical',
    description: 'UPS & inverter setup, wiring repair, circuit breakers, and lighting',
    icon: 'Zap',
  },
  {
    name: 'Healthcare',
    slug: 'healthcare',
    description: 'At-home nursing care, physiotherapy sessions, and lab sample collection',
    icon: 'HeartPulse',
  },
  {
    name: 'Tutoring',
    slug: 'tutoring',
    description: 'O/A Levels, Matric, coding, and spoken English home & online tutors',
    icon: 'GraduationCap',
  },
  {
    name: 'Home Maintenance',
    slug: 'home-maintenance',
    description: 'AC servicing, carpentry, painting, and general handyman repairs',
    icon: 'Hammer',
  },
  {
    name: 'Other Household Services',
    slug: 'other-household-services',
    description: 'Furniture assembly, wall-mounted fixtures, moving help, and custom home tasks',
    icon: 'Home',
  },
  {
    name: 'Appliance Repair',
    slug: 'appliance-repair',
    description: 'Repair and installation services for common household appliances',
    icon: 'Wrench',
  },
  {
    name: 'Pest Control',
    slug: 'pest-control',
    description: 'Home inspection and targeted treatment for common household pests',
    icon: 'ShieldCheck',
  },
];

const DEMO_SERVICES = [
  [
    'Electrical',
    'Complete UPS, Inverter & Breaker Troubleshooting',
    'Full diagnostic, wiring repair, distribution board inspection, and inverter battery load balancing.',
    1800,
    90,
  ],
  [
    'Home Maintenance',
    'Split AC Master Service & Gas Pressure Check',
    'High-pressure indoor/outdoor coil jet wash, drainage clearing, and cooling efficiency tune-up.',
    2500,
    120,
  ],
  [
    'Plumbing',
    'Emergency Kitchen & Bathroom Leak Repair',
    'Fast fixing of concealed pipe leaks, mixer taps, pressure pumps, and water tank float valves.',
    1500,
    60,
  ],
  [
    'Healthcare',
    'At-Home Physiotherapy & Post-Op Rehab Session',
    '45-minute personalized physiotherapy session for back pain, joint mobility, and post-surgery recovery.',
    3000,
    60,
  ],
  [
    'Tutoring',
    'O/A Levels Biology & Chemistry Home Tutoring',
    'Exam-focused 1-on-1 concept building and past-paper drilling with structured weekly progress reports.',
    2000,
    90,
  ],
  [
    'Home Cleaning',
    'Full 3-Bedroom Deep Cleaning & Sanitization',
    'Complete floor scrubbing, kitchen degreasing, washroom descaling, and window glass polishing.',
    4500,
    240,
  ],
  [
    'Electrical',
    'Home Wiring Fault Detection & Repair',
    'Trace short circuits and damaged wiring, then repair or replace affected sections safely.',
    1800,
    90,
  ],
  [
    'Electrical',
    'Circuit Breaker Replacement & Distribution Board Check',
    'Replace faulty breakers and inspect the distribution board for loose connections and overloads.',
    1400,
    60,
  ],
  [
    'Electrical',
    'Ceiling Fan Installation & Repair',
    'Install or repair ceiling fans, including regulator checks and secure mounting.',
    1000,
    60,
  ],
  [
    'Electrical',
    'Indoor & Outdoor Light Fixture Installation',
    'Install or replace household light fixtures and check switches and connections.',
    1200,
    60,
  ],
  [
    'Home Maintenance',
    'Carpentry & Cabinet Door Repair',
    'Repair loose hinges, cabinet doors, drawers, and minor household woodwork.',
    1600,
    90,
  ],
  [
    'Home Maintenance',
    'Interior Wall Painting & Touch-Ups',
    'Prepare and touch up interior walls, covering scuffs, small cracks, and faded patches.',
    3500,
    180,
  ],
  [
    'Home Maintenance',
    'Door, Lock & Handle Repair',
    'Adjust sticking doors and repair or replace household locks, handles, and hinges.',
    1200,
    60,
  ],
  [
    'Home Maintenance',
    'Water Pump Inspection & Maintenance',
    'Inspect a household water pump, diagnose common faults, and perform routine maintenance.',
    1800,
    90,
  ],
  [
    'Plumbing',
    'Drain & Sewer Blockage Clearing',
    'Clear common kitchen and bathroom drain blockages and check water flow.',
    1600,
    60,
  ],
  [
    'Plumbing',
    'Water Tank & Float Valve Service',
    'Inspect a water tank, clean the inlet filter, and repair or replace the float valve.',
    1400,
    60,
  ],
  [
    'Plumbing',
    'Geyser Installation & Repair',
    'Diagnose common geyser faults and install or replace standard fittings.',
    2200,
    90,
  ],
  [
    'Plumbing',
    'Bathroom Fitting & Mixer Tap Installation',
    'Install or replace mixer taps, shower fittings, and other standard bathroom fixtures.',
    1700,
    75,
  ],
  [
    'Healthcare',
    'Home Nursing Visit & Vitals Monitoring',
    'A qualified nurse visits for routine vitals monitoring and basic at-home care.',
    2500,
    60,
  ],
  [
    'Healthcare',
    'Post-Operative Wound Dressing Visit',
    'At-home follow-up dressing care with basic wound observation and patient guidance.',
    2800,
    60,
  ],
  [
    'Healthcare',
    'Elderly Care & Mobility Assistance',
    'A scheduled visit to assist with safe mobility and routine non-emergency care needs.',
    2200,
    60,
  ],
  [
    'Healthcare',
    'At-Home Blood Sample Collection',
    'Convenient home sample collection for testing through a local diagnostic laboratory.',
    1200,
    30,
  ],
  [
    'Tutoring',
    'Matric Mathematics & Physics Tutoring',
    'One-on-one lessons covering core concepts, problem solving, and exam preparation.',
    1500,
    60,
  ],
  [
    'Tutoring',
    'Primary School Homework Support',
    'Guided homework help and revision for primary school students.',
    1000,
    60,
  ],
  [
    'Tutoring',
    'Spoken English Practice Lessons',
    'Conversation-focused English practice to build fluency and confidence.',
    1200,
    60,
  ],
  [
    'Tutoring',
    'Beginner Coding Lessons for Teens',
    'Introductory programming lessons covering coding fundamentals and small projects.',
    1800,
    75,
  ],
  [
    'Home Cleaning',
    'Kitchen Deep Cleaning & Degreasing',
    'Clean kitchen surfaces, cabinets, stovetop, and backsplash with focused degreasing.',
    2200,
    120,
  ],
  [
    'Home Cleaning',
    'Bathroom Descaling & Sanitization',
    'Deep clean bathroom fixtures and remove common soap, limescale, and mildew buildup.',
    1500,
    90,
  ],
  [
    'Home Cleaning',
    'Sofa & Carpet Shampooing',
    'Refresh household sofas and carpets with a deep shampoo and extraction clean.',
    3000,
    150,
  ],
  [
    'Home Cleaning',
    'Move-In / Move-Out Apartment Cleaning',
    'Prepare an apartment for move-in or handover with a full-room clean.',
    4000,
    210,
  ],
  [
    'Appliance Repair',
    'Refrigerator & Washing Machine Repair',
    'Diagnose common refrigerator and washing machine faults and provide repair service.',
    2000,
    90,
  ],
  [
    'Pest Control',
    'Home Pest Inspection & Treatment',
    'Inspect common household pest hotspots and apply a targeted treatment.',
    2500,
    90,
  ],
  [
    'Other Household Services',
    'Small Home Move & Furniture Shifting',
    'Help move household furniture and boxes between nearby locations in Karachi.',
    3500,
    180,
  ],
  [
    'Other Household Services',
    'Curtain Rod & Wall-Mounted Fixture Installation',
    'Install curtain rods and standard wall-mounted household fixtures.',
    1500,
    60,
  ],
  [
    'Other Household Services',
    'Furniture Assembly & Setup',
    'Assemble flat-pack furniture and position it in the requested room.',
    1800,
    90,
  ],
  [
    'Other Household Services',
    'TV Wall Mount Installation',
    'Securely mount a television and organize visible cables around the setup.',
    1600,
    60,
  ],
  [
    'Other Household Services',
    'Shelf, Mirror & Picture Hanging',
    'Install shelves, mirrors, and picture frames with secure wall fittings.',
    1200,
    60,
  ],
  [
    'Appliance Repair',
    'Microwave Oven Diagnostics & Repair',
    'Diagnose common microwave faults and repair accessible electrical or component issues.',
    1800,
    75,
  ],
  [
    'Appliance Repair',
    'Water Dispenser Repair & Cleaning',
    'Service a household water dispenser, including common cooling and dispensing faults.',
    1400,
    60,
  ],
  [
    'Appliance Repair',
    'Dishwasher Installation & Repair',
    'Install a dishwasher or diagnose common drainage and cycle problems.',
    2200,
    90,
  ],
  [
    'Appliance Repair',
    'Oven & Cooking Range Repair',
    'Inspect and repair common faults in household ovens and cooking ranges.',
    2000,
    90,
  ],
  [
    'Pest Control',
    'Termite Inspection & Treatment',
    'Inspect likely termite activity and apply a targeted treatment to affected areas.',
    3500,
    120,
  ],
  [
    'Pest Control',
    'Cockroach Control Treatment',
    'Treat common indoor cockroach hotspots and provide prevention guidance.',
    2200,
    90,
  ],
  [
    'Pest Control',
    'Bed Bug Inspection & Treatment',
    'Inspect sleeping areas and apply a focused bed bug treatment.',
    3000,
    120,
  ],
  [
    'Pest Control',
    'Mosquito & Rodent Control',
    'Treat common mosquito and rodent entry points around the home.',
    2600,
    90,
  ],
];

const seed = async () => {
  try {
    await connectDB();
    console.log('Clearing existing demo data...');
    await Promise.all([
      User.deleteMany({}),
      ProviderProfile.deleteMany({}),
      Category.deleteMany({}),
      Service.deleteMany({}),
      Booking.deleteMany({}),
      Wallet.deleteMany({}),
      Counter.deleteMany({}),
      Notification.deleteMany({}),
    ]);

    console.log('Seeding categories...');
    await Category.insertMany(CATEGORIES);

    console.log('Creating demo users (Admin, Verified Providers, Pending Provider, Customers)...');
    const admin = await User.create({
      name: 'Ayesha Admin',
      email: 'admin@sahulat.pk',
      password: 'Password123!',
      phone: '0300-1112223',
      role: 'admin',
      area: 'DHA Karachi',
      address: 'Saylani Head Office, Bahadurabad, Karachi',
    });

    const customer1 = await User.create({
      name: 'Sara Ahmed',
      email: 'customer@sahulat.pk',
      password: 'Password123!',
      phone: '0321-4455667',
      role: 'customer',
      area: 'DHA Phase 6',
      address: 'House 42-B, Lane 8, DHA Phase 6, Karachi',
    });

    const provider1 = await User.create({
      name: 'Usman Tariq',
      email: 'provider@sahulat.pk',
      password: 'Password123!',
      phone: '0333-9988776',
      role: 'provider',
      area: 'DHA Karachi',
      address: 'Commercial Area, Phase 5, DHA Karachi',
    });

    const provider2 = await User.create({
      name: 'Dr. Zainab Raza',
      email: 'zainab.health@sahulat.pk',
      password: 'Password123!',
      phone: '0345-2233445',
      role: 'provider',
      area: 'Clifton',
      address: 'Block 4, Clifton, Karachi',
    });

    const pendingProvider = await User.create({
      name: 'Bilal Khan',
      email: 'bilal.pending@sahulat.pk',
      password: 'Password123!',
      phone: '0312-7766554',
      role: 'provider',
      area: 'Gulshan-e-Iqbal',
      address: 'Block 13-D, Gulshan-e-Iqbal, Karachi',
    });

    const cleaningProvider = await User.create({
      name: 'Farah Siddiqui',
      email: 'cleaning@sahulat.pk',
      password: 'Password123!',
      phone: '0301-4455667',
      role: 'provider',
      area: 'DHA Karachi',
      address: 'DHA Phase 6, Karachi',
    });

    const householdProvider = await User.create({
      name: 'Noman Ali',
      email: 'household@sahulat.pk',
      password: 'Password123!',
      phone: '0302-5566778',
      role: 'provider',
      area: 'DHA Karachi',
      address: 'DHA Phase 5, Karachi',
    });

    const applianceProvider = await User.create({
      name: 'Hamza Qureshi',
      email: 'appliances@sahulat.pk',
      password: 'Password123!',
      phone: '0303-6677889',
      role: 'provider',
      area: 'DHA Karachi',
      address: 'DHA Phase 4, Karachi',
    });

    const pestControlProvider = await User.create({
      name: 'Saad Malik',
      email: 'pestcontrol@sahulat.pk',
      password: 'Password123!',
      phone: '0304-7788990',
      role: 'provider',
      area: 'DHA Karachi',
      address: 'DHA Phase 2, Karachi',
    });

    // Wallets
    await Wallet.create([
      { user: admin._id, balance: 0 },
      { user: customer1._id, balance: 15000 },
      { user: provider1._id, balance: 4500 },
      { user: provider2._id, balance: 6000 },
      { user: pendingProvider._id, balance: 0 },
      { user: cleaningProvider._id, balance: 0 },
      { user: householdProvider._id, balance: 0 },
      { user: applianceProvider._id, balance: 0 },
      { user: pestControlProvider._id, balance: 0 },
    ]);

    // Provider Profiles
    const profile1 = await ProviderProfile.create({
      user: provider1._id,
      businessName: 'Usman Rapid Electrical & Maintenance',
      bio: 'Certified master electrician and home maintenance specialist with 8+ years serving DHA and Clifton.',
      categories: ['Electrical', 'Home Maintenance', 'Plumbing'],
      experienceYears: 8,
      serviceAreas: ['DHA Karachi', 'DHA Phase 6', 'Clifton', 'PECHS'],
      verificationStatus: 'verified',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
      ratingAverage: 4.9,
      ratingCount: 18,
      completedJobsCount: 42,
      totalEarnings: 68500,
      documents: [
        {
          docType: 'CNIC_FRONT',
          title: 'CNIC Front Copy',
          url: 'https://ik.imagekit.io/demo/img/image4.jpeg',
          fileId: 'demo_cnic_front_001',
          mimeType: 'image/jpeg',
        },
        {
          docType: 'CERTIFICATE',
          title: 'Electrical Trade Diploma',
          url: 'https://ik.imagekit.io/demo/img/image1.jpeg',
          fileId: 'demo_cert_001',
          mimeType: 'image/jpeg',
        },
      ],
    });

    const profile2 = await ProviderProfile.create({
      user: provider2._id,
      businessName: 'CareFirst Home Healthcare & Physiotherapy',
      bio: 'Licensed physiotherapist and home nursing coordinator offering compassionate clinical care at your doorstep.',
      categories: ['Healthcare', 'Tutoring'],
      experienceYears: 6,
      serviceAreas: ['Clifton', 'DHA Karachi', 'Bahadurabad'],
      verificationStatus: 'verified',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
      ratingAverage: 5.0,
      ratingCount: 12,
      completedJobsCount: 29,
      totalEarnings: 54000,
      documents: [
        {
          docType: 'LICENSE',
          title: 'PMC / Allied Health Registration',
          url: 'https://ik.imagekit.io/demo/img/image2.jpeg',
          fileId: 'demo_lic_002',
          mimeType: 'image/jpeg',
        },
      ],
    });

    const cleaningProfile = await ProviderProfile.create({
      user: cleaningProvider._id,
      businessName: 'Farah Home Cleaning Services',
      bio: 'Experienced home cleaning professional providing detailed cleaning and sanitization across Karachi.',
      categories: ['Home Cleaning'],
      experienceYears: 5,
      serviceAreas: ['DHA Karachi', 'Clifton', 'PECHS'],
      verificationStatus: 'verified',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
      documents: [
        {
          docType: 'CERTIFICATE',
          title: 'Home Cleaning Training Certificate',
          url: 'https://ik.imagekit.io/demo/img/image1.jpeg',
          fileId: 'demo_cleaning_cert_004',
          mimeType: 'image/jpeg',
        },
      ],
    });

    const householdProfile = await ProviderProfile.create({
      user: householdProvider._id,
      businessName: 'Noman Household Services',
      bio: 'Reliable household help for moving, furniture assembly, and custom home tasks.',
      categories: ['Other Household Services'],
      experienceYears: 5,
      serviceAreas: ['DHA Karachi', 'Clifton', 'PECHS'],
      verificationStatus: 'verified',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
      documents: [
        {
          docType: 'CERTIFICATE',
          title: 'Household Services Trade Certificate',
          url: 'https://ik.imagekit.io/demo/img/image2.jpeg',
          fileId: 'demo_household_cert_005',
          mimeType: 'image/jpeg',
        },
      ],
    });

    const applianceProfile = await ProviderProfile.create({
      user: applianceProvider._id,
      businessName: 'Hamza Home Appliance Repair',
      bio: 'Experienced technician for diagnosis, repair, and installation of common household appliances.',
      categories: ['Appliance Repair'],
      experienceYears: 6,
      serviceAreas: ['DHA Karachi', 'Clifton', 'PECHS'],
      verificationStatus: 'verified',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
      documents: [
        {
          docType: 'CERTIFICATE',
          title: 'Appliance Repair Trade Certificate',
          url: 'https://ik.imagekit.io/demo/img/image1.jpeg',
          fileId: 'demo_appliance_cert_006',
          mimeType: 'image/jpeg',
        },
      ],
    });

    const pestControlProfile = await ProviderProfile.create({
      user: pestControlProvider._id,
      businessName: 'Saad Safe Pest Control',
      bio: 'Trained pest control professional providing home inspections and targeted treatments.',
      categories: ['Pest Control'],
      experienceYears: 6,
      serviceAreas: ['DHA Karachi', 'Clifton', 'PECHS'],
      verificationStatus: 'verified',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
      documents: [
        {
          docType: 'CERTIFICATE',
          title: 'Pest Control Training Certificate',
          url: 'https://ik.imagekit.io/demo/img/image2.jpeg',
          fileId: 'demo_pest_control_cert_007',
          mimeType: 'image/jpeg',
        },
      ],
    });

    await ProviderProfile.create({
      user: pendingProvider._id,
      businessName: 'SparkleClean Home Services',
      bio: 'Eco-friendly deep cleaning for apartments, villas, and offices across Karachi.',
      categories: ['Home Cleaning', 'Other Household Services'],
      experienceYears: 3,
      serviceAreas: ['Gulshan-e-Iqbal', 'North Nazimabad'],
      verificationStatus: 'pending',
      documents: [
        {
          docType: 'CNIC_FRONT',
          title: 'CNIC Verification Document',
          url: 'https://ik.imagekit.io/demo/img/image3.jpeg',
          fileId: 'demo_pending_003',
          mimeType: 'image/jpeg',
        },
      ],
    });

    // Services
    const providersByCategory = {
      Electrical: { user: provider1, profile: profile1 },
      'Home Maintenance': { user: provider1, profile: profile1 },
      Plumbing: { user: provider1, profile: profile1 },
      Healthcare: { user: provider2, profile: profile2 },
      Tutoring: { user: provider2, profile: profile2 },
      'Home Cleaning': { user: cleaningProvider, profile: cleaningProfile },
      'Other Household Services': {
        user: householdProvider,
        profile: householdProfile,
      },
      'Appliance Repair': { user: applianceProvider, profile: applianceProfile },
      'Pest Control': { user: pestControlProvider, profile: pestControlProfile },
    };

    const services = await Service.insertMany(
      DEMO_SERVICES.map(([category, title, description, price, durationMinutes]) => {
        const provider = providersByCategory[category];
        return {
          provider: provider.user._id,
          providerProfile: provider.profile._id,
          title,
          description,
          category,
          price,
          durationMinutes,
          area: provider.user.area,
        };
      })
    );

    // Sample Bookings
    await Counter.create({ _id: `booking_${new Date().getFullYear()}`, seq: 2 });

    await Booking.create([
      {
        trackingNumber: `SH-${new Date().getFullYear()}-0001`,
        customer: customer1._id,
        provider: provider1._id,
        service: services[0]._id,
        serviceSnapshot: {
          title: services[0].title,
          category: services[0].category,
          description: services[0].description,
          durationMinutes: services[0].durationMinutes,
        },
        scheduledDate: '2026-12-08',
        scheduledTime: '11:00 AM',
        address: 'House 42-B, Lane 8, DHA Phase 6, Karachi',
        area: 'DHA Phase 6',
        notes: 'Main lounge breaker trips when microwave runs.',
        price: 1800,
        paymentStatus: 'paid',
        status: 'On the way',
        statusHistory: [
          {
            status: 'Requested',
            note: 'Booking created by customer',
            updatedBy: customer1._id,
            role: 'customer',
            timestamp: new Date(Date.now() - 3600 * 1000 * 5),
          },
          {
            status: 'Accepted',
            note: 'Confirmed availability',
            updatedBy: provider1._id,
            role: 'provider',
            timestamp: new Date(Date.now() - 3600 * 1000 * 4),
          },
          {
            status: 'On the way',
            note: 'Technician dispatched to DHA Phase 6',
            updatedBy: provider1._id,
            role: 'provider',
            timestamp: new Date(Date.now() - 3600 * 1000 * 1),
          },
        ],
      },
      {
        trackingNumber: `SH-${new Date().getFullYear()}-0002`,
        customer: customer1._id,
        provider: provider2._id,
        service: services[3]._id,
        serviceSnapshot: {
          title: services[3].title,
          category: services[3].category,
          description: services[3].description,
          durationMinutes: services[3].durationMinutes,
        },
        scheduledDate: '2026-12-02',
        scheduledTime: '04:00 PM',
        address: 'House 42-B, Lane 8, DHA Phase 6, Karachi',
        area: 'DHA Phase 6',
        notes: 'Lower back pain evaluation',
        price: 3000,
        paymentStatus: 'paid',
        status: 'Completed',
        statusHistory: [
          {
            status: 'Requested',
            note: 'Booking created by customer',
            updatedBy: customer1._id,
            role: 'customer',
          },
          {
            status: 'Accepted',
            note: 'Accepted by Dr. Zainab',
            updatedBy: provider2._id,
            role: 'provider',
          },
          {
            status: 'Completed',
            note: 'Session completed successfully',
            updatedBy: provider2._id,
            role: 'provider',
          },
        ],
      },
    ]);

    console.log('Seed completed successfully!');
    console.log('-------------------------------------------');
    console.log('Demo Accounts (Password for all: Password123!)');
    console.log('Admin:    admin@sahulat.pk');
    console.log('Customer: customer@sahulat.pk');
    console.log('Provider: provider@sahulat.pk (Verified)');
    console.log('Provider: cleaning@sahulat.pk (Verified)');
    console.log('Provider: household@sahulat.pk (Verified)');
    console.log('Provider: appliances@sahulat.pk (Verified)');
    console.log('Provider: pestcontrol@sahulat.pk (Verified)');
    console.log('Provider: bilal.pending@sahulat.pk (Pending Verification)');
    console.log('-------------------------------------------');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seed();
