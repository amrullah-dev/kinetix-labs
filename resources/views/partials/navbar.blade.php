<header class="fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-6 md:pt-4" data-navbar>
    <div class="glass mx-auto flex max-w-[1320px] items-center justify-between gap-4 !rounded-full py-2 pl-5 pr-2 transition-shadow duration-500" data-navbar-shell>
        <a href="#top" class="flex items-center gap-2.5" aria-label="{{ $studio['name'] }}, kembali ke atas" data-scroll-link>
            <span class="icon-chip !h-9 !w-9 !rounded-full"><i data-lucide="bus-front"></i></span>
            <span class="font-display text-[0.95rem] font-extrabold tracking-[-0.02em]">KINETIX TRANS</span>
        </a>

        <nav aria-label="Navigasi utama" class="hidden items-center gap-1 text-sm font-medium lg:flex">
            <a href="#capabilities" class="nav-link" data-scroll-link>Layanan</a>
            <a href="#routes" class="nav-link" data-scroll-link>Rute</a>
            <a href="#process" class="nav-link" data-scroll-link>Cara pesan</a>
            <a href="#studio" class="nav-link" data-scroll-link>Tentang kami</a>
        </nav>

        <div class="flex items-center gap-3">
            <p class="meta hidden items-center gap-1.5 md:flex" aria-label="Waktu lokal Jakarta">
                <i data-lucide="clock-3" class="h-3.5 w-3.5"></i>
                <time class="num" data-clock="Asia/Jakarta">--:--:--</time> WIB
            </p>
            <a href="#contact" class="btn-primary !px-5 !py-2.5 text-sm" data-scroll-link>
                Pesan tiket
            </a>
        </div>
    </div>
</header>
