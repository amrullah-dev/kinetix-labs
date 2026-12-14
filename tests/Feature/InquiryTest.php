<?php

namespace Tests\Feature;

use App\Models\Inquiry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class InquiryTest extends TestCase
{
    use RefreshDatabase;

    /** @return array<string, string> */
    private function validPayload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'Ayu Pratiwi',
            'email' => 'Ayu@Example.com',
            'phone' => '+62 812 0000 0000',
            'service' => 'pariwisata',
            'passengers' => '31+',
            'travel_date' => now()->addWeek()->format('Y-m-d'),
            'message' => 'Butuh 1 big bus untuk study tour Jakarta–Yogyakarta.',
        ], $overrides);
    }

    public function test_home_page_renders_in_indonesian(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertSee('lang="id"', false)
            ->assertSee('KINETIX TRANS')
            ->assertSee('Rute populer')
            ->assertSee('id="webgl"', false);
    }

    public function test_valid_inquiry_is_stored_via_json(): void
    {
        $this->postJson(route('inquiries.store'), $this->validPayload())
            ->assertCreated()
            ->assertJsonStructure(['message', 'reference'])
            ->assertJsonMissingPath('ip_hash');

        $this->assertDatabaseHas('inquiries', [
            'email' => 'ayu@example.com',
            'service' => 'pariwisata',
            'passengers' => '31+',
            'status' => Inquiry::STATUS_NEW,
        ]);
        $this->assertNotNull(Inquiry::first()->ip_hash);
    }

    public function test_optional_fields_may_be_empty(): void
    {
        $this->postJson(route('inquiries.store'), $this->validPayload([
            'phone' => '',
            'passengers' => '',
            'travel_date' => '',
        ]))->assertCreated();

        $this->assertDatabaseHas('inquiries', ['phone' => null, 'passengers' => null, 'travel_date' => null]);
    }

    public function test_non_json_submission_redirects_with_status(): void
    {
        $this->post(route('inquiries.store'), $this->validPayload())
            ->assertRedirect(route('home').'#contact')
            ->assertSessionHas('inquiry_status');
    }

    public function test_invalid_inquiry_is_rejected_with_indonesian_messages(): void
    {
        $this->postJson(route('inquiries.store'), $this->validPayload([
            'email' => 'bukan-email',
            'service' => 'pesawat',
            'travel_date' => now()->subDay()->format('Y-m-d'),
            'message' => 'pendek',
        ]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email', 'service', 'travel_date', 'message'])
            ->assertJsonPath('errors.travel_date.0', 'Tanggal berangkat tidak boleh sebelum hari ini.');

        $this->assertDatabaseCount('inquiries', 0);
    }

    public function test_honeypot_blocks_bots(): void
    {
        $this->postJson(route('inquiries.store'), $this->validPayload(['website' => 'http://spam.test']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['website']);

        $this->assertDatabaseCount('inquiries', 0);
    }

    public function test_submissions_are_rate_limited(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson(route('inquiries.store'), $this->validPayload())->assertCreated();
        }

        $this->postJson(route('inquiries.store'), $this->validPayload())->assertTooManyRequests();
    }
}
