<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Models\BudgetLine;
use App\Models\Payment;
use App\Models\AnnexReference;

Route::get('/dashboard', function () {
    return response()->json([
        'budget_lines' => BudgetLine::count(),
        'payments' => Payment::count(),
        'ram_count' => Payment::where('payment_type', 'RAM')->count(),
        'exe_count' => Payment::where('payment_type', 'EXE')->count(),
        'ram_total' => Payment::where('payment_type', 'RAM')->sum('amount'),
        'exe_total' => Payment::where('payment_type', 'EXE')->sum('amount'),
    ]);
});

Route::get('/budget-lines', function (Request $request) {
    $search = $request->query('search');

    $lines = BudgetLine::with([
        'payments:id,budget_line_id,payment_type,budget_type,exercise,engagement_year,nature,reference,payment_object,payment_order_number,transfer_order_number,amount,creditor,payment_date'
    ])
        ->when($search, function ($query, $search) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('budget_code', 'like', "%{$search}%")
                  ->orWhere('article', 'like', "%{$search}%")
                  ->orWhere('paragraph', 'like', "%{$search}%");
            });
        })
        ->orderBy('budget_code')
        ->orderBy('article')
        ->orderBy('paragraph')
        ->get();

    return response()->json(['data' => $lines]);
});

use App\Http\Controllers\Api\AuthController;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
});

use App\Http\Controllers\Api\UserController;

Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    Route::get('/users', [UserController::class, 'index']);
    Route::post('/users', [UserController::class, 'store']);
    Route::put('/users/{user}', [UserController::class, 'update']);
    Route::patch('/users/{user}/status', [UserController::class, 'toggleStatus']);
    Route::delete('/users/{user}', [UserController::class, 'destroy']);
});

use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\AnnexReferenceController;

Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    Route::post('/payments', [PaymentController::class, 'store']);
    Route::put('/payments/{payment}', [PaymentController::class, 'update']);
    Route::delete('/payments/{payment}', [PaymentController::class, 'destroy']);
});
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    Route::post('/annexes/import', [AnnexReferenceController::class, 'import']);
});
Route::middleware(['auth:sanctum', 'admin'])->get('/admin/annex-references', function (Request $request) {
    $references = AnnexReference::where('budget_type', $request->query('budget_type'))
        ->where('payment_type', $request->query('payment_type'))
        ->where('article', $request->query('article'))
        ->where('paragraph', $request->query('paragraph'))
        ->where('line_number', $request->query('line_number'))
        ->get(['id', 'reference', 'creditor']);

    return response()->json(['data' => $references]);
});