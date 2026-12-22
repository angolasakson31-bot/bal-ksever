// Marmara / İstanbul kıyı balıkçılığı için tür rehberi.
// minSize: amatör avcılıkta asgari boy (cm). Mevzuat değişebilir; resmi tebliği kontrol edin.
export const SPECIES = [
  { name: 'İstavrit', emoji: '🐟', minSize: 12, season: 'Tüm yıl, en iyisi sonbahar–kış',
    where: 'İskele, mendirek, Boğaz kıyıları', bait: 'Çapari, karides, tavuk göğsü',
    method: 'Çapari, LRF, ışıklı gece avı', tip: 'Akşamüstü ve ilk saatlerde iskele ışıklarının altında sürü halinde gelir.' },
  { name: 'Lüfer', emoji: '🐟', minSize: 18, season: 'Eylül – Aralık (Boğaz göçü)',
    where: 'Boğaz, akıntılı burunlar', bait: 'Canlı istavrit, yaprak zoka, rapala, kaşık',
    method: 'Spin, sırtı, yemli dip', tip: '18 cm altı (çinekop, defne yaprağı) tutulması yasaktır, geri salın.' },
  { name: 'Palamut', emoji: '🐟', minSize: 25, season: 'Eylül – Kasım (1 Nisan – 14 Ağustos av yasağı)',
    where: 'Boğaz girişleri, açığa uzanan mendirekler', bait: 'Kaşık, rapala, zoka',
    method: 'Spin, uzak atış', tip: 'Sürü geçtiğinde kısa süre çok yoğun olur; sabah erken gidin.' },
  { name: 'Levrek', emoji: '🐟', minSize: 25, season: 'Ekim – Mart en verimli',
    where: 'Kayalık, mendirek dibi, dere ağızları', bait: 'Karides, silikon, rapala, kaşık',
    method: 'Spin, LRF, yemli şamandıra', tip: 'Hafif dalgalı, suyun biraz bulanık olduğu gece ve alacakaranlıkta aktif.' },
  { name: 'Çipura', emoji: '🐟', minSize: 20, season: 'Yaz – sonbahar',
    where: 'Midyeli kayalık, iskele ayakları', bait: 'Midye, karides, yengeç',
    method: 'Dip takımı, şamandıra', tip: 'Yemi ezip bırakır, vuruşu bekleyip öyle tasmalayın.' },
  { name: 'Karagöz', emoji: '🐟', minSize: 18, season: 'Tüm yıl, özellikle kış geceleri',
    where: 'Kayalık, mendirek taşları arası', bait: 'Karides, midye, boru kurdu',
    method: 'Dip takımı, şamandıra', tip: 'Gece taş diplerinde dolaşır; ince misina işe yarar.' },
  { name: 'Sargoz', emoji: '🐟', minSize: 21, season: 'Tüm yıl',
    where: 'Dalgalı kayalık', bait: 'Karides, yengeç, midye', method: 'Dip takımı',
    tip: 'Hafif dalgalı köpüklü suları sever.' },
  { name: 'Mırmır', emoji: '🐟', minSize: null, season: 'Yaz',
    where: 'Kumluk, sığ sahil', bait: 'Kum kurdu, karides', method: 'Surf / dip takımı',
    tip: 'Gece kıyıya çok yaklaşır, uzak atış gerekmez.' },
  { name: 'Kefal', emoji: '🐟', minSize: 20, season: 'Tüm yıl',
    where: 'Liman, dere ağzı, iskele', bait: 'Ekmek içi, hamur, peynirli hamur',
    method: 'Şamandıra', tip: 'Yemleme (ekmek atma) yaparak sürüyü toplayın. Has kefal ve sarıkulakta asgari boy 30 cm.' },
  { name: 'Uskumru', emoji: '🐟', minSize: 20, season: 'İlkbahar ve sonbahar',
    where: 'Boğaz, açık iskeleler', bait: 'Çapari', method: 'Çapari', tip: 'İstavrit sürüleriyle karışık gelebilir.' },
  { name: 'Kolyoz', emoji: '🐟', minSize: 18, season: 'Yaz – sonbahar',
    where: 'İskele, mendirek', bait: 'Çapari, küçük kaşık', method: 'Çapari, spin', tip: 'Uskumruya benzer, gözü daha iri, sırt çizgileri farklıdır.' },
  { name: 'Mezgit', emoji: '🐟', minSize: 13, season: 'Kış',
    where: 'Derin suya bakan mendirek ve iskeleler', bait: 'Karides, kurt', method: 'Dip takımı', tip: 'Soğuk sularda kıyıya yaklaşır.' },
  { name: 'Barbunya', emoji: '🐟', minSize: 12, season: 'Yaz – sonbahar',
    where: 'Kumlu-çamurlu dip', bait: 'Kum kurdu, karides', method: 'Dip takımı', tip: '' },
  { name: 'İskorpit', emoji: '🐟', minSize: null, season: 'Tüm yıl',
    where: 'Kayalık, taş dipleri', bait: 'Karides, balık parçası', method: 'LRF, dip takımı',
    tip: 'Dikenleri zehirlidir! Eldivenle tutun, dikene dikkat edin.' },
  { name: 'İzmarit', emoji: '🐟', minSize: null, season: 'Tüm yıl',
    where: 'İskele, kayalık', bait: 'Karides, hamur', method: 'Şamandıra, LRF', tip: 'Yem hırsızıdır; küçük iğne kullanın.' },
  { name: 'Zargana', emoji: '🐟', minSize: null, season: 'İlkbahar, sonbahar',
    where: 'Yüzey, iskele çevresi', bait: 'Balık şeridi, küçük kaşık', method: 'Şamandıra, spin', tip: 'Gagası serttir, iğne tutunmakta zorlanır.' },
  { name: 'Kalamar', emoji: '🦑', minSize: null, season: 'Ekim – Şubat',
    where: 'Işıklı iskeleler', bait: 'Kalamar zokası (egi)', method: 'Egi / zokalama', tip: 'Gece iskele ışıklarının sınırında avlanır.' },
  // ——— Tatlı su (göl, baraj, dere). Asgari boy ve av yasağı bölgeye göre değişir: il tarım müdürlüğünün tebliğine bakın ———
  { name: 'Sazan', emoji: '🐟', minSize: 40, fresh: true, season: 'Yaz – sonbahar (15 Mart – 15 Haziran av yasağı, ile göre değişir)',
    where: 'Göl ve baraj kıyıları, sazlık kenarları, sığ ılık koylar', bait: 'Mısır, hamur, boilie, solucan',
    method: 'Dip takımı (method feeder), şamandıra', tip: 'Yemleme yapıp sabırla bekleyin; sabah erken ve akşamüstü kıyıya yaklaşır.' },
  { name: 'Kızılkanat', emoji: '🐟', minSize: null, fresh: true, season: 'Yaz sonu ve sonbahar (15 Mart – 15 Haziran av yasağı, ile göre değişir)',
    where: 'Göl kıyısı, sazlık, iskele altı', bait: 'Kurtçuk, ekmek, mısır, hamur',
    method: 'İnce şamandıra, küçük iğne', tip: 'Sürü halinde dolaşır; az ama sık yemleme yapın.' },
  { name: 'Tatlısu kefali', emoji: '🐟', minSize: 20, fresh: true, season: 'İlkbahar – sonbahar (göllerde 15 Mart – 15 Haziran av yasağı, akarsuda yok)',
    where: 'Dere ve nehirler, akıntı kenarları, köprü altları', bait: 'Ekmek, hamur, kiraz/dut, çekirge',
    method: 'Şamandıra, hafif spin', tip: 'Ürkek balıktır; gölgede durun, suya yaklaşırken ses çıkarmayın.' },
  { name: 'Turna', emoji: '🐟', minSize: 40, fresh: true, season: 'Sonbahar en verimli (15 Aralık – 31 Mart av yasağı)',
    where: 'Sazlık ve su bitkisi kenarları, göl koyları', bait: 'Kaşık, rapala, silikon',
    method: 'Spin (çelik ya da kalın uç teli şart)', tip: 'Dişleri misinayı keser, uç teli kullanın. Ağızdan iğneyi pense ile çıkarın.' },
  { name: 'Sudak', emoji: '🐟', minSize: 26, fresh: true, season: 'Sonbahar – kış, alacakaranlık (15 Mart – 30 Nisan av yasağı)',
    where: 'Baraj ve büyük göllerde derin taşlık, düşen kıyılar', bait: 'Silikon (jig), rapala, ölü balık',
    method: 'Spin, dipten sektirme', tip: 'Bulanık suda ve gün batımından sonra aktifleşir.' },
  { name: 'Alabalık', emoji: '🐟', minSize: 25, fresh: true, season: 'İlkbahar (doğal alabalıkta Ekim – Şubat av yasağı)',
    where: 'Soğuk ve temiz dereler, baraj gölü girişleri', bait: 'Kaşık, küçük rapala, yapay sinek (derede doğal yem yasak)',
    method: 'Hafif spin, sinek takımı', tip: 'Akıntıya karşı atıp yemi akıntıyla getirin; su ısınınca derine iner.' },
  { name: 'Yayın', emoji: '🐟', minSize: 90, fresh: true, season: 'Yaz geceleri (15 Mart – 15 Haziran av yasağı, ile göre değişir)',
    where: 'Derin göl ve baraj, nehir çukurları', bait: 'Solucan demeti, ölü balık parçası, tavuk ciğeri',
    method: 'Kalın dip takımı', tip: 'Gece avlanır; sağlam takım kullanın, ilk çekişi sert yapar.' },
  { name: 'Diğer', emoji: '🐠', minSize: null, season: '', where: '', bait: '', method: '', tip: '' },
];

export const BAITS = ['Karides', 'Midye', 'Kum kurdu', 'Boru kurdu', 'Hamur', 'Ekmek', 'Tavuk', 'Sardalya parçası',
  'Canlı yem', 'Çapari', 'Silikon', 'Rapala', 'Kaşık', 'Yaprak zoka', 'Egi (kalamar zokası)'];

export const METHODS = ['Çapari', 'LRF', 'Spin', 'Dip takımı', 'Şamandıra', 'Surf', 'Sırtı', 'Zokalama'];

export const CHECKLIST = ['Kamış ve makine', 'Yedek misina / lider', 'İğne, kurşun, fırdöndü', 'Çapari', 'Yem',
  'Kafa lambası + yedek pil', 'Kepçe', 'Kova / soğutucu', 'Pense ve makas', 'Bez / havlu',
  'Mont / yağmurluk', 'Su ve yiyecek', 'Telefon şarj (powerbank)', 'Ölçü metresi', 'Çöp poşeti'];

export function findSpecies(name) {
  if (!name) return null;
  const n = name.trim().toLocaleLowerCase('tr');
  return SPECIES.find(s => s.name.toLocaleLowerCase('tr') === n) || null;
}
