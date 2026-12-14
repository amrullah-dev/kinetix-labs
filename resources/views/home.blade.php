@extends('layouts.app')

@section('title', $studio['name'].' — Travel dan bus antarkota')

@section('content')
@php
    $manifesto = 'Perjalanan antarkota seharusnya tidak melelahkan sebelum dimulai. Kami menjaga jadwal seperti janji: bus dicek setiap malam, pengemudi beristirahat cukup, dan kursi yang Anda pesan adalah kursi yang Anda duduki. Sisanya, biarkan jalan yang bekerja.';
    $serviceIcons = ['bus-front', 'bus', 'tree-palm', 'building-2'];
    // Bento rhythm for services and routes: wide, narrow, narrow, wide.
    $bentoSpan = ['md:col-span-4', 'md:col-span-2', 'md:col-span-2', 'md:col-span-4'];
    $metricIcons = ['bus', 'calendar-clock', 'badge-check', 'flag'];
@endphp

{{-- ============================================================ HERO --}}
<section id="top" data-scene="hero" data-scene-label="beranda" class="relative flex min-h-[100svh] items-center px-4 pb-10 pt-28 md:px-6 md:pt-32">
    <div class="mx-auto grid w-full max-w-[1320px] gap-4 lg:grid-cols-12">
        <div class="glass card-pad lg:col-span-7 md:!p-12">
            <p class="eyebrow mb-8" data-hero-fade>Jakarta, Bandung, dan Jawa Tengah sejak {{ $studio['founded'] }}</p>
            <h1 class="display text-[clamp(2.3rem,4.4vw,4.6rem)]" aria-label="Berangkat tepat waktu, sampai dengan tenang.">
                <span class="block overflow-hidden pb-[0.06em]" data-hero-line><span class="block">Berangkat tepat</span></span>
                <span class="block overflow-hidden pb-[0.06em]" data-hero-line><span class="block">waktu, sampai</span></span>
                <span class="block overflow-hidden pb-[0.08em]" data-hero-line><span class="block bg-gradient-to-r from-accent to-violet-500 bg-clip-text text-transparent">dengan tenang.</span></span>
            </h1>
            <p class="mt-6 max-w-[46ch] text-lg text-mute" data-hero-fade>
                Travel shuttle tiap jam Jakarta–Bandung, bus malam ke Yogyakarta dan Semarang, serta sewa bus pariwisata.
            </p>
            <div class="mt-9 flex flex-wrap items-center gap-3" data-hero-fade>
                <a href="#contact" class="btn-primary" data-scroll-link>Pesan tiket <i data-lucide="arrow-up-right"></i></a>
                <a href="#routes" class="btn-ghost" data-scroll-link><i data-lucide="map"></i> Lihat rute</a>
            </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2 lg:col-span-7 lg:col-start-1" data-hero-fade>
            @foreach ($studio['locations'] as $location)
                <div class="glass glass-tile flex items-center gap-4 p-5">
                    <span class="icon-chip"><i data-lucide="map-pin"></i></span>
                    <div>
                        <p class="font-semibold">Pool {{ $location['city'] }}</p>
                        <p class="meta num">{{ $location['lat'] }}, {{ $location['lng'] }}</p>
                    </div>
                </div>
            @endforeach
        </div>
    </div>
</section>

{{-- ======================================================= MANIFESTO --}}
<section id="manifesto" data-scene="manifesto" data-scene-label="janji kami" class="relative px-4 py-24 md:px-6 md:py-40">
    <div class="mx-auto max-w-[1320px]">
        <div class="glass card-pad max-w-[980px] md:!p-14">
            <p class="eyebrow mb-8">Janji kami</p>
            <p class="font-display text-[clamp(1.5rem,2.9vw,2.6rem)] font-semibold leading-[1.25] tracking-[-0.02em]" data-manifesto>
                @foreach (explode(' ', $manifesto) as $word)<span class="manifesto-word">{{ $word }}</span> @endforeach
            </p>
        </div>
    </div>
