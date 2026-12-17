<?php
/**
 * Plugin Name: Gramaty Gold Price (Egypt)
 * Plugin URI:  https://gramaty.app/api
 * Description: Live gold prices in Egypt from the free Gramaty API. Shortcode: [gramaty_gold] or [gramaty_gold karats="24,21,18,gold_pound"].
 * Version:     1.0.0
 * License:     MIT
 *
 * أسعار الذهب في مصر من واجهة جراماتي المجانية. ضع [gramaty_gold] في أي صفحة أو مقال.
 * The price is cached for 60 seconds (it never changes faster), so your site sends at most one request a minute.
 * If the API cannot be reached, the last price that was fetched is shown with its time.
 * The source line under the table is required by the data license (CC BY 4.0): keep it.
 */

if (!defined('ABSPATH')) {
    exit;
}

const GRAMATY_GOLD_API = 'https://api.gramaty.app/v1/latest.json';
const GRAMATY_GOLD_NAMES = array(
    '24' => 'جرام عيار 24',
    '22' => 'جرام عيار 22',
    '21' => 'جرام عيار 21',
    '18' => 'جرام عيار 18',
    '14' => 'جرام عيار 14',
    'gold_pound' => 'الجنيه الذهب',
);

/** latest.json, cached for a minute; on failure the last good copy (or null). */
function gramaty_gold_latest()
{
    $cached = get_transient('gramaty_gold_latest');
    if (is_array($cached)) {
        return $cached;
    }
    $response = wp_remote_get(GRAMATY_GOLD_API, array(
        'timeout' => 5,
        // Name your site, so Gramaty can reach you before any change
        'user-agent' => 'gramaty-wordpress/1.0 (' . home_url() . ')',
    ));
    $data = null;
    if (!is_wp_error($response) && wp_remote_retrieve_response_code($response) === 200) {
        $data = json_decode(wp_remote_retrieve_body($response), true);
    }
    if (is_array($data) && isset($data['prices'], $data['checked_at'])) {
        set_transient('gramaty_gold_latest', $data, 60);
        update_option('gramaty_gold_last_good', $data, false);
        return $data;
    }
    $last = get_option('gramaty_gold_last_good');
    return is_array($last) ? $last : null;
}

function gramaty_gold_shortcode($atts)
{
    $atts = shortcode_atts(array('karats' => '21,gold_pound'), $atts, 'gramaty_gold');
    $keys = array();
    foreach (explode(',', $atts['karats']) as $key) {
        $key = trim($key) === 'pound' ? 'gold_pound' : trim($key);
        if (array_key_exists($key, GRAMATY_GOLD_NAMES) && !in_array($key, $keys, true)) {
            $keys[] = $key;
        }
    }
    if (!$keys) {
        $keys = array('21', 'gold_pound');
    }
    $data = gramaty_gold_latest();
    $page = is_array($data) && !empty($data['canonical_page']) ? $data['canonical_page'] : 'https://gramaty.app/prices';
    if (!$data) {
        return '<p>أسعار الذهب اليوم على <a href="https://gramaty.app/prices">جراماتي (gramaty.app)</a></p>';
    }
    $rows = '';
    foreach ($keys as $key) {
        $price = isset($data['prices'][$key]) ? $data['prices'][$key] : array();
        $rows .= '<tr><th scope="row">' . esc_html(GRAMATY_GOLD_NAMES[$key]) . '</th>'
            . '<td>' . esc_html(isset($price['buy']) ? number_format((float) $price['buy']) : '—') . '</td>'
            . '<td>' . esc_html(isset($price['sell']) ? number_format((float) $price['sell']) : '—') . '</td></tr>';
    }
    $time = wp_date('j F، g:i a', strtotime($data['checked_at']), new DateTimeZone('Africa/Cairo'));
    return '<table class="gramaty-gold"><thead><tr><th scope="col">بالجنيه المصري</th><th scope="col">شراء</th><th scope="col">بيع</th></tr></thead>'
        . '<tbody>' . $rows . '</tbody></table>'
        . '<p class="gramaty-gold-source">آخر تحديث: ' . esc_html($time)
        . ' · المصدر: <a href="' . esc_url($page) . '">جراماتي (gramaty.app)</a></p>';
}
add_shortcode('gramaty_gold', 'gramaty_gold_shortcode');
