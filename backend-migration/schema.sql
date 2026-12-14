-- ============================================================================
-- LEARNING OS — ESQUEMA RELACIONAL POSTGRESQL (FASE 3: MIGRACIÓN FULL STACK)
-- Normalizado en 3FN para PostgreSQL 16+
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) UNIQUE NOT NULL,
    program_name VARCHAR(160) NOT NULL DEFAULT 'Implementación y Gestión de Bases de Datos',
    daily_target_minutes INT NOT NULL DEFAULT 90 CHECK (daily_target_minutes BETWEEN 15 AND 720),
    certificates_count INT NOT NULL DEFAULT 0 CHECK (certificates_count >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE learning_routes (
    route_id SERIAL PRIMARY KEY,
    slug VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(100) NOT NULL,
    priority_order INT NOT NULL UNIQUE,
    description TEXT NOT NULL
);

CREATE TABLE topics (
    topic_id SERIAL PRIMARY KEY,
    route_id INT NOT NULL REFERENCES learning_routes(route_id) ON DELETE CASCADE,
    sequence_number INT NOT NULL,
    title VARCHAR(160) NOT NULL,
    estimated_minutes INT NOT NULL DEFAULT 60,
    prerequisite_topic_id INT REFERENCES topics(topic_id) ON DELETE SET NULL,
    rationale TEXT NOT NULL,
    theory_summary TEXT NOT NULL,
    mini_project_spec TEXT NOT NULL,
    UNIQUE(route_id, sequence_number)
);

CREATE TABLE user_topic_progress (
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    topic_id INT NOT NULL REFERENCES topics(topic_id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
    quiz_score SMALLINT CHECK (quiz_score BETWEEN 0 AND 100),
    completed_at TIMESTAMPTZ,
    PRIMARY KEY (user_id, topic_id)
);

CREATE TABLE planner_tasks (
    task_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    topic_id INT REFERENCES topics(topic_id) ON DELETE SET NULL,
    title VARCHAR(200) NOT NULL,
    route_label VARCHAR(80) NOT NULL,
    scheduled_date DATE NOT NULL,
    duration_minutes INT NOT NULL DEFAULT 60,
    priority VARCHAR(15) NOT NULL DEFAULT 'Media' CHECK (priority IN ('Alta', 'Media', 'Baja')),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'postponed')),
    notes TEXT,
    reschedule_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tasks_user_date ON planner_tasks(user_id, scheduled_date);

CREATE TABLE exercises (
    exercise_id SERIAL PRIMARY KEY,
    category VARCHAR(50) NOT NULL CHECK (category IN ('Bases de Datos', 'SQL', 'PostgreSQL', 'Python', 'JavaScript')),
    difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('Básico', 'Intermedio', 'Avanzado')),
    statement TEXT NOT NULL,
    hint TEXT NOT NULL,
    solution_code TEXT NOT NULL,
    step_by_step JSONB NOT NULL,
    common_error JSONB NOT NULL
);

CREATE TABLE user_exercise_attempts (
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    exercise_id INT NOT NULL REFERENCES exercises(exercise_id) ON DELETE CASCADE,
    solved BOOLEAN NOT NULL DEFAULT TRUE,
    solved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, exercise_id)
);

CREATE TABLE pomodoro_sessions (
    session_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    topic_id INT REFERENCES topics(topic_id) ON DELETE SET NULL,
    topic_title VARCHAR(160) NOT NULL,
    route_label VARCHAR(80) NOT NULL,
    minutes_focused INT NOT NULL CHECK (minutes_focused > 0),
    session_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE portfolio_projects (
    project_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    title VARCHAR(160) NOT NULL,
    description TEXT NOT NULL,
    technologies TEXT[] NOT NULL,
    screenshot_url TEXT,
    demo_video_url TEXT,
    github_repo_url TEXT,
    key_learnings TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
