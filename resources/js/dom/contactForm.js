/**
 * Progressive enhancement for the booking form: submits via fetch and renders
 * Laravel validation errors inline. Without JS the form still posts normally.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9+\-\s().]{8,30}$/;

const STATUS_MESSAGES = {
    419: 'Sesi Anda sudah habis. Muat ulang halaman lalu kirim lagi.',
    429: 'Terlalu banyak permintaan dari koneksi ini. Tunggu satu menit lalu kirim lagi.',
    network: 'Server tidak bisa dihubungi. Periksa koneksi internet lalu kirim lagi.',
    server: 'Permintaan belum tersimpan. Kirim lagi, atau hubungi kami lewat email.',
};

/** Today's date in the visitor's local time, as YYYY-MM-DD. */
function today() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Client-side checks mirror StoreInquiryRequest so most errors show before a round trip. */
function validate(form) {
    const data = new FormData(form);
    const errors = {};
    const value = (key) => String(data.get(key) ?? '').trim();

    if (value('name').length < 2) errors.name = 'Isi nama Anda.';
    if (!EMAIL_PATTERN.test(value('email'))) errors.email = 'Masukkan email yang valid, misalnya nama@email.com.';
    if (value('phone') && !PHONE_PATTERN.test(value('phone'))) {
        errors.phone = 'Nomor WhatsApp hanya boleh berisi angka, spasi, +, atau -.';
    }
    if (value('travel_date') && value('travel_date') < today()) {
        errors.travel_date = 'Tanggal berangkat tidak boleh sebelum hari ini.';
    }
    if (!value('service')) errors.service = 'Pilih layanan yang Anda butuhkan.';
    if (value('message').length < 10) errors.message = 'Ceritakan sedikit lebih detail, minimal 10 karakter.';

    return errors;
}

function clearErrors(form) {
    form.querySelectorAll('[data-error-for]').forEach((el) => {
        el.textContent = '';
    });
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
}

/** @param {Record<string, string | string[]>} errors */
function showErrors(form, errors) {
    let firstInvalid = null;

    Object.entries(errors).forEach(([field, messages]) => {
        const message = Array.isArray(messages) ? messages[0] : messages;
        const slot = form.querySelector(`[data-error-for="${CSS.escape(field)}"]`);
        if (slot) slot.textContent = message;

        const input = form.querySelector(`[name="${CSS.escape(field)}"]`);
        if (input) {
            input.setAttribute('aria-invalid', 'true');
            firstInvalid ??= input;
        }
    });

    firstInvalid?.focus();
}

/**
 * @param {{ onSuccess?: () => void }} [options]
 */
export function initContactForm({ onSuccess } = {}) {
    const form = document.querySelector('[data-contact-form]');
    if (!form) return;

    const submit = form.querySelector('[data-submit]');
    const label = form.querySelector('[data-submit-label]');
    const status = form.querySelector('[data-form-status]');
    const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? '';
    const idleLabel = label?.textContent ?? 'Kirim permintaan';

    const setBusy = (busy) => {
        submit.disabled = busy;
        if (label) label.textContent = busy ? 'Mengirim…' : idleLabel;
    };

    const setStatus = (text) => {
        if (status) status.textContent = text;
    };

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearErrors(form);
        setStatus('');

        const clientErrors = validate(form);
        if (Object.keys(clientErrors).length) {
            showErrors(form, clientErrors);
            return;
        }

        setBusy(true);

        let response;
        try {
            response = await fetch(form.action, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': token,
                    'X-Requested-With': 'XMLHttpRequest',
                },
                body: new FormData(form),
                credentials: 'same-origin',
            });
        } catch (error) {
            console.error('Inquiry request failed', error);
            setStatus(STATUS_MESSAGES.network);
            setBusy(false);
            return;
        }

        /** @type {unknown} */
        let payload = null;
        try {
            payload = await response.json();
        } catch {
            payload = null; // non-JSON body (e.g. HTML error page); handled by status code below
        }

        setBusy(false);

        if (response.status === 201 && payload && typeof payload === 'object') {
            const { message, reference } = /** @type {{ message?: string, reference?: string }} */ (payload);
            form.reset();
            setStatus(`${message ?? 'Permintaan terkirim.'} Kode: ${reference ?? '-'}`);
            onSuccess?.();
            return;
        }

        if (response.status === 422 && payload && typeof payload === 'object' && 'errors' in payload) {
            showErrors(form, /** @type {{ errors: Record<string, string[]> }} */ (payload).errors);
            setStatus('Periksa kolom yang ditandai.');
            return;
        }

        setStatus(STATUS_MESSAGES[response.status] ?? STATUS_MESSAGES.server);
    });
}
