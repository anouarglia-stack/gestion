<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    protected $fillable = [
        'budget_line_id',
        'payment_type',
        'budget_type',
        'exercise',
        'engagement_year',
        'nature',
        'reference',
        'payment_object',
        'payment_order_number',
        'transfer_order_number',
        'payment_date',
        'creditor',
        'amount',
        'created_by',
        'source_key',
    ];

    protected $casts = [
        'exercise' => 'integer',
        'engagement_year' => 'integer',
        'payment_date' => 'date',
        'amount' => 'decimal:2',
    ];

    public function line()
    {
        return $this->belongsTo(BudgetLine::class, 'budget_line_id');
    }
}
