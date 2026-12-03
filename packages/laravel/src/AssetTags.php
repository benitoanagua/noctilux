<?php

declare(strict_types=1);

namespace Noctilux\Laravel;

final class AssetTags
{
    public static function base(string $cssUrl, string $jsUrl, bool $includeJs = true): string
    {
        $tags = [
            sprintf('<link rel="stylesheet" href="%s">', self::escape($cssUrl)),
        ];

        if ($includeJs) {
            $tags[] = sprintf('<script src="%s" defer></script>', self::escape($jsUrl));
        }

        return implode("\n", $tags);
    }

    public static function recipes(string $cssUrl): string
    {
        return sprintf('<link rel="stylesheet" href="%s">', self::escape($cssUrl));
    }

    private static function escape(string $value): string
    {
        return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}
