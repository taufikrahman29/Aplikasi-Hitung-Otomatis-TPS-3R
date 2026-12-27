<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transaction extends Model
{
    use HasFactory;

    public const DEFAULT_UNIT_PRICE = 300000;

    protected $fillable = [
        'invoice_number',
        'transport_date',
        'waste_name',
        'cator_count',
        'unit_price',
        'total_cost',
        'officer_name',
        'notes',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'transport_date' => 'date:Y-m-d',
            'cator_count' => 'integer',
            'unit_price' => 'integer',
            'total_cost' => 'integer',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}

