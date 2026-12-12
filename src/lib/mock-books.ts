import type { Book } from './types';

const makeCover = (title: string, color: string, subtitle: string) => {
  const safeTitle = title
    .replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[char] ?? char)
    .replace(/\s+/g, ' ');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600"><rect width="400" height="600" fill="${color}"/><rect x="22" y="22" width="356" height="556" rx="4" fill="none" stroke="#ffffff" stroke-opacity=".42" stroke-width="2"/><circle cx="310" cy="125" r="62" fill="#fff" fill-opacity=".14"/><path d="M0 420 Q120 350 240 420 T400 400 V600 H0Z" fill="#20180f" fill-opacity=".2"/><text x="42" y="78" fill="#fffaf0" font-family="Georgia,serif" font-size="17" letter-spacing="3">BOOKRENTAL · READING CORNER</text><text x="42" y="260" fill="#fffaf0" font-family="Georgia,serif" font-size="34" font-weight="700">${safeTitle.slice(0, 24)}</text><text x="42" y="304" fill="#fffaf0" font-family="sans-serif" font-size="17" opacity=".9">${subtitle}</text><path d="M42 340h90" stroke="#f4b75f" stroke-width="5" stroke-linecap="round"/><text x="42" y="540" fill="#fffaf0" font-family="sans-serif" font-size="15" letter-spacing="2">THE READING CORNER</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

