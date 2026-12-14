<?php

use App\Http\Controllers\CompanyProfileController;
use Illuminate\Support\Facades\Route;

Route::get('/', [CompanyProfileController::class, 'index'])->name('home');

Route::post('/inquiries', [CompanyProfileController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('inquiries.store');
