-- PostgreSQL runs this file only when the data volume is initialized.
-- Metabase needs its own database instead of storing its application state in
-- the grocery application database.
SELECT 'CREATE DATABASE metabase_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'metabase_db')
\gexec
