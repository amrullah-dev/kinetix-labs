<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreInquiryRequest;
use App\Models\Inquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\View\View;

class CompanyProfileController extends Controller
{
    public function index(): View
    {
        return view('home', [
            'studio' => config('kinetix.studio'),
            'capabilities' => config('kinetix.capabilities'),
            'routes' => config('kinetix.routes'),
            'process' => config('kinetix.process'),
            'metrics' => config('kinetix.metrics'),
            'services' => config('kinetix.inquiry.services'),
            'passengers' => config('kinetix.inquiry.passengers'),
        ]);
    }

    public function store(StoreInquiryRequest $request): JsonResponse|RedirectResponse
    {
        $data = $request->safe()->except('website');

        $inquiry = Inquiry::create([
            ...$data,
            // Store a keyed hash instead of the raw IP: enough to spot abuse, no PII at rest.
            'ip_hash' => $request->ip() !== null
                ? hash_hmac('sha256', $request->ip(), (string) config('app.key'))
                : null,
        ]);

        $reference = sprintf('KT-%s-%04d', $inquiry->created_at?->format('ymd'), $inquiry->id);
        $message = 'Permintaan terkirim. Tim kami membalas lewat email atau WhatsApp dalam 1×24 jam.';

        if ($request->expectsJson()) {
            return response()->json([
                'message' => $message,
                'reference' => $reference,
            ], 201);
        }

        return redirect()
            ->to(route('home').'#contact')
            ->with('inquiry_status', $message.' Kode: '.$reference);
    }
}
