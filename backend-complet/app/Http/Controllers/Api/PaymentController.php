<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PaymentController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'budget_line_id' => ['required', 'exists:budget_lines,id'],
            'payment_type' => ['required', Rule::in(['RAM', 'EXE'])],
            'exercise' => ['required', 'integer', Rule::in([2026])],
            'engagement_year' => [
                'nullable',
                'required_if:payment_type,RAM',
                'integer',
                'max:2025',
            ],
            'nature' => ['nullable', 'string', 'max:255'],
            'reference' => ['nullable', 'string', 'max:255'],
            'payment_object' => ['nullable', 'string', 'max:255'],
            'payment_order_number' => ['nullable', 'string', 'max:255'],
            'transfer_order_number' => ['nullable', 'string', 'max:255'],
            'payment_date' => ['nullable', 'date'],
            'creditor' => ['nullable', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'gt:0'],
        ]);

        if ($data['payment_type'] === 'EXE') {
            $data['engagement_year'] = null;
        }

        $data['created_by'] = $request->user()->id;

        $payment = Payment::create($data);

        return response()->json([
            'message' => 'Paiement enregistré avec succès.',
            'payment' => $payment,
        ], 201);
    }

    public function update(Request $request, Payment $payment)
    {
        $data = $request->validate([
            'budget_line_id' => ['required', 'exists:budget_lines,id'],
            'payment_type' => ['required', Rule::in(['RAM', 'EXE'])],
            'exercise' => ['required', 'integer', Rule::in([2026])],
            'engagement_year' => [
                'nullable',
                'required_if:payment_type,RAM',
                'integer',
                'max:2025',
            ],
            'nature' => ['nullable', 'string', 'max:255'],
            'reference' => ['nullable', 'string', 'max:255'],
            'payment_object' => ['nullable', 'string', 'max:255'],
            'payment_order_number' => ['nullable', 'string', 'max:255'],
            'transfer_order_number' => ['nullable', 'string', 'max:255'],
            'payment_date' => ['nullable', 'date'],
            'creditor' => ['nullable', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'gt:0'],
        ]);

        if ($data['payment_type'] === 'EXE') {
            $data['engagement_year'] = null;
        }

        $payment->update($data);

        return response()->json([
            'message' => 'Paiement modifié avec succès.',
            'payment' => $payment,
        ]);
    }

    public function destroy(Payment $payment)
    {
        $payment->delete();

        return response()->json([
            'message' => 'Paiement supprimé avec succès.',
        ]);
    }
}
