<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('billing_documents')) {
            Schema::create('billing_documents', function (Blueprint $table) {
                $table->id();
                $table->string('doc_number', 100)->unique();
                $table->date('invoice_date');
                $table->date('handover_date');
                $table->date('period_start');
                $table->date('period_end');
                $table->string('client_name')->default('PT YIYI JAYA PACKAGING');
                $table->string('client_address', 500)->default('Cicalengka – Bandung, Jawa Barat');
                $table->string('signer_name')->default('M. Yakub');
                $table->string('handover_signer')->default('Taufik');
                $table->unsignedInteger('total_days')->default(0);
                $table->unsignedInteger('total_frequency')->default(0);
                $table->unsignedInteger('total_cator')->default(0);
                $table->unsignedBigInteger('unit_price')->default(300000);
                $table->unsignedBigInteger('total_amount')->default(0);
                $table->text('terbilang')->nullable();
                $table->longText('items_json')->nullable();
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        // Intentionally left non-destructive to protect production document history.
    }
};

