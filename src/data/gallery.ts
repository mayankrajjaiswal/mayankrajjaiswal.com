export type GalleryCategory =
  | 'Speaking'
  | 'Events'
  | 'Media'
  | 'Publication'
  | 'Products'
  | 'Career'
  | 'Portrait';

export interface GalleryItem {
  /** Filename inside src/assets/gallery/. Must exist; enforced by tests/gallery.spec.ts. */
  file: string;
  /** Describes what is visible, for screen readers. Not a caption. */
  alt: string;
  /** Short visible caption. Only states facts shown in the photo or given by the owner. */
  caption: string;
  category: GalleryCategory;
  /** Eight featured items feed the homepage collage. */
  featured?: boolean;
}

/**
 * Gallery photographs. Masters are 2000 px on the long edge; Astro generates
 * the responsive AVIF/WebP sizes at build time, so do not pre-resize here.
 * Grouped by category, which is also the order shown on /gallery/.
 */
export const galleryItems: GalleryItem[] = [
  // Speaking
  {
    file: 'talk-live-demo-projected-code.jpg',
    alt: 'Speaker standing beside a projection screen that shows source code, with an audience seated in a seminar room.',
    caption: 'Live code walkthrough in a seminar',
    category: 'Speaking',
    featured: true,
  },
  {
    file: 'iimt-threat-landscape-talk.jpg',
    alt: "Speaker pointing at a projected 'Threat Landscape' slide at IIMT, listing ransomware, phishing, deepfakes and mobile attacks.",
    caption: 'Threat landscape talk at IIMT',
    category: 'Speaking',
  },
  {
    file: 'talent-gap-stage-talk.jpg',
    alt: 'Speaker holding a microphone on stage in front of a slide about the global talent gap, showing a 4.8M figure.',
    caption: 'Talk on the global talent gap',
    category: 'Speaking',
    featured: true,
  },
  {
    file: 'talent-gap-stage-gesture.jpg',
    alt: 'Speaker gesturing with an open hand beside a projected bar-chart slide about flat wages and in-demand skills.',
    caption: 'Talk on skills and the job market',
    category: 'Speaking',
  },
  {
    file: 'stage-talk-pointing.jpg',
    alt: 'Speaker on a dark stage in a light shirt, pointing to one side with an arm outstretched and a microphone in hand.',
    caption: 'Conference talk on stage',
    category: 'Speaking',
  },
  {
    file: 'stage-talk-live-server-slide.jpg',
    alt: 'Speaker with a microphone in front of a projected slide carrying a quote about a live server at 2 AM.',
    caption: 'Conference talk on stage',
    category: 'Speaking',
  },
  {
    file: 'speaking-podium-closeup.jpg',
    alt: 'Speaker in a light blue shirt at a podium with a microphone, against a deep red backdrop.',
    caption: 'Speaking at a conference session',
    category: 'Speaking',
  },
  {
    file: 'speaking-podium-discussion.jpg',
    alt: 'Speaker in a light blue shirt at a microphone, gesturing while addressing an audience.',
    caption: 'Speaking at an event',
    category: 'Speaking',
  },
  {
    file: 'speaking-podium-headshot.jpg',
    alt: 'Close-up of a speaker in a light blue shirt at a podium with microphones, speaking to an audience.',
    caption: 'Speaking at a session',
    category: 'Speaking',
  },
  {
    file: 'parul-university-talk-stage.jpg',
    alt: 'Speaker standing beside a projected slide in a lecture room, with a large screen and a whiteboard beside him.',
    caption: 'Talk at Parul University',
    category: 'Speaking',
  },
  {
    file: 'genai-iit-delhi-class.jpg',
    alt: 'Lecture room with a projector screen showing a video session, and students seated with laptops in the foreground.',
    caption: 'GenAI class at IIT Delhi',
    category: 'Speaking',
    featured: true,
  },
  {
    file: 'hacker-conference-demo-stage.jpg',
    alt: "Two presenters at a podium on a stage with a 'The Hackers Conference' backdrop, one holding up a phone.",
    caption: 'The Hackers Conference: live demonstration',
    category: 'Speaking',
    featured: true,
  },
  {
    file: 'hacker-conference-android-talk.jpg',
    alt: 'Two presenters at a wooden podium in front of a slide on Android surveillance, with a robot illustration on screen.',
    caption: 'The Hackers Conference: Android security talk',
    category: 'Speaking',
  },
  // Events
  {
    file: 'iimt-careers-ai-era-award-01.jpg',
    alt: "Two men in shirts holding a gold award plaque together on a dark stage, with the IIMT logo and a 'Careers in the AI Era' banner.",
    caption: "IIMT 'Careers in the AI Era': award presentation",
    category: 'Events',
    featured: true,
  },
  {
    file: 'iimt-careers-ai-era-award-02.jpg',
    alt: "Two men on stage exchanging a certificate and an award plaque in front of a dark backdrop with 'Careers in the AI Era' lettering.",
    caption: "IIMT 'Careers in the AI Era': certificate presentation",
    category: 'Events',
  },
  {
    file: 'gniot-session-7-memento.jpg',
    alt: 'Two men on stage at a GNIOT event, one presenting a memento, with floral garlands on the table.',
    caption: 'GNIOT session: memento presentation',
    category: 'Events',
  },
  {
    file: 'gniot-session-9-memento.jpg',
    alt: 'Two men exchanging a memento on stage in front of a GNIOT backdrop, with a floral decoration.',
    caption: 'GNIOT session: memento presentation',
    category: 'Events',
  },
  {
    file: 'gniot-session-8-audience.jpg',
    alt: 'Students and guests seated in a seminar hall, with the stage visible at the front.',
    caption: 'GNIOT session: audience view',
    category: 'Events',
  },
  {
    file: 'gniot-session-10-audience.jpg',
    alt: 'Wide view of a seminar hall with rows of students and guests in blue seats, facing a stage under ceiling fans.',
    caption: 'GNIOT session: audience view',
    category: 'Events',
  },
  {
    file: 'gniot-session-11-audience.jpg',
    alt: 'Seminar hall filled with students and guests in blue seats, facing the stage.',
    caption: 'GNIOT session: audience view',
    category: 'Events',
  },
  {
    file: 'gniot-session-13-hall.jpg',
    alt: 'Auditorium seen from the back, with students seated in blue chairs facing the stage.',
    caption: 'GNIOT session: auditorium view',
    category: 'Events',
  },
  // Media
  {
    file: 'media-tv-studio-desk.jpg',
    alt: 'Speaker seated at a desk on a television studio set, with papers in front of him and a blue-and-green backdrop.',
    caption: 'Television studio appearance',
    category: 'Media',
  },
  {
    file: 'media-tv-studio-portrait.jpg',
    alt: 'Speaker in a brown blazer standing in front of a blue screen on a television studio set.',
    caption: 'Television studio appearance',
    category: 'Media',
  },
  // Publication
  {
    file: 'book-cover-enterprise-cybersecurity.jpg',
    alt: 'Cover of the book Implementing Enterprise Cybersecurity with Open-source Software and Standard Architecture, with a teal padlock graphic.',
    caption: 'Published book, River Publishers',
    category: 'Publication',
  },
  // Products
  {
    file: 'cop911-logo.jpg',
    alt: "COP911 logo: a stylised vehicle silhouette above a radio-signal emblem, with the tagline 'Track Anything Anywhere' on black.",
    caption: 'COP911 brand logo',
    category: 'Products',
  },
  {
    file: 'cop911-device-render-front.jpg',
    alt: '3D render of a grey tracking device with a clear window and logo, on a blue gradient background.',
    caption: 'COP911 tracking device, 3D render',
    category: 'Products',
    featured: true,
  },
  {
    file: 'cop911-device-render-side.jpg',
    alt: '3D render of the grey COP911 device from a side angle, showing its connector and clear window.',
    caption: 'COP911 device, side view',
    category: 'Products',
  },
  {
    file: 'cop911-device-photo.jpg',
    alt: 'Black rectangular device with a dark window and two mounting pins, placed on a white surface.',
    caption: 'COP911 device, photograph',
    category: 'Products',
  },
  {
    file: 'embedded-letters-circuit-art.jpg',
    alt: 'The word EMBEDDED spelled out with circuit boards, LEDs and electronic components on a white surface.',
    caption: 'Embedded systems, spelled in components',
    category: 'Products',
  },
  {
    file: 'sanity-gate-orange-booth.jpg',
    alt: 'Orange and red Sanity Gate booth with a lotus emblem and an open doorway, set up under a tent at an outdoor site.',
    caption: 'Sanity Gate walk-through sanitising booth',
    category: 'Products',
  },
  {
    file: 'sanity-gate-balasore-booth.jpg',
    alt: 'Red and orange Sanity Gate booth on a roadside in Balasore, Odisha, with a police station building behind it.',
    caption: 'Sanity Gate deployed in Balasore, Odisha',
    category: 'Products',
    featured: true,
  },
  {
    file: 'sanity-gate-booths-row.jpg',
    alt: 'Row of Sanity Gate booths on a paved street, with people walking past.',
    caption: 'Sanity Gate booths deployed in a row',
    category: 'Products',
  },
  {
    file: 'covid-awareness-booth.jpg',
    alt: "Tall booth with 'Stop COVID-19' posters showing prevention tips, placed on a white floor.",
    caption: 'COVID-19 awareness booth',
    category: 'Products',
  },
  // Career
  {
    file: 'samsung-research-america-campus.jpg',
    alt: 'Man standing beside a Samsung Research America sign at the Mountain View campus at night.',
    caption: 'Samsung Research America, Mountain View campus',
    category: 'Career',
    featured: true,
  },
  // Portrait
  {
    file: 'portrait-outdoor.jpg',
    alt: 'Head-and-shoulders portrait of a smiling man in a blue checked shirt, with palm trees behind him.',
    caption: 'Portrait',
    category: 'Portrait',
  },
];
