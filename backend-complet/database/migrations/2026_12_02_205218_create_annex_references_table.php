
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('annex_references', function (Blueprint $table) {
            $table->id();

            $table->string('budget_type'); 
            $table->string('payment_type');

            $table->unsignedInteger('article');
            $table->unsignedInteger('paragraph');
            $table->unsignedInteger('line_number');

            $table->string('rubric')->nullable();

            $table->string('reference')->nullable();
            $table->string('creditor')->nullable();

            $table->timestamps();

            $table->index([
                'budget_type',
                'payment_type',
                'article',
                'paragraph',
                'line_number'
            ], 'annex_references_lookup_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('annex_references');
    }
};
