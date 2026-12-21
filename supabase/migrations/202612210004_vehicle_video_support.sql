-- KETAM MOTORS: optional vehicle video support
alter table public.vehicles add column if not exists video_url text;

-- Keep media uploads in the existing public bucket, with a 50 MB ceiling for walk-around videos.
update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','image/avif','image/gif','video/mp4','video/webm','video/quicktime']
where id = 'vehicle-photos';
