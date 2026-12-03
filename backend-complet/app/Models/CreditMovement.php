<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class CreditMovement extends Model {
 protected $fillable=['budget_line_id','credit_type','movement_type','amount','movement_date','reference','reason','created_by'];
 protected $casts=['movement_date'=>'date','amount'=>'decimal:2'];
 public function line(){return $this->belongsTo(BudgetLine::class,'budget_line_id');}
}