const mockBooks: Book[] = [
  {
    _id: '6b1ab28bcdb429fad90c5d20', title: 'Before the Coffee Gets Cold: เพียงชั่วเวลากาแฟยังอุ่น', author: 'Toshikazu Kawaguchi', category: ['นิยาย (Novel)', 'นิยายแปลญี่ปุ่น'], description: 'เรื่องราวอบอุ่นหัวใจในคาเฟ่เล็ก ๆ ที่เปิดโอกาสให้ผู้คนย้อนเวลากลับไปพบใครบางคน', coverImage: makeCover('Before the Coffee Gets Cold', '#338b88', 'เพียงชั่วเวลากาแฟยังอุ่น'), stock: { total: 5, available: 5 }, pricing: { day3: 35, day5: 50, day7: 65 }, status: 'Available',
  },
  {
    _id: '6b1ab28bcdb429fad90c5d1f', title: 'The Midnight Library: มหัศจรรย์ห้องสมุดเที่ยงคืน', author: 'Matt Haig', category: ['นิยาย (Novel)', 'แฟนตาซี'], description: 'นิยายว่าด้วยชีวิต ทางเลือก และความเป็นไปได้ที่ซ่อนอยู่ในห้องสมุดระหว่างความเป็นกับความตาย', coverImage: makeCover('The Midnight Library', '#15264a', 'ห้องสมุดเที่ยงคืน'), stock: { total: 5, available: 4 }, pricing: { day3: 35, day5: 50, day7: 65 }, status: 'Available',
  },
  {
    _id: '6b1ab28bcdb429fad90c5d1e', title: 'Ikigai: อิคิไก ความหมายของการมีชีวิตอยู่', author: 'Hector Garcia, Francesc Miralles', category: ['การพัฒนาตนเอง (How To)', 'ความรู้ทั่วไป'], description: 'แนวคิดจากญี่ปุ่นเพื่อค้นหาความหมาย ความสุข และจังหวะชีวิตที่พอดี', coverImage: makeCover('Ikigai', '#d9cfb8', 'ความหมายของการมีชีวิตอยู่'), stock: { total: 4, available: 4 }, pricing: { day3: 30, day5: 45, day7: 60 }, status: 'Available',
  },
  {
    _id: '6b1ab28bcdb429fad90c5d1c', title: 'Deep Work: ทำงานเชิงลึกให้ได้ผลลัพธ์สูงสุด', author: 'Cal Newport', category: ['การพัฒนาตนเอง (How To)', 'คอมพิวเตอร์ / โปรแกรมมิ่ง'], description: 'วิธีฝึกสมาธิและสร้างผลงานที่มีคุณค่าในโลกที่เต็มไปด้วยสิ่งรบกวน', coverImage: makeCover('Deep Work', '#e3a900', 'กฎแห่งความสำเร็จในโลกที่วุ่นวาย'), stock: { total: 4, available: 3 }, pricing: { day3: 35, day5: 50, day7: 70 }, status: 'Available',
  },
  {
    _id: '6b1ab28bcdb429fad90c5d1b', title: 'The Pragmatic Programmer', author: 'David Thomas, Andrew Hunt', category: ['คอมพิวเตอร์ / โปรแกรมมิ่ง'], description: 'คู่มือแนวคิดและแนวปฏิบัติสำหรับนักพัฒนาซอฟต์แวร์มืออาชีพ', coverImage: makeCover('The Pragmatic Programmer', '#51433d', 'Your journey to mastery'), stock: { total: 3, available: 3 }, pricing: { day3: 40, day5: 60, day7: 80 }, status: 'Available',
  },
  {
    _id: '6b1ab28bcdb429fad90c5d1d', title: 'Thinking, Fast and Slow: คิดเร็ว คิดช้า', author: 'Daniel Kahneman', category: ['ความรู้ทั่วไป', 'จิตวิทยา'], description: 'สำรวจระบบความคิดสองแบบที่มีอิทธิพลต่อการตัดสินใจในชีวิตประจำวัน', coverImage: makeCover('Thinking, Fast and Slow', '#b65b3d', 'ทำความเข้าใจวิธีคิดของเรา'), stock: { total: 4, available: 4 }, pricing: { day3: 35, day5: 55, day7: 70 }, status: 'Available',
  },
  {
    _id: '6b1ab28bcdb429fad90c5d1a', title: 'Clean Code: คู่มือการเขียนโค้ดอย่างมืออาชีพ', author: 'Robert C. Martin', category: ['คอมพิวเตอร์ / โปรแกรมมิ่ง'], description: 'หลักการเขียนโค้ดให้อ่านง่าย ดูแลต่อได้ และทำงานร่วมกันเป็นทีมได้ดี', coverImage: makeCover('Clean Code', '#327e73', 'คู่มือการเขียนโค้ดอย่างมืออาชีพ'), stock: { total: 3, available: 2 }, pricing: { day3: 40, day5: 60, day7: 80 }, status: 'Available',
  },
  {
    _id: '6b1ab28bcdb429fad90c5d19', title: 'Sapiens: ประวัติย่อมนุษยชาติ', author: 'Yuval Noah Harari', category: ['ความรู้ทั่วไป', 'ประวัติศาสตร์'], description: 'เรื่องราวการเดินทางของมนุษยชาติจากอดีตสู่โลกปัจจุบัน', coverImage: makeCover('Sapiens', '#876a52', 'ประวัติย่อมนุษยชาติ'), stock: { total: 3, available: 3 }, pricing: { day3: 40, day5: 60, day7: 80 }, status: 'Available',
  },
  {
    _id: '6b1ab28bcdb429fad90c5d18', title: 'Atomic Habits: เพราะชีวิตดีได้กว่าที่เป็น', author: 'James Clear', category: ['การพัฒนาตนเอง (How To)'], description: 'แนวทางสร้างนิสัยเล็ก ๆ ที่ช่วยให้เกิดการเปลี่ยนแปลงระยะยาว', coverImage: makeCover('Atomic Habits', '#e28a1a', 'เปลี่ยนเล็กน้อย ผลลัพธ์ยิ่งใหญ่'), stock: { total: 5, available: 5 }, pricing: { day3: 35, day5: 50, day7: 65 }, status: 'Available',
  },
  {
    _id: '6b1ab28bcdb429fad90c5d17', title: 'The Psychology of Money: จิตวิทยาว่าด้วยเงิน', author: 'Morgan Housel', category: ['บริหารธุรกิจ', 'การเงิน'], description: 'เรื่องเล่าที่ช่วยให้เข้าใจความสัมพันธ์ระหว่างคน เงิน และการตัดสินใจ', coverImage: makeCover('The Psychology of Money', '#557b61', 'บทเรียนเหนือกาลเวลา'), stock: { total: 4, available: 4 }, pricing: { day3: 35, day5: 50, day7: 70 }, status: 'Available',
  },
  {
    _id: '6b1ab28bcdb429fad90c5d16', title: 'Wonder: ชีวิตมหัศจรรย์ของออ กัสต์', author: 'R. J. Palacio', category: ['วรรณกรรมเยาวชน'], description: 'เรื่องราวของเด็กชายที่เริ่มต้นก้าวแรกในโรงเรียนและเรียนรู้เรื่องความเข้าใจ', coverImage: makeCover('Wonder', '#68a8a2', 'เลือกที่จะใจดี'), stock: { total: 2, available: 1 }, pricing: { day3: 30, day5: 45, day7: 60 }, status: 'Available',
  },
];

export function getMockBooks(params?: { search?: string; category?: string }): Book[] {
  let result = mockBooks;
  if (params?.search?.trim()) {
    const term = params.search.trim().toLocaleLowerCase();
    result = result.filter((book) => `${book.title} ${book.author} ${book.category.join(' ')}`.toLocaleLowerCase().includes(term));
  }
  if (params?.category && params.category !== 'ทั้งหมด') {
    result = result.filter((book) => book.category.includes(params.category!));
  }
  return result;
}

export function getMockBookById(id: string): Book | undefined {
  return mockBooks.find((book) => book._id === id);
}
