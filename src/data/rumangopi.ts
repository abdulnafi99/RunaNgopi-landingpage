export interface PackageDrink {
  name: string;
  category: 'Kopi' | 'Bukan Kopi';
}

export interface CoffeePackage {
  id: 'basic' | 'standard' | 'premium';
  name: string;
  label: string;
  pax: number;
  price: number;
  perCup: string;
  isBestSeller?: boolean;
  idealFor: string;
  summary: string;
  drinks: PackageDrink[];
}

export const FLYER_IMAGE_PATH = '/assets/aistudio/IMG-20261220-WA0016_8b385723.jpg';
export const LOGO_IMAGE_PATH = '/assets/aistudio/IMG-20261121-WA0015_256f80fb.jpg';

export const CONTACT = {
  brand: 'RumaNgopi',
  phoneDisplay: '01112328504',
  phoneRaw: '601112328504',
  socialHandle: '@MRFYQ4H._',
  socialUrl: 'https://www.threads.net/@MRFYQ4H._',
  instagramUrl: 'https://www.instagram.com/MRFYQ4H._',
};

export const PACKAGES: CoffeePackage[] = [
  {
    id: 'basic',
    name: 'BASIC',
    label: 'Pakej Basic',
    pax: 50,
    price: 143,
    perCup: (143 / 50).toFixed(2),
    idealFor: 'Majlis kecil, jamuan pejabat atau kenduri ringkas',
    summary: 'Pilihan paling jimat untuk menghidangkan kopi sejuk dan minuman kegemaran tetamu.',
    drinks: [
      { name: 'Spanish Latte', category: 'Kopi' },
      { name: 'Iced Chocolate', category: 'Bukan Kopi' },
      { name: 'Thai Tea', category: 'Bukan Kopi' },
      { name: 'Green Tea', category: 'Bukan Kopi' },
    ],
  },
  {
    id: 'standard',
    name: 'STANDARD',
    label: 'Pakej Standard',
    pax: 150,
    price: 437,
    perCup: (437 / 150).toFixed(2),
    isBestSeller: true,
    idealFor: 'Majlis pertunangan, hari jadi, rumah terbuka & korporat',
    summary: 'Pakej paling laris dengan dua pilihan espresso berbeza serta minuman klasik ramai peminat.',
    drinks: [
      { name: 'Spanish Latte', category: 'Kopi' },
      { name: 'Iced Latte', category: 'Kopi' },
      { name: 'Iced Chocolate', category: 'Bukan Kopi' },
      { name: 'Green Tea', category: 'Bukan Kopi' },
    ],
  },
  {
    id: 'premium',
    name: 'PREMIUM',
    label: 'Pakej Premium',
    pax: 200,
    price: 700,
    perCup: (700 / 200).toFixed(2),
    idealFor: 'Majlis perkahwinan, acara besar & sambutan syarikat',
    summary: 'Koleksi signature dengan Strawberry Latte dan Mocha untuk menaikkan suasana majlis anda.',
    drinks: [
      { name: 'Spanish Latte', category: 'Kopi' },
      { name: 'Strawberry Latte', category: 'Bukan Kopi' },
      { name: 'Mocha', category: 'Kopi' },
      { name: 'Iced Chocolate', category: 'Bukan Kopi' },
    ],
  },
];

export const INCLUDED_ITEMS = [
  {
    title: 'Setup with Booth',
    detail: 'Booth kopi lengkap, kemas dan sedia beroperasi terus di lokasi majlis anda.',
  },
  {
    title: '2 Baristas',
    detail: 'Dua orang barista bertugas sepanjang majlis supaya layanan pantas dan tersusun.',
  },
  {
    title: '3 Hours of Serving',
    detail: 'Tiga jam masa servis penuh untuk melayani tetamu anda tanpa henti.',
  },
];

export const FREE_TRANSPORT_AREAS = [
  'Kerian',
  'Kamunting',
  'Taiping',
  'Batu Kurau',
  'Selama',
];

export const COVER_AREAS = [
  'Perak',
  'Penang',
  'Kulim',
];

