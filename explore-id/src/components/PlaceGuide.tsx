import type { Destination } from "../data/destinations";
import { ticketInformation } from "../data/ticketInformation";
import { useLanguage } from "../hooks/useLanguage";
import Reveal from "./Reveal";

// Jenis tempat, ditentukan dari nama dan kategori destinasi.
type Profile = "marine" | "mountain" | "heritage" | "lake" | "waterfall" | "park" | "nature" | "default";

function detectProfile(destination: Destination): Profile {
  const name = destination.name.toLowerCase();
  const category = destination.category.toLowerCase();

  if (/air terjun|curug|waterfall/.test(name)) return "waterfall";
  if (/gunung|bromo|papandayan|rinjani|kawah|merapi|semeru|ijen|batur|kelimutu|krakatau/.test(name)) return "mountain";
  if (/danau|telaga|waduk|situ /.test(name)) return "lake";
  if (/pantai|pulau|kepulauan|gili|raja ampat|derawan|bunaken|wakatobi|labuan bajo|komodo|banda|karimunjawa|togean|marine|snorkel|selam/.test(name) || category === "beach") return "marine";
  if (/candi|pura|masjid|keraton|istana|benteng|makam|kete kesu|situs|prasasti|vihara|gereja|kampung adat|desa adat/.test(name) || category === "culture" || category === "heritage") return "heritage";
  if (/taman|museum|kebun|kota tua|malioboro|alun|monas|kampung/.test(name)) return "park";
  if (category === "nature" || category === "adventure") return "nature";

  return "default";
}

type Section = { title: string; items: string[] };

type GuideCopy = {
  eyebrow: string;
  title: string;
  summary: (name: string, category: string, location: string, price: string) => string;
  how: string;
  best: string;
  bring: string;
  tips: string;
  content: Record<Profile, { best: string; bring: string[]; tips: string[] }>;
};