</section>

{{-- ==================================================== CAPABILITIES --}}
<section id="capabilities" data-scene="capabilities" data-scene-label="layanan" class="relative px-4 py-20 md:px-6 md:py-32">
    <div class="mx-auto max-w-[1320px]">
        <div class="mb-10 max-w-[720px]">
            <p class="eyebrow mb-5">Layanan</p>
            <h2 class="display text-[clamp(2.1rem,4.2vw,3.75rem)]">Satu armada untuk tiap jenis perjalanan.</h2>
        </div>

        <ul class="grid gap-4 md:grid-cols-6">
            @foreach ($capabilities as $i => $capability)
                <li class="glass card-pad flex flex-col {{ $bentoSpan[$i] ?? 'md:col-span-3' }}">
                    <span class="icon-chip {{ $i % 2 ? 'icon-chip--mint' : '' }}"><i data-lucide="{{ $serviceIcons[$i] ?? 'bus' }}"></i></span>
                    <h3 class="mt-6 text-xl font-bold tracking-[-0.015em] {{ $i === 0 ? 'md:text-2xl' : '' }}">{{ $capability['title'] }}</h3>
                    <p class="mt-2 max-w-[52ch] text-mute">{{ $capability['body'] }}</p>
                    <div class="mt-auto flex flex-wrap gap-2 pt-6">
                        @foreach ($capability['stack'] as $feature)
                            <span class="tag">{{ $feature }}</span>
                        @endforeach
                    </div>
                </li>
            @endforeach
        </ul>
    </div>
</section>

{{-- ========================================================== ROUTES --}}
<section id="routes" data-scene="routes" data-scene-label="rute" class="relative px-4 py-20 md:px-6 md:py-32">
    <div class="mx-auto max-w-[1320px]">
        <div class="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div class="max-w-[720px]">
                <p class="eyebrow mb-5">Rute populer</p>
                <h2 class="display text-[clamp(2.1rem,4.2vw,3.75rem)]">Papan keberangkatan hari ini.</h2>
            </div>
            <p class="glass glass-tile max-w-[40ch] px-4 py-3 text-sm text-mute">
                Rute, jadwal, dan harga di halaman ini fiktif, dibuat sebagai contoh untuk showcase.
            </p>
        </div>

        <ul class="grid gap-4 md:grid-cols-6">
            @foreach ($routes as $i => $route)
                <li class="glass card-pad flex flex-col {{ $bentoSpan[$i] ?? 'md:col-span-3' }}">
                    <article class="flex h-full flex-col">
                        <div class="flex items-center justify-between gap-3">
                            <span class="route-code"><i data-lucide="route" class="h-3.5 w-3.5"></i>{{ $route['code'] }}</span>
                            <span class="tag">{{ $route['frequency'] }}</span>
                        </div>
                        <h3 class="display mt-6 flex flex-wrap items-center gap-x-3 text-[clamp(1.6rem,2.6vw,2.25rem)]">
                            {{ $route['from'] }}
                            <i data-lucide="arrow-right" class="h-6 w-6 text-accent" aria-hidden="true"></i><span class="sr-only">ke</span>
                            {{ $route['to'] }}
                        </h3>
                        <p class="mt-3 max-w-[52ch] text-sm text-mute">{{ $route['note'] }}</p>

                        <dl class="glass-inset mt-auto grid grid-cols-3 gap-3 p-4 text-sm">
                            <div>
                                <dt class="meta">Berangkat pertama</dt>
                                <dd class="num mt-1 text-lg font-semibold">{{ $route['first'] }}</dd>
                            </div>
                            <div>
                                <dt class="meta">Durasi</dt>
                                <dd class="mt-1 text-lg font-semibold">{{ $route['duration'] }}</dd>
                            </div>
                            <div class="text-right">
                                <dt class="meta">Harga mulai</dt>
                                <dd class="num mt-1 text-lg font-bold text-accent">{{ $route['price'] }}</dd>
                            </div>
                        </dl>
                    </article>
                </li>
            @endforeach
        </ul>
    </div>
