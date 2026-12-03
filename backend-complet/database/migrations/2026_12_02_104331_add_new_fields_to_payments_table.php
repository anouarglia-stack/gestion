<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->unsignedSmallInteger('exercise')->default(2026);
            $table->unsignedSmallInteger('engagement_year')->nullable();
            $table->string('payment_object')->nullable();
            $table->string('transfer_order_number')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropColumn([
                'exercise',
                'engagement_year',
                'payment_object',
                'transfer_order_number',
            ]);
        });
    }
};
