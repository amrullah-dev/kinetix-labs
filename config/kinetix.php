<?php

/*
|--------------------------------------------------------------------------
| KINETIX TRANS — Konten Perusahaan (fiktif)
|--------------------------------------------------------------------------
| Konten showcase fiktif untuk operator travel & bus antarkota. Dipisah dari
| controller dan view agar copy bisa diubah tanpa menyentuh logika. Key pada
| `inquiry.services` dan `inquiry.passengers` sekaligus menjadi whitelist
| validasi di StoreInquiryRequest.
*/

return [

    'studio' => [
        'name' => 'KINETIX TRANS',
        'tagline' => 'Travel dan bus antarkota Jakarta, Bandung, dan Jawa Tengah. Berangkat tepat waktu, sampai dengan tenang.',
        'founded' => 2019,
        'email' => 'halo@kinetixtrans.example',
        'phone' => '+62 21 0000 0000',
        'locations' => [
            ['city' => 'Jakarta', 'role' => 'Pool utama dan kantor pusat', 'lat' => '6.2088° LS', 'lng' => '106.8456° BT', 'tz' => 'Asia/Jakarta'],
            ['city' => 'Bandung', 'role' => 'Pool dan bengkel perawatan armada', 'lat' => '6.9175° LS', 'lng' => '107.6191° BT', 'tz' => 'Asia/Jakarta'],
        ],
    ],

    'capabilities' => [
        [
            'title' => 'Travel shuttle',
            'body' => 'Minibus 12 kursi dengan jadwal tiap jam antara Jakarta dan Bandung. Naik dari pool atau titik jemput yang sudah ditentukan.',
            'stack' => ['Kursi captain', 'Bagasi 20 kg', 'USB charger'],
        ],
        [
            'title' => 'Bus antarkota',
            'body' => 'Bus eksekutif dan sleeper untuk rute jarak jauh di Pulau Jawa. Berangkat malam, sampai pagi dalam keadaan segar.',
            'stack' => ['Kursi 2–1', 'Toilet', 'Selimut dan bantal'],
        ],
        [
            'title' => 'Sewa bus pariwisata',
            'body' => 'Bus medium dan big bus lengkap dengan pengemudi berpengalaman untuk study tour, gathering, dan liburan keluarga.',
            'stack' => ['29–50 kursi', 'Karaoke', 'Asuransi penumpang'],
        ],
        [
            'title' => 'Antar-jemput karyawan',
            'body' => 'Kontrak bulanan untuk perusahaan dengan rute, jadwal, dan laporan kehadiran yang bisa dipantau setiap hari.',
            'stack' => ['Rute khusus', 'Laporan harian', 'GPS realtime'],
        ],
    ],

    'routes' => [
        [
            'code' => 'JKT–BDG',
            'from' => 'Jakarta',
            'to' => 'Bandung',
            'first' => '05.00',
            'duration' => '± 3 jam',
            'frequency' => 'Tiap jam',
            'price' => 'Rp135.000',
            'note' => 'Travel shuttle dari pool Cawang dan Slipi, turun di Pasteur atau Dipatiukur.',
        ],
        [
            'code' => 'BDG–YGY',
            'from' => 'Bandung',
            'to' => 'Yogyakarta',
            'first' => '19.00',
            'duration' => '± 9 jam',
            'frequency' => '3× sehari',
            'price' => 'Rp260.000',
            'note' => 'Bus sleeper malam dengan satu kali istirahat makan di Tasikmalaya.',
        ],
        [
            'code' => 'JKT–SMG',
            'from' => 'Jakarta',
            'to' => 'Semarang',
            'first' => '18.30',
            'duration' => '± 7 jam',
            'frequency' => '4× sehari',
            'price' => 'Rp230.000',
            'note' => 'Bus eksekutif lewat tol Trans Jawa, tiba di Semarang sebelum subuh.',
        ],
        [
            'code' => 'JKT–YGY',
            'from' => 'Jakarta',
            'to' => 'Yogyakarta',
            'first' => '17.00',
            'duration' => '± 9 jam',
            'frequency' => '2× sehari',
            'price' => 'Rp310.000',
            'note' => 'Kelas sleeper, kursi bisa direbahkan penuh. Makan malam sudah termasuk.',
        ],
    ],

    'process' => [
        ['phase' => '01', 'title' => 'Pilih rute', 'body' => 'Tentukan kota asal, tujuan, dan tanggal. Jadwal dan sisa kursi langsung terlihat.', 'duration' => '1 menit'],
        ['phase' => '02', 'title' => 'Pilih kursi', 'body' => 'Lihat denah armada dan pilih kursi favorit, dekat jendela atau dekat pintu.', 'duration' => '1 menit'],
        ['phase' => '03', 'title' => 'Bayar', 'body' => 'Transfer bank, e-wallet, atau bayar di pool. E-tiket dikirim ke WhatsApp dan email.', 'duration' => '2 menit'],
        ['phase' => '04', 'title' => 'Berangkat', 'body' => 'Datang 30 menit sebelum jadwal, tunjukkan e-tiket, dan nikmati perjalanan.', 'duration' => 'Hari H'],
    ],

    'metrics' => [
        ['value' => 64, 'suffix' => 'unit', 'label' => 'Armada bus dan minibus'],
        ['value' => 120, 'suffix' => '', 'label' => 'Keberangkatan setiap hari'],
        ['value' => 96, 'suffix' => '%', 'label' => 'Berangkat tepat waktu'],
        ['value' => 2019, 'suffix' => '', 'label' => 'Tahun mulai beroperasi'],
    ],

    'inquiry' => [
        'services' => [
            'travel' => 'Travel shuttle',
            'bus-antarkota' => 'Bus antarkota',
            'pariwisata' => 'Sewa bus pariwisata',
            'karyawan' => 'Antar-jemput karyawan',
            'lainnya' => 'Lainnya',
        ],
        'passengers' => [
            '1-3' => '1–3 orang',
            '4-12' => '4–12 orang',
            '13-30' => '13–30 orang',
            '31+' => 'Lebih dari 30 orang',
        ],
    ],

];
