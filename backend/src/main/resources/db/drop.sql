-- Runs first when spring.sql.init.mode=always: wipes every table, view,
-- trigger and function, so the scripts after it can rebuild the database.
DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;
