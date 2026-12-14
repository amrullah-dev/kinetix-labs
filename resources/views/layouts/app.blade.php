<!DOCTYPE html>
<html lang="id" class="bg-base">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="description" content="{{ $studio['name'] }} adalah operator travel dan bus antarkota fiktif dengan pool di Jakarta dan Bandung. {{ $studio['tagline'] }}">
    <meta name="theme-color" content="#F8FAFC">

    <title>@yield('title', config('app.name'))</title>

    <meta property="og:title" content="{{ config('app.name') }}">
    <meta property="og:description" content="{{ $studio['tagline'] }}">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="id_ID">

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">

    {{-- Tandai intro berbasis JS sebelum paint pertama; failsafe menampilkan konten bila bundle gagal dimuat. --}}
    <script>
        (function () {
            var d = document.documentElement;
            var force = /[?&]motion=full\b/.test(location.search);
            if (force || !window.matchMedia('(prefers-reduced-motion: reduce)').matches) d.classList.add('js-anim');
            setTimeout(function () { if (!d.classList.contains('app-ready')) d.classList.remove('js-anim'); }, 4000);
        })();
    </script>

    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="min-h-screen bg-base text-ink antialiased">
    <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">Langsung ke konten</a>

    {{-- Layer 0: latar aurora pastel. --}}
    <div class="aurora" aria-hidden="true">
        <div class="aurora-blob aurora-blob--sky"></div>
        <div class="aurora-blob aurora-blob--lavender"></div>
        <div class="aurora-blob aurora-blob--mint"></div>
    </div>

    {{-- Layer 1: canvas WebGL transparan, terpisah dari layer DOM yang di-scroll. --}}
    <div id="webgl" class="webgl-layer" aria-hidden="true"></div>

    {{-- Layer 2: DOM Blade yang bisa di-scroll. --}}
    <div class="relative z-10">
        @include('partials.navbar')

        <main id="main">
            @yield('content')
        </main>
    </div>

    {{-- HUD: nilai nyata dari render loop dan posisi scroll. --}}
    <div class="glass pointer-events-none fixed bottom-5 right-5 z-20 hidden items-center gap-3 !rounded-full px-4 py-2 md:flex" aria-hidden="true">
        <span class="h-2 w-2 rounded-full bg-success shadow-[0_0_0_4px_rgba(4,120,87,0.12)]"></span>
        <p class="meta"><span class="font-semibold text-ink" data-telemetry="section">beranda</span> · <span data-telemetry="progress">000</span>%</p>
        <p class="meta text-dim"><span data-telemetry="fps">--</span> fps</p>
    </div>
    <div class="fixed inset-x-0 top-0 z-50 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-sky-300 via-accent to-violet-400" data-scroll-progress aria-hidden="true"></div>
</body>
</html>
