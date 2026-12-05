-- The page builder and the navigation editor are gone. Rules, Privacy and
-- Terms become fixed pages (/rules, /privacy, /terms) whose Markdown lives in
-- site_settings as page_rules, page_privacy and page_terms. Their text blocks
-- are copied across first, in block order; other block types had no text.
INSERT INTO site_settings (key, value)
SELECT 'page_' || p.slug, string_agg(b.content->>'markdown', E'\n\n' ORDER BY b.position, b.id)
FROM pages p
JOIN page_blocks b ON b.page_id = p.id
WHERE p.slug IN ('rules', 'privacy', 'terms')
  AND b.type = 'text'
  AND coalesce(b.content->>'markdown', '') <> ''
GROUP BY p.slug
ON CONFLICT (key) DO NOTHING;

-- Footer links that pointed at /p/<slug> now go straight to /<slug>.
UPDATE site_settings SET value = replace(value, '"/p/', '"/') WHERE key = 'footer_columns';

DROP TABLE tabs;
DROP TABLE page_blocks;
DROP TABLE pages;