export const KNOWN_LOCATIONS: { name: string; region: string; isFree: boolean }[] = [
  { name: 'Kerian', region: 'Perak', isFree: true },
  { name: 'Kamunting', region: 'Perak', isFree: true },
  { name: 'Taiping', region: 'Perak', isFree: true },
  { name: 'Batu Kurau', region: 'Perak', isFree: true },
  { name: 'Selama', region: 'Perak', isFree: true },
  { name: 'Parit Buntar', region: 'Perak (Kerian)', isFree: true },
  { name: 'Bagan Serai', region: 'Perak (Kerian)', isFree: true },
  { name: 'Kuala Kurau', region: 'Perak (Kerian)', isFree: true },
  { name: 'Simpang', region: 'Perak (Taiping)', isFree: true },
  { name: 'Changkat Jering', region: 'Perak (Taiping)', isFree: true },
  { name: 'Kulim', region: 'Kedah', isFree: false },
  { name: 'Nibong Tebal', region: 'Penang', isFree: false },
  { name: 'Butterworth', region: 'Penang', isFree: false },
  { name: 'Bukit Mertajam', region: 'Penang', isFree: false },
  { name: 'Seberang Jaya', region: 'Penang', isFree: false },
  { name: 'George Town', region: 'Penang', isFree: false },
  { name: 'Bayan Lepas', region: 'Penang', isFree: false },
  { name: 'Ipoh', region: 'Perak', isFree: false },
  { name: 'Kuala Kangsar', region: 'Perak', isFree: false },
  { name: 'Seri Iskandar', region: 'Perak', isFree: false },
  { name: 'Manjung', region: 'Perak', isFree: false },
  { name: 'Teluk Intan', region: 'Perak', isFree: false },
];

export const VALUE_POINTS = [
  {
    number: '01.',
    title: 'Tuan Rumah Tenang, Kami Uruskan Dari Awal',
    description:
      'Tidak perlu fikir tentang ais, cawan, mesin atau tenaga kerja. Pasukan RumaNgopi datang membawa setup booth lengkap dan terus bersedia melayani tetamu.',
  },
  {
    number: '02.',
    title: '2 Barista Bertugas Sepanjang 3 Jam',
    description:
      'Dengan dua barista yang bekerjasama serentak, setiap pesanan disediakan segar dan pantas supaya tetamu tidak menunggu lama.',
  },
  {
    number: '03.',
    title: 'Gabungan Kopi & Bukan Kopi Untuk Semua Umur',
    description:
      'Daripada penggemar Spanish Latte dan Mocha hingga tetamu yang menggemari Iced Chocolate, Thai Tea, Green Tea dan Strawberry Latte.',
  },
  {
    number: '04.',
    title: 'Harga Jelas Berasaskan Menu Pilihan',
    description:
      'Semua harga pakej ditetapkan secara telus mengikut pilihan menu minuman dan jumlah pax — tanpa kos tersembunyi semasa hari majlis.',
  },
];

export const EVENT_TYPES = [
  'Perkahwinan',
  'Pertunangan',
  'Rumah Terbuka',
  'Majlis Korporat',
  'Hari Jadi & Aqiqah',
  'Sambutan Pejabat',
];

export const FAQS = [
  {
    question: 'Apa yang termasuk dalam setiap pakej RumaNgopi?',
    answer:
      'Ketiga-tiga pakej (Basic, Standard dan Premium) sudah termasuk setup lengkap dengan booth, 2 orang barista bertugas, dan 3 jam masa servis penuh.',
  },
  {
    question: 'Kenapa harga berbeza mengikut pakej?',
    answer:
      'Seperti tertera pada poster pakej, harga adalah berdasarkan jumlah pax (50, 150 atau 200 pax) serta menu minuman yang dipilih. Jika anda mahu kombinasi menu berbeza, WhatsApp kami untuk pengesahan sebut harga.',
  },
  {
    question: 'Kawasan mana yang layak menerima caj pengangkutan percuma?',
    answer:
      'Caj pengangkutan adalah percuma untuk Kerian, Kamunting, Taiping, Batu Kurau dan Selama. Bagi kawasan lain di sekitar Perak, Penang dan Kulim, perkhidmatan tetap disediakan dengan caj pengangkutan yang disahkan melalui WhatsApp.',
  },
  {
    question: 'Bagaimana cara menempah dan mengunci tarikh majlis?',
    answer:
      'Pilih pakej anda di halaman ini, isi butiran ringkas seperti tarikh dan lokasi majlis, kemudian klik butang hantar untuk menghantar mesej lengkap terus ke WhatsApp RumaNgopi (01112328504).',
  },
  {
    question: 'Boleh saya tempah lebih daripada 200 pax?',
    answer:
      'Boleh. Pilih pakej Premium atau nyatakan anggaran tetamu anda di ruangan nota tambahan semasa menghantar mesej WhatsApp supaya kami boleh cadangkan susunan terbaik untuk majlis anda.',
  },
];

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${CONTACT.phoneRaw}?text=${encodeURIComponent(message)}`;
}
