<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class BudgetLine extends Model {
 protected $fillable=['budget_code','article','paragraph','line_number','title','group_title','source_values'];
 protected $casts=['source_values'=>'array'];
 public function payments(){return $this->hasMany(Payment::class);}
 public function creditMovements(){return $this->hasMany(CreditMovement::class);}
}
