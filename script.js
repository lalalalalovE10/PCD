(() => {
  "use strict";

  const METHOD_INFO = {
    grayscale: {
      name: "RGB to Grayscale",
      purpose: "Mengubah citra berwarna tiga kanal (Red, Green, Blue) menjadi citra derajat keabuan satu nilai intensitas untuk menyederhanakan analisis dan prapemrosesan.",
      theory: "Mata manusia paling peka terhadap cahaya hijau, cukup peka terhadap merah, dan paling kurang peka terhadap biru. Karena itu, konversi grayscale yang akurat secara perseptual menggunakan bobot luminansi standar ITU-R BT.601, bukan sekadar rata-rata sederhana.",
      formula: "Y = round(0.299 × R + 0.587 × G + 0.114 × B)\nR' = G' = B' = Y,   A' = A",
      steps: [
        "Baca nilai kanal merah (R), hijau (G), biru (B), dan transparansi (A) pada setiap piksel.",
        "Hitung nilai luminansi Y dengan bobot 0.299, 0.587, dan 0.114 lalu bulatkan ke bilangan bulat 0–255.",
        "Isi ketiga kanal warna hasil (R', G', B') dengan nilai Y yang sama.",
        "Pertahankan nilai kanal alpha (A) agar transparansi gambar tidak berubah."
      ],
      example: "Prapemrosesan wajib sebelum deteksi tepi Sobel, histogram equalization, segmentasi threshold, maupun OCR (pengenalan karakter optik).",
      impact: "Piksel yang semula berwarna hijau terang akan tampak lebih terang dibanding piksel biru dengan nilai angka yang sama. Karena R'=G'=B', citra tidak lagi membawa informasi krominansi (hue/saturasi) dan berubah menjadi hitam-putih keabuan."
    },
    binary: {
      name: "Grayscale to Binary (Thresholding)",
      purpose: "Memisahkan objek latar depan (foreground) dari latar belakang (background) menjadi citra biner yang hanya memiliki dua nilai intensitas: hitam (0) dan putih (255).",
      theory: "Thresholding global membandingkan intensitas grayscale setiap piksel terhadap satu nilai ambang (T). Piksel yang sama atau lebih terang dari T dipetakan ke putih, sedangkan piksel di bawah T dipetakan ke hitam.",
      formula: "Y = round(0.299R + 0.587G + 0.114B)\nOutput = 255, jika Y ≥ T\nOutput = 0,   jika Y < T   (T ∈ [0, 255])",
      steps: [
        "Konversikan setiap piksel citra sumber menjadi nilai luminansi grayscale Y.",
        "Bandingkan nilai Y dengan nilai ambang (threshold T) yang dipilih melalui slider.",
        "Jika Y ≥ T, tetapkan R'=G'=B'=255 (putih); jika Y < T, tetapkan R'=G'=B'=0 (hitam).",
        "Pertahankan kanal alpha dan perbarui penanda garis T pada grafik histogram."
      ],
      example: "Digitalisasi dokumen hasil scan, segmentasi teks dari kertas, pemisahan siluet objek untuk penghitungan jumlah benda, atau pembacaan kode QR.",
      impact: "Menurunkan kedalaman tonal drastis dari 256 tingkat menjadi hanya 2 tingkat (0 dan 255). Jika T dinaikkan, semakin banyak piksel menjadi hitam; jika T diturunkan, area putih membesar. Histogram akan menumpuk menjadi dua batang ekstrem di ujung 0 dan 255."
    },
    cmyk: {
      name: "RGB to CMYK",
      purpose: "Mengonversi representasi warna aditif layar (RGB) menjadi model warna subtraktif percetakan (Cyan, Magenta, Yellow, Key/Black) serta menganalisis dominasi tiap tinta.",
      theory: "RGB membentuk warna dengan menambah cahaya, sedangkan CMYK membentuk warna dengan menyerap cahaya melalui tinta pada kertas putih. Komponen K (Key/Black) diekstrak dari nilai intensitas tergelap agar tinta hitam tercetak lebih hemat dan tajam. Apabila K = 1 (hitam murni), nilai C, M, dan Y diset 0 untuk menghindari pembagian dengan nol.",
      formula: "R' = R/255,  G' = G/255,  B' = B/255\nK  = 1 − max(R', G', B')\nJika K = 1:  C = M = Y = 0\nJika K < 1:  C = (1 − R' − K) / (1 − K)\n             M = (1 − G' − K) / (1 − K)\n             Y = (1 − B' − K) / (1 − K)",
      steps: [
        "Normalisasi kanal R, G, B dari rentang 0–255 ke rentang 0.0–1.0.",
        "Hitung nilai K sebagai 1 dikurangi nilai maksimum dari (R', G', B').",
        "Hitung kanal C, M, dan Y menggunakan rumus normalisasi terhadap (1 − K), dengan penanganan khusus saat K = 1.",
        "Hitung rata-rata persentase C, M, Y, K dari seluruh piksel untuk panel analisis.",
        "Untuk preview kanal pada Canvas (RGB), petakan kembali setiap kanal tinta ke ruang RGB agar dapat dilihat di layar."
      ],
      example: "Persiapan desain grafis sebelum cetak offset (pra-cetak), analisis distribusi tinta pada gambar kemasan, dan studi pemisahan kanal warna.",
      impact: "Piksel putih murni menghasilkan C=M=Y=K=0% (tanpa tinta), sedangkan hitam murni menghasilkan K=100%. Preview kanal C/M/Y/K memperlihatkan area mana yang paling banyak memerlukan masing-masing tinta, sementara catatan teknis menegaskan bahwa tampilan Canvas tetap berbasis RGB."
    },
    brightness: {
      name: "Brightness Adjustment",
      purpose: "Menggeser tingkat kecerahan keseluruhan citra menjadi lebih terang atau lebih gelap tanpa mengubah selisih relatif di antara piksel yang tidak terpotong.",
      theory: "Penyesuaian brightness adalah operasi titik (point operation) linier berupa penjumlahan konstanta offset (b) ke setiap kanal warna. Karena byte warna hanya valid pada rentang 0–255, hasil yang melewati batas wajib dijepit (clamping).",
      formula: "Output(c) = clamp(Input(c) + b, 0, 255)\nc ∈ {R, G, B},   b ∈ [-100, +100]",
      steps: [
        "Baca nilai offset brightness (b) dari slider pengguna.",
        "Tambahkan b ke masing-masing kanal R, G, dan B pada setiap piksel.",
        "Batasi hasil menggunakan fungsi clamp ke rentang 0–255 agar tidak terjadi overflow.",
        "Pertahankan nilai alpha dan gambar ulang histogram untuk melihat pergeseran distribusi."
      ],
      example: "Memperbaiki foto yang terlalu gelap (underexposed) agar detail bayangan lebih mudah diamati, atau meredupkan foto yang sedikit terlalu silau.",
      impact: "Seluruh grafik histogram bergeser ke kanan saat b positif (rata-rata intensitas naik) atau ke kiri saat b negatif (rata-rata turun). Nilai b yang terlalu ekstrem memotong piksel ke 0 atau 255 sehingga detail di area gelap/terang hilang (clipping)."
    },
    contrast: {
      name: "Contrast Adjustment",
      purpose: "Memperbesar atau memperkecil perbedaan intensitas antara piksel terang dan gelap sehingga objek terlihat lebih tegas atau lebih lembut.",
      theory: "Penyesuaian kontras menggunakan faktor skala (F) yang dihitung dari parameter kontras C. Setiap kanal digeser relatif terhadap titik tengah 128, dikalikan F, lalu dikembalikan ke sekitar 128 dan dijepit pada rentang 0–255.",
      formula: "F = (259 × (C + 255)) / (255 × (259 − C))\nOutput(c) = clamp(round(F × (Input(c) − 128) + 128), 0, 255)\nC ∈ [-100, +100]",
      steps: [
        "Hitung faktor skala kontras F berdasarkan nilai C dari slider (saat C = 0, nilai F = 1).",
        "Kurangi setiap nilai kanal R, G, B dengan titik tengah 128.",
        "Kalikan selisih tersebut dengan F lalu tambahkan kembali 128.",
        "Bulatkan dan lakukan clamping ke rentang 0–255 agar tidak muncul warna rusak."
      ],
      example: "Meningkatkan ketegasan foto berkabut, memperjelas perbedaan teks dan kertas pada dokumen pudar, atau menyeimbangkan kontras citra medis.",
      impact: "Saat C positif (F > 1), piksel di atas 128 didorong mendekati 255 dan piksel di bawah 128 didorong mendekati 0 — histogram melebar dan standar deviasi naik. Saat C negatif (F < 1), histogram menyempit menuju tengah 128 sehingga gambar tampak kelabu/rata."
    },
    histeq: {
      name: "Histogram Equalization",
      purpose: "Meningkatkan kontras global citra grayscale secara otomatis dengan meratakan distribusi intensitas piksel agar memanfaatkan seluruh rentang 0–255.",
      theory: "Histogram equalization memanfaatkan Cumulative Distribution Function (CDF) sebagai fungsi pemetaan intensitas. Tingkat keabuan yang semula padat (banyak piksel) akan direntangkan jaraknya, sedangkan tingkat yang jarang akan dirapatkan, sehingga kontras efektif meningkat drastis pada citra ber-kontras sempit.",
      formula: "h(i) = jumlah piksel berintensitas i\nCDF(i) = Σ h(k)  untuk k = 0 s.d. i\nLUT(i) = round(((CDF(i) − CDF_min) / (N − CDF_min)) × 255)\n(N = total piksel; jika N = CDF_min, LUT(i) = i)",
      steps: [
        "Konversikan seluruh piksel ke grayscale luminansi Y.",
        "Hitung histogram intensitas h(0..255) dari seluruh piksel.",
        "Hitung CDF secara kumulatif dan temukan CDF_min (nilai kumulatif bukan-nol pertama).",
        "Bangun tabel pemetaan intensitas (Lookup Table / LUT) menggunakan rumus normalisasi CDF.",
        "Terapkan LUT ke seluruh piksel citra dan perbarui histogram perbandingan."
      ],
      example: "Peningkatan citra rontgen (X-ray), foto bawah air, citra satelit berkabut, atau gambar malam yang seluruh pikselnya menumpuk di rentang gelap.",
      impact: "Histogram yang sebelumnya sempit dan mengumpul di satu area akan menyebar mengisi rentang 0–255 secara lebih merata (tampak dengan jarak antar batang yang bervariasi). Detail tersembunyi pada area bayangan maupun sorotan langsung muncul lebih kontras."
    },
    median: {
      name: "Median Filter (3×3)",
      purpose: "Mengurangi noise impulsif (terutama salt-and-pepper berupa titik hitam/putih ekstrem) sambil mempertahankan ketajaman tepi objek lebih baik dibanding filter rata-rata.",
      theory: "Median filter adalah filter spasial non-linier. Untuk setiap piksel, seluruh 9 nilai intensitas dalam jendela ketetanggaan 3×3 diurutkan, lalu nilai tengah (indeks ke-4 / median) dipilih sebagai piksel keluaran. Pada batas tepi gambar, aplikasi ini menggunakan strategi replicate/clamp-to-edge agar tepi tetap konsisten.",
      formula: "Output(x, y) = median{ I(x+i, y+j) | i, j ∈ {-1, 0, 1} }\nBatas tepi: x' = clamp(x+i, 0, W−1), y' = clamp(y+j, 0, H−1)",
      steps: [
        "Pilih mode kanal: RGB (memfilter kanal R, G, dan B secara independen) atau Grayscale.",
        "Untuk setiap piksel (x, y), kumpulkan 9 nilai piksel tetangga dalam jendela 3×3 (piksel di luar batas dijepit ke piksel tepi terdekat).",
        "Urutkan ke-9 nilai tersebut menggunakan insertion sort pada buffer statis bebas alokasi heap.",
        "Ambil nilai median (urutan ke-5 dari 9 nilai terurut) sebagai intensitas piksel baru.",
        "Pertahankan nilai alpha dari piksel pusat."
      ],
      example: "Membersihkan noise bintik hitam-putih pada citra transmisi radio, hasil pemindaian lama, maupun foto kondisi cahaya sangat rendah.",
      impact: "Piksel noise ekstrem (misalnya 0 atau 255 di tengah area bernilai 120) langsung disingkirkan ke ujung urutan sehingga tidak memengaruhi nilai median. Berbeda dari blur rata-rata, transisi tepi objek tetap tajam karena tidak merata-ratakan dua sisi tepi."
    },
    sharpen: {
      name: "Sharpening (Konvolusi 3×3)",
      purpose: "Menajamkan tepi dan detail halus pada citra dengan meningkatkan perbedaan intensitas antara piksel pusat dan tetangga terdekatnya.",
      theory: "Konvolusi sharpening menggunakan kernel high-pass ditambah citra asli (jumlah bobot kernel = 0 − 1 − 0 − 1 + 5 − 1 − 0 − 1 − 0 = 1, sehingga kecerahan global tetap terjaga). Piksel pusat dikuatkan 5 kali lalu dikurangi nilai 4 tetangga ortogonal (atas, bawah, kiri, kanan).",
      formula: "Out(x, y) = clamp(5·I(x,y) − I(x,y−1) − I(x,y+1) − I(x−1,y) − I(x+1,y), 0, 255)\nBatas tepi: replicate / clamp-to-edge",
      kernels: [
        { label: "Kernel Sharpening 3×3", values: [0, -1, 0, -1, 5, -1, 0, -1, 0], highlightCenter: true }
      ],
      steps: [
        "Siapkan kernel konvolusi 3×3 dengan bobot pusat 5 dan empat tetangga ortogonal -1.",
        "Untuk setiap piksel (x, y) dan setiap kanal R, G, B, ambil nilai piksel pusat serta tetangga atas, bawah, kiri, dan kanan (menggunakan clamp di batas citra).",
        "Hitung jumlah perkalian bobot kernel dengan nilai piksel.",
        "Batasi hasil akhir dengan clamp ke rentang 0–255 dan pertahankan nilai alpha."
      ],
      example: "Menegaskan tekstur foto yang sedikit lembut (soft focus), memperjelas garis teks atau detail arsitektur sebelum presentasi.",
      impact: "Pada area warna datar (piksel pusat ≈ tetangga), hasil konvolusi mendekati nilai asli sehingga warna rata tidak berubah. Pada area tepi (perbedaan besar antara pusat dan tetangga), selisih intensitas diperbesar sehingga batas objek tampak jauh lebih tajam — namun noise halus juga ikut menguat."
    },
    histogram: {
      name: "Grayscale Histogram",
      purpose: "Menampilkan distribusi frekuensi intensitas piksel dari nilai paling gelap (0) hingga paling terang (255) sebagai alat diagnosis kualitas citra secara kuantitatif.",
      theory: "Histogram citra adalah fungsi diskrit h(i) = n_i, di mana n_i menyatakan jumlah piksel yang memiliki intensitas grayscale i. Bentuk histogram langsung menggambarkan eksposur (gelap/terang) dan rentang dinamis (kontras sempit/lebar) sebuah citra.",
      formula: "h(i) = |{ (x, y) | Y(x, y) = i }|,   i ∈ {0, 1, …, 255}\nY(x, y) = round(0.299R + 0.587G + 0.114B)",
      steps: [
        "Siapkan array pencacah berukuran 256 elemen yang diinisialisasi dengan nilai 0.",
        "Iterasi seluruh piksel pada citra dan hitung nilai luminansi grayscale Y.",
        "Tambahkan pencacah h[Y] sebanyak 1 untuk setiap piksel.",
        "Tentukan nilai modus (intensitas dengan frekuensi tertinggi) untuk menskalakan sumbu vertikal.",
        "Gambar grafik batang pada HTML5 Canvas lengkap dengan label sumbu horizontal (0–255) dan vertikal (jumlah piksel)."
      ],
      example: "Mengevaluasi apakah foto underexposed/overexposed, memilih nilai threshold optimal untuk binerisasi, dan membuktikan keberhasilan histogram equalization.",
      impact: "Metode ini bersifat analitis dan tidak mengubah piksel citra. Tinggi batang menunjukkan seberapa dominan suatu tingkat keabuan; Anda dapat berpindah antara tab Hasil, Asli, dan Bandingkan untuk melihat perubahan distribusi secara objektif."
    },
    statistics: {
      name: "Image Statistics",
      purpose: "Menyajikan ringkasan statistik aktual dari data piksel untuk mendeskripsikan ukuran, kecerahan rata-rata, rentang dinamis, sebaran tonal, dan tipe warna citra.",
      theory: "Rata-rata (mean) mencerminkan tingkat kecerahan global, nilai min dan maks menunjukkan rentang dinamis aktual, sedangkan standar deviasi (σ) mengukur seberapa jauh intensitas piksel menyebar dari rata-rata (indikator kuantitatif kontras). Pemeriksaan kanal R=G=B pada seluruh piksel menentukan apakah citra benar-benar grayscale.",
      formula: "N = W × H\nμ = (1 / N) · Σ Y_k\nσ = sqrt( (1 / N) · Σ (Y_k − μ)² )\nGrayscale = benar jika ∀k: R_k = G_k = B_k",
      steps: [
        "Baca dimensi lebar (W) dan tinggi (H) untuk menghitung jumlah total piksel N = W × H.",
        "Hitung nilai Y untuk setiap piksel sambil mencari nilai minimum, maksimum, dan akumulasi jumlah Y.",
        "Periksa apakah seluruh piksel memenuhi kondisi R = G = B untuk deteksi status grayscale.",
        "Hitung rata-rata (μ) lalu lakukan pass kedua untuk menghitung standar deviasi (σ)."
      ],
      example: "Membandingkan statistik sebelum dan sesudah Histogram Equalization atau Contrast Adjustment saat penyusunan laporan dan presentasi UAS PCD.",
      impact: "Tidak memodifikasi piksel citra. Saat metode pemrosesan lain diterapkan, angka statistik diperbarui otomatis lengkap dengan selisih (delta) rata-rata grayscale terhadap citra asli."
    },
    sobel: {
      name: "Sobel Edge Detection",
      purpose: "Mendeteksi batas atau tepi objek (edge) dengan menghitung besar perubahan intensitas (gradien) ke arah horizontal dan vertikal.",
      theory: "Operator Sobel menggunakan dua kernel konvolusi 3×3: Gx untuk menangkap tepi vertikal (perubahan kiri–kanan) dan Gy untuk menangkap tepi horizontal (perubahan atas–bawah). Bobot 2 di tengah memberi efek penghalusan ringan sehingga lebih tahan terhadap noise dibanding operator gradien dasar.",
      formula: "Gx = konvolusi(Y, Kx),   Gy = konvolusi(Y, Ky)\nG  = sqrt(Gx² + Gy²)\nMode Clamp: Output = clamp(round(G), 0, 255)\nMode Normalisasi: Output = round((G / G_max) × 255)",
      kernels: [
        { label: "Kernel Gx (Tepi Vertikal)", values: [-1, 0, 1, -2, 0, 2, -1, 0, 1], highlightCenter: false },
        { label: "Kernel Gy (Tepi Horizontal)", values: [-1, -2, -1, 0, 0, 0, 1, 2, 1], highlightCenter: false }
      ],
      steps: [
        "Konversikan citra sumber menjadi grayscale luminansi Y.",
        "Untuk setiap piksel, hitung gradien horizontal Gx dan vertikal Gy menggunakan kernel 3×3 (batas tepi menggunakan replicate/clamp).",
        "Hitung magnitudo gradien G = √(Gx² + Gy²).",
        "Petakan G ke rentang 0–255 sesuai mode pilihan (Clamp 0–255 atau Normalisasi terhadap G_max).",
        "Simpan nilai tersebut ke kanal R', G', B' sambil mempertahankan kanal alpha."
      ],
      example: "Ekstraksi garis kontur bangunan, deteksi tepi pelat nomor kendaraan, segmentasi objek industri, dan pengenalan bentuk dalam computer vision.",
      impact: "Area homogen (tidak ada perubahan warna) menghasilkan G ≈ 0 sehingga tampak hitam. Area dengan perubahan intensitas tajam seperti batas objek menghasilkan G besar sehingga tampak sebagai garis terang putih/abu-abu."
    },
    negative: {
      name: "Negative Image",
      purpose: "Membalik setiap nilai intensitas piksel sehingga area gelap menjadi terang dan area terang menjadi gelap, menyerupai film negatif fotografi.",
      theory: "Transformasi negatif adalah fungsi inversi linier pada domain intensitas 8-bit (L = 256). Warna setiap kanal dicerminkan terhadap titik tengah rentang 0–255 sehingga menghasilkan warna komplementer.",
      formula: "Output(c) = 255 − Input(c)\nc ∈ {R, G, B},   A' = A",
      steps: [
        "Iterasi setiap piksel dalam data citra sumber.",
        "Hitung 255 − R, 255 − G, dan 255 − B.",
        "Simpan hasil kembali pada kanal R', G', dan B'.",
        "Pertahankan nilai transparansi alpha (A)."
      ],
      example: "Meningkatkan keterbacaan detail halus berwarna putih/abu terang di dalam latar belakang gelap pada citra medis (mamogram, rontgen) atau astronomi.",
      impact: "Piksel hitam (0) berubah menjadi putih (255), putih (255) menjadi hitam (0), merah murni (255,0,0) menjadi cyan (0,255,255). Secara visual histogram hasil merupakan pencerminan horizontal sempurna dari histogram sumber."
    }
  };

  const VALID_EXTENSIONS = [".jpg", ".jpeg", ".png"];
  const VALID_MIMES = ["image/jpeg", "image/jpg", "image/png"];
  const LARGE_PIXEL_THRESHOLD = 250_000;

  const AppState = {
    hasImage: false,
    fileName: "",
    fileSizeBytes: 0,
    width: 0,
    height: 0,

    originalImageData: null,
    originalStats: null,
    originalHistogram: null,
    processedImageData: null,
    processedStats: null,
    processedHistogram: null,
    chainBaseImageData: null,
    pipelineMode: "original", 
    chainHistory: [],
    activeMethod: null,
    activeLabel: "Asli",
    downloadSlug: "original",
    theoryMethod: "grayscale",
    histogramSource: "processed", 

    params: {
      threshold: 128,
      brightness: 0,
      contrast: 0,
      cmykChannel: "composite", 
      medianMode: "rgb", 
      sobelMode: "clamp" 
    },

    lastExecMs: null,
    isProcessing: false,
    rafId: null
  };

  const DOM = {};

  function cacheDOM() {
    DOM.navStatusDot = document.getElementById("nav-status-dot");
    DOM.navStatusText = document.getElementById("nav-status-text");
    DOM.btnResetWorkspace = document.getElementById("btn-reset-workspace");
    DOM.btnDownloadResult = document.getElementById("btn-download-result");

    DOM.dropzone = document.getElementById("upload-dropzone");
    DOM.fileInput = document.getElementById("file-input");
    DOM.btnBrowse = document.getElementById("btn-browse-image");
    DOM.btnLoadSample = document.getElementById("btn-load-sample");
    DOM.btnChangeImage = document.getElementById("btn-change-image");
    DOM.uploadError = document.getElementById("upload-error");
    DOM.uploadErrorText = document.getElementById("upload-error-text");
    DOM.btnDismissError = document.getElementById("btn-dismiss-error");

    DOM.fileMetaBar = document.getElementById("file-meta-bar");
    DOM.metaFilename = document.getElementById("meta-filename");
    DOM.metaDimensions = document.getElementById("meta-dimensions");
    DOM.metaFilesize = document.getElementById("meta-filesize");
    DOM.metaStatus = document.getElementById("meta-status");

    DOM.workspaceActiveMethod = document.getElementById("workspace-active-method");
    DOM.workspaceDimensions = document.getElementById("workspace-dimensions");
    DOM.btnResetResult = document.getElementById("btn-reset-result");
    DOM.originalEmpty = document.getElementById("original-empty");
    DOM.processedEmpty = document.getElementById("processed-empty");
    DOM.canvasOriginal = document.getElementById("canvas-original");
    DOM.canvasProcessed = document.getElementById("canvas-processed");
    DOM.processedBadge = document.getElementById("processed-badge");
    DOM.processingOverlay = document.getElementById("processing-overlay");
    DOM.processingOverlayText = document.getElementById("processing-overlay-text");

    DOM.inspectorHint = document.getElementById("inspector-hint");
    DOM.inspectorReadout = document.getElementById("inspector-readout");
    DOM.inspSource = document.getElementById("insp-source");
    DOM.inspXY = document.getElementById("insp-xy");
    DOM.inspSwatch = document.getElementById("insp-swatch");
    DOM.inspRGBA = document.getElementById("insp-rgba");
    DOM.inspY = document.getElementById("insp-y");
    DOM.inspCMYK = document.getElementById("insp-cmyk");

    DOM.cmykPanel = document.getElementById("cmyk-panel");
    DOM.cmykValC = document.getElementById("cmyk-val-c");
    DOM.cmykValM = document.getElementById("cmyk-val-m");
    DOM.cmykValY = document.getElementById("cmyk-val-y");
    DOM.cmykValK = document.getElementById("cmyk-val-k");
    DOM.cmykBarC = document.getElementById("cmyk-bar-c");
    DOM.cmykBarM = document.getElementById("cmyk-bar-m");
    DOM.cmykBarY = document.getElementById("cmyk-bar-y");
    DOM.cmykBarK = document.getElementById("cmyk-bar-k");

    DOM.histogramSection = document.getElementById("histogram-section");
    DOM.canvasHistogram = document.getElementById("canvas-histogram");
    DOM.histogramTooltip = document.getElementById("histogram-tooltip");
    DOM.histogramSubtitle = document.getElementById("histogram-subtitle");
    DOM.histogramPeak = document.getElementById("histogram-peak");
    DOM.legendProcessed = document.getElementById("legend-processed");
    DOM.legendOriginal = document.getElementById("legend-original");
    DOM.legendThreshold = document.getElementById("legend-threshold");
    DOM.legendThreshVal = document.getElementById("legend-thresh-val");

    DOM.statsSection = document.getElementById("statistics-section");
    DOM.statColorMode = document.getElementById("stat-color-mode");
    DOM.statDimensions = document.getElementById("stat-dimensions");
    DOM.statTotalPixels = document.getElementById("stat-total-pixels");
    DOM.statMean = document.getElementById("stat-mean");
    DOM.statMeanDelta = document.getElementById("stat-mean-delta");
    DOM.statMinMax = document.getElementById("stat-minmax");
    DOM.statStdDev = document.getElementById("stat-stddev");
    DOM.statIsGrayscale = document.getElementById("stat-is-grayscale");
    DOM.statExecTime = document.getElementById("stat-exec-time");

    DOM.theoryPanel = document.getElementById("method-info-panel");
    DOM.theoryHeading = document.getElementById("theory-heading");
    DOM.theorySelect = document.getElementById("theory-select");
    DOM.theoryBody = document.getElementById("theory-body");

    DOM.pipelineHint = document.getElementById("pipeline-hint");
    DOM.chainHistory = document.getElementById("chain-history");

    DOM.sliderThreshold = document.getElementById("slider-threshold");
    DOM.valThreshold = document.getElementById("val-threshold");
    DOM.sliderBrightness = document.getElementById("slider-brightness");
    DOM.valBrightness = document.getElementById("val-brightness");
    DOM.sliderContrast = document.getElementById("slider-contrast");
    DOM.valContrast = document.getElementById("val-contrast");

    DOM.toastContainer = document.getElementById("toast-container");
  }

  const PixelUtils = {
    clampByte(value) {
      if (value < 0) return 0;
      if (value > 255) return 255;
      return value | 0;
    },

    clampCoord(value, max) {
      if (value < 0) return 0;
      if (value > max) return max;
      return value;
    },

    toGrayscaleByte(r, g, b) {
      return Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    },

    rgbToCmyk(r, g, b) {
      const rn = r / 255;
      const gn = g / 255;
      const bn = b / 255;
      const k = 1 - Math.max(rn, gn, bn);
      if (k >= 1) {
        return { c: 0, m: 0, y: 0, k: 1 };
      }
      const denom = 1 - k;
      return {
        c: (1 - rn - k) / denom,
        m: (1 - gn - k) / denom,
        y: (1 - bn - k) / denom,
        k
      };
    },

    cloneImageData(imageData) {
      return new ImageData(
        new Uint8ClampedArray(imageData.data),
        imageData.width,
        imageData.height
      );
    },

    extractGrayscaleBuffer(imageData) {
      const { data, width, height } = imageData;
      const count = width * height;
      const gray = new Uint8Array(count);
      for (let p = 0, i = 0; p < count; p++, i += 4) {
        gray[p] = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
      }
      return gray;
    },

    median9(a0, a1, a2, a3, a4, a5, a6, a7, a8) {
      MEDIAN_BUF[0] = a0; MEDIAN_BUF[1] = a1; MEDIAN_BUF[2] = a2;
      MEDIAN_BUF[3] = a3; MEDIAN_BUF[4] = a4; MEDIAN_BUF[5] = a5;
      MEDIAN_BUF[6] = a6; MEDIAN_BUF[7] = a7; MEDIAN_BUF[8] = a8;
      for (let i = 1; i < 9; i++) {
        const key = MEDIAN_BUF[i];
        let j = i - 1;
        while (j >= 0 && MEDIAN_BUF[j] > key) {
          MEDIAN_BUF[j + 1] = MEDIAN_BUF[j];
          j--;
        }
        MEDIAN_BUF[j + 1] = key;
      }
      return MEDIAN_BUF[4];
    },

    formatBytes(bytes) {
      if (bytes === 0) return "0 B";
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    },

    formatNumber(num) {
      return Number(num).toLocaleString("id-ID");
    }
  };

  const MEDIAN_BUF = new Uint8Array(9);
  const ImageProcessors = {
    // 1. RGB to Grayscale
    grayscale(src) {
      const dst = PixelUtils.cloneImageData(src);
      const d = dst.data;
      for (let i = 0; i < d.length; i += 4) {
        const y = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
        d[i] = y;
        d[i + 1] = y;
        d[i + 2] = y;
      }
      return dst;
    },

    binary(src, threshold) {
      const dst = PixelUtils.cloneImageData(src);
      const d = dst.data;
      const t = PixelUtils.clampByte(threshold);
      for (let i = 0; i < d.length; i += 4) {
        const y = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
        const out = y >= t ? 255 : 0;
        d[i] = out;
        d[i + 1] = out;
        d[i + 2] = out;
      }
      return dst;
    },

    cmyk(src, channel = "composite") {
      const dst = PixelUtils.cloneImageData(src);
      const d = dst.data;
      for (let i = 0; i < d.length; i += 4) {
        const { c, m, y, k } = PixelUtils.rgbToCmyk(d[i], d[i + 1], d[i + 2]);
        let rOut, gOut, bOut;

        switch (channel) {
          case "c":
            rOut = Math.round((1 - c) * 255);
            gOut = 255;
            bOut = 255;
            break;
          case "m":
            rOut = 255;
            gOut = Math.round((1 - m) * 255);
            bOut = 255;
            break;
          case "y":
            rOut = 255;
            gOut = 255;
            bOut = Math.round((1 - y) * 255);
            break;
          case "k": {
            const v = Math.round((1 - k) * 255);
            rOut = v;
            gOut = v;
            bOut = v;
            break;
          }
          default:
            rOut = Math.round(255 * (1 - c) * (1 - k));
            gOut = Math.round(255 * (1 - m) * (1 - k));
            bOut = Math.round(255 * (1 - y) * (1 - k));
            break;
        }

        d[i] = rOut;
        d[i + 1] = gOut;
        d[i + 2] = bOut;
      }
      return dst;
    },

    brightness(src, amount) {
      const dst = PixelUtils.cloneImageData(src);
      const d = dst.data;
      const offset = Number(amount) || 0;
      for (let i = 0; i < d.length; i += 4) {
        d[i] = PixelUtils.clampByte(d[i] + offset);
        d[i + 1] = PixelUtils.clampByte(d[i + 1] + offset);
        d[i + 2] = PixelUtils.clampByte(d[i + 2] + offset);
      }
      return dst;
    },

    contrast(src, amount) {
      const dst = PixelUtils.cloneImageData(src);
      const d = dst.data;
      const c = Number(amount) || 0;
      const factor = (259 * (c + 255)) / (255 * (259 - c));
      for (let i = 0; i < d.length; i += 4) {
        d[i] = PixelUtils.clampByte(Math.round(factor * (d[i] - 128) + 128));
        d[i + 1] = PixelUtils.clampByte(Math.round(factor * (d[i + 1] - 128) + 128));
        d[i + 2] = PixelUtils.clampByte(Math.round(factor * (d[i + 2] - 128) + 128));
      }
      return dst;
    },

    histeq(src) {
      const { width, height, data } = src;
      const totalPixels = width * height;
      const gray = PixelUtils.extractGrayscaleBuffer(src);

      const hist = new Uint32Array(256);
      for (let p = 0; p < totalPixels; p++) hist[gray[p]]++;

      const cdf = new Uint32Array(256);
      let running = 0;
      let cdfMin = 0;
      for (let i = 0; i < 256; i++) {
        running += hist[i];
        cdf[i] = running;
        if (cdfMin === 0 && running > 0) cdfMin = running;
      }

      const lut = new Uint8Array(256);
      const denom = totalPixels - cdfMin;
      if (denom <= 0) {
        for (let i = 0; i < 256; i++) lut[i] = i;
      } else {
        for (let i = 0; i < 256; i++) {
          lut[i] = PixelUtils.clampByte(Math.round(((cdf[i] - cdfMin) / denom) * 255));
        }
      }

      const dst = new ImageData(width, height);
      const out = dst.data;
      for (let p = 0, i = 0; p < totalPixels; p++, i += 4) {
        const v = lut[gray[p]];
        out[i] = v;
        out[i + 1] = v;
        out[i + 2] = v;
        out[i + 3] = data[i + 3];
      }
      return dst;
    },

    median(src, mode = "rgb") {
      const { width, height, data } = src;
      const maxX = width - 1;
      const maxY = height - 1;
      const dst = new ImageData(width, height);
      const out = dst.data;

      if (mode === "gray") {
        const gray = PixelUtils.extractGrayscaleBuffer(src);
        for (let y = 0; y < height; y++) {
          const y0 = y > 0 ? y - 1 : 0;
          const y2 = y < maxY ? y + 1 : maxY;
          const row0 = y0 * width;
          const row1 = y * width;
          const row2 = y2 * width;

          for (let x = 0; x < width; x++) {
            const x0 = x > 0 ? x - 1 : 0;
            const x2 = x < maxX ? x + 1 : maxX;
            const med = PixelUtils.median9(
              gray[row0 + x0], gray[row0 + x], gray[row0 + x2],
              gray[row1 + x0], gray[row1 + x], gray[row1 + x2],
              gray[row2 + x0], gray[row2 + x], gray[row2 + x2]
            );
            const idx = (row1 + x) * 4;
            out[idx] = med;
            out[idx + 1] = med;
            out[idx + 2] = med;
            out[idx + 3] = data[idx + 3];
          }
        }
        return dst;
      }

      for (let y = 0; y < height; y++) {
        const y0 = y > 0 ? y - 1 : 0;
        const y2 = y < maxY ? y + 1 : maxY;
        const row0 = y0 * width;
        const row1 = y * width;
        const row2 = y2 * width;

        for (let x = 0; x < width; x++) {
          const x0 = x > 0 ? x - 1 : 0;
          const x2 = x < maxX ? x + 1 : maxX;

          const i00 = (row0 + x0) * 4;
          const i01 = (row0 + x) * 4;
          const i02 = (row0 + x2) * 4;
          const i10 = (row1 + x0) * 4;
          const i11 = (row1 + x) * 4;
          const i12 = (row1 + x2) * 4;
          const i20 = (row2 + x0) * 4;
          const i21 = (row2 + x) * 4;
          const i22 = (row2 + x2) * 4;

          out[i11] = PixelUtils.median9(
            data[i00], data[i01], data[i02],
            data[i10], data[i11], data[i12],
            data[i20], data[i21], data[i22]
          );
          out[i11 + 1] = PixelUtils.median9(
            data[i00 + 1], data[i01 + 1], data[i02 + 1],
            data[i10 + 1], data[i11 + 1], data[i12 + 1],
            data[i20 + 1], data[i21 + 1], data[i22 + 1]
          );
          out[i11 + 2] = PixelUtils.median9(
            data[i00 + 2], data[i01 + 2], data[i02 + 2],
            data[i10 + 2], data[i11 + 2], data[i12 + 2],
            data[i20 + 2], data[i21 + 2], data[i22 + 2]
          );
          out[i11 + 3] = data[i11 + 3];
        }
      }
      return dst;
    },

    sharpen(src) {
      const { width, height, data } = src;
      const maxX = width - 1;
      const maxY = height - 1;
      const dst = new ImageData(width, height);
      const out = dst.data;

      for (let y = 0; y < height; y++) {
        const yUp = y > 0 ? y - 1 : 0;
        const yDn = y < maxY ? y + 1 : maxY;
        const rowUp = yUp * width;
        const rowMid = y * width;
        const rowDn = yDn * width;

        for (let x = 0; x < width; x++) {
          const xLt = x > 0 ? x - 1 : 0;
          const xRt = x < maxX ? x + 1 : maxX;

          const cIdx = (rowMid + x) * 4;
          const uIdx = (rowUp + x) * 4;
          const dIdx = (rowDn + x) * 4;
          const lIdx = (rowMid + xLt) * 4;
          const rIdx = (rowMid + xRt) * 4;

          out[cIdx] = PixelUtils.clampByte(
            5 * data[cIdx] - data[uIdx] - data[dIdx] - data[lIdx] - data[rIdx]
          );
          out[cIdx + 1] = PixelUtils.clampByte(
            5 * data[cIdx + 1] - data[uIdx + 1] - data[dIdx + 1] - data[lIdx + 1] - data[rIdx + 1]
          );
          out[cIdx + 2] = PixelUtils.clampByte(
            5 * data[cIdx + 2] - data[uIdx + 2] - data[dIdx + 2] - data[lIdx + 2] - data[rIdx + 2]
          );
          out[cIdx + 3] = data[cIdx + 3];
        }
      }
      return dst;
    },

    sobel(src, mode = "clamp") {
      const { width, height, data } = src;
      const totalPixels = width * height;
      const maxX = width - 1;
      const maxY = height - 1;
      const gray = PixelUtils.extractGrayscaleBuffer(src);
      const magnitudes = new Float32Array(totalPixels);
      let gMax = 0;

      for (let y = 0; y < height; y++) {
        const y0 = y > 0 ? y - 1 : 0;
        const y2 = y < maxY ? y + 1 : maxY;
        const row0 = y0 * width;
        const row1 = y * width;
        const row2 = y2 * width;

        for (let x = 0; x < width; x++) {
          const x0 = x > 0 ? x - 1 : 0;
          const x2 = x < maxX ? x + 1 : maxX;

          const p00 = gray[row0 + x0];
          const p01 = gray[row0 + x];
          const p02 = gray[row0 + x2];
          const p10 = gray[row1 + x0];
          const p12 = gray[row1 + x2];
          const p20 = gray[row2 + x0];
          const p21 = gray[row2 + x];
          const p22 = gray[row2 + x2];

          const gx = -p00 + p02 - 2 * p10 + 2 * p12 - p20 + p22;
          const gy = -p00 - 2 * p01 - p02 + p20 + 2 * p21 + p22;
          const g = Math.sqrt(gx * gx + gy * gy);

          magnitudes[row1 + x] = g;
          if (g > gMax) gMax = g;
        }
      }

      const dst = new ImageData(width, height);
      const out = dst.data;
      const scale = mode === "normalize" && gMax > 0 ? 255 / gMax : 1;

      for (let p = 0, i = 0; p < totalPixels; p++, i += 4) {
        const val = PixelUtils.clampByte(Math.round(magnitudes[p] * scale));
        out[i] = val;
        out[i + 1] = val;
        out[i + 2] = val;
        out[i + 3] = data[i + 3];
      }
      return dst;
    },

    negative(src) {
      const dst = PixelUtils.cloneImageData(src);
      const d = dst.data;
      for (let i = 0; i < d.length; i += 4) {
        d[i] = 255 - d[i];
        d[i + 1] = 255 - d[i + 1];
        d[i + 2] = 255 - d[i + 2];
      }
      return dst;
    }
  };

  const ImageAnalyzer = {
    computeHistogram(imageData) {
      const { data, width, height } = imageData;
      const totalPixels = width * height;
      const bins = new Uint32Array(256);

      for (let i = 0; i < data.length; i += 4) {
        const y = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
        bins[y]++;
      }

      let peakIntensity = 0;
      let peakCount = 0;
      for (let v = 0; v < 256; v++) {
        if (bins[v] > peakCount) {
          peakCount = bins[v];
          peakIntensity = v;
        }
      }

      return { bins, peakIntensity, peakCount, totalPixels };
    },

    computeStatistics(imageData) {
      const { data, width, height } = imageData;
      const totalPixels = width * height;
      if (totalPixels === 0) {
        return {
          width: 0, height: 0, totalPixels: 0,
          mean: 0, min: 0, max: 0, stdDev: 0,
          isGrayscale: true, chromaticPixels: 0
        };
      }

      let sum = 0;
      let min = 255;
      let max = 0;
      let chromaticPixels = 0;
      const grayValues = new Uint8Array(totalPixels);

      for (let p = 0, i = 0; p < totalPixels; p++, i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        if (r !== g || g !== b) chromaticPixels++;
        const y = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        grayValues[p] = y;
        sum += y;
        if (y < min) min = y;
        if (y > max) max = y;
      }

      const mean = sum / totalPixels;
      let sqDiffSum = 0;
      for (let p = 0; p < totalPixels; p++) {
        const diff = grayValues[p] - mean;
        sqDiffSum += diff * diff;
      }
      const stdDev = Math.sqrt(sqDiffSum / totalPixels);

      return {
        width,
        height,
        totalPixels,
        mean,
        min,
        max,
        stdDev,
        isGrayscale: chromaticPixels === 0,
        chromaticPixels
      };
    },

    computeCmykSummary(imageData) {
      const { data, width, height } = imageData;
      const totalPixels = width * height;
      if (totalPixels === 0) {
        return { meanC: 0, meanM: 0, meanY: 0, meanK: 0 };
      }
      let sumC = 0, sumM = 0, sumY = 0, sumK = 0;
      for (let i = 0; i < data.length; i += 4) {
        const { c, m, y, k } = PixelUtils.rgbToCmyk(data[i], data[i + 1], data[i + 2]);
        sumC += c;
        sumM += m;
        sumY += y;
        sumK += k;
      }
      return {
        meanC: (sumC / totalPixels) * 100,
        meanM: (sumM / totalPixels) * 100,
        meanY: (sumY / totalPixels) * 100,
        meanK: (sumK / totalPixels) * 100
      };
    }
  };

  const ImageIO = {
    validateFile(file) {
      if (!file) {
        return { valid: false, message: "Tidak ada file yang dipilih." };
      }
      const lowerName = file.name.toLowerCase();
      const hasValidExt = VALID_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
      const hasValidMime = file.type === "" || VALID_MIMES.includes(file.type);
      if (!hasValidExt || !hasValidMime) {
        return {
          valid: false,
          message: `Format file "${file.name}" tidak didukung. Harap unggah gambar berformat JPG, JPEG, atau PNG.`
        };
      }
      return { valid: true };
    },

    loadFileToImageData(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Gagal membaca file gambar dari perangkat."));
        reader.onload = (event) => {
          const img = new Image();
          img.onerror = () => reject(new Error("File gambar tidak dapat diuraikan atau mungkin rusak."));
          img.onload = () => {
            try {
              const canvas = document.createElement("canvas");
              canvas.width = img.naturalWidth;
              canvas.height = img.naturalHeight;
              const ctx = canvas.getContext("2d", { willReadFrequently: true });
              ctx.drawImage(img, 0, 0);
              const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
              resolve({
                imageData,
                width: canvas.width,
                height: canvas.height
              });
            } catch (err) {
              reject(new Error("Gagal membaca piksel gambar melalui Canvas API."));
            }
          };
          img.src = event.target.result;
        };
        reader.readAsDataURL(file);
      });
    },

    generateSampleImage() {
      const width = 640;
      const height = 440;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });

      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, "#e9efed");
      bgGrad.addColorStop(0.55, "#d2dfdc");
      bgGrad.addColorStop(1, "#9db8b3");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const stripGrad = ctx.createLinearGradient(28, 0, width - 28, 0);
      stripGrad.addColorStop(0, "#1d3557");
      stripGrad.addColorStop(0.25, "#0f766e");
      stripGrad.addColorStop(0.5, "#e9c46a");
      stripGrad.addColorStop(0.75, "#e76f51");
      stripGrad.addColorStop(1, "#b51756");
      ctx.fillStyle = stripGrad;
      ctx.fillRect(28, 24, width - 56, 36);

      const orbGrad = ctx.createRadialGradient(145, 165, 16, 175, 195, 110);
      orbGrad.addColorStop(0, "#ffffff");
      orbGrad.addColorStop(0.45, "#2a9d8f");
      orbGrad.addColorStop(1, "#18333a");
      ctx.beginPath();
      ctx.arc(170, 195, 102, 0, Math.PI * 2);
      ctx.fillStyle = orbGrad;
      ctx.fill();

      ctx.fillStyle = "#1f2937";
      ctx.fillRect(318, 92, 146, 118);
      ctx.fillStyle = "#f4f6f5";
      ctx.fillRect(344, 116, 94, 70);
      ctx.fillStyle = "#e76f51";
      ctx.beginPath();
      ctx.moveTo(391, 124);
      ctx.lineTo(426, 176);
      ctx.lineTo(356, 176);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(492, 92, 120, 118);
      ctx.strokeStyle = "#181c1e";
      ctx.lineWidth = 3;
      for (let i = 0; i < 9; i++) {
        const y = 104 + i * 12;
        ctx.beginPath();
        ctx.moveTo(504, y);
        ctx.lineTo(600, y);
        ctx.stroke();
      }

      for (let s = 0; s < 8; s++) {
        const v = Math.round((s / 7) * 255);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(28 + s * 73, 336, 73, 44);
      }
      ctx.strokeStyle = "#181c1e";
      ctx.lineWidth = 1;
      ctx.strokeRect(28, 336, 584, 44);

      ctx.fillStyle = "#6c757d";
      ctx.fillRect(318, 228, 146, 86);
      ctx.fillStyle = "#7a848c";
      ctx.beginPath();
      ctx.arc(365, 271, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#5c646b";
      ctx.fillRect(408, 244, 42, 54);
      ctx.fillStyle = "#919ca4";
      ctx.font = "600 13px sans-serif";
      ctx.fillText("LOW CONTRAST", 340, 306);

      ctx.fillStyle = "#4b6b68";
      ctx.fillRect(492, 228, 120, 86);
      const patch = ctx.getImageData(492, 228, 120, 86);
      let seed = 4219;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      for (let i = 0; i < patch.data.length; i += 4) {
        const r = rand();
        if (r < 0.045) {
          patch.data[i] = patch.data[i + 1] = patch.data[i + 2] = 0;
        } else if (r > 0.955) {
          patch.data[i] = patch.data[i + 1] = patch.data[i + 2] = 255;
        }
      }
      ctx.putImageData(patch, 492, 228);

      ctx.fillStyle = "#181c1e";
      ctx.font = "700 22px sans-serif";
      ctx.fillText("PIXELITE TEST CHART", 28, 412);
      ctx.fillStyle = "#47545a";
      ctx.font = "500 13px monospace";
      ctx.fillText("640×440 · RGB · SYNTHETIC SAMPLE", 374, 411);

      ctx.fillStyle = "#ffffff";
      ctx.font = "600 11px sans-serif";
      ctx.fillText("NOISE PATCH", 514, 306);

      const imageData = ctx.getImageData(0, 0, width, height);
      return {
        imageData,
        width,
        height,
        fileName: "pixelite_test_chart.png",
        fileSizeBytes: width * height * 4
      };
    },

    downloadImageData(imageData, fileName) {
      return new Promise((resolve, reject) => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = imageData.width;
          canvas.height = imageData.height;
          const ctx = canvas.getContext("2d");
          ctx.putImageData(imageData, 0, 0);

          const trigger = (href, revokeAfter = false) => {
            const link = document.createElement("a");
            link.href = href;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            link.remove();
            if (revokeAfter) {
              setTimeout(() => URL.revokeObjectURL(href), 1000);
            }
            resolve();
          };

          if (canvas.toBlob) {
            canvas.toBlob((blob) => {
              if (!blob) {
                trigger(canvas.toDataURL("image/png"), false);
                return;
              }
              const url = URL.createObjectURL(blob);
              trigger(url, true);
            }, "image/png");
          } else {
            trigger(canvas.toDataURL("image/png"), false);
          }
        } catch (err) {
          reject(err);
        }
      });
    }
  };

  const histGeometry = {
    padLeft: 66,
    padRight: 16,
    padTop: 14,
    padBottom: 38,
    plotW: 0,
    plotH: 0
  };

  const Renderer = {
    drawCanvasImage(canvas, imageData) {
      canvas.width = imageData.width;
      canvas.height = imageData.height;
      const ctx = canvas.getContext("2d");
      ctx.putImageData(imageData, 0, 0);
      canvas.hidden = false;
    },

    renderWorkspace() {
      if (!AppState.hasImage) {
        DOM.canvasOriginal.hidden = true;
        DOM.canvasProcessed.hidden = true;
        DOM.originalEmpty.hidden = false;
        DOM.processedEmpty.hidden = false;
        DOM.workspaceDimensions.textContent = "0 × 0 px";
        DOM.workspaceActiveMethod.textContent = "Belum ada metode diterapkan";
        DOM.processedBadge.textContent = "Asli";
        DOM.fileMetaBar.hidden = true;
        DOM.dropzone.hidden = false;
        DOM.inspectorHint.hidden = false;
        DOM.inspectorReadout.hidden = true;
        return;
      }

      DOM.dropzone.hidden = true;
      DOM.fileMetaBar.hidden = false;
      DOM.metaFilename.textContent = AppState.fileName;
      DOM.metaFilename.title = AppState.fileName;
      DOM.metaDimensions.textContent = `${AppState.width} × ${AppState.height} px`;
      DOM.metaFilesize.textContent = PixelUtils.formatBytes(AppState.fileSizeBytes);

      DOM.originalEmpty.hidden = true;
      DOM.processedEmpty.hidden = true;
      this.drawCanvasImage(DOM.canvasOriginal, AppState.originalImageData);
      this.drawCanvasImage(DOM.canvasProcessed, AppState.processedImageData);

      DOM.workspaceDimensions.textContent = `${AppState.width} × ${AppState.height} px`;
      DOM.processedBadge.textContent = AppState.activeLabel;
      DOM.workspaceActiveMethod.textContent = AppState.activeMethod
        ? `Metode aktif: ${AppState.activeLabel}`
        : "Menampilkan citra asli (belum ada filter aktif)";
    },

    renderHistogram() {
      const canvas = DOM.canvasHistogram;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dpr = window.devicePixelRatio || 1;
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);
      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const { padLeft, padRight, padTop, padBottom } = histGeometry;
      const plotW = Math.max(10, width - padLeft - padRight);
      const plotH = Math.max(10, height - padTop - padBottom);
      histGeometry.plotW = plotW;
      histGeometry.plotH = plotH;

      ctx.fillStyle = "#fafcfb";
      ctx.fillRect(padLeft, padTop, plotW, plotH);

      const source = AppState.histogramSource;
      const procHist = AppState.processedHistogram;
      const origHist = AppState.originalHistogram;

      let maxCount = 1;
      if (source === "processed" && procHist) maxCount = Math.max(1, procHist.peakCount);
      else if (source === "original" && origHist) maxCount = Math.max(1, origHist.peakCount);
      else if (source === "compare" && procHist && origHist) {
        maxCount = Math.max(1, procHist.peakCount, origHist.peakCount);
      }

      const yTicks = 4;
      ctx.strokeStyle = "#e4eae8";
      ctx.lineWidth = 1;
      ctx.font = "10.5px 'JetBrains Mono', ui-monospace, monospace";
      ctx.fillStyle = "#657277";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";

      for (let t = 0; t <= yTicks; t++) {
        const ratio = t / yTicks;
        const y = padTop + plotH - ratio * plotH;
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(padLeft + plotW, y);
        ctx.stroke();

        const labelVal = AppState.hasImage ? Math.round(maxCount * ratio) : 0;
        const labelStr = labelVal >= 1000 ? `${(labelVal / 1000).toFixed(1)}k` : String(labelVal);
        ctx.fillText(labelStr, padLeft - 8, y);
      }

      const barW = plotW / 256;
      const drawBars = (bins, fillStyle) => {
        ctx.fillStyle = fillStyle;
        for (let i = 0; i < 256; i++) {
          const val = bins[i];
          if (val === 0) continue;
          const barH = (val / maxCount) * plotH;
          const x = padLeft + i * barW;
          ctx.fillRect(x, padTop + plotH - barH, Math.max(1, barW - 0.15), barH);
        }
      };

      if (!AppState.hasImage) {
        ctx.fillStyle = "#8a969b";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "12px 'Inter', system-ui, sans-serif";
        ctx.fillText("Unggah citra untuk menghitung histogram aktual", padLeft + plotW / 2, padTop + plotH / 2);
      } else if (source === "original" && origHist) {
        drawBars(origHist.bins, "rgba(24, 28, 30, 0.52)");
      } else if (source === "processed" && procHist) {
        drawBars(procHist.bins, "rgba(15, 118, 110, 0.80)");
      } else if (source === "compare" && origHist && procHist) {
        drawBars(origHist.bins, "rgba(24, 28, 30, 0.28)");
        drawBars(procHist.bins, "rgba(15, 118, 110, 0.72)");
      }

      const showThreshold = AppState.hasImage && AppState.activeMethod === "binary";
      DOM.legendThreshold.hidden = !showThreshold;
      DOM.legendThreshVal.textContent = String(AppState.params.threshold);
      if (showThreshold) {
        const tx = padLeft + (AppState.params.threshold / 255) * plotW;
        ctx.save();
        ctx.strokeStyle = "#b42318";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(tx, padTop);
        ctx.lineTo(tx, padTop + plotH);
        ctx.stroke();
        ctx.restore();
      }

      ctx.strokeStyle = "#9aa6a2";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padLeft, padTop);
      ctx.lineTo(padLeft, padTop + plotH);
      ctx.lineTo(padLeft + plotW, padTop + plotH);
      ctx.stroke();

      const xTicks = [0, 64, 128, 192, 255];
      ctx.fillStyle = "#657277";
      ctx.font = "10.5px 'JetBrains Mono', ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      xTicks.forEach((tick) => {
        const x = padLeft + (tick / 255) * plotW;
        ctx.beginPath();
        ctx.moveTo(x, padTop + plotH);
        ctx.lineTo(x, padTop + plotH + 4);
        ctx.stroke();
        ctx.fillText(String(tick), x, padTop + plotH + 6);
      });

      ctx.fillStyle = "#3f4a4f";
      ctx.font = "600 10.5px 'Inter', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText("Intensitas Grayscale (0–255)", padLeft + plotW / 2, height - 2);

      ctx.save();
      ctx.translate(12, padTop + plotH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText("Jumlah Piksel", 0, -2);
      ctx.restore();

      DOM.legendProcessed.hidden = source === "original";
      DOM.legendOriginal.hidden = source === "processed";
      if (!AppState.hasImage) {
        DOM.histogramPeak.textContent = "Modus: —";
        DOM.histogramSubtitle.textContent = "Distribusi 256 tingkat intensitas (0–255)";
      } else {
        const activeHist = source === "original" ? origHist : procHist;
        DOM.histogramPeak.textContent = `Modus: ${activeHist.peakIntensity} (${PixelUtils.formatNumber(activeHist.peakCount)} px)`;
        DOM.histogramSubtitle.textContent =
          source === "compare"
            ? "Perbandingan distribusi Asli vs Hasil (0–255)"
            : source === "original"
              ? "Distribusi piksel Citra Asli (0–255)"
              : "Distribusi piksel Citra Hasil (0–255)";
      }
    },

    renderStatistics() {
      if (!AppState.hasImage || !AppState.processedStats) {
        DOM.statColorMode.textContent = "—";
        DOM.statColorMode.className = "type-badge";
        DOM.statDimensions.textContent = "—";
        DOM.statTotalPixels.textContent = "—";
        DOM.statMean.textContent = "—";
        DOM.statMeanDelta.textContent = "";
        DOM.statMinMax.textContent = "—";
        DOM.statStdDev.textContent = "—";
        DOM.statIsGrayscale.textContent = "—";
        DOM.statExecTime.textContent = "Waktu proses terakhir: —";
        return;
      }

      const s = AppState.processedStats;
      const orig = AppState.originalStats;

      DOM.statDimensions.textContent = `${s.width} × ${s.height} px`;
      DOM.statTotalPixels.textContent = PixelUtils.formatNumber(s.totalPixels);
      DOM.statMean.textContent = s.mean.toFixed(2);
      DOM.statMinMax.textContent = `${s.min} – ${s.max}`;
      DOM.statStdDev.textContent = s.stdDev.toFixed(2);

      if (orig && AppState.activeMethod) {
        const delta = s.mean - orig.mean;
        const sign = delta >= 0 ? "+" : "";
        DOM.statMeanDelta.textContent = `${sign}${delta.toFixed(2)} vs asli`;
      } else {
        DOM.statMeanDelta.textContent = "Sama dengan asli";
      }

      if (s.isGrayscale) {
        DOM.statColorMode.textContent = "Grayscale";
        DOM.statColorMode.className = "type-badge is-gray";
        DOM.statIsGrayscale.textContent = "Ya (R = G = B)";
      } else {
        DOM.statColorMode.textContent = "RGB / Berwarna";
        DOM.statColorMode.className = "type-badge is-color";
        const pct = ((s.chromaticPixels / s.totalPixels) * 100).toFixed(1);
        DOM.statIsGrayscale.textContent = `Tidak (${pct}% berwarna)`;
      }

      DOM.statExecTime.textContent = AppState.lastExecMs !== null
        ? `Waktu proses terakhir: ${AppState.lastExecMs.toFixed(1)} ms`
        : "Waktu proses terakhir: —";
    },

    renderCmykPanel() {
      const shouldShow = AppState.hasImage && AppState.activeMethod === "cmyk";
      DOM.cmykPanel.hidden = !shouldShow;
      if (!shouldShow) return;

      const sourceData = AppState.pipelineMode === "chain" && AppState.chainBaseImageData
        ? AppState.chainBaseImageData
        : AppState.originalImageData;

      const summary = ImageAnalyzer.computeCmykSummary(sourceData);
      DOM.cmykValC.textContent = `${summary.meanC.toFixed(1)}%`;
      DOM.cmykValM.textContent = `${summary.meanM.toFixed(1)}%`;
      DOM.cmykValY.textContent = `${summary.meanY.toFixed(1)}%`;
      DOM.cmykValK.textContent = `${summary.meanK.toFixed(1)}%`;

      DOM.cmykBarC.style.width = `${Math.min(100, summary.meanC).toFixed(1)}%`;
      DOM.cmykBarM.style.width = `${Math.min(100, summary.meanM).toFixed(1)}%`;
      DOM.cmykBarY.style.width = `${Math.min(100, summary.meanY).toFixed(1)}%`;
      DOM.cmykBarK.style.width = `${Math.min(100, summary.meanK).toFixed(1)}%`;

      document.querySelectorAll("[data-cmyk-channel]").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.cmykChannel === AppState.params.cmykChannel);
      });
    },

    renderTheory(methodKey) {
      const info = METHOD_INFO[methodKey];
      if (!info) return;

      AppState.theoryMethod = methodKey;
      DOM.theorySelect.value = methodKey;
      DOM.theoryHeading.textContent = info.name;

      const stepsHTML = info.steps.map((s) => `<li>${escapeHTML(s)}</li>`).join("");
      let kernelsHTML = "";
      if (info.kernels && info.kernels.length > 0) {
        kernelsHTML = `<div class="kernel-row">${info.kernels.map((k) => {
          const cells = k.values
            .map((v, idx) => `<span class="${k.highlightCenter && idx === 4 ? "is-center" : ""}">${v}</span>`)
            .join("");
          return `<div class="kernel-wrap"><span class="kernel-label">${escapeHTML(k.label)}</span><div class="kernel-grid">${cells}</div></div>`;
        }).join("")}</div>`;
      }

      DOM.theoryBody.innerHTML = `
        <div class="theory-lead-grid">
          <div class="theory-block">
            <h3>Tujuan</h3>
            <p>${escapeHTML(info.purpose)}</p>
          </div>
          <div class="theory-block">
            <h3>Dasar Teori Singkat</h3>
            <p>${escapeHTML(info.theory)}</p>
          </div>
        </div>
        <div class="theory-block">
          <h3>Rumus Matematis</h3>
          <div class="formula-box">${escapeHTML(info.formula)}</div>
          ${kernelsHTML}
        </div>
        <div class="theory-lead-grid">
          <div class="theory-block">
            <h3>Ringkasan Langkah Algoritma</h3>
            <ol>${stepsHTML}</ol>
          </div>
          <div class="theory-block">
            <h3>Contoh Penggunaan</h3>
            <p>${escapeHTML(info.example)}</p>
          </div>
        </div>
        <div class="theory-block theory-impact">
          <h3>Dampak Terhadap Citra</h3>
          <p>${escapeHTML(info.impact)}</p>
        </div>
      `;
    },

    renderControlsState() {
      const ready = AppState.hasImage;
      DOM.btnResetWorkspace.disabled = !ready;
      DOM.btnDownloadResult.disabled = !ready;
      DOM.btnResetResult.disabled = !ready || (!AppState.activeMethod && AppState.chainHistory.length === 0);

      document.querySelectorAll(".tool-btn").forEach((btn) => {
        btn.disabled = !ready;
        btn.classList.toggle("is-active", btn.dataset.method === AppState.activeMethod);
      });

      DOM.sliderThreshold.disabled = !ready;
      DOM.sliderBrightness.disabled = !ready;
      DOM.sliderContrast.disabled = !ready;

      document.getElementById("ctrl-binary").hidden = AppState.activeMethod !== "binary";
      document.getElementById("ctrl-cmyk").hidden = AppState.activeMethod !== "cmyk";
      document.getElementById("ctrl-brightness").hidden = AppState.activeMethod !== "brightness";
      document.getElementById("ctrl-contrast").hidden = AppState.activeMethod !== "contrast";
      document.getElementById("ctrl-median").hidden = AppState.activeMethod !== "median";
      document.getElementById("ctrl-sobel").hidden = AppState.activeMethod !== "sobel";

      document.querySelectorAll("[data-pipeline]").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.pipeline === AppState.pipelineMode);
      });
      DOM.pipelineHint.textContent =
        AppState.pipelineMode === "original"
          ? "Setiap metode diproses bersih dari citra asli."
          : "Mode berantai aktif: metode baru diterapkan di atas hasil sebelumnya.";

      if (AppState.chainHistory.length > 0) {
        DOM.chainHistory.hidden = false;
        DOM.chainHistory.innerHTML = AppState.chainHistory
          .map((step) => `<span class="chain-pill">${escapeHTML(step)}</span>`)
          .join("");
      } else {
        DOM.chainHistory.hidden = true;
        DOM.chainHistory.innerHTML = "";
      }

      document.querySelectorAll("[data-hist-source]").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.histSource === AppState.histogramSource);
      });
      document.querySelectorAll("[data-median-mode]").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.medianMode === AppState.params.medianMode);
      });
      document.querySelectorAll("[data-sobel-mode]").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.sobelMode === AppState.params.sobelMode);
      });
    },

    renderAll() {
      this.renderWorkspace();
      this.renderControlsState();
      this.renderCmykPanel();
      this.renderHistogram();
      this.renderStatistics();
    }
  };

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setStatus(state, navText, badgeText) {
    DOM.navStatusDot.dataset.state = state;
    DOM.navStatusText.textContent = navText;
    if (DOM.metaStatus) {
      DOM.metaStatus.dataset.state = state;
      DOM.metaStatus.textContent = badgeText || navText;
    }
  }

  function setLoading(isLoading, message = "Memproses piksel...") {
    AppState.isProcessing = isLoading;
    DOM.processingOverlay.hidden = !isLoading;
    DOM.processingOverlayText.textContent = message;
  }

  function showToast(message, type = "info") {
    while (DOM.toastContainer.children.length >= 2) {
      DOM.toastContainer.firstElementChild.remove();
    }
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.setAttribute("role", "status");
    toast.textContent = message;
    DOM.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("is-leaving");
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  function showUploadError(message) {
    DOM.uploadErrorText.textContent = message;
    DOM.uploadError.hidden = false;
    setStatus("error", "File tidak valid", "Error");
    showToast(message, "error");
  }

  function hideUploadError() {
    DOM.uploadError.hidden = true;
    DOM.uploadErrorText.textContent = "";
  }

  function highlightSection(sectionEl) {
    sectionEl.classList.add("is-highlighted");
    setTimeout(() => sectionEl.classList.remove("is-highlighted"), 1100);
  }

  function getSourceForProcessing() {
    if (AppState.pipelineMode === "chain") {
      if (!AppState.chainBaseImageData) {
        AppState.chainBaseImageData = PixelUtils.cloneImageData(AppState.processedImageData);
      }
      return AppState.chainBaseImageData;
    }
    return AppState.originalImageData;
  }

  function getMethodDisplayMeta(method) {
    switch (method) {
      case "grayscale":
        return { label: "Grayscale", slug: "grayscale" };
      case "binary":
        return { label: `Binary (T=${AppState.params.threshold})`, slug: `binary_t${AppState.params.threshold}` };
      case "cmyk": {
        const ch = AppState.params.cmykChannel;
        const map = { composite: "CMYK Simulasi", c: "CMYK Cyan (C)", m: "CMYK Magenta (M)", y: "CMYK Yellow (Y)", k: "CMYK Key (K)" };
        return { label: map[ch] || "CMYK", slug: `cmyk_${ch}` };
      }
      case "brightness": {
        const b = AppState.params.brightness;
        const sign = b > 0 ? `+${b}` : `${b}`;
        const slugVal = b >= 0 ? `p${b}` : `m${Math.abs(b)}`;
        return { label: `Brightness (${sign})`, slug: `brightness_${slugVal}` };
      }
      case "contrast": {
        const c = AppState.params.contrast;
        const sign = c > 0 ? `+${c}` : `${c}`;
        const slugVal = c >= 0 ? `p${c}` : `m${Math.abs(c)}`;
        return { label: `Contrast (${sign})`, slug: `contrast_${slugVal}` };
      }
      case "histeq":
        return { label: "Histogram Eq.", slug: "histogram_equalization" };
      case "median":
        return {
          label: AppState.params.medianMode === "gray" ? "Median 3×3 (Gray)" : "Median 3×3 (RGB)",
          slug: `median_3x3_${AppState.params.medianMode}`
        };
      case "sharpen":
        return { label: "Sharpening", slug: "sharpening" };
      case "histogram":
        return { label: AppState.activeLabel, slug: AppState.downloadSlug };
      case "statistics":
        return { label: AppState.activeLabel, slug: AppState.downloadSlug };
      case "sobel":
        return {
          label: AppState.params.sobelMode === "normalize" ? "Sobel Edge (Norm)" : "Sobel Edge",
          slug: `sobel_edge_${AppState.params.sobelMode}`
        };
      case "negative":
        return { label: "Negative Image", slug: "negative" };
      default:
        return { label: "Asli", slug: "original" };
    }
  }

  function applyMethod(method, options = {}) {
    const { isSliderLive = false, isNewSelection = false } = options;
    if (!AppState.hasImage) {
      showToast("Unggah gambar terlebih dahulu untuk memulai pemrosesan.", "error");
      return;
    }

    if (method === "histogram") {
      Renderer.renderTheory("histogram");
      AppState.histogramSource = AppState.histogramSource === "original" ? "processed" : AppState.histogramSource;
      Renderer.renderControlsState();
      Renderer.renderHistogram();
      highlightSection(DOM.histogramSection);
      DOM.histogramSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
      showToast("Histogram grayscale diperbarui dari data piksel aktual.", "info");
      return;
    }

    if (method === "statistics") {
      Renderer.renderTheory("statistics");
      AppState.processedStats = ImageAnalyzer.computeStatistics(AppState.processedImageData);
      Renderer.renderStatistics();
      highlightSection(DOM.statsSection);
      DOM.statsSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
      showToast("Statistik citra berhasil dihitung ulang.", "info");
      return;
    }

    if (AppState.pipelineMode === "chain" && isNewSelection) {
      AppState.chainBaseImageData = PixelUtils.cloneImageData(AppState.processedImageData);
    }

    AppState.activeMethod = method;
    Renderer.renderTheory(method);

    const src = getSourceForProcessing();
    const meta = getMethodDisplayMeta(method);
    const totalPixels = src.width * src.height;
    const isHeavy = ["median", "sharpen", "sobel", "histeq", "cmyk"].includes(method);
    const shouldShowLoading = !isSliderLive && isHeavy && totalPixels >= LARGE_PIXEL_THRESHOLD;

    const execute = () => {
      try {
        const t0 = performance.now();
        let result;

        switch (method) {
          case "grayscale":
            result = ImageProcessors.grayscale(src);
            break;
          case "binary":
            result = ImageProcessors.binary(src, AppState.params.threshold);
            break;
          case "cmyk":
            result = ImageProcessors.cmyk(src, AppState.params.cmykChannel);
            break;
          case "brightness":
            result = ImageProcessors.brightness(src, AppState.params.brightness);
            break;
          case "contrast":
            result = ImageProcessors.contrast(src, AppState.params.contrast);
            break;
          case "histeq":
            result = ImageProcessors.histeq(src);
            if (!isSliderLive && isNewSelection) {
              AppState.histogramSource = "compare";
            }
            break;
          case "median":
            result = ImageProcessors.median(src, AppState.params.medianMode);
            break;
          case "sharpen":
            result = ImageProcessors.sharpen(src);
            break;
          case "sobel":
            result = ImageProcessors.sobel(src, AppState.params.sobelMode);
            break;
          case "negative":
            result = ImageProcessors.negative(src);
            break;
          default:
            return;
        }

        const elapsed = performance.now() - t0;
        AppState.processedImageData = result;
        AppState.processedHistogram = ImageAnalyzer.computeHistogram(result);
        AppState.processedStats = ImageAnalyzer.computeStatistics(result);
        AppState.activeLabel = meta.label;
        AppState.downloadSlug = meta.slug;
        AppState.lastExecMs = elapsed;

        if (AppState.pipelineMode === "chain" && isNewSelection) {
          AppState.chainHistory.push(METHOD_INFO[method]?.name || meta.label);
        }

        Renderer.renderAll();
        setStatus("ready", `Aktif: ${meta.label}`, "Selesai");

        if (!isSliderLive) {
          showToast(`${meta.label} diterapkan (${elapsed.toFixed(1)} ms).`, "success");
        }
      } catch (err) {
        console.error("Kesalahan pemrosesan citra:", err);
        setStatus("error", "Pemrosesan gagal", "Error");
        showToast(`Gagal menerapkan metode: ${err.message}`, "error");
      } finally {
        if (shouldShowLoading) setLoading(false);
      }
    };

    if (shouldShowLoading) {
      setLoading(true, `Menerapkan ${meta.label}...`);
      setStatus("busy", `Memproses: ${meta.label}`, "Memproses...");
      setTimeout(execute, 25);
    } else {
      execute();
    }
  }

  function loadImageSuccess(result, fileName, fileSizeBytes) {
    hideUploadError();
    AppState.hasImage = true;
    AppState.fileName = fileName;
    AppState.fileSizeBytes = fileSizeBytes;
    AppState.width = result.width;
    AppState.height = result.height;

    AppState.originalImageData = result.imageData;
    AppState.processedImageData = PixelUtils.cloneImageData(result.imageData);
    AppState.chainBaseImageData = null;
    AppState.chainHistory = [];

    AppState.originalHistogram = ImageAnalyzer.computeHistogram(AppState.originalImageData);
    AppState.processedHistogram = AppState.originalHistogram;
    AppState.originalStats = ImageAnalyzer.computeStatistics(AppState.originalImageData);
    AppState.processedStats = AppState.originalStats;

    AppState.activeMethod = null;
    AppState.activeLabel = "Asli";
    AppState.downloadSlug = "original";
    AppState.lastExecMs = null;
    AppState.histogramSource = "processed";

    resetParameterValues();

    Renderer.renderAll();
    setStatus("ready", `Citra siap (${result.width}×${result.height})`, "Siap");
    showToast(`Berhasil memuat "${fileName}" (${result.width} × ${result.height} px).`, "success");
  }

  function resetParameterValues() {
    AppState.params.threshold = 128;
    AppState.params.brightness = 0;
    AppState.params.contrast = 0;
    AppState.params.cmykChannel = "composite";
    AppState.params.medianMode = "rgb";
    AppState.params.sobelMode = "clamp";

    DOM.sliderThreshold.value = "128";
    DOM.valThreshold.textContent = "128";
    DOM.sliderBrightness.value = "0";
    DOM.valBrightness.textContent = "0";
    DOM.sliderContrast.value = "0";
    DOM.valContrast.textContent = "0";
  }

  function resetResultToOriginal() {
    if (!AppState.hasImage) return;
    AppState.processedImageData = PixelUtils.cloneImageData(AppState.originalImageData);
    AppState.processedHistogram = AppState.originalHistogram;
    AppState.processedStats = AppState.originalStats;
    AppState.chainBaseImageData = null;
    AppState.chainHistory = [];
    AppState.activeMethod = null;
    AppState.activeLabel = "Asli";
    AppState.downloadSlug = "original";
    AppState.lastExecMs = null;
    AppState.histogramSource = "processed";
    resetParameterValues();

    Renderer.renderAll();
    setStatus("ready", "Dikembalikan ke citra asli", "Siap");
    showToast("Hasil pemrosesan dikembalikan ke citra asli.", "info");
  }

  function resetWorkspace() {
    AppState.hasImage = false;
    AppState.fileName = "";
    AppState.fileSizeBytes = 0;
    AppState.width = 0;
    AppState.height = 0;
    AppState.originalImageData = null;
    AppState.originalStats = null;
    AppState.originalHistogram = null;
    AppState.processedImageData = null;
    AppState.processedStats = null;
    AppState.processedHistogram = null;
    AppState.chainBaseImageData = null;
    AppState.chainHistory = [];
    AppState.activeMethod = null;
    AppState.activeLabel = "Asli";
    AppState.downloadSlug = "original";
    AppState.lastExecMs = null;
    AppState.histogramSource = "processed";
    AppState.pipelineMode = "original";
    DOM.fileInput.value = "";
    hideUploadError();
    resetParameterValues();

    Renderer.renderAll();
    setStatus("idle", "Menunggu gambar", "Siap");
    showToast("Workspace telah direset.", "info");
  }

  async function handleFileSelection(file) {
    const validation = ImageIO.validateFile(file);
    if (!validation.valid) {
      showUploadError(validation.message);
      return;
    }

    try {
      setStatus("busy", "Membaca gambar...", "Memuat...");
      const result = await ImageIO.loadFileToImageData(file);
      loadImageSuccess(result, file.name, file.size);
    } catch (err) {
      showUploadError(err.message || "Terjadi kesalahan saat membaca file gambar.");
    }
  }

  async function handleDownload() {
    if (!AppState.hasImage || !AppState.processedImageData) {
      showToast("Belum ada gambar hasil untuk diunduh.", "error");
      return;
    }
    const fileName = `pixelite_${AppState.downloadSlug}.png`;
    try {
      await ImageIO.downloadImageData(AppState.processedImageData, fileName);
      showToast(`Gambar berhasil diunduh sebagai ${fileName}.`, "success");
    } catch (err) {
      console.error(err);
      showToast("Gagal mengekspor gambar hasil.", "error");
    }
  }

  function attachPixelInspector(canvas, label) {
    canvas.addEventListener("mousemove", (e) => {
      if (!AppState.hasImage) return;
      const imageData = label === "Asli" ? AppState.originalImageData : AppState.processedImageData;
      if (!imageData) return;

      const rect = canvas.getBoundingClientRect();
      const x = PixelUtils.clampCoord(
        Math.floor(((e.clientX - rect.left) / rect.width) * imageData.width),
        imageData.width - 1
      );
      const y = PixelUtils.clampCoord(
        Math.floor(((e.clientY - rect.top) / rect.height) * imageData.height),
        imageData.height - 1
      );
      const idx = (y * imageData.width + x) * 4;
      const r = imageData.data[idx];
      const g = imageData.data[idx + 1];
      const b = imageData.data[idx + 2];
      const a = imageData.data[idx + 3];
      const lum = PixelUtils.toGrayscaleByte(r, g, b);
      const cmyk = PixelUtils.rgbToCmyk(r, g, b);

      DOM.inspectorHint.hidden = true;
      DOM.inspectorReadout.hidden = false;
      DOM.inspSource.textContent = label;
      DOM.inspXY.textContent = `(${x}, ${y})`;
      DOM.inspSwatch.style.backgroundColor = `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(2)})`;
      DOM.inspRGBA.textContent = `${r}, ${g}, ${b}, ${a}`;
      DOM.inspY.textContent = String(lum);
      DOM.inspCMYK.textContent = `${(cmyk.c * 100).toFixed(0)}% ${(cmyk.m * 100).toFixed(0)}% ${(cmyk.y * 100).toFixed(0)}% ${(cmyk.k * 100).toFixed(0)}%`;
    });

    canvas.addEventListener("mouseleave", () => {
      DOM.inspectorHint.hidden = false;
      DOM.inspectorReadout.hidden = true;
    });
  }

  function setupHistogramTooltip() {
    DOM.canvasHistogram.addEventListener("mousemove", (e) => {
      if (!AppState.hasImage || histGeometry.plotW <= 0) {
        DOM.histogramTooltip.hidden = true;
        return;
      }
      const rect = DOM.canvasHistogram.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      if (
        mx < histGeometry.padLeft ||
        mx > histGeometry.padLeft + histGeometry.plotW ||
        my < histGeometry.padTop ||
        my > histGeometry.padTop + histGeometry.plotH
      ) {
        DOM.histogramTooltip.hidden = true;
        return;
      }

      const ratio = (mx - histGeometry.padLeft) / histGeometry.plotW;
      const bin = PixelUtils.clampByte(Math.round(ratio * 255));
      const procHist = AppState.processedHistogram;
      const origHist = AppState.originalHistogram;
      const activeHist = AppState.histogramSource === "original" ? origHist : procHist;
      const count = activeHist.bins[bin];
      const pct = ((count / activeHist.totalPixels) * 100).toFixed(2);

      let html = `<div><strong>Intensitas ${bin}</strong></div>`;
      if (AppState.histogramSource === "compare") {
        const origCount = origHist.bins[bin];
        html += `<div>Hasil: ${PixelUtils.formatNumber(count)} px (${pct}%)</div>`;
        html += `<div>Asli: ${PixelUtils.formatNumber(origCount)} px</div>`;
      } else {
        html += `<div>${PixelUtils.formatNumber(count)} px (${pct}%)</div>`;
      }

      DOM.histogramTooltip.innerHTML = html;
      DOM.histogramTooltip.hidden = false;

      const tipLeft = Math.min(rect.width - 145, Math.max(12, mx + 12));
      const tipTop = Math.max(8, my - 46);
      DOM.histogramTooltip.style.left = `${tipLeft}px`;
      DOM.histogramTooltip.style.top = `${tipTop}px`;
    });

    DOM.canvasHistogram.addEventListener("mouseleave", () => {
      DOM.histogramTooltip.hidden = true;
    });
  }

  function scheduleSliderUpdate(method) {
    if (AppState.rafId !== null) {
      cancelAnimationFrame(AppState.rafId);
    }
    AppState.rafId = requestAnimationFrame(() => {
      AppState.rafId = null;
      if (AppState.hasImage && AppState.activeMethod === method) {
        applyMethod(method, { isSliderLive: true, isNewSelection: false });
      }
    });
  }

  function bindEvents() {
    DOM.btnBrowse.addEventListener("click", (e) => {
      e.stopPropagation();
      DOM.fileInput.click();
    });

    DOM.btnChangeImage.addEventListener("click", () => {
      DOM.fileInput.click();
    });

    DOM.btnLoadSample.addEventListener("click", (e) => {
      e.stopPropagation();
      const sample = ImageIO.generateSampleImage();
      loadImageSuccess(sample, sample.fileName, sample.fileSizeBytes);
    });

    DOM.dropzone.addEventListener("click", () => DOM.fileInput.click());
    DOM.dropzone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        DOM.fileInput.click();
      }
    });

    DOM.fileInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) handleFileSelection(file);
    });

    ["dragenter", "dragover"].forEach((evName) => {
      DOM.dropzone.addEventListener(evName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        DOM.dropzone.classList.add("is-dragover");
      });
    });

    ["dragleave", "drop"].forEach((evName) => {
      DOM.dropzone.addEventListener(evName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        DOM.dropzone.classList.remove("is-dragover");
      });
    });

    DOM.dropzone.addEventListener("drop", (e) => {
      const file = e.dataTransfer?.files?.[0];
      if (file) handleFileSelection(file);
    });

    DOM.btnDismissError.addEventListener("click", hideUploadError);

    DOM.btnResetWorkspace.addEventListener("click", resetWorkspace);
    DOM.btnResetResult.addEventListener("click", resetResultToOriginal);
    DOM.btnDownloadResult.addEventListener("click", handleDownload);

    document.querySelectorAll("[data-pipeline]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMode = btn.dataset.pipeline;
        if (nextMode === AppState.pipelineMode) return;
        AppState.pipelineMode = nextMode;
        if (nextMode === "original") {
          AppState.chainBaseImageData = null;
          AppState.chainHistory = [];
          showToast("Mode Citra Asli aktif: metode baru selalu mulai dari gambar asli.", "info");
        } else if (AppState.hasImage) {
          AppState.chainBaseImageData = PixelUtils.cloneImageData(AppState.processedImageData);
          if (AppState.activeMethod && !["histogram", "statistics"].includes(AppState.activeMethod)) {
            AppState.chainHistory = [METHOD_INFO[AppState.activeMethod]?.name || AppState.activeLabel];
          }
          showToast("Mode Berantai aktif: metode berikutnya akan bertumpuk di atas hasil saat ini.", "info");
        }
        Renderer.renderControlsState();
      });
    });

    document.querySelectorAll(".tool-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const method = btn.dataset.method;
        if (method) applyMethod(method, { isSliderLive: false, isNewSelection: true });
      });
    });

    document.querySelectorAll(".info-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const method = btn.dataset.info;
        if (method) {
          Renderer.renderTheory(method);
          highlightSection(DOM.theoryPanel);
          DOM.theoryPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
    });

    DOM.theorySelect.addEventListener("change", (e) => {
      Renderer.renderTheory(e.target.value);
    });

    DOM.sliderThreshold.addEventListener("input", (e) => {
      AppState.params.threshold = Number(e.target.value);
      DOM.valThreshold.textContent = String(AppState.params.threshold);
      scheduleSliderUpdate("binary");
    });

    DOM.sliderBrightness.addEventListener("input", (e) => {
      AppState.params.brightness = Number(e.target.value);
      const b = AppState.params.brightness;
      DOM.valBrightness.textContent = b > 0 ? `+${b}` : String(b);
      scheduleSliderUpdate("brightness");
    });

    DOM.sliderContrast.addEventListener("input", (e) => {
      AppState.params.contrast = Number(e.target.value);
      const c = AppState.params.contrast;
      DOM.valContrast.textContent = c > 0 ? `+${c}` : String(c);
      scheduleSliderUpdate("contrast");
    });

    document.querySelectorAll("[data-cmyk-channel]").forEach((btn) => {
      btn.addEventListener("click", () => {
        AppState.params.cmykChannel = btn.dataset.cmykChannel;
        if (AppState.hasImage && AppState.activeMethod === "cmyk") {
          applyMethod("cmyk", { isSliderLive: false, isNewSelection: false });
        }
      });
    });

    document.querySelectorAll("[data-median-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        AppState.params.medianMode = btn.dataset.medianMode;
        if (AppState.hasImage && AppState.activeMethod === "median") {
          applyMethod("median", { isSliderLive: false, isNewSelection: false });
        } else {
          Renderer.renderControlsState();
        }
      });
    });

    document.querySelectorAll("[data-sobel-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        AppState.params.sobelMode = btn.dataset.sobelMode;
        if (AppState.hasImage && AppState.activeMethod === "sobel") {
          applyMethod("sobel", { isSliderLive: false, isNewSelection: false });
        } else {
          Renderer.renderControlsState();
        }
      });
    });

    document.querySelectorAll("[data-hist-source]").forEach((btn) => {
      btn.addEventListener("click", () => {
        AppState.histogramSource = btn.dataset.histSource;
        Renderer.renderControlsState();
        Renderer.renderHistogram();
      });
    });

    attachPixelInspector(DOM.canvasOriginal, "Asli");
    attachPixelInspector(DOM.canvasProcessed, "Hasil");
    setupHistogramTooltip();

    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => Renderer.renderHistogram());
      ro.observe(DOM.canvasHistogram);
    } else {
      window.addEventListener("resize", () => Renderer.renderHistogram());
    }
  }

  function init() {
    cacheDOM();
    bindEvents();
    Renderer.renderTheory("grayscale");
    Renderer.renderAll();
    setStatus("idle", "Menunggu gambar", "Siap");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();