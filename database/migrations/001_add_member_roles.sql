-- Migration: 001_add_member_roles
-- Purpose: Introduce role-based access control.

BEGIN;

ALTER TABLE public.members
ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'member';

ALTER TABLE public.members
ADD CONSTRAINT chk_members_role
CHECK (role IN ('member', 'admin'));

COMMIT;