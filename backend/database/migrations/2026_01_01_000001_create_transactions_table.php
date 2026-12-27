<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->string('invoice_number')->unique();
            $table->date('transport_date')->index();
            $table->string('waste_name')->default('Limbah Sampah Domestik');
            $table->unsignedTinyInteger('cator_count');
            $table->unsignedBigInteger('unit_price')->default(300000);
            $table->unsignedBigInteger('total_cost');
            $table->string('officer_name')->default('Tim TPS 3R Jembarmanah');
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};

