// ชุดไอคอนหมวดหมู่ (SVG เส้น วาดเอง viewBox 24) — ใช้แทน emoji ของหมวดหมู่
// เก็บในตาราง categories.icon เป็น "i:<key>" เช่น "i:food" (หมวดเดิมที่เป็น emoji ยังแสดงได้ตามเดิม)
// แต่ละไอคอน: label = ชื่อไทย, tone = สีพื้นอ่อนของกล่องไอคอน, svg = เนื้อใน <svg> (ค่าคงที่ในโค้ด ไม่มาจากผู้ใช้)
export const CAT_ICONS = {
  // ---- กิน ดื่ม ----
  food: { label: 'อาหาร', tone: '#FFD9C2', svg: '<path d="M3 12h18a9 9 0 0 1-18 0Z"/><path d="M8 21h8"/><path d="m14 3-3 6M18 3l-4 6"/>' },
  rice: { label: 'ข้าว/อาหารจานเดียว', tone: '#FFE8B8', svg: '<ellipse cx="12" cy="13" rx="9" ry="4"/><path d="M3 13c0 4 4 7 9 7s9-3 9-7"/><path d="M8 11c1-2 2-3 4-3s3 1 4 3"/>' },
  noodle: { label: 'ก๋วยเตี๋ยว', tone: '#FFDCC8', svg: '<path d="M3 11h18a9 9 0 0 1-18 0Z"/><path d="M7 11c0-3 1-4 2-4s1 4 2 4 1-4 2-4 1 4 2 4"/><path d="m17 3-2 6M20 4l-3 5"/>' },
  coffee: { label: 'กาแฟ', tone: '#E9D7C3', svg: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3v2M12 3v2"/><path d="M5 22h10"/>' },
  boba: { label: 'ชานม/เครื่องดื่ม', tone: '#F3D9F5', svg: '<path d="M6 8h12l-1.5 13h-9Z"/><path d="M5 8h14"/><path d="m13 8 2-6 3 1"/><circle cx="10" cy="17" r=".8"/><circle cx="13" cy="18" r=".8"/><circle cx="12" cy="15" r=".8"/>' },
  beer: { label: 'เหล้า/เบียร์', tone: '#FFEDB3', svg: '<path d="M5 7h10v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z"/><path d="M15 10h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2"/><path d="M5 7a2.5 2.5 0 0 1 2.5-3c.6-1 1.6-1.5 2.5-1.5s2 .5 2.5 1.5A2.5 2.5 0 0 1 15 7"/><path d="M9 11v6M12 11v6"/>' },
  snack: { label: 'ขนม', tone: '#FFD6E2', svg: '<path d="M12 3a9 9 0 1 0 9 9 3 3 0 0 1-3-3 3 3 0 0 1-3-3 3 3 0 0 1-3-3Z"/><circle cx="8.5" cy="11" r=".9"/><circle cx="12" cy="16" r=".9"/><circle cx="16" cy="14" r=".9"/>' },
  grocery: { label: 'ซูเปอร์มาร์เก็ต', tone: '#D4F5D9', svg: '<path d="M3 4h2l2.2 10.5a2 2 0 0 0 2 1.5h7.6a2 2 0 0 0 2-1.5L20 8H6"/><circle cx="9.5" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>' },
  // ---- ช้อปปิ้ง ----
  shopping: { label: 'ช้อปปิ้ง', tone: '#FFD3E6', svg: '<path d="M5 8h14l-1 13H6Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>' },
  parcel: { label: 'ช้อปออนไลน์', tone: '#F5E1C8', svg: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5Z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/><path d="m7.5 5.2 9 4.6"/>' },
  clothes: { label: 'เสื้อผ้า', tone: '#D6E4FF', svg: '<path d="M9 3 4 6l2 4 2-1v12h8V9l2 1 2-4-5-3a3 3 0 0 1-6 0Z"/>' },
  shoes: { label: 'รองเท้า/กระเป๋า', tone: '#E3DCFF', svg: '<path d="M3 15V8h5l2 3 4 1.5 5 1.5a2 2 0 0 1 2 2V17H3Z"/><path d="M3 17v2h18v-2"/><path d="m10 11 1.5-1.5M12.5 12l1.5-1.5"/>' },
  beauty: { label: 'ความงาม', tone: '#FFD6DD', svg: '<path d="M9 21h6v-9H9Z"/><path d="M10 12V7l4-3v8"/><path d="M8 16h8"/>' },
  gadget: { label: 'ไอที/แกดเจ็ต', tone: '#D5EEF7', svg: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>' },
  home_goods: { label: 'ของใช้ในบ้าน', tone: '#E6F0D2', svg: '<path d="M4 21V10a8 8 0 0 1 16 0v11"/><path d="M4 21h16M9 21v-6h6v6"/><path d="M12 5v2"/>' },
  // ---- เดินทาง ----
  transport: { label: 'เดินทาง', tone: '#D2E6FF', svg: '<rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 11h14M8 18v3M16 18v3"/><circle cx="8.5" cy="14.5" r=".9"/><circle cx="15.5" cy="14.5" r=".9"/><path d="M9 6h6"/>' },
  car: { label: 'รถยนต์', tone: '#DCE3FF', svg: '<path d="M3 16v-3l2-5a2 2 0 0 1 2-1.4h10a2 2 0 0 1 2 1.4l2 5v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z"/><path d="M3 12h18"/><circle cx="7.5" cy="14.5" r="1"/><circle cx="16.5" cy="14.5" r="1"/><path d="M6 17v2M18 17v2"/>' },
  fuel: { label: 'น้ำมัน', tone: '#FFE0C2', svg: '<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16"/><path d="M3 21h12M4 10h10"/><path d="M14 8h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V8l-3-3"/>' },
  taxi: { label: 'แท็กซี่/แกร็บ', tone: '#FFF0A8', svg: '<path d="M4 17v-4l2-5h12l2 5v4"/><path d="M3 13h18M9 8l1-3h4l1 3"/><path d="M4 17h16v2H4z"/><circle cx="8" cy="15" r=".9"/><circle cx="16" cy="15" r=".9"/>' },
  train: { label: 'รถไฟฟ้า BTS/MRT', tone: '#D4F0EC', svg: '<rect x="5" y="3" width="14" height="14" rx="4"/><path d="M5 11h14M9 3v8M15 3v8"/><path d="m8 21 2-4M16 21l-2-4"/>' },
  motorbike: { label: 'มอเตอร์ไซค์', tone: '#FFDCCF', svg: '<circle cx="5.5" cy="16.5" r="3"/><circle cx="18.5" cy="16.5" r="3"/><path d="M8.5 16.5h5l3-6h-4l-2 3H7"/><path d="M14 6h3l1.5 4.5"/>' },
  parking: { label: 'ที่จอด/ทางด่วน', tone: '#DDE6F0', svg: '<rect x="4" y="3" width="16" height="18" rx="4"/><path d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3"/>' },
  flight: { label: 'ตั๋วเครื่องบิน', tone: '#D5ECFF', svg: '<path d="M10.5 20.5 12 15l-6-2-2 2-1-.5L4 11l7 .5 3-6.5a1.5 1.5 0 0 1 2.8 1L15 13l6 2-.5 1.5-7-1-1.5 5.5Z"/>' },
  travel: { label: 'ท่องเที่ยว', tone: '#CFF3E4', svg: '<rect x="4" y="7" width="16" height="13" rx="2.5"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M8 7v13M16 7v13"/>' },
  hotel: { label: 'ที่พัก/โรงแรม', tone: '#E6DBFF', svg: '<path d="M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11" r="2"/>' },
  // ---- บ้าน บิล ----
  home: { label: 'ที่อยู่อาศัย', tone: '#FFE4CC', svg: '<path d="M3 11 12 4l9 7"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-6h4v6"/>' },
  rent: { label: 'ค่าเช่า', tone: '#F2E3FF', svg: '<circle cx="8" cy="15" r="4.5"/><path d="m11.2 11.8 8.3-8.3M16.5 6.5l2.5 2.5M14 9l2 2"/>' },
  electric: { label: 'ค่าไฟ', tone: '#FFF2A6', svg: '<path d="M13 2 5 13.5h6L10 22l8-11.5h-6Z"/>' },
  water: { label: 'ค่าน้ำ', tone: '#CDEBFF', svg: '<path d="M12 3c3.5 4.2 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.5-6.8 6-11Z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>' },
  internet: { label: 'อินเทอร์เน็ต', tone: '#D8E8FF', svg: '<path d="M2.5 9a14 14 0 0 1 19 0"/><path d="M5.5 12.5a9.5 9.5 0 0 1 13 0"/><path d="M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>' },
  phone: { label: 'ค่าโทรศัพท์', tone: '#DDF5DA', svg: '<path d="M5 3h3l2 5-2.5 1.5a11 11 0 0 0 5 5L14 12l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/>' },
  bills: { label: 'บิล/ค่าน้ำไฟ', tone: '#FFEFC2', svg: '<path d="M6 2.5h12v19l-2.5-1.5L13 21.5l-2.5-1.5L8 21.5l-2-1.3Z"/><path d="M9 7h6M9 11h6M9 15h4"/>' },
  repair: { label: 'ซ่อมแซม', tone: '#E4E4DC', svg: '<path d="M14.5 6.5a4 4 0 0 0 5 5L21 13l-3 3-1.5-1.5-8 8L5 19l8-8L11.5 9.5l3-3Z"/><path d="M14.7 3.3A4 4 0 0 1 20.7 9.3"/>' },
  laundry: { label: 'ซักผ้า', tone: '#D9F1FB', svg: '<rect x="4" y="2.5" width="16" height="19" rx="3"/><circle cx="12" cy="13" r="5"/><path d="M7.5 6h1M11 6h1"/><path d="M9 13.5c1 1 2 1 3 0s2-1 3 0"/>' },
  // ---- สุขภาพ ความงาม ----
  health: { label: 'สุขภาพ/ยา', tone: '#D2F5E3', svg: '<rect x="2.6" y="8" width="18.8" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="m8.5 8.5 7 7"/>' },
  hospital: { label: 'โรงพยาบาล', tone: '#FFD9D9', svg: '<path d="M20.5 8.5c0 5.5-8.5 11-8.5 11s-8.5-5.5-8.5-11A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 8.5 2.5Z"/><path d="M5 12h3l1.5-2.5 2 5 1.5-2.5H19"/>' },
  gym: { label: 'ฟิตเนส/กีฬา', tone: '#FFE1CC', svg: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>' },
  haircut: { label: 'ตัดผม/สปา', tone: '#F5DCF0', svg: '<circle cx="6" cy="6.5" r="3"/><circle cx="6" cy="17.5" r="3"/><path d="M8.5 8 20 18M8.5 16 20 6"/>' },
  // ---- บันเทิง ----
  fun: { label: 'บันเทิง', tone: '#E7DAFF', svg: '<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4Z"/><path d="M14 6v12" stroke-dasharray="2 2"/>' },
  movie: { label: 'ดูหนัง', tone: '#DDE0FF', svg: '<rect x="3" y="5" width="18" height="15" rx="2.5"/><path d="M3 9h18M7 5l2 4M12 5l2 4M17 5l2 4"/><path d="m10.5 12.5 4 2-4 2Z"/>' },
  streaming: { label: 'สตรีมมิ่ง/สมาชิก', tone: '#FFD9DE', svg: '<rect x="2.5" y="4" width="19" height="13" rx="2.5"/><path d="M8 21h8M12 17v4"/><path d="m10 8 5 2.5-5 2.5Z"/>' },
  game: { label: 'เกม', tone: '#D6F3D2', svg: '<path d="M7 7h10a5 5 0 0 1 4.8 6.4l-1 3.3a2.2 2.2 0 0 1-3.8.8L15 15H9l-2 2.5a2.2 2.2 0 0 1-3.8-.8l-1-3.3A5 5 0 0 1 7 7Z"/><path d="M7.5 10v3M6 11.5h3"/><circle cx="16" cy="10.5" r=".9"/><circle cx="17.5" cy="12.8" r=".9"/>' },
  music: { label: 'ดนตรี/คอนเสิร์ต', tone: '#FFE4F2', svg: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/><path d="M9 9l11-2"/>' },
  party: { label: 'ปาร์ตี้/สังสรรค์', tone: '#FFF0B8', svg: '<path d="m4 20 4.5-12 7.5 7.5Z"/><path d="M13 5c1-1 1-2 0-3M19 11c1-1 2-1 3 0M16 4.5l.5-1M19.5 8l1-.5M15 8.5c1.5-1.5 3-1.5 4.5 0"/>' },
  // ---- ครอบครัว ชีวิต ----
  family: { label: 'ครอบครัว', tone: '#FFE2D2', svg: '<circle cx="8" cy="7" r="3"/><circle cx="17" cy="9" r="2.3"/><path d="M2.5 20v-1a5.5 5.5 0 0 1 11 0v1"/><path d="M13.5 15.5a4 4 0 0 1 8 2.5v2"/>' },
  baby: { label: 'ลูก/เด็ก', tone: '#D8F0FF', svg: '<path d="M4 10h14a0 0 0 0 1 0 0 7 7 0 0 1-14 0 0 0 0 0 1 0 0Z"/><path d="M4 10a7 7 0 0 1 7-7v7"/><circle cx="7" cy="20" r="1.6"/><circle cx="15" cy="20" r="1.6"/><path d="M18 10V6l2-1"/>' },
  pet: { label: 'สัตว์เลี้ยง', tone: '#FFE5C7', svg: '<circle cx="5.5" cy="10" r="2"/><circle cx="9.5" cy="5.5" r="2"/><circle cx="14.5" cy="5.5" r="2"/><circle cx="18.5" cy="10" r="2"/><path d="M12 11c-3 0-6 4.5-6 7a2.5 2.5 0 0 0 3.5 2.3 6 6 0 0 1 5 0A2.5 2.5 0 0 0 18 18c0-2.5-3-7-6-7Z"/>' },
  education: { label: 'การศึกษา', tone: '#DCE6FF', svg: '<path d="m2 9 10-5 10 5-10 5Z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/><path d="M22 9v6"/>' },
  book: { label: 'หนังสือ', tone: '#EADCC8', svg: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19v15H5.5A1.5 1.5 0 0 0 4 19.5Z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H19v-3"/><path d="M8 7h7"/>' },
  gift: { label: 'ของขวัญ', tone: '#FFD7E1', svg: '<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13"/><path d="M12 8C10 4 6 4 6 6.5S10 8 12 8Zm0 0c2-4 6-4 6-1.5S14 8 12 8Z"/>' },
  merit: { label: 'ทำบุญ/บริจาค', tone: '#FFF0C9', svg: '<path d="M12 20c-4 0-7-2-8-5 3 0 5.5 1 8 5Zm0 0c4 0 7-2 8-5-3 0-5.5 1-8 5Z"/><path d="M12 20c-2.5-3-3-7 0-11 3 4 2.5 8 0 11Z"/><path d="M7.5 15c-1-2.5-.5-5 1.5-7M16.5 15c1-2.5.5-5-1.5-7"/>' },
  // ---- การเงิน ----
  card: { label: 'บัตรเครดิต', tone: '#E2DCFF', svg: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>' },
  loan: { label: 'ผ่อน/หนี้', tone: '#FFDADF', svg: '<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 3v3M16 3v3"/><path d="M14 13h-3a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 1 0 3h-3M12 12v1M12 19v1" transform="translate(0 -.5) scale(1 .9)"/>' },
  insurance: { label: 'ประกัน', tone: '#D3F0E6', svg: '<path d="M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>' },
  tax: { label: 'ภาษี/ค่าธรรมเนียม', tone: '#ECE6D8', svg: '<path d="M6 2.5h12v19l-2.5-1.5L13 21.5l-2.5-1.5L8 21.5l-2-1.3Z"/><path d="m9 14 6-6"/><circle cx="9.5" cy="8.5" r="1.2"/><circle cx="14.5" cy="13.5" r="1.2"/>' },
  savings: { label: 'เงินออม', tone: '#FFDDEA', svg: '<path d="M19 11.5V10a6 6 0 0 0-6-6H10a6 6 0 0 0-5.5 8.3L3 14.5l2.5 1 1 4.5h3v-2h4v2h3l1-3 2.5-1v-4Z"/><path d="M10 4V2.5M15 9h.01"/>' },
  invest: { label: 'ลงทุน', tone: '#D2F2DC', svg: '<path d="M3 20h18"/><path d="M5 16v-3M10 16v-6M15 16v-4M20 16V7"/><path d="m4 9 5-4 4 3 7-5"/>' },
  transfer: { label: 'โอนให้คนอื่น', tone: '#DCEBFF', svg: '<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>' },
  other: { label: 'อื่น ๆ', tone: '#EEEEE6', svg: '<circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/>' },
  // ---- รายรับ ----
  salary: { label: 'เงินเดือน', tone: '#D2F2DC', svg: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12.5h18"/><path d="M11 12.5h2v2h-2z"/>' },
  bonus: { label: 'โบนัส', tone: '#FFF0B3', svg: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8Z"/>' },
  freelance: { label: 'รายได้เสริม', tone: '#DCE6FF', svg: '<rect x="4" y="4" width="16" height="11" rx="2"/><path d="M2 19h20l-1.5-4h-17Z"/><path d="M10 9.5h4"/>' },
  interest: { label: 'ดอกเบี้ย/ปันผล', tone: '#D4F3EC', svg: '<circle cx="12" cy="12" r="9"/><path d="m8.5 15.5 7-7"/><circle cx="9" cy="9" r="1.2"/><circle cx="15" cy="15" r="1.2"/>' },
  refund: { label: 'เงินคืน', tone: '#E7F5D2', svg: '<path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.6"/><path d="M4 4v4.6h4.6"/><path d="M12 8v8M10 10h3a1 1 0 0 1 0 2h-2a1 1 0 0 0 0 2h3"/>' },
  carry: { label: 'ยกมาจากเดือนก่อน', tone: '#EDE3FF', svg: '<path d="M5 12h12M13 7l5 5-5 5"/><path d="M5 5v14"/>' },
}

// กลุ่มสำหรับตัวเลือกไอคอนในหน้าตั้งค่า
export const ICON_GROUPS = [
  ['กิน ดื่ม', ['food', 'rice', 'noodle', 'coffee', 'boba', 'beer', 'snack', 'grocery']],
  ['ช้อปปิ้ง', ['shopping', 'parcel', 'clothes', 'shoes', 'beauty', 'gadget', 'home_goods']],
  ['เดินทาง', ['transport', 'car', 'fuel', 'taxi', 'train', 'motorbike', 'parking', 'flight', 'travel', 'hotel']],
  ['บ้าน บิล', ['home', 'rent', 'electric', 'water', 'internet', 'phone', 'bills', 'repair', 'laundry']],
  ['สุขภาพ', ['health', 'hospital', 'gym', 'haircut']],
  ['บันเทิง', ['fun', 'movie', 'streaming', 'game', 'music', 'party']],
  ['ครอบครัว ชีวิต', ['family', 'baby', 'pet', 'education', 'book', 'gift', 'merit']],
  ['การเงิน', ['card', 'loan', 'insurance', 'tax', 'savings', 'invest', 'transfer', 'other']],
  ['รายรับ', ['salary', 'bonus', 'freelance', 'interest', 'refund', 'carry']],
]

// หมวดเดิมที่เป็น emoji → ไอคอนใหม่ที่ใกล้เคียง (ใช้ตอนแสดงผล ไม่ต้องแก้ข้อมูลในฐานข้อมูล)
const EMOJI_MAP = {
  '🍜': 'noodle', '🍔': 'food', '🍱': 'rice', '🍚': 'rice', '☕': 'coffee', '🧋': 'boba', '🍺': 'beer', '🍻': 'beer', '🍰': 'snack',
  '🛒': 'grocery', '🛍️': 'shopping', '🛍': 'shopping', '📦': 'parcel', '👕': 'clothes', '💄': 'beauty', '📱': 'gadget',
  '🚌': 'transport', '🚗': 'car', '⛽': 'fuel', '🚕': 'taxi', '🚆': 'train', '🏍️': 'motorbike', '✈️': 'flight', '🧳': 'travel', '🏨': 'hotel',
  '🏠': 'home', '🔑': 'rent', '💡': 'bills', '⚡': 'electric', '💧': 'water', '📶': 'internet', '📞': 'phone', '🔧': 'repair',
  '💊': 'health', '🏥': 'hospital', '🏋️': 'gym', '💇': 'haircut', '🎬': 'movie', '🎮': 'game', '🎵': 'music', '🎉': 'party', '📺': 'streaming',
  '👨‍👩‍👧': 'family', '👶': 'baby', '🐶': 'pet', '🐱': 'pet', '🎓': 'education', '📚': 'book', '🎁': 'gift', '🙏': 'merit',
  '💳': 'card', '🛡️': 'insurance', '🧾': 'tax', '🐷': 'savings', '📈': 'invest', '✨': 'other',
  '💼': 'salary', '💰': 'bonus', '💸': 'freelance', '🏦': 'interest',
}

// เดาไอคอนจากชื่อหมวด (ใช้เมื่อไอคอนเป็นค่าตั้งต้น "อื่น ๆ" หรือ emoji ที่ไม่รู้จัก)
const NAME_HINTS = [
  [/beer|เบียร์|เหล้า|ไวน์|wine|bar\b/i, 'beer'], [/coffee|กาแฟ|cafe|คาเฟ่/i, 'coffee'], [/ชานม|ชา|tea|boba|เครื่องดื่ม/i, 'boba'],
  [/ก๋วยเตี๋ยว|noodle|ราเมน/i, 'noodle'], [/ข้าว|อาหาร|food|กิน|ร้านอาหาร/i, 'food'], [/ขนม|snack|dessert/i, 'snack'],
  [/ซุปเปอร์|super|7-?11|เซเว่น|lotus|โลตัส|big ?c|makro/i, 'grocery'], [/shopee|lazada|tiktok|ออนไลน์|online/i, 'parcel'],
  [/ช้อป|shop/i, 'shopping'], [/เสื้อ|cloth/i, 'clothes'], [/น้ำมัน|fuel|gas|ปตท/i, 'fuel'], [/แท็กซี่|taxi|grab|bolt/i, 'taxi'],
  [/bts|mrt|รถไฟ/i, 'train'], [/รถ|car|เดินทาง|travel|transport/i, 'transport'], [/เที่ยว|trip/i, 'travel'], [/ไฟ|electric/i, 'electric'],
  [/น้ำ(?!มัน)|water/i, 'water'], [/เน็ต|internet|wifi/i, 'internet'], [/โทร|phone|มือถือ/i, 'phone'], [/บ้าน|home|house|คอนโด/i, 'home'],
  [/เช่า|rent/i, 'rent'], [/ยา|หมอ|สุขภาพ|health|clinic/i, 'health'], [/โรงพยาบาล|hospital/i, 'hospital'], [/gym|ฟิต|กีฬา|sport/i, 'gym'],
  [/หนัง|movie|cinema/i, 'movie'], [/netflix|youtube|spotify|สตรีม|สมาชิก/i, 'streaming'], [/เกม|game/i, 'game'], [/pet|หมา|แมว|สัตว์/i, 'pet'],
  [/ลูก|baby|kid/i, 'baby'], [/เรียน|การศึกษา|school|course/i, 'education'], [/หนังสือ|book/i, 'book'], [/ของขวัญ|gift/i, 'gift'],
  [/ทำบุญ|บริจาค|วัด|ไหว้พระ|merit/i, 'merit'], [/ประกัน|insurance/i, 'insurance'], [/ภาษี|tax|ค่าธรรมเนียม/i, 'tax'], [/ผ่อน|หนี้|loan/i, 'loan'],
  [/บัตร|card/i, 'card'], [/ลงทุน|หุ้น|invest|กองทุน/i, 'invest'], [/ออม|saving/i, 'savings'], [/เงินเดือน|salary/i, 'salary'], [/โบนัส|bonus/i, 'bonus'],
  [/ยกมา|carry/i, 'carry'], [/ปาร์ตี้|party|สังสรรค์/i, 'party'], [/ตัดผม|hair|สปา|spa|นวด/i, 'haircut'], [/ซักผ้า|อบผ้า|laundry/i, 'laundry'],
]
export const guessIcon = (name = '') => NAME_HINTS.find(([re]) => re.test(name))?.[1] ?? null

// คืน key ของไอคอนใหม่จากค่าที่เก็บใน categories.icon (null = ไม่มีที่ตรง ให้แสดง emoji เดิม)
// name = ชื่อหมวด ใช้เดาไอคอนเมื่อยังเป็นค่าตั้งต้น
export function iconKey(value, name) {
  if (!value) return guessIcon(name) ?? 'other'
  if (value.startsWith('i:')) {
    const k = CAT_ICONS[value.slice(2)] ? value.slice(2) : 'other'
    return k === 'other' ? guessIcon(name) ?? 'other' : k
  }
  return EMOJI_MAP[value] && !(value === '✨' && guessIcon(name)) ? EMOJI_MAP[value] : guessIcon(name)
}
