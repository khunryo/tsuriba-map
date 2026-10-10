-- READ ONLY. Run against the existing Sites D1 binding DB, after export/backup.
-- User identification supplied 2026-10-11: 大津港, default display name,
-- approximately one month ago. There are multiple ports with this name;
-- review the candidate content/photo and author before changing any records.
SELECT COUNT(*) AS total_posts,
       SUM(CASE WHEN hidden = 0 THEN 1 ELSE 0 END) AS visible_posts,
       SUM(CASE WHEN hidden = 1 THEN 1 ELSE 0 END) AS hidden_posts
FROM posts;

SELECT p.id, p.spot, p.species, p.fishing_date, p.created_at,
       p.display_name, p.author_id, p.hidden, p.photo_key,
       s.reason AS suspension_reason, s.created_at AS suspension_at,
       (SELECT COUNT(*) FROM post_reports r WHERE r.post_id = p.id) AS report_count
FROM posts p
LEFT JOIN suspended_authors s ON s.author_id = p.author_id
WHERE p.spot LIKE '%大津%'
  AND (p.created_at >= '2026-08-25' AND p.created_at < '2026-10-01'
       OR p.fishing_date >= '2026-08-25' AND p.fishing_date < '2026-10-01')
ORDER BY p.created_at DESC
LIMIT 30;
