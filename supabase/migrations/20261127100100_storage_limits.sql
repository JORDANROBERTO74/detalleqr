-- Server-side storage limits. The presign route is a convenience; the bucket is
-- the enforcement point, so a forged Content-Type or size cannot bypass it.

update storage.buckets
set file_size_limit = 31457280, -- 30 MB, the video cap
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
where id = 'cards';
