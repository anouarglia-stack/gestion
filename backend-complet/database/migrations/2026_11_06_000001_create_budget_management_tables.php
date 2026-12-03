<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'role')) $table->string('role', 24)->default('consultation')->index();
            if (!Schema::hasColumn('users', 'is_active')) $table->boolean('is_active')->default(true);
        });

        Schema::create('budget_lines', function (Blueprint $table) {
            $table->id();
            $table->string('budget_code', 20)->index();
            $table->unsignedInteger('article');
            $table->unsignedInteger('paragraph');
            $table->unsignedInteger('line_number');
            $table->string('title');
            $table->string('group_title')->nullable();
            $table->json('source_values')->nullable();
            $table->timestamps();
            $table->unique(['budget_code','article','paragraph','line_number'], 'budget_line_unique');
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('budget_line_id')->constrained()->cascadeOnDelete();
            $table->string('payment_type', 8)->index(); // RAM ou EXE
            $table->string('budget_type', 8)->nullable(); // INV / EXP
            $table->string('nature')->nullable();
            $table->string('reference')->nullable();
            $table->string('payment_order_number')->nullable()->index();
            $table->date('payment_date')->nullable()->index();
            $table->string('creditor')->nullable()->index();
            $table->decimal('amount', 15, 2);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('credit_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('budget_line_id')->constrained()->cascadeOnDelete();
            $table->string('credit_type', 8)->default('CP'); // CP / CE
            $table->string('movement_type', 16); // addition / restitution
            $table->decimal('amount', 15, 2);
            $table->date('movement_date')->nullable();
            $table->string('reference')->nullable();
            $table->text('reason')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action', 80);
            $table->string('entity_type', 80)->nullable();
            $table->unsignedBigInteger('entity_id')->nullable();
            $table->json('details')->nullable();
            $table->ipAddress('ip_address')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('credit_movements');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('budget_lines');
        Schema::table('users', function (Blueprint $table) {
            if (Schema::hasColumn('users', 'role')) $table->dropColumn('role');
            if (Schema::hasColumn('users', 'is_active')) $table->dropColumn('is_active');
        });
    }
};
