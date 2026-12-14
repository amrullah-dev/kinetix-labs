<?php

namespace App\Http\Requests;

use App\Models\Inquiry;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInquiryRequest extends FormRequest
{
    /** Public form: anyone may submit, abuse is limited by throttle + honeypot. */
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $trimOrNull = static fn (mixed $value): mixed => is_string($value)
            ? (trim($value) === '' ? null : trim($value))
            : $value;

        $this->merge([
            'name' => $trimOrNull($this->input('name')),
            'email' => is_string($this->input('email')) ? strtolower(trim($this->input('email'))) : $this->input('email'),
            'phone' => $trimOrNull($this->input('phone')),
            'passengers' => $trimOrNull($this->input('passengers')),
            'travel_date' => $trimOrNull($this->input('travel_date')),
            'message' => $trimOrNull($this->input('message')),
        ]);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'string', 'email:rfc', 'max:191'],
            'phone' => ['nullable', 'string', 'max:30', 'regex:/^[0-9+\-\s().]{8,30}$/'],
            'service' => ['required', 'string', Rule::in(Inquiry::serviceKeys())],
            'passengers' => ['nullable', 'string', Rule::in(Inquiry::passengerKeys())],
            'travel_date' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:today', 'before_or_equal:+1 year'],
            'message' => ['required', 'string', 'min:10', 'max:2000'],
            // Honeypot: real users never see or fill this field.
            'website' => ['prohibited'],
        ];
    }

    /**
     * Pesan validasi dalam Bahasa Indonesia (tanpa perlu publish lang files).
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Isi nama Anda.',
            'name.min' => 'Nama minimal :min karakter.',
            'name.max' => 'Nama maksimal :max karakter.',
            'email.required' => 'Isi alamat email Anda.',
            'email.email' => 'Masukkan email yang valid, misalnya nama@email.com.',
            'email.max' => 'Email maksimal :max karakter.',
            'phone.regex' => 'Nomor WhatsApp hanya boleh berisi angka, spasi, +, atau -.',
            'phone.max' => 'Nomor WhatsApp maksimal :max karakter.',
            'service.required' => 'Pilih layanan yang Anda butuhkan.',
            'service.in' => 'Pilih salah satu layanan yang tersedia.',
            'passengers.in' => 'Pilih salah satu rentang jumlah penumpang.',
            'travel_date.date_format' => 'Format tanggal tidak dikenali.',
            'travel_date.after_or_equal' => 'Tanggal berangkat tidak boleh sebelum hari ini.',
            'travel_date.before_or_equal' => 'Pemesanan paling jauh satu tahun ke depan.',
            'message.required' => 'Tulis rute atau pertanyaan Anda.',
            'message.min' => 'Ceritakan sedikit lebih detail, minimal :min karakter.',
            'message.max' => 'Pesan maksimal :max karakter.',
            'website.prohibited' => 'Pengiriman ditolak.',
        ];
    }
}