</section>

{{-- ========================================================= PROCESS --}}
<section id="process" data-scene="process" data-scene-label="cara pesan" class="relative px-4 py-20 md:px-6 md:py-32">
    <div class="mx-auto grid max-w-[1320px] gap-10 lg:grid-cols-12">
        <div class="lg:col-span-7">
            <p class="eyebrow mb-5">Cara pesan</p>
            <h2 class="display mb-10 max-w-[18ch] text-[clamp(2.1rem,4.2vw,3.75rem)]">Dari pilih rute sampai duduk di kursi Anda.</h2>

            <ol class="grid gap-4 sm:grid-cols-2" data-process>
                @foreach ($process as $step)
                    <li class="glass glass-tile relative flex min-h-[15rem] flex-col overflow-hidden p-6" data-process-step>
                        <div class="flex items-center justify-between">
                            <span class="grid h-10 w-10 place-items-center rounded-full bg-accent-soft text-sm font-bold text-accent num">{{ $step['phase'] }}</span>
                            <span class="tag"><i data-lucide="timer" class="mr-1 h-3.5 w-3.5"></i>{{ $step['duration'] }}</span>
                        </div>
                        <h3 class="mt-auto pt-10 text-xl font-bold">{{ $step['title'] }}</h3>
                        <p class="mt-2 text-sm text-mute">{{ $step['body'] }}</p>
                        <span class="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-sky-300 to-accent" data-process-bar aria-hidden="true"></span>
                    </li>
                @endforeach
            </ol>
        </div>
    </div>
</section>

{{-- ========================================================== STUDIO --}}
<section id="studio" data-scene="studio" data-scene-label="tentang kami" class="relative px-4 py-20 md:px-6 md:py-32">
    <div class="mx-auto grid max-w-[1320px] gap-4 lg:grid-cols-12">
        <div class="glass card-pad flex flex-col lg:col-span-5 lg:row-span-2">
            <p class="eyebrow mb-6 self-start">Tentang kami</p>
            <h2 class="display max-w-[12ch] text-[clamp(2.1rem,4.2vw,3.75rem)]">Dua pool, satu standar.</h2>
            <p class="mt-6 max-w-[44ch] text-mute">
                Jakarta mengatur jadwal dan layanan pelanggan. Bandung merawat armada: setiap bus diperiksa rem, ban, dan AC-nya sebelum keluar pool.
            </p>
            <div class="mt-auto grid gap-3 pt-8 sm:grid-cols-2">
                @foreach ($studio['locations'] as $location)
                    <div class="glass-inset p-4">
                        <p class="flex items-center gap-2 font-semibold"><i data-lucide="map-pin" class="h-4 w-4 text-accent"></i>Pool {{ $location['city'] }}</p>
                        <p class="mt-1 text-sm text-mute">{{ $location['role'] }}</p>
                        <p class="meta num mt-3">{{ $location['lat'] }}, {{ $location['lng'] }}</p>
                        <p class="meta">Pukul <time class="num" data-clock="{{ $location['tz'] }}">--:--:--</time> WIB</p>
                    </div>
                @endforeach
            </div>
        </div>

        <dl class="grid gap-4 sm:grid-cols-2 lg:col-span-7 lg:row-span-2">
            @foreach ($metrics as $i => $metric)
                <div class="glass glass-tile flex flex-col justify-between gap-8 p-6">
                    <div class="flex items-center justify-between">
                        <dt class="text-sm font-medium text-mute">{{ $metric['label'] }}</dt>
                        <span class="icon-chip !h-9 !w-9 {{ $i % 2 ? 'icon-chip--mint' : '' }}"><i data-lucide="{{ $metricIcons[$i] ?? 'bus' }}"></i></span>
                    </div>
                    <dd class="font-display text-[clamp(2.4rem,4vw,3.5rem)] font-bold leading-none tracking-[-0.03em] num">
                        <span data-count-to="{{ $metric['value'] }}">{{ $metric['value'] }}</span>@if ($metric['suffix'])<span class="ml-1.5 text-lg font-semibold text-mute">{{ $metric['suffix'] }}</span>@endif
                    </dd>
                </div>
            @endforeach
        </dl>
    </div>
