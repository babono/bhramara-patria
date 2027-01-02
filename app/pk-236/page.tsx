import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { faInstagram, faYoutube } from "@fortawesome/free-brands-svg-icons";
import Film, { At } from "@/components/Film";
import Icon from "@/components/Icon";
import PageHero from "@/components/PageHero";
import SiteFooter from "@/components/SiteFooter";
import { CHANNEL_URL, COHORT_FILM, INSTAGRAM_URL, LPDP_FILM, PROFILE, SONG, STREAMS, stillOf, SUKORENO_FILM, watchUrl } from "@/lib/recap";

export const metadata: Metadata = {
  title: "PK-236",
  description: "Kilas balik perjalanan PK-236 Bhramara Patria: lima hari di Jakarta, 14–18 Juli 2024, dan Tri Dharma Bhakti di Sukoreno, Kulon Progo.",
};

function Still({ src, alt, children }: { src: string; alt: string; children: string }) {
  return (
    <figure>
      <Image src={src} alt={alt} width={1280} height={720} sizes="(max-width: 760px) 100vw, 720px" />
      <figcaption>{children}</figcaption>
    </figure>
  );
}

export default function RecapPage() {
  return (
    <div style={{ background: "#FBF5EA", color: "#2A211E" }}>
      <PageHero active="/pk-236" label="Kilas balik PK‑236" title="Ingat lima hari itu?">
        Gong pembukaan, baju daerah, ikat kepala merah putih, lalu satu hari di Sukoreno. Duduk sebentar, kita ulang dari awal.
      </PageHero>

      <article className="longread">
        <Film video={LPDP_FILM} />

        <p className="longread-lead">
          Sebagian dari kita mungkin sudah lulus. Sebagian masih mengejar tenggat, sebagian lagi tinggal di kota yang dulu cuma nama di formulir pendaftaran. Tapi begitu lagu angkatan diputar, kita semua kembali ke ballroom yang sama.
        </p>
        <p>
          Ini catatan perjalanan PK-236, dari hari pertama di Jakarta sampai sehari penuh di Sukoreno. Kalimat yang punya angka waktu bisa diklik. Videonya akan langsung ke momen itu, dan tetap berjalan sambil kamu membaca.
        </p>

        <h2>Berkenalan lewat nametag</h2>
        <p>
          Pertengahan Juli 2024, 316 orang dari 33 provinsi berkumpul di Jakarta. Kita baru saling kenal dari layar, jadi mata pertama-tama lari ke <At film={LPDP_FILM} time={20}>nametag</At>: nama panggilan di kotak kuning, nama lengkap di bawahnya, lalu nama kelompok. Cendana, Bhramara Cempaka, Edelweiss Jawa, Anggrek Bulan, Arum Dalu, atau Hoya Multiflora.
        </p>
        <p>
          Ambil perlengkapan, cari kelompok, lalu duduk melingkar di karpet dan mulai berkenalan. Padahal dua hari sebelumnya kita sudah memperkenalkan diri ke semua orang, lewat video ini.
        </p>
        <Film video={PROFILE} />

        <h2>Gong, biola, dan ballroom penuh warna</h2>
        <p>
          Hari pembukaan, ballroom berubah jadi peta Indonesia. Kebaya, beskap, songket, ikat kepala, semuanya ada. Direktur Utama LPDP Andin Hadiyanto <At film={LPDP_FILM} time={35}>memukul gong</At>, dan PK-236 resmi dimulai.
        </p>
        <Still src={stillOf(COHORT_FILM.id, 1)} alt="Awardee berbaju daerah bernyanyi bersama di lorong ballroom">
          Bernyanyi di lorong, lengkap dengan baju daerah.
        </Still>
        <p>
          Lalu lagu angkatan dinyanyikan di panggung, <At film={LPDP_FILM} time={65}>diiringi biola</At>. Kedengarannya semua orang sudah hafal. Sampai datang <At film={LPDP_FILM} time={105}>tantangan lagu angkatan</At>: mikrofon disodorkan ke siapa saja, termasuk yang mulutnya masih penuh.
        </p>
        <Still src={stillOf(LPDP_FILM.id, 1)} alt="Seorang awardee menutup mulut sambil tertawa saat diminta menyanyikan lagu angkatan">
          Hafal atau tidak, pokoknya jangan sampai ketemu mikrofon ini.
        </Still>
        <p>Kalau hari ini kamu yang ditantang, masih bisa? Coba dulu.</p>
        <Film video={SONG} />

        <h2>Menyimak, mencatat, dan menahan kantuk</h2>
        <p>
          Hari-hari berikutnya kita lebih banyak duduk. Yudita Maharani menyampaikan kalimat yang susah dilupakan: <At film={LPDP_FILM} time={150}>&ldquo;Integritas adalah harga mati.&rdquo;</At> Lalu sesi tanya jawab soal hal-hal yang paling bikin penasaran, dari uang saku, cuti akademik, sampai rute penerbangan.
        </p>
        <p>
          Dwi Larso berpesan supaya <At film={LPDP_FILM} time={225}>silaturahmi tetap dijaga</At>. Imam Santoso bicara tentang <At film={LPDP_FILM} time={355}>kekayaan alam Indonesia</At>. Abdul Halim Iskandar mengajak kita <At film={LPDP_FILM} time={385}>membangun dari desa</At>. Tara de Thouars mengingatkan kita untuk <At film={LPDP_FILM} time={425}>menjaga kesehatan mental</At>, pesan yang mungkin baru terasa gunanya di tengah semester.
        </p>
        <p>
          Kamera LPDP juga merekam sisi lain ruangan itu. Ada yang mencatat, ada yang tertawa sampai menutup muka, dan ada yang <At film={LPDP_FILM} time={535}>matanya sudah menyerah</At>. Kalau kamu menemukan dirimu di sana, tenang, kamu tidak sendirian.
        </p>
        <Still src={stillOf(LPDP_FILM.id, 2)} alt="Seorang awardee berbatik tersenyum sambil memegang kamera">
          Yang biasanya di balik kamera, kali ini kena giliran.
        </Still>

        <h2>Malam ikat kepala merah putih</h2>
        <p>
          Lalu baju rapi diganti kaus kelompok, dan kita pindah ke lapangan tenis. Ikat kepala merah putih terpasang, suara mulai serak. <At film={LPDP_FILM} time={610}>Permainannya sederhana</At>, tapi tidak ada yang mau kalah. Yang tidak ikut main pun berteriak paling keras dari pinggir lapangan.
        </p>
        <Still src={stillOf(COHORT_FILM.id, 2)} alt="Tiga awardee dengan ikat kepala merah putih melambaikan tangan dari pinggir lapangan">
          Tim sorak, yang kerjanya sama capeknya dengan yang bertanding.
        </Still>
        <p>
          Malam itu kita juga <At film={LPDP_FILM} time={665}>melukis logo Bhramara Patria</At> bersama-sama di satu kanvas. Tangan belepotan cat, tapi kelopaknya jadi.
        </p>

        <h2>Kaus hitam dan seutas tali</h2>
        <p>
          Di hari lain, semua berkaus hitam. Di halaman, di bawah tenda besar, kita bergerak dari satu pos ke pos lain: <At film={LPDP_FILM} time={710}>memanah</At>, melempar bola, sampai <At film={LPDP_FILM} time={750}>permainan tali</At> yang cuma bisa selesai kalau satu tim menarik dengan tenang. Hasilnya bisa ditebak.
        </p>
        <p>
          Kembali ke dalam ruangan, <At film={COHORT_FILM} time={350}>kado berpindah tangan</At> di antara kursi. Bagian ini ada di after movie buatan teman-teman kita sendiri, yang sudah tayang sehari setelah acara berakhir.
        </p>
        <Film video={COHORT_FILM} />

        <h2>&ldquo;PK-236 dinyatakan lulus&rdquo;</h2>
        <p>
          Hari terakhir, panggung jadi milik <At film={LPDP_FILM} time={780}>kelompok-kelompok</At>. Lampu diredupkan, lalu rekaman lima hari itu diputar di layar besar. Kita menonton diri kita sendiri, tertawa di bagian yang sama.
        </p>
        <p>
          Lalu kalimat yang kita tunggu. Atas nama direksi LPDP, Yudita Maharani mengumumkan bahwa <At film={LPDP_FILM} time={820}>PK-236 Bhramara Patria dinyatakan lulus</At>.
        </p>
        <blockquote className="font-display">
          &ldquo;Berakhirnya PK ini hanya menandakan dimulainya kewajiban kita yang sebenarnya.&rdquo;
          <cite>Dari penutup after movie angkatan</cite>
        </blockquote>

        <h2 id="sukoreno">Enam belas hari kemudian, Sukoreno</h2>
        <p>
          Kewajiban itu datang cepat. Sabtu, 3 Agustus 2024, kita sudah berkumpul lagi, kali ini di Kawasan Wisata Jati Moncol, Kalurahan Sukoreno, Kulon Progo. Nama acaranya Gebyar Sehat Sukoreno, Tri Dharma Bhakti kita sebagai satu angkatan.
        </p>
        <Film video={SUKORENO_FILM} />
        <p>
          Sejak pagi, ibu-ibu datang <At film={SUKORENO_FILM} time={205}>menggendong anaknya</At>. Di satu meja, kita <At film={SUKORENO_FILM} time={305}>memasak bareng</At> sambil membahas makanan bergizi untuk balita dan cara mencegah stunting. Di sesi lain, <At film={SUKORENO_FILM} time={420}>para remaja</At> belajar tentang kesehatan reproduksi, mengelola sampah rumah tangga, dan berani punya cita-cita. Ada juga buku tentang <At film={SUKORENO_FILM} time={240}>mencegah perundungan</At> lewat kearifan lokal.
        </p>
        <Still src={stillOf(SUKORENO_FILM.id, 3)} alt="Tiga pemuda Sukoreno menyampaikan kesan setelah mengikuti kegiatan">
          Pemuda Sukoreno menyampaikan kesan mereka.
        </Still>
        <p>
          Kita datang untuk berbagi, tapi pulang dengan rasa terima kasih yang sama besarnya. Hari itu ditutup dengan satu <At film={SUKORENO_FILM} time={495}>foto bersama</At>, warga dan awardee berdesakan dalam satu bingkai.
        </p>
        <p>
          Punya waktu luang hampir empat jam? Siaran lengkap tiap bidang masih tersimpan:{" "}
          {STREAMS.map((s, i) => (
            <span key={s.id}>
              {i === 2 ? ", dan " : i ? ", " : ""}
              <a href={watchUrl(s.id)} target="_blank" rel="noopener">{s.title}</a>
            </span>
          ))}
          .
        </p>

        <h2>Ceritanya belum selesai</h2>
        <p>
          Setelah itu kita berpencar lagi, ke kampus dan kota masing-masing. Tulisan ini cuma satu versi dari perjalanan yang dijalani 316 orang. Versimu pasti punya bagian yang belum ada di sini.
        </p>
        <div className="longread-end">
          <Link href="/tulis" className="btn btn-gold press">Tulis kenanganmu</Link>
          <a href={CHANNEL_URL} target="_blank" rel="noopener"><Icon icon={faYoutube} size={18} /> YouTube angkatan</a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener"><Icon icon={faInstagram} size={18} /> Instagram angkatan</a>
        </div>
      </article>

      <SiteFooter />
    </div>
  );
}
