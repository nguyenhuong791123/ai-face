# DB設計

## 1. 概要
- ORM: SQLAlchemy
- Migration: Alembic

## 2. テーブル設計
- `users`
  - `id` (Primary Key)
  - `username`
  - `password_hash`
- `students`
  - `id` (Primary Key)
  - `user_id` (Foreign Key)
  - `name`
  - `grade`
- `courses`
  - `id` (Primary Key)
  - `name`
  - `description`
- `enrollments`
  - `id` (Primary Key)
  - `student_id` (Foreign Key)
  - `course_id` (Foreign Key)
  - `enrollment_date`
``