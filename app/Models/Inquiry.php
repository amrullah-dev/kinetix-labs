<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * A trip booking/question submitted through the public contact form.
 *
 * @property int $id
 * @property string $name
 * @property string $email
 * @property string|null $phone
 * @property string $service
 * @property string|null $passengers
 * @property \Illuminate\Support\Carbon|null $travel_date
 * @property string $message
 * @property string $status
 * @property string|null $ip_hash
 */
class Inquiry extends Model
{
    public const STATUS_NEW = 'new';

    /** @var list<string> */
    protected $fillable = [
        'name',
        'email',
        'phone',
        'service',
        'passengers',
        'travel_date',
        'message',
        'ip_hash',
    ];

    /** Never leak the hashed IP when the model is serialized. */
    protected $hidden = ['ip_hash'];

    protected $attributes = [
        'status' => self::STATUS_NEW,
    ];

    protected function casts(): array
    {
        return [
            'travel_date' => 'date',
        ];
    }

    /**
     * Allowed service keys, sourced from the company content config.
     *
     * @return list<string>
     */
    public static function serviceKeys(): array
    {
        return array_keys(config('kinetix.inquiry.services', []));
    }

    /**
     * Allowed passenger-range keys, sourced from the company content config.
     *
     * @return list<string>
     */
    public static function passengerKeys(): array
    {
        return array_map('strval', array_keys(config('kinetix.inquiry.passengers', [])));
    }
}