const COPY: Record<"English" | "Indonesia", GuideCopy> = {
  English: {
    eyebrow: "BEFORE YOU GO",
    title: "Quick visit guide",
    summary: (name, category, location, price) =>
      `${name} is a ${category.toLowerCase()} destination in ${location}. Estimated cost: ${price}.`,
    how: "Getting there: see the travel estimate above.",
    best: "Best time",
    bring: "What to bring",
    tips: "Good to know",
    content: {
      marine: {
        best: "Mornings, when the sea is usually calmer. Check the weather and wave forecast before you go.",
        bring: ["Sunscreen and a hat", "Change of clothes and a dry bag", "Snorkel gear (or rent on site)"],
        tips: ["Follow your guide's safety instructions", "Don't step on or take coral", "Take your trash with you"],
      },
      mountain: {
        best: "Start early for clear skies and sunrise; fog often rolls in towards midday.",
        bring: ["Warm jacket", "Comfortable walking shoes", "Headlamp if you leave before dawn"],
        tips: ["Check trail and weather conditions first", "Stay on marked paths", "Take your trash with you"],
      },
      heritage: {
        best: "Mornings, when it's cooler and less crowded.",
        bring: ["Modest clothing", "Hat and drinking water", "Some cash for tickets and parking"],
        tips: ["Follow site rules (don't climb or touch restricted areas)", "Respect places of worship and rituals", "A local guide brings the history to life"],
      },
      lake: {
        best: "Morning or late afternoon, when the light is soft and the air is cool.",
        bring: ["Light jacket", "Sunscreen", "Phone or camera with a full battery"],
        tips: ["Wear a life jacket on boats", "Keep the lake clean", "Check boat schedules"],
      },
      waterfall: {
        best: "Dry weather is safer; avoid going during or right after heavy rain.",
        bring: ["Non-slip sandals or shoes", "Change of clothes", "Plastic bag for wet items"],
        tips: ["Watch out for slippery rocks", "Don't swim when the water is high or muddy", "Take your trash with you"],
      },
      park: {
        best: "Weekdays are usually quieter than weekends.",
        bring: ["Water and a hat", "Cash or e-money", "Power bank"],
        tips: ["Check opening hours before you go", "Arrive early to avoid queues", "Keep an eye on your belongings"],
      },
      nature: {
        best: "Mornings usually feel more comfortable and less crowded.",
        bring: ["Water and snacks", "Sturdy shoes", "Sunscreen"],
        tips: ["Check the weather before you go", "Follow local rules and guides", "Take your trash with you"],
      },
      default: {
        best: "Mornings are usually more comfortable and quieter.",
        bring: ["Drinking water", "Sunscreen", "Power bank"],
        tips: ["Check opening hours and official tickets first", "Follow local rules", "Keep the place clean"],
      },
    },
  },
  Indonesia: {
    eyebrow: "SEBELUM BERANGKAT",
    title: "Panduan singkat",
    summary: (name, category, location, price) =>
      `${name} adalah destinasi ${category.toLowerCase()} di ${location}. Estimasi biaya: ${price}.`,
    how: "Cara ke sana: lihat estimasi perjalanan di atas.",
    best: "Waktu terbaik",
    bring: "Yang perlu dibawa",
    tips: "Perlu diketahui",
    content: {
      marine: {
        best: "Pagi hari, saat laut biasanya lebih tenang. Cek prakiraan cuaca dan ombak sebelum berangkat.",
        bring: ["Tabir surya dan topi", "Baju ganti dan dry bag", "Alat snorkel (atau sewa di lokasi)"],
        tips: ["Ikuti arahan keselamatan dari pemandu", "Jangan menginjak atau mengambil karang", "Bawa pulang sampahmu"],
      },
      mountain: {
        best: "Berangkat dini hari untuk langit cerah dan sunrise; kabut sering turun menjelang siang.",
        bring: ["Jaket hangat", "Sepatu yang nyaman untuk berjalan", "Senter kepala jika berangkat sebelum subuh"],
        tips: ["Cek kondisi jalur dan cuaca terlebih dulu", "Tetap di jalur yang ditandai", "Bawa pulang sampahmu"],
      },
      heritage: {
        best: "Pagi hari, saat lebih sejuk dan belum ramai.",
        bring: ["Pakaian sopan", "Topi dan air minum", "Uang tunai untuk tiket dan parkir"],
        tips: ["Patuhi aturan kawasan (jangan memanjat atau menyentuh area terlarang)", "Hormati tempat ibadah dan ritual", "Pemandu lokal membantu menghidupkan cerita sejarahnya"],
      },
      lake: {
        best: "Pagi atau sore hari, saat cahaya lembut dan udara sejuk.",
        bring: ["Jaket tipis", "Tabir surya", "Ponsel atau kamera dengan baterai penuh"],
        tips: ["Gunakan jaket pelampung saat naik perahu", "Jaga kebersihan danau", "Cek jadwal perahu"],
      },
      waterfall: {
        best: "Saat cuaca kering lebih aman; hindari datang saat atau sesudah hujan deras.",
        bring: ["Sandal atau sepatu anti-licin", "Baju ganti", "Kantong plastik untuk barang basah"],
        tips: ["Waspada bebatuan licin", "Jangan berenang saat air tinggi atau keruh", "Bawa pulang sampahmu"],
      },
      park: {
        best: "Hari kerja biasanya lebih lengang dibanding akhir pekan.",
        bring: ["Air minum dan topi", "Uang tunai atau e-money", "Power bank"],
        tips: ["Cek jam operasional sebelum datang", "Datang pagi untuk menghindari antrean", "Jaga barang bawaanmu"],
      },
      nature: {
        best: "Pagi hari biasanya lebih nyaman dan lebih sepi.",
        bring: ["Air minum dan camilan", "Sepatu yang kokoh", "Tabir surya"],
        tips: ["Cek cuaca sebelum berangkat", "Ikuti aturan dan arahan petugas setempat", "Bawa pulang sampahmu"],
      },
      default: {
        best: "Pagi hari biasanya lebih nyaman dan lebih sepi.",
        bring: ["Air minum", "Tabir surya", "Power bank"],
        tips: ["Cek jam operasional dan tiket resmi dulu", "Patuhi aturan setempat", "Jaga kebersihan"],
      },
    },
  },
};

// Panduan singkat per tempat: disesuaikan dengan jenis destinasi, bukan teks umum yang sama untuk semua.
export default function PlaceGuide({ destination }: { destination: Destination }) {
  const { language } = useLanguage();
  const copy = COPY[language];
  const content = copy.content[detectProfile(destination)];

  const ticket = ticketInformation[destination.id]?.ticketPrice?.trim() || destination.price;

  const sections: Section[] = [
    { title: copy.best, items: [content.best] },
    { title: copy.bring, items: content.bring },
    { title: copy.tips, items: content.tips },
  ];

  return (
    <Reveal as="section" className="place-guide-section">
      <div className="place-guide-head">
        <span className="eyebrow">{copy.eyebrow}</span>
        <h2>{copy.title}</h2>
        <p>{copy.summary(destination.name, destination.category, destination.location, ticket)}</p>
      </div>

      <div className="place-guide-grid">
        {sections.map((section, index) => (
          <article className="place-guide-card" key={section.title}>
            <span className="place-guide-number">{String(index + 1).padStart(2, "0")}</span>
            <h3>{section.title}</h3>

            {section.items.length === 1 ? (
              <p>{section.items[0]}</p>
            ) : (
              <ul>
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>

      <p className="place-guide-how">{copy.how}</p>
    </Reveal>
  );
}
