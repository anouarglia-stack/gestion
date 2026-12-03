<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AnnexReference extends Model
{
    protected $fillable = [
        'budget_type',
        'payment_type',
        'article',
        'paragraph',
        'line_number',
        'rubric',
        'reference',
        'creditor',
    ];
}