</section>

{{-- ========================================================= CONTACT --}}
<section id="contact" data-scene="contact" data-scene-label="pesan" class="relative px-4 pb-10 pt-20 md:px-6 md:pt-32">
    <div class="mx-auto max-w-[1320px]">
        <div class="grid gap-4 lg:grid-cols-12">
            <div class="glass card-pad flex flex-col lg:col-span-5">
                <p class="eyebrow mb-6 self-start">Pesan atau tanya</p>
                <h2 class="display max-w-[11ch] text-[clamp(2.3rem,4.6vw,4rem)]">Mau ke mana minggu ini?</h2>
                <p class="mt-6 max-w-[42ch] text-mute">
                    Tulis rute, tanggal, dan jumlah penumpang. Tim reservasi membalas lewat email atau WhatsApp dalam 1×24 jam dengan jadwal dan harga.
                </p>
                <div class="mt-auto grid gap-3 pt-10">
                    <a href="mailto:{{ $studio['email'] }}" class="glass-inset flex items-center gap-3 p-4 transition-colors hover:bg-white">
                        <span class="icon-chip !h-10 !w-10"><i data-lucide="mail"></i></span>
                        <span>
                            <span class="meta block">Lebih suka email?</span>
                            <span class="font-semibold">{{ $studio['email'] }}</span>
                        </span>
                    </a>
                    <div class="glass-inset flex items-center gap-3 p-4">
                        <span class="icon-chip icon-chip--mint !h-10 !w-10"><i data-lucide="headset"></i></span>
                        <span>
                            <span class="meta block">Layanan pelanggan, 05.00–22.00 WIB</span>
                            <span class="font-semibold num">{{ $studio['phone'] }}</span>
                        </span>
                    </div>
                </div>
            </div>

            <form
                method="POST"
                action="{{ route('inquiries.store') }}"
                class="glass card-pad relative lg:col-span-7"
                data-contact-form
                novalidate
            >
                @csrf

                @if (session('inquiry_status'))
                    <p class="glass-inset mb-6 flex items-start gap-3 p-4 text-success" role="status"><i data-lucide="circle-check" class="mt-0.5 h-5 w-5 shrink-0"></i>{{ session('inquiry_status') }}</p>
                @endif

                <div class="grid gap-x-5 gap-y-3 sm:grid-cols-2">
                    <div>
                        <label for="name" class="field-label">Nama lengkap</label>
                        <input id="name" name="name" type="text" autocomplete="name" required maxlength="120" value="{{ old('name') }}" class="field" placeholder="Nama sesuai KTP" @error('name') aria-invalid="true" @enderror aria-describedby="name-error">
                        <p id="name-error" class="field-error" data-error-for="name">@error('name'){{ $message }}@enderror</p>
                    </div>
                    <div>
                        <label for="email" class="field-label">Email</label>
                        <input id="email" name="email" type="email" autocomplete="email" required maxlength="191" value="{{ old('email') }}" class="field" placeholder="nama@email.com" @error('email') aria-invalid="true" @enderror aria-describedby="email-error">
                        <p id="email-error" class="field-error" data-error-for="email">@error('email'){{ $message }}@enderror</p>
                    </div>
                    <div>
                        <label for="phone" class="field-label">Nomor WhatsApp <span class="font-normal text-dim">(opsional)</span></label>
                        <input id="phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="30" value="{{ old('phone') }}" class="field" placeholder="08xx xxxx xxxx" @error('phone') aria-invalid="true" @enderror aria-describedby="phone-error">
                        <p id="phone-error" class="field-error" data-error-for="phone">@error('phone'){{ $message }}@enderror</p>
                    </div>
                    <div>
                        <label for="travel_date" class="field-label">Tanggal berangkat <span class="font-normal text-dim">(opsional)</span></label>
                        <input id="travel_date" name="travel_date" type="date" min="{{ now()->format('Y-m-d') }}" max="{{ now()->addYear()->format('Y-m-d') }}" value="{{ old('travel_date') }}" class="field" @error('travel_date') aria-invalid="true" @enderror aria-describedby="travel_date-error">
                        <p id="travel_date-error" class="field-error" data-error-for="travel_date">@error('travel_date'){{ $message }}@enderror</p>
                    </div>
                </div>

                <fieldset class="mt-1">
                    <legend class="field-label mb-3">Layanan yang dibutuhkan</legend>
                    <div class="flex flex-wrap gap-2">
                        @foreach ($services as $key => $label)
                            <label class="relative">
                                <input type="radio" name="service" value="{{ $key }}" class="chip-input" @checked(old('service', 'travel') === $key)>
                                <span class="chip">{{ $label }}</span>
                            </label>
                        @endforeach
                    </div>
                    <p class="field-error" data-error-for="service">@error('service'){{ $message }}@enderror</p>
                </fieldset>

                <div class="mt-1">
                    <label for="passengers" class="field-label">Jumlah penumpang <span class="font-normal text-dim">(opsional)</span></label>
                    <select id="passengers" name="passengers" class="field" aria-describedby="passengers-error">
                        <option value="">Belum pasti</option>
                        @foreach ($passengers as $key => $label)
                            <option value="{{ $key }}" @selected(old('passengers') === (string) $key)>{{ $label }}</option>
                        @endforeach
                    </select>
                    <p id="passengers-error" class="field-error" data-error-for="passengers">@error('passengers'){{ $message }}@enderror</p>
                </div>

                <div class="mt-1">
                    <label for="message" class="field-label">Rute atau pertanyaan</label>
                    <textarea id="message" name="message" rows="4" required minlength="10" maxlength="2000" class="field resize-y" placeholder="Contoh: 2 kursi Jakarta ke Bandung, Jumat pagi." @error('message') aria-invalid="true" @enderror aria-describedby="message-error">{{ old('message') }}</textarea>
                    <p id="message-error" class="field-error" data-error-for="message">@error('message'){{ $message }}@enderror</p>
                </div>

                {{-- Honeypot: tersembunyi dari manusia dan pembaca layar, menjebak bot. --}}
                <div class="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
                    <label for="website">Website</label>
                    <input id="website" name="website" type="text" tabindex="-1" autocomplete="off">
                </div>

                <div class="mt-4 flex flex-wrap items-center gap-4">
                    <button type="submit" class="btn-primary" data-submit>
                        <span data-submit-label>Kirim permintaan</span>
                        <i data-lucide="send"></i>
                    </button>
                    <p class="max-w-[44ch] text-sm text-mute" role="status" aria-live="polite" data-form-status></p>
                </div>
            </form>
        </div>

        {{-- ====================================================== FOOTER --}}
        <footer class="glass mt-4 flex flex-wrap items-center justify-between gap-4 !rounded-[20px] px-6 py-5 text-sm text-mute">
            <p class="flex items-center gap-2.5">
                <span class="icon-chip !h-8 !w-8 !rounded-full"><i data-lucide="bus-front"></i></span>
                &copy; {{ now()->year }} {{ $studio['name'] }}. Perusahaan fiktif, dibuat sebagai showcase open-source.
            </p>
            <p class="meta">Laravel {{ app()->version() }}, Three.js, GSAP</p>
        </footer>
    </div>
</section>
@endsection
