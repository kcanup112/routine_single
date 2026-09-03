--
-- PostgreSQL database dump
--

\restrict CIkhlUVZXBBGyKtd8zmAWr3GdusVYuz3C57pIXty0PRN8CSYhGZm5bBXZdS8nv6

-- Dumped from database version 15.17
-- Dumped by pg_dump version 15.17

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: calendar_events; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.calendar_events (
    id integer NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    start_date date NOT NULL,
    end_date date NOT NULL,
    start_time time without time zone,
    end_time time without time zone,
    event_type character varying(50) NOT NULL,
    class_id integer,
    teacher_id integer,
    location character varying(255),
    is_all_day boolean DEFAULT false,
    status character varying(20) DEFAULT 'scheduled'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by integer,
    deleted_at timestamp without time zone
);


ALTER TABLE public.calendar_events OWNER TO kec_admin;

--
-- Name: calendar_events_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.calendar_events_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.calendar_events_id_seq OWNER TO kec_admin;

--
-- Name: calendar_events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.calendar_events_id_seq OWNED BY public.calendar_events.id;


--
-- Name: class_period_overrides; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.class_period_overrides (
    id integer NOT NULL,
    class_id integer NOT NULL,
    period_id integer NOT NULL,
    custom_start_time time without time zone NOT NULL,
    custom_end_time time without time zone NOT NULL,
    reason text,
    effective_from date,
    effective_to date,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.class_period_overrides OWNER TO kec_admin;

--
-- Name: TABLE class_period_overrides; Type: COMMENT; Schema: public; Owner: kec_admin
--

COMMENT ON TABLE public.class_period_overrides IS 'Custom period timings for specific classes when they differ from shift defaults';


--
-- Name: class_period_overrides_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.class_period_overrides_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.class_period_overrides_id_seq OWNER TO kec_admin;

--
-- Name: class_period_overrides_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.class_period_overrides_id_seq OWNED BY public.class_period_overrides.id;


--
-- Name: class_routine_entries; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.class_routine_entries (
    id integer NOT NULL,
    class_id integer,
    day_id integer,
    period_id integer,
    subject_id integer,
    is_lab boolean,
    is_half_lab boolean,
    num_periods integer,
    lead_teacher_id integer,
    assist_teacher_1_id integer,
    assist_teacher_2_id integer,
    assist_teacher_3_id integer,
    "group" character varying,
    lab_room character varying,
    lab_group_id character varying
);


ALTER TABLE public.class_routine_entries OWNER TO kec_admin;

--
-- Name: class_routine_entries_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.class_routine_entries_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.class_routine_entries_id_seq OWNER TO kec_admin;

--
-- Name: class_routine_entries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.class_routine_entries_id_seq OWNED BY public.class_routine_entries.id;


--
-- Name: class_routines; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.class_routines (
    id integer NOT NULL,
    class_id integer NOT NULL,
    day_id integer NOT NULL,
    period_id integer NOT NULL,
    semester_subject_id integer,
    teacher_id integer,
    room_id integer,
    is_active boolean DEFAULT true,
    notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp without time zone
);


ALTER TABLE public.class_routines OWNER TO kec_admin;

--
-- Name: class_routines_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.class_routines_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.class_routines_id_seq OWNER TO kec_admin;

--
-- Name: class_routines_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.class_routines_id_seq OWNED BY public.class_routines.id;


--
-- Name: classes; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.classes (
    id integer NOT NULL,
    semester_id integer NOT NULL,
    shift_id integer,
    name character varying(200) NOT NULL,
    section character varying(50),
    student_capacity integer DEFAULT 60,
    current_strength integer DEFAULT 0,
    is_active boolean DEFAULT true,
    academic_year character varying(20),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp without time zone,
    department_id integer,
    room_no character varying(50),
    effective_date date
);


ALTER TABLE public.classes OWNER TO kec_admin;

--
-- Name: TABLE classes; Type: COMMENT; Schema: public; Owner: kec_admin
--

COMMENT ON TABLE public.classes IS 'Classes are now assigned to shifts, inheriting the shift''s period structure';


--
-- Name: classes_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.classes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.classes_id_seq OWNER TO kec_admin;

--
-- Name: classes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.classes_id_seq OWNED BY public.classes.id;


--
-- Name: days; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.days (
    id integer NOT NULL,
    name character varying(50) NOT NULL,
    day_number integer NOT NULL,
    is_working_day boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.days OWNER TO kec_admin;

--
-- Name: days_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.days_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.days_id_seq OWNER TO kec_admin;

--
-- Name: days_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.days_id_seq OWNED BY public.days.id;


--
-- Name: departments; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.departments (
    id integer NOT NULL,
    name character varying(200) NOT NULL,
    code character varying(50),
    description text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp without time zone
);


ALTER TABLE public.departments OWNER TO kec_admin;

--
-- Name: departments_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.departments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.departments_id_seq OWNER TO kec_admin;

--
-- Name: departments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.departments_id_seq OWNED BY public.departments.id;


--
-- Name: in_app_notifications; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.in_app_notifications (
    id integer NOT NULL,
    title character varying(255) NOT NULL,
    body text,
    url character varying(500),
    tag character varying(100),
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.in_app_notifications OWNER TO kec_admin;

--
-- Name: in_app_notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.in_app_notifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.in_app_notifications_id_seq OWNER TO kec_admin;

--
-- Name: in_app_notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.in_app_notifications_id_seq OWNED BY public.in_app_notifications.id;


--
-- Name: periods; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.periods (
    id integer NOT NULL,
    shift_id integer NOT NULL,
    period_number integer NOT NULL,
    name character varying(100),
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    type character varying(20) NOT NULL,
    is_teaching_period boolean DEFAULT true,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT periods_type_check CHECK (((type)::text = ANY ((ARRAY['teaching'::character varying, 'break'::character varying, 'lunch'::character varying])::text[])))
);


ALTER TABLE public.periods OWNER TO kec_admin;

--
-- Name: TABLE periods; Type: COMMENT; Schema: public; Owner: kec_admin
--

COMMENT ON TABLE public.periods IS 'Auto-generated periods based on shift configuration';


--
-- Name: periods_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.periods_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.periods_id_seq OWNER TO kec_admin;

--
-- Name: periods_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.periods_id_seq OWNED BY public.periods.id;


--
-- Name: position_rates; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.position_rates (
    id integer NOT NULL,
    "position" character varying NOT NULL,
    rate double precision NOT NULL
);


ALTER TABLE public.position_rates OWNER TO kec_admin;

--
-- Name: position_rates_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.position_rates_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.position_rates_id_seq OWNER TO kec_admin;

--
-- Name: position_rates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.position_rates_id_seq OWNED BY public.position_rates.id;


--
-- Name: programmes; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.programmes (
    id integer NOT NULL,
    department_id integer,
    name character varying(200) NOT NULL,
    code character varying(50),
    duration_years integer,
    description text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp without time zone
);


ALTER TABLE public.programmes OWNER TO kec_admin;

--
-- Name: programmes_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.programmes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.programmes_id_seq OWNER TO kec_admin;

--
-- Name: programmes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.programmes_id_seq OWNED BY public.programmes.id;


--
-- Name: push_subscriptions; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.push_subscriptions (
    id integer NOT NULL,
    user_id integer,
    endpoint text NOT NULL,
    p256dh text NOT NULL,
    auth character varying(255) NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.push_subscriptions OWNER TO kec_admin;

--
-- Name: push_subscriptions_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.push_subscriptions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.push_subscriptions_id_seq OWNER TO kec_admin;

--
-- Name: push_subscriptions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.push_subscriptions_id_seq OWNED BY public.push_subscriptions.id;


--
-- Name: rooms; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.rooms (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    room_number character varying(50),
    building character varying(100),
    capacity integer,
    type character varying(50),
    facilities text[],
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp without time zone,
    description text,
    floor character varying(50),
    room_type character varying(50),
    is_available boolean DEFAULT true
);


ALTER TABLE public.rooms OWNER TO kec_admin;

--
-- Name: rooms_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.rooms_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.rooms_id_seq OWNER TO kec_admin;

--
-- Name: rooms_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.rooms_id_seq OWNED BY public.rooms.id;


--
-- Name: semester_subjects; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.semester_subjects (
    id integer NOT NULL,
    semester_id integer NOT NULL,
    subject_id integer NOT NULL,
    periods_per_week integer DEFAULT 3,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp without time zone
);


ALTER TABLE public.semester_subjects OWNER TO kec_admin;

--
-- Name: semester_subjects_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.semester_subjects_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.semester_subjects_id_seq OWNER TO kec_admin;

--
-- Name: semester_subjects_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.semester_subjects_id_seq OWNED BY public.semester_subjects.id;


--
-- Name: semesters; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.semesters (
    id integer NOT NULL,
    programme_id integer NOT NULL,
    name character varying(100) NOT NULL,
    semester_number integer,
    description text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp without time zone,
    academic_year character varying(20),
    start_date date,
    end_date date,
    is_active boolean DEFAULT true
);


ALTER TABLE public.semesters OWNER TO kec_admin;

--
-- Name: semesters_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.semesters_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.semesters_id_seq OWNER TO kec_admin;

--
-- Name: semesters_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.semesters_id_seq OWNED BY public.semesters.id;


--
-- Name: shifts; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.shifts (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    working_days integer[] DEFAULT '{0,1,2,3,4,5}'::integer[] NOT NULL,
    period_duration integer DEFAULT 50 NOT NULL,
    break_after_periods integer[] DEFAULT '{2,4}'::integer[],
    break_durations integer[] DEFAULT '{15,60}'::integer[],
    is_active boolean DEFAULT true,
    is_default boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp without time zone
);


ALTER TABLE public.shifts OWNER TO kec_admin;

--
-- Name: TABLE shifts; Type: COMMENT; Schema: public; Owner: kec_admin
--

COMMENT ON TABLE public.shifts IS 'Different shifts (Morning, Day, Evening) with their timing and period configuration';


--
-- Name: shifts_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.shifts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.shifts_id_seq OWNER TO kec_admin;

--
-- Name: shifts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.shifts_id_seq OWNED BY public.shifts.id;


--
-- Name: subjects; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.subjects (
    id integer NOT NULL,
    department_id integer,
    name character varying(200) NOT NULL,
    code character varying(50),
    credit_hours integer,
    type character varying(50),
    description text,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp without time zone,
    is_lab boolean DEFAULT false
);


ALTER TABLE public.subjects OWNER TO kec_admin;

--
-- Name: subjects_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.subjects_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.subjects_id_seq OWNER TO kec_admin;

--
-- Name: subjects_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.subjects_id_seq OWNED BY public.subjects.id;


--
-- Name: teacher_effective_loads; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.teacher_effective_loads (
    id integer NOT NULL,
    teacher_id integer NOT NULL,
    effective_load double precision NOT NULL,
    "position" character varying
);


ALTER TABLE public.teacher_effective_loads OWNER TO kec_admin;

--
-- Name: teacher_effective_loads_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.teacher_effective_loads_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.teacher_effective_loads_id_seq OWNER TO kec_admin;

--
-- Name: teacher_effective_loads_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.teacher_effective_loads_id_seq OWNED BY public.teacher_effective_loads.id;


--
-- Name: teacher_subjects; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.teacher_subjects (
    id integer NOT NULL,
    teacher_id integer NOT NULL,
    subject_id integer NOT NULL,
    proficiency_level character varying(50) DEFAULT 'expert'::character varying,
    preferred boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.teacher_subjects OWNER TO kec_admin;

--
-- Name: teacher_subjects_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.teacher_subjects_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.teacher_subjects_id_seq OWNER TO kec_admin;

--
-- Name: teacher_subjects_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.teacher_subjects_id_seq OWNED BY public.teacher_subjects.id;


--
-- Name: teachers; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.teachers (
    id integer NOT NULL,
    department_id integer,
    user_id integer,
    name character varying(200) NOT NULL,
    email character varying(255),
    phone character varying(20),
    employee_id character varying(50),
    designation character varying(100),
    qualification text,
    max_periods_per_week integer DEFAULT 30,
    unavailable_days integer[] DEFAULT '{}'::integer[],
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp without time zone,
    abbreviation character varying(50),
    employment_type character varying(20) DEFAULT 'full_time'::character varying
);


ALTER TABLE public.teachers OWNER TO kec_admin;

--
-- Name: teachers_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.teachers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.teachers_id_seq OWNER TO kec_admin;

--
-- Name: teachers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.teachers_id_seq OWNED BY public.teachers.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: kec_admin
--

CREATE TABLE public.users (
    id integer NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    full_name character varying(200),
    phone character varying(20),
    role character varying(50) DEFAULT 'viewer'::character varying,
    permissions jsonb DEFAULT '[]'::jsonb,
    is_active boolean DEFAULT true,
    last_login timestamp without time zone,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp without time zone,
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['admin'::character varying, 'viewer'::character varying])::text[])))
);


ALTER TABLE public.users OWNER TO kec_admin;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: kec_admin
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.users_id_seq OWNER TO kec_admin;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: kec_admin
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: calendar_events id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.calendar_events ALTER COLUMN id SET DEFAULT nextval('public.calendar_events_id_seq'::regclass);


--
-- Name: class_period_overrides id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_period_overrides ALTER COLUMN id SET DEFAULT nextval('public.class_period_overrides_id_seq'::regclass);


--
-- Name: class_routine_entries id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routine_entries ALTER COLUMN id SET DEFAULT nextval('public.class_routine_entries_id_seq'::regclass);


--
-- Name: class_routines id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routines ALTER COLUMN id SET DEFAULT nextval('public.class_routines_id_seq'::regclass);


--
-- Name: classes id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.classes ALTER COLUMN id SET DEFAULT nextval('public.classes_id_seq'::regclass);


--
-- Name: days id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.days ALTER COLUMN id SET DEFAULT nextval('public.days_id_seq'::regclass);


--
-- Name: departments id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.departments ALTER COLUMN id SET DEFAULT nextval('public.departments_id_seq'::regclass);


--
-- Name: in_app_notifications id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.in_app_notifications ALTER COLUMN id SET DEFAULT nextval('public.in_app_notifications_id_seq'::regclass);


--
-- Name: periods id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.periods ALTER COLUMN id SET DEFAULT nextval('public.periods_id_seq'::regclass);


--
-- Name: position_rates id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.position_rates ALTER COLUMN id SET DEFAULT nextval('public.position_rates_id_seq'::regclass);


--
-- Name: programmes id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.programmes ALTER COLUMN id SET DEFAULT nextval('public.programmes_id_seq'::regclass);


--
-- Name: push_subscriptions id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.push_subscriptions ALTER COLUMN id SET DEFAULT nextval('public.push_subscriptions_id_seq'::regclass);


--
-- Name: rooms id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.rooms ALTER COLUMN id SET DEFAULT nextval('public.rooms_id_seq'::regclass);


--
-- Name: semester_subjects id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.semester_subjects ALTER COLUMN id SET DEFAULT nextval('public.semester_subjects_id_seq'::regclass);


--
-- Name: semesters id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.semesters ALTER COLUMN id SET DEFAULT nextval('public.semesters_id_seq'::regclass);


--
-- Name: shifts id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.shifts ALTER COLUMN id SET DEFAULT nextval('public.shifts_id_seq'::regclass);


--
-- Name: subjects id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.subjects ALTER COLUMN id SET DEFAULT nextval('public.subjects_id_seq'::regclass);


--
-- Name: teacher_effective_loads id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.teacher_effective_loads ALTER COLUMN id SET DEFAULT nextval('public.teacher_effective_loads_id_seq'::regclass);


--
-- Name: teacher_subjects id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.teacher_subjects ALTER COLUMN id SET DEFAULT nextval('public.teacher_subjects_id_seq'::regclass);


--
-- Name: teachers id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.teachers ALTER COLUMN id SET DEFAULT nextval('public.teachers_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: calendar_events; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.calendar_events (id, title, description, start_date, end_date, start_time, end_time, event_type, class_id, teacher_id, location, is_all_day, status, created_at, updated_at, created_by, deleted_at) FROM stdin;
5	Educational Tour Orientation class III/II	Educational tour Orientation class of 3rd year \nVenue: Conference Hall Block B\nBCT III/II	2026-05-24	2026-05-24	\N	\N	orientation	\N	\N	\N	t	scheduled	2026-05-13 08:37:25.631443	2026-05-13 08:37:25.631448	\N	\N
7	Department Meeting DOCEE	Routine Distribution	2026-05-18	2026-05-18	\N	\N	meeting	\N	\N	Auditorium Hall	t	scheduled	2026-06-30 07:57:30.124044	2026-06-30 07:57:30.124048	\N	\N
4	Class Start II , III, IV Year DOCEE	All the classes from 2nd year commences	2026-05-20	2026-05-20	\N	\N	event	\N	\N	Block B	t	scheduled	2026-05-05 05:06:50.142209	2026-06-30 07:58:53.588009	\N	\N
6	Educational Tour III/II	Educational tour of III/II BCT to Pokhara	2026-05-25	2026-05-28	\N	\N	tour	\N	\N	Pokhara	t	scheduled	2026-05-13 08:41:53.776883	2026-06-30 07:59:49.30592	\N	\N
8	Club Member Call Notice	Accepting application for Club members.	2026-05-24	2026-05-24	\N	\N	event	\N	\N	Block B	t	scheduled	2026-06-30 08:01:44.765901	2026-06-30 08:01:44.765904	\N	\N
9	Club Member Application Deadline	\N	2026-06-07	2026-06-07	\N	\N	event	\N	\N	BLOCK B	t	scheduled	2026-06-30 08:02:32.535549	2026-06-30 08:02:32.535553	\N	\N
10	Minor Project Defence	Minor Project Mid Term Defense for III/II Students BCT and BEI	2026-06-17	2026-06-18	\N	\N	event	\N	\N	Block B	t	scheduled	2026-06-30 08:04:44.641908	2026-06-30 08:04:44.641911	\N	\N
11	Major Project Proposal Defense	Major Project Proposal Defense for IV Year BCT and BEI	2026-06-24	2026-06-25	\N	\N	event	\N	\N	Block B	t	scheduled	2026-06-30 08:05:59.170736	2026-06-30 08:05:59.170739	\N	\N
12	Class Tests I	\N	2026-06-28	2026-07-02	\N	\N	event	\N	\N	Classroom	t	scheduled	2026-06-30 08:09:07.443923	2026-06-30 08:09:07.443927	\N	\N
13	Class Test II	Class Tests II of all subjects	2026-08-02	2026-08-06	\N	\N	event	\N	\N	Classrooms	t	scheduled	2026-06-30 08:10:14.29396	2026-06-30 08:10:14.293965	\N	\N
14	End of Class All Years	\N	2026-08-16	2026-08-16	\N	\N	event	\N	\N	Block B	t	scheduled	2026-06-30 08:11:55.168899	2026-06-30 08:11:55.168903	\N	\N
15	Final Assessment	Final Assessment of All years by Exam Section	2026-08-17	2026-08-25	\N	\N	event	\N	\N	Academic Blocks	t	scheduled	2026-06-30 08:13:17.456379	2026-06-30 08:13:17.456383	\N	\N
16	Board Exam Start	Board Exam Start for all Years	2026-08-31	2026-09-30	\N	\N	event	\N	\N	Exam Center allocated by IOE	t	scheduled	2026-06-30 08:14:43.925604	2026-06-30 08:14:43.925608	\N	\N
17	Student Feedback Collection	Student Feedback Collection All years. TPAR 3 Form	2026-08-02	2026-08-06	\N	\N	event	\N	\N	Block B	t	scheduled	2026-06-30 08:15:48.925437	2026-06-30 08:15:48.925451	\N	\N
\.


--
-- Data for Name: class_period_overrides; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.class_period_overrides (id, class_id, period_id, custom_start_time, custom_end_time, reason, effective_from, effective_to, is_active, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: class_routine_entries; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.class_routine_entries (id, class_id, day_id, period_id, subject_id, is_lab, is_half_lab, num_periods, lead_teacher_id, assist_teacher_1_id, assist_teacher_2_id, assist_teacher_3_id, "group", lab_room, lab_group_id) FROM stdin;
39301	15	9	23	55	f	f	2	70	\N	\N	\N	\N	\N	\N
39302	15	8	23	55	f	f	2	70	\N	\N	\N	\N	\N	\N
39303	15	8	21	53	f	f	2	17	\N	\N	\N	\N	\N	\N
39304	15	10	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39305	15	10	25	54	f	f	2	71	\N	\N	\N	\N	\N	\N
39306	15	12	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39307	15	12	23	52	f	f	1	68	\N	\N	\N	\N	\N	\N
39308	15	12	27	54	f	f	2	71	\N	\N	\N	\N	\N	\N
39309	15	12	25	51	f	f	2	15	\N	\N	\N	\N	\N	\N
39310	15	11	27	52	f	f	2	68	\N	\N	\N	\N	\N	\N
39311	15	10	29	53	t	f	2	18	16	\N	\N	Y/Z (Alternate)	TOS / SOM Lab	lab-10-29-1776925007861
39312	15	10	29	55	t	f	2	70	72	\N	\N	Y/Z (Alternate)	Chemsitry Lab	lab-10-29-1776925007861
39313	15	9	29	52	t	f	2	68	72	\N	\N	Y/Z (Alternate)	Hydraulics Lab	lab-9-29-1776930171163
39314	15	9	26	54	f	f	1	71	\N	\N	\N	\N	\N	\N
39315	15	9	27	53	f	f	2	18	\N	\N	\N	\N	\N	\N
39316	15	9	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39317	15	9	21	52	f	f	2	68	\N	\N	\N	\N	\N	\N
36691	7	9	28	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36692	7	10	28	16	t	f	3	41	35	\N	\N	Y	Computer LAB III	lab-10-28-1778478097752
36693	7	10	28	13	t	f	3	1	40	\N	\N	Z	Computer LAB  II	lab-10-28-1778478097752
36694	7	12	23	16	f	f	2	41	\N	\N	\N	\N	\N	\N
36695	7	11	21	15	f	f	2	33	\N	\N	\N	\N	\N	\N
36696	7	11	23	13	f	f	2	1	\N	\N	\N	\N	\N	\N
36697	7	9	27	15	f	f	1	33	\N	\N	\N	\N	\N	\N
36698	7	10	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36699	7	10	25	16	f	f	2	41	\N	\N	\N	\N	\N	\N
36700	7	10	21	13	f	f	3	1	\N	\N	\N	\N	\N	\N
36701	7	12	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36702	7	12	26	15	f	f	2	33	\N	\N	\N	\N	\N	\N
36703	7	9	26	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36704	7	9	23	14	f	f	3	28	\N	\N	\N	\N	\N	\N
36705	7	11	26	14	f	f	2	24	\N	\N	\N	\N	\N	\N
36706	7	11	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36707	7	9	21	17	f	f	2	49	\N	\N	\N	\N	\N	\N
36708	7	8	28	17	f	f	2	49	\N	\N	\N	\N	\N	\N
36709	7	12	28	16	t	f	3	41	35	\N	\N	Z	Computer LAB VI	lab-12-28-1777530386721
36710	7	12	28	13	t	f	3	1	40	\N	\N	Y	Computer LAB  II	lab-12-28-1777530386721
36711	7	12	21	18	f	f	2	55	\N	\N	\N	\N	\N	\N
36712	7	8	25	18	f	f	2	55	\N	\N	\N	\N	\N	\N
36713	7	8	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36714	7	8	21	18	t	f	3	55	35	\N	\N	Y/Z	Computer LAB III	lab-8-21-1779080144553
36715	7	8	21	15	t	f	3	33	56	\N	\N	Y/Z	Electronics Lab III	lab-8-21-1779080144553
36716	7	11	28	14	t	f	3	28	24	\N	\N	Y/Z	Electronics Lab III	lab-11-28-1779264096933
36717	7	11	28	17	t	f	3	33	36	\N	\N	Y/Z	Computer LAB IV	lab-11-28-1779264096933
36718	7	8	27	14	f	f	1	28	\N	\N	\N	\N	\N	\N
39318	15	12	21	54	t	f	2	71	16	\N	\N	Y/Z (Alternate)	Soil / Transportation Lab	lab-12-21-1776929586525
36830	8	10	27	14	f	f	2	28	\N	\N	\N	\N	\N	\N
36831	8	10	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36832	8	10	25	18	f	f	2	38	\N	\N	\N	\N	\N	\N
39319	15	12	21	51	t	f	2	15	\N	\N	\N	Y/Z (Alternate)	A-401	lab-12-21-1776929586525
38670	12	12	26	31	f	f	2	48	\N	\N	\N	\N	\N	\N
38671	12	12	28	35	f	f	3	46	\N	\N	\N	\N	\N	\N
38672	12	10	28	33	f	f	3	27	\N	\N	\N	\N	\N	\N
38673	12	12	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
38674	12	12	21	30	f	f	2	11	\N	\N	\N	\N	\N	\N
36833	8	8	30	\N	f	f	1	\N	\N	\N	\N	LC	\N	\N
36834	8	8	27	13	f	f	3	40	\N	\N	\N	\N	\N	\N
36835	8	11	28	16	f	f	2	41	\N	\N	\N	\N	\N	\N
36836	8	9	21	13	t	f	3	40	1	\N	\N	Y	Computer LAB  II	lab-9-21-1778477839127
36837	8	9	21	16	t	f	3	41	52	\N	\N	Z	Computer LAB IV	lab-9-21-1778477839127
36838	8	11	25	13	t	f	3	1	40	\N	\N	Z	Computer LAB  II	lab-11-25-1777530796683
36839	8	11	25	16	t	f	3	41	35	\N	\N	Y	Computer LAB III	lab-11-25-1777530796683
36840	8	12	28	15	t	f	3	33	56	\N	\N	Y/Z	Electronics Lab III	lab-12-28-1777960270783
36841	8	12	28	18	t	f	3	36	38	\N	\N	Y/Z	Computer LAB V	lab-12-28-1777960270783
36842	8	12	21	16	f	f	2	41	\N	\N	\N	\N	\N	\N
36843	8	8	25	17	f	f	2	49	\N	\N	\N	\N	\N	\N
36844	8	8	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36845	8	8	21	17	t	f	3	49	41	\N	\N	Y/Z	Computer LAB IV	lab-8-21-1778478430919
36846	8	8	21	14	t	f	3	28	23	\N	\N	Y/Z	Electronics Lab II	lab-8-21-1778478430919
36847	8	10	21	17	f	f	2	49	\N	\N	\N	\N	\N	\N
36848	8	9	28	15	f	f	3	56	\N	\N	\N	\N	\N	\N
36849	8	9	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36850	8	9	25	14	f	f	2	24	\N	\N	\N	\N	\N	\N
36851	8	9	27	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36852	8	11	21	18	f	f	1	38	\N	\N	\N	\N	\N	\N
36853	8	11	22	13	f	f	2	40	\N	\N	\N	\N	\N	\N
38675	12	9	26	30	f	f	2	11	\N	\N	\N	\N	\N	\N
38676	12	9	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
30559	6	10	23	9	f	f	2	22	\N	\N	\N	\N	\N	\N
30560	6	9	29	9	f	f	2	22	\N	\N	\N	\N	\N	\N
30561	6	9	28	7	f	f	1	14	\N	\N	\N	\N	\N	\N
30562	6	9	25	9	t	f	3	22	74	\N	\N	Y	A - 203	lab-9-25-1777182916037
30563	6	9	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
30564	6	9	23	10	f	f	1	32	\N	\N	\N	\N	\N	\N
30565	6	8	29	12	f	f	2	29	\N	\N	\N	\N	\N	\N
30566	6	8	28	\N	f	f	1	\N	\N	\N	\N	LC	\N	\N
30567	6	8	27	10	f	f	1	9	\N	\N	\N	\N	\N	\N
30568	6	8	25	7	f	f	2	14	\N	\N	\N	\N	\N	\N
30569	6	8	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
30570	6	8	21	10	t	f	3	32	10	\N	\N	Y	A - 203	lab-8-21-1776321947809
30571	6	11	25	11	t	f	3	56	21	\N	\N	Y	A - 203	lab-11-25-1777959939896
30572	6	10	21	11	f	f	2	56	\N	\N	\N	\N	\N	\N
30573	6	9	21	12	f	f	2	29	\N	\N	\N	\N	\N	\N
30574	6	12	28	12	t	f	3	20	24	\N	\N	Y	A - 203	lab-12-28-1776322666249
30575	6	12	26	8	f	f	2	23	\N	\N	\N	\N	\N	\N
30576	6	12	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
30577	6	12	23	7	f	f	2	13	\N	\N	\N	\N	\N	\N
30578	6	12	21	11	f	f	2	56	\N	\N	\N	\N	\N	\N
30579	6	11	29	8	f	f	2	23	\N	\N	\N	\N	\N	\N
30580	6	11	28	10	f	f	1	9	\N	\N	\N	\N	\N	\N
38677	12	9	21	32	f	f	2	43	\N	\N	\N	\N	\N	\N
38678	12	8	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
38679	12	8	26	34	f	f	2	42	\N	\N	\N	\N	\N	\N
38680	12	8	23	35	f	f	2	63	\N	\N	\N	\N	\N	\N
38681	12	8	21	32	f	f	2	43	\N	\N	\N	\N	\N	\N
38682	12	10	25	35	t	f	3	33	75	\N	\N	Y/Z	Computer LAB  II	lab-10-25-1777864741064
38683	12	10	25	33	t	f	3	27	74	\N	\N	Y/Z	Computer LAB III	lab-10-25-1777864741064
38684	12	9	28	34	t	f	3	41	40	\N	\N	Y/Z	Computer LAB VI	lab-9-28-1779333044282
38685	12	9	28	33	t	f	3	27	48	\N	\N	Y/Z	Computer LAB V	lab-9-28-1779333044282
38686	12	8	28	59	f	f	2	47	\N	\N	\N	\N	\N	\N
38687	12	9	23	34	f	f	2	42	\N	\N	\N	\N	\N	\N
38688	12	10	21	59	f	f	2	47	\N	\N	\N	\N	\N	\N
38689	12	12	23	33	f	f	2	27	\N	\N	\N	\N	\N	\N
38774	4	11	28	9	t	f	3	74	22	\N	\N	Y	A - 207	lab-11-28-1779264041013
38775	4	11	28	11	t	f	3	21	56	\N	\N	Z	A - 207	lab-11-28-1779264041013
38776	4	12	28	9	t	f	3	74	22	\N	\N	Z	A - 207	lab-12-28-1778985166392
36854	8	11	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36855	8	12	23	18	f	f	2	3	\N	\N	\N	\N	\N	\N
36856	8	12	26	14	f	f	2	28	\N	\N	\N	\N	\N	\N
36857	8	12	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36858	8	10	29	15	f	f	2	56	\N	\N	\N	\N	\N	\N
38777	4	12	28	11	t	f	3	21	27	\N	\N	Y	A - 207	lab-12-28-1778985166392
38778	4	12	21	7	f	f	2	14	\N	\N	\N	\N	\N	\N
38779	4	12	23	8	f	f	1	24	\N	\N	\N	\N	\N	\N
38780	4	12	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
38781	4	12	25	11	f	f	1	21	\N	\N	\N	\N	\N	\N
38782	4	12	26	10	f	f	2	10	\N	\N	\N	\N	\N	\N
38783	4	9	21	9	f	f	2	74	\N	\N	\N	\N	\N	\N
38784	4	8	21	8	f	f	2	24	\N	\N	\N	\N	\N	\N
38785	4	8	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
38786	4	8	23	11	f	f	1	21	\N	\N	\N	\N	\N	\N
38787	4	8	25	10	t	f	3	10	32	\N	\N	Y	A - 207	lab-8-25-1778984943855
38788	4	8	25	12	t	f	3	20	56	\N	\N	Z	A - 207	lab-8-25-1778984943855
38789	4	8	28	10	f	f	1	32	\N	\N	\N	\N	\N	\N
38790	4	8	29	9	f	f	2	74	\N	\N	\N	\N	\N	\N
38791	4	10	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
38792	4	9	23	7	f	f	2	14	\N	\N	\N	\N	\N	\N
38793	4	9	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
38649	13	9	23	32	f	f	2	43	\N	\N	\N	\N	\N	\N
38650	13	8	23	32	f	f	2	43	\N	\N	\N	\N	\N	\N
38651	13	12	25	34	t	f	3	36	57	\N	\N	Y/Z	Computer LAB IV	lab-12-25-1779334437859
38652	13	12	25	33	t	f	3	27	74	\N	\N	Y/Z	Computer LAB VI	lab-12-25-1779334437859
38653	13	12	28	30	f	f	2	11	\N	\N	\N	\N	\N	\N
38654	13	11	25	33	t	f	3	27	74	\N	\N	Y/Z	Computer LAB VI	lab-11-25-1778570133943
36859	8	10	23	\N	f	f	1	\N	\N	\N	\N	LC	\N	\N
38655	13	11	25	35	t	f	3	33	75	\N	\N	Y/Z	Computer LAB IV	lab-11-25-1778570133943
38656	13	9	26	31	f	f	2	48	\N	\N	\N	\N	\N	\N
38657	13	9	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
38658	13	9	21	34	f	f	2	42	\N	\N	\N	\N	\N	\N
38659	13	8	21	35	f	f	2	46	\N	\N	\N	\N	\N	\N
38660	13	11	23	35	f	f	1	46	\N	\N	\N	\N	\N	\N
38661	13	8	29	34	f	f	2	42	\N	\N	\N	\N	\N	\N
38662	13	8	28	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
38663	13	8	26	35	f	f	2	63	\N	\N	\N	\N	\N	\N
38664	13	12	21	59	f	f	2	47	\N	\N	\N	\N	\N	\N
38665	13	11	21	59	f	f	2	47	\N	\N	\N	\N	\N	\N
38666	13	12	23	33	f	f	1	34	\N	\N	\N	\N	\N	\N
38667	13	9	28	33	f	f	3	34	\N	\N	\N	\N	\N	\N
38668	13	11	28	33	f	f	1	34	\N	\N	\N	\N	\N	\N
38669	13	11	29	30	f	f	2	11	\N	\N	\N	\N	\N	\N
38794	4	9	26	11	f	f	2	21	\N	\N	\N	\N	\N	\N
38795	4	9	28	8	t	f	3	23	24	\N	\N	Y/Z (Alternate)	A - 207	lab-9-28-1776755851907
38796	4	10	21	10	t	f	3	9	10	\N	\N	Z	A - 207	lab-10-21-1778984976625
38797	4	10	21	12	t	f	3	20	26	\N	\N	Y	A - 207	lab-10-21-1778984976625
38798	4	10	25	8	f	f	1	24	\N	\N	\N	\N	\N	\N
38799	4	10	26	7	f	f	2	13	\N	\N	\N	\N	\N	\N
38800	4	10	28	\N	f	f	1	\N	\N	\N	\N	LC	\N	\N
38801	4	10	29	8	f	f	2	20	\N	\N	\N	\N	\N	\N
38802	4	11	21	10	f	f	2	9	\N	\N	\N	\N	\N	\N
39320	15	11	29	54	t	f	2	71	70	\N	\N	Y/Z (Alternate)	Soil / Transportation Lab	lab-11-29-1781057315643
39321	15	8	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39322	15	8	26	51	f	f	1	15	\N	\N	\N	\N	\N	\N
39323	15	8	27	56	f	f	2	5	\N	\N	\N	\N	\N	\N
39324	15	8	29	52	f	f	2	68	\N	\N	\N	\N	\N	\N
39325	15	10	27	53	f	f	2	18	\N	\N	\N	\N	\N	\N
39326	15	11	23	50	f	f	2	13	\N	\N	\N	\N	\N	\N
39327	15	12	29	50	f	f	2	13	\N	\N	\N	\N	\N	\N
39328	15	11	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39329	15	11	26	55	f	f	1	70	\N	\N	\N	\N	\N	\N
39330	15	11	21	54	f	f	2	71	\N	\N	\N	\N	\N	\N
39331	15	10	23	53	f	f	1	17	\N	\N	\N	\N	\N	\N
39332	15	10	21	56	f	f	2	16	\N	\N	\N	\N	\N	\N
38803	4	11	23	8	f	f	2	24	\N	\N	\N	\N	\N	\N
38804	4	11	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
38805	4	11	26	12	f	f	2	20	\N	\N	\N	\N	\N	\N
39846	14	10	25	36	t	t	3	36	57	\N	\N	Y/Z	Electronics Lab II	lab-10-25-1778477635662
39847	14	10	25	23	t	t	3	36	57	\N	\N	Y/Z	Computer LAB IV	lab-10-25-1778477635662
39848	14	12	23	23	f	f	2	57	\N	\N	\N	\N	\N	\N
39849	14	11	23	30	f	f	2	3	\N	\N	\N	\N	\N	\N
39850	14	10	28	30	f	f	2	3	\N	\N	\N	\N	\N	\N
39851	14	12	21	36	f	f	2	36	\N	\N	\N	\N	\N	\N
39852	14	8	25	38	f	f	3	50	\N	\N	\N	\N	\N	\N
39138	16	8	29	51	t	f	2	15	\N	\N	\N	Y/Z (Alternate)	A-304	lab-8-29-1776929877933
39139	16	12	29	54	t	f	2	71	5	\N	\N	Y/Z (Alternate)	Soil / Transportation Lab	lab-12-29-1779244641361
39853	14	12	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39854	14	11	28	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39855	14	11	26	23	f	f	2	57	\N	\N	\N	\N	\N	\N
39856	14	9	26	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39140	16	9	21	55	t	f	2	70	72	\N	\N	Y/Z (Alternate)	Chemsitry Lab	lab-11-21-1776925719981
39141	16	9	21	53	t	f	2	18	17	\N	\N	Y/Z (Alternate)	TOS / SOM Lab	lab-11-21-1776925719981
39142	16	11	29	52	t	f	2	68	72	\N	\N	Y/Z (Alternate)	Hydraulics Lab	lab-11-29-1776930148479
39143	16	8	23	53	f	f	2	17	\N	\N	\N	\N	\N	\N
39144	16	11	25	53	f	f	2	18	\N	\N	\N	\N	\N	\N
39145	16	12	25	52	f	f	2	68	\N	\N	\N	\N	\N	\N
39146	16	12	27	51	f	f	2	15	\N	\N	\N	\N	\N	\N
39147	16	9	27	54	f	f	2	71	\N	\N	\N	\N	\N	\N
39148	16	9	23	50	f	f	2	13	\N	\N	\N	\N	\N	\N
39149	16	8	28	51	f	f	1	15	\N	\N	\N	\N	\N	\N
39150	16	10	29	54	f	f	2	71	\N	\N	\N	\N	\N	\N
39151	16	10	26	52	f	f	3	68	\N	\N	\N	\N	\N	\N
39152	16	11	21	56	f	f	2	16	\N	\N	\N	\N	\N	\N
39153	16	8	21	52	f	f	2	68	\N	\N	\N	\N	\N	\N
39857	14	9	23	36	f	f	3	36	\N	\N	\N	\N	\N	\N
39858	14	9	21	38	f	f	2	50	\N	\N	\N	\N	\N	\N
39859	14	8	28	35	f	f	3	63	\N	\N	\N	\N	\N	\N
39860	14	8	21	35	t	t	3	36	75	\N	\N	Y/Z	Computer LAB  II	lab-8-21-1778747895274
39861	14	11	21	35	f	f	2	46	\N	\N	\N	\N	\N	\N
39862	14	10	21	61	f	f	2	76	\N	\N	\N	\N	\N	\N
39863	14	12	26	61	f	f	2	76	\N	\N	\N	\N	\N	\N
32789	18	10	23	41	f	f	2	66	\N	\N	\N	\N	\N	\N
32790	18	11	27	41	f	f	2	66	\N	\N	\N	\N	\N	\N
32791	18	11	25	40	f	f	2	67	\N	\N	\N	\N	\N	\N
32792	18	8	27	42	f	f	2	72	\N	\N	\N	\N	\N	\N
32793	18	11	23	42	f	f	1	72	\N	\N	\N	\N	\N	\N
32794	18	9	21	44	f	f	3	66	\N	\N	\N	\N	\N	\N
32795	18	8	21	44	f	f	3	66	\N	\N	\N	\N	\N	\N
32796	18	8	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
32797	18	9	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
32798	18	10	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
32799	18	12	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
32800	18	11	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
32801	18	12	23	40	t	f	2	67	72	\N	\N	Y/Z (Alternate)	RCC Lab	lab-12-23-1776934275509
32802	18	12	23	41	t	f	2	71	5	\N	\N	Y/Z (Alternate)	Soil / Transportation Lab	lab-12-23-1776934275509
32803	18	10	28	39	f	f	2	17	\N	\N	\N	\N	\N	\N
32804	18	8	25	41	f	f	2	66	\N	\N	\N	\N	\N	\N
32805	18	12	28	42	f	f	2	72	\N	\N	\N	\N	\N	\N
32806	18	12	21	40	f	f	2	67	\N	\N	\N	\N	\N	\N
32807	18	12	26	43	f	f	2	5	\N	\N	\N	\N	\N	\N
38853	17	11	23	49	f	f	2	66	\N	\N	\N	\N	\N	\N
38854	17	10	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
38855	17	10	21	46	f	f	2	18	\N	\N	\N	\N	\N	\N
38856	17	8	27	47	f	f	2	70	\N	\N	\N	\N	\N	\N
39898	3	10	28	10	f	f	1	9	\N	\N	\N	\N	\N	\N
39899	3	10	29	10	f	f	2	10	\N	\N	\N	\N	\N	\N
39900	3	11	21	9	t	f	3	22	27	\N	\N	Y	A - 201	lab-11-21-1778472032588
39901	3	11	21	11	t	f	3	21	56	\N	\N	Z	A - 201	lab-11-21-1778472032588
39902	3	11	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39903	3	12	21	9	t	f	3	27	38	\N	\N	Z	A - 201	lab-12-21-1784428346448
39904	3	12	21	11	t	f	3	21	28	\N	\N	Y	A - 201	lab-12-21-1784428346448
39905	3	12	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39906	3	11	25	7	f	f	2	14	\N	\N	\N	\N	\N	\N
39907	3	11	27	7	f	f	1	13	\N	\N	\N	\N	\N	\N
39908	3	11	28	8	f	f	1	23	\N	\N	\N	\N	\N	\N
39909	3	11	29	12	f	f	2	20	\N	\N	\N	\N	\N	\N
39910	3	12	25	9	f	f	2	22	\N	\N	\N	\N	\N	\N
39911	3	12	27	10	f	f	1	9	\N	\N	\N	\N	\N	\N
39912	3	12	28	\N	f	f	1	\N	\N	\N	\N	LC	\N	\N
39913	3	12	29	8	f	f	2	23	\N	\N	\N	\N	\N	\N
39914	3	8	21	7	f	f	1	14	\N	\N	\N	\N	\N	\N
39915	3	9	21	7	f	f	1	14	\N	\N	\N	\N	\N	\N
39916	3	8	25	8	f	f	1	23	\N	\N	\N	\N	\N	\N
39917	3	8	28	8	t	f	3	23	24	\N	\N	Y/Z	A - 201	lab-8-28-1776752721870
39918	3	8	22	9	f	f	2	27	\N	\N	\N	\N	\N	\N
39919	3	9	25	10	t	f	3	10	32	\N	\N	Y	A - 201	lab-9-25-1776753835005
38857	17	12	28	46	f	f	2	67	\N	\N	\N	\N	\N	\N
38858	17	10	23	47	f	f	2	70	\N	\N	\N	\N	\N	\N
38859	17	11	21	46	f	f	2	18	\N	\N	\N	\N	\N	\N
38860	17	12	23	49	f	f	2	66	\N	\N	\N	\N	\N	\N
38861	17	12	21	48	f	f	2	5	\N	\N	\N	\N	\N	\N
38862	17	12	26	45	f	f	2	72	\N	\N	\N	\N	\N	\N
38863	17	11	26	45	f	f	1	72	\N	\N	\N	\N	\N	\N
38864	17	11	27	49	t	t	2	71	16	\N	\N	Y/Z (Alternate)	Soil / Transportation Lab	lab-11-27-1776936514124
38865	17	11	27	46	t	t	2	67	72	\N	\N	Y/Z (Alternate)	RCC Lab	lab-11-27-1776936514124
38866	17	11	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
38867	17	12	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
38868	17	8	25	45	f	f	2	72	\N	\N	\N	\N	\N	\N
38869	17	9	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
38870	17	8	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
38871	17	9	21	44	f	f	3	71	\N	\N	\N	\N	\N	\N
38872	17	8	21	44	f	f	3	71	\N	\N	\N	\N	\N	\N
38873	17	9	25	45	f	f	2	72	\N	\N	\N	\N	\N	\N
38874	17	9	27	46	f	f	2	67	\N	\N	\N	\N	\N	\N
38875	17	10	28	48	f	f	2	5	\N	\N	\N	\N	\N	\N
38876	17	10	26	49	f	f	2	66	\N	\N	\N	\N	\N	\N
39920	3	9	25	12	t	f	3	20	23	\N	\N	Z	A - 201	lab-9-25-1776753835005
39676	10	11	26	\N	f	f	5	\N	\N	\N	\N	BREAK	\N	\N
39677	10	9	28	23	t	f	3	57	36	\N	\N	Y/Z	Computer LAB III	lab-9-28-1777958649031
39678	10	12	25	24	t	f	3	35	3	\N	\N	Y/Z (Alternate)	Computer LAB III	lab-12-25-1777958795798
39679	10	12	25	25	t	f	3	38	40	\N	\N	Y/Z (Alternate)	Computer LAB  II	lab-12-25-1777958795798
39680	10	8	28	23	t	f	3	52	57	\N	\N	Y/Z	Computer LAB III	lab-8-28-1779155642751
39681	10	8	28	26	t	f	3	38	22	\N	\N	Y/Z	Computer LAB  II	lab-8-28-1779155642751
39682	10	12	29	22	f	f	2	65	\N	\N	\N	\N	\N	\N
39683	10	11	21	\N	f	f	5	\N	\N	\N	\N	BREAK	\N	\N
39684	10	9	21	24	f	f	2	35	\N	\N	\N	\N	\N	\N
39685	10	9	26	22	f	f	2	65	\N	\N	\N	\N	\N	\N
39686	10	9	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39687	10	8	26	25	f	f	2	47	\N	\N	\N	\N	\N	\N
39688	10	12	28	\N	f	f	1	\N	\N	\N	\N	LC	\N	\N
39689	10	10	28	23	f	f	2	57	\N	\N	\N	\N	\N	\N
39690	10	10	21	25	f	f	2	44	\N	\N	\N	\N	\N	\N
39691	10	8	21	23	f	f	2	57	\N	\N	\N	\N	\N	\N
39692	10	8	23	57	f	f	2	\N	\N	\N	\N	\N	\N	\N
39693	10	8	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39694	10	9	23	57	f	f	2	\N	\N	\N	\N	\N	\N	\N
39695	10	10	24	24	f	f	3	35	\N	\N	\N	\N	\N	\N
39921	3	8	26	11	f	f	2	21	\N	\N	\N	\N	\N	\N
39922	3	9	22	12	f	f	2	20	\N	\N	\N	\N	\N	\N
39923	3	8	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39924	3	9	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39925	3	9	28	10	f	f	1	32	\N	\N	\N	\N	\N	\N
39926	3	9	29	11	f	f	2	21	\N	\N	\N	\N	\N	\N
39927	3	10	21	7	f	f	1	13	\N	\N	\N	\N	\N	\N
39928	3	10	22	8	f	f	2	23	\N	\N	\N	\N	\N	\N
39929	3	10	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39930	3	10	25	10	t	f	3	9	10	\N	\N	Z	A - 201	lab-10-25-1776753910762
39931	3	10	25	12	t	f	3	20	26	\N	\N	Y	A - 201	lab-10-25-1776753910762
39696	10	12	21	57	f	f	2	\N	\N	\N	\N	\N	\N	\N
32808	18	10	26	40	f	f	2	67	\N	\N	\N	\N	\N	\N
32809	18	10	21	42	f	f	2	72	\N	\N	\N	\N	\N	\N
32810	18	11	21	39	f	f	2	17	\N	\N	\N	\N	\N	\N
32811	18	9	27	43	f	f	2	5	\N	\N	\N	\N	\N	\N
32812	18	9	25	40	f	f	2	67	\N	\N	\N	\N	\N	\N
39792	11	9	25	23	t	f	3	41	57	\N	\N	Y	Computer LAB VI	lab-9-25-1778748168702
39793	11	8	21	23	f	f	2	52	\N	\N	\N	\N	\N	\N
39794	11	11	26	22	f	f	2	65	\N	\N	\N	\N	\N	\N
39795	11	11	28	24	t	t	3	35	3	\N	\N	Y/Z	Computer LAB  II	lab-11-28-1777959083728
39796	11	11	28	25	t	t	3	57	27	\N	\N	Y/Z	Computer LAB VI	lab-11-28-1777959083728
39797	11	9	28	26	t	t	3	38	33	\N	\N	Y	Computer LAB IV	lab-9-28-1779333023925
39798	11	11	23	23	f	f	2	52	\N	\N	\N	\N	\N	\N
39799	11	11	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39800	11	9	21	25	f	f	2	47	\N	\N	\N	\N	\N	\N
39801	11	10	23	25	f	f	2	44	\N	\N	\N	\N	\N	\N
39802	11	10	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39803	11	8	26	22	f	f	2	65	\N	\N	\N	\N	\N	\N
39804	11	8	28	24	f	f	1	35	\N	\N	\N	\N	\N	\N
39805	11	12	26	\N	f	f	5	\N	\N	\N	\N	BREAK	\N	\N
39806	11	11	21	24	f	f	2	35	\N	\N	\N	\N	\N	\N
39807	11	9	23	57	f	f	2	\N	\N	\N	\N	\N	\N	\N
39808	11	8	23	57	f	f	2	\N	\N	\N	\N	LC	\N	\N
39809	11	12	21	57	f	f	2	\N	\N	\N	\N	\N	\N	\N
39810	11	10	21	24	f	f	2	35	\N	\N	\N	\N	\N	\N
30553	6	11	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
30554	6	11	23	7	f	f	1	14	\N	\N	\N	\N	\N	\N
30555	6	11	21	10	f	f	2	10	\N	\N	\N	\N	\N	\N
30556	6	10	28	8	t	t	3	23	24	\N	\N	Y	A - 203	lab-10-28-1777970917560
30557	6	10	26	8	f	f	2	23	\N	\N	\N	\N	\N	\N
30558	6	10	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
35914	5	9	21	1	t	f	3	2	8	\N	\N	Z	A - 204	lab-9-21-1777788194136
35915	5	9	21	5	t	f	4	11	65	\N	\N	Y	A - 204	lab-9-21-1777788194136
35916	5	9	26	1	f	f	1	2	\N	\N	\N	\N	\N	\N
35917	5	8	26	1	f	f	1	8	\N	\N	\N	\N	\N	\N
35918	5	8	23	5	f	f	2	65	\N	\N	\N	\N	\N	\N
35919	5	8	27	7	f	f	2	14	\N	\N	\N	\N	\N	\N
35920	5	9	29	7	f	f	2	13	\N	\N	\N	\N	\N	\N
35921	5	8	21	2	f	f	2	18	\N	\N	\N	\N	\N	\N
35922	5	8	29	6	f	f	2	16	\N	\N	\N	\N	\N	\N
35923	5	9	27	6	f	f	1	16	\N	\N	\N	\N	\N	\N
35924	5	8	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
35925	5	9	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
35926	5	10	21	4	f	f	2	30	\N	\N	\N	\N	\N	\N
35927	5	10	23	4	t	f	2	30	31	\N	\N	Y/Z (Alternate)	A - 204	lab-10-23-1777787158209
35928	5	10	23	2	t	f	2	18	72	\N	\N	Y/Z (Alternate)	A - 204	lab-10-23-1777787158209
35929	5	10	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
35930	5	10	26	7	f	f	1	14	\N	\N	\N	\N	\N	\N
35931	5	10	27	1	t	f	3	2	8	\N	\N	Y	A - 204	lab-10-27-1777788208269
36804	9	8	28	14	t	t	3	28	26	\N	\N	Y/Z	Electronics Lab II	lab-8-28-1778747923966
36805	9	8	28	21	t	t	3	36	75	\N	\N	Y/Z	Computer LAB IV	lab-8-28-1778747923966
36806	9	8	23	13	f	f	2	1	\N	\N	\N	\N	\N	\N
36807	9	9	28	13	t	f	3	1	35	\N	\N	Y	Computer LAB  II	lab-9-28-1777971493982
36808	9	12	28	14	f	f	2	28	\N	\N	\N	\N	\N	\N
36809	9	12	25	14	f	f	2	24	\N	\N	\N	\N	\N	\N
36810	9	12	27	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36811	9	8	26	21	f	f	2	36	\N	\N	\N	\N	\N	\N
36812	9	12	21	20	f	f	2	44	\N	\N	\N	\N	\N	\N
36813	9	9	21	14	f	f	2	28	\N	\N	\N	\N	\N	\N
36814	9	10	25	13	f	f	2	1	\N	\N	\N	\N	\N	\N
36815	9	11	25	20	f	f	3	38	\N	\N	\N	\N	\N	\N
36816	9	11	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36817	9	9	23	15	f	f	2	33	\N	\N	\N	\N	\N	\N
36818	9	11	21	21	f	f	3	36	\N	\N	\N	\N	\N	\N
36819	9	12	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36820	9	10	28	15	f	f	3	33	\N	\N	\N	\N	\N	\N
35932	5	10	27	5	t	f	4	11	65	\N	\N	Z	A - 204	lab-10-27-1777788208269
36821	9	10	27	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36822	9	10	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36823	9	9	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36824	9	9	26	19	f	f	2	40	\N	\N	\N	\N	\N	\N
36825	9	8	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
36826	9	8	21	19	f	f	2	40	\N	\N	\N	\N	\N	\N
36827	9	10	21	20	t	t	3	38	57	\N	\N	Y/Z	Computer LAB IV	lab-10-21-1778747940286
36828	9	10	21	15	t	t	3	33	28	\N	\N	Y/Z	Electronics Lab III	lab-10-21-1778747940286
36829	9	12	23	13	f	f	1	1	\N	\N	\N	\N	\N	\N
35933	5	11	21	1	f	f	1	2	\N	\N	\N	\N	\N	\N
35934	5	12	21	1	f	f	1	2	\N	\N	\N	\N	\N	\N
35935	5	11	22	7	f	f	1	14	\N	\N	\N	\N	\N	\N
35936	5	11	23	6	f	f	2	16	\N	\N	\N	\N	\N	\N
35937	5	11	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
35938	5	11	26	2	f	f	2	17	\N	\N	\N	\N	\N	\N
35939	5	11	29	1	f	f	2	8	\N	\N	\N	\N	\N	\N
35940	5	12	22	2	f	f	2	18	\N	\N	\N	\N	\N	\N
35941	5	12	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
35942	5	12	25	6	t	f	4	16	17	18	70	Y	A - 204	lab-12-25-1778554074428
35943	5	12	29	6	t	f	2	16	17	18	70	Y	A - 204	lab-12-29-1778554081115
35944	5	11	28	\N	f	f	1	\N	\N	\N	\N	LC	\N	\N
35945	5	9	28	2	f	f	1	17	\N	\N	\N	\N	\N	\N
39123	16	8	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39124	16	9	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39125	16	10	25	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39126	16	11	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39127	16	10	21	56	f	f	2	5	\N	\N	\N	\N	\N	\N
39128	16	12	21	55	f	f	2	70	\N	\N	\N	\N	\N	\N
39129	16	8	26	54	f	f	2	71	\N	\N	\N	\N	\N	\N
39130	16	9	29	53	f	f	2	18	\N	\N	\N	\N	\N	\N
39131	16	10	23	50	f	f	2	13	\N	\N	\N	\N	\N	\N
39132	16	9	26	55	f	f	1	70	\N	\N	\N	\N	\N	\N
39133	16	11	27	55	f	f	2	70	\N	\N	\N	\N	\N	\N
39134	16	12	24	\N	f	f	1	\N	\N	\N	\N	BREAK	\N	\N
39135	16	12	23	53	f	f	1	17	\N	\N	\N	\N	\N	\N
39136	16	11	23	54	f	f	1	71	\N	\N	\N	\N	\N	\N
39137	16	8	29	54	t	f	2	71	5	\N	\N	Y/Z (Alternate)	Soil / Transportation Lab	lab-8-29-1776929877933
\.


--
-- Data for Name: class_routines; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.class_routines (id, class_id, day_id, period_id, semester_subject_id, teacher_id, room_id, is_active, notes, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: classes; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.classes (id, semester_id, shift_id, name, section, student_capacity, current_strength, is_active, academic_year, created_at, updated_at, deleted_at, department_id, room_no, effective_date) FROM stdin;
7	1	3	BCT II/II A	A	60	0	t	\N	2026-04-21 05:40:24.147043	2026-04-21 05:40:24.147047	\N	1	B-202	2026-05-18
8	1	3	BCT II/II B	B	60	0	t	\N	2026-04-21 05:40:57.857592	2026-04-21 05:40:57.857595	\N	1	B-204	2026-05-18
9	5	3	BEI II/II 	A	60	0	t	\N	2026-04-21 05:41:37.350404	2026-04-21 05:41:37.350407	\N	1	B-203	2026-05-18
10	6	3	BCT III/II A	A	60	0	t	\N	2026-04-21 05:42:38.496574	2026-04-21 05:42:38.496581	\N	1	B-205	2026-05-18
11	6	3	BCT III/II B	B	60	0	t	\N	2026-04-21 05:43:16.296295	2026-04-21 05:43:16.296298	\N	1	B-304	2026-05-18
12	7	3	BCT IV/I A	A	60	0	t	\N	2026-04-21 05:44:04.066303	2026-04-21 05:44:04.066306	\N	1	B-303	2026-05-18
13	7	3	BCT IV/I B	B	60	0	t	\N	2026-04-21 05:44:53.514469	2026-04-21 05:44:53.514473	\N	1	B-302	2026-05-18
14	8	3	BEI IV/I 	A	60	0	t	\N	2026-04-21 05:45:40.117874	2026-04-21 05:45:40.117878	\N	1	B-305	2026-05-18
4	2	3	BCT I/II B	B	60	0	t	\N	2026-04-16 06:15:05.264743	2026-05-04 02:08:39.474599	\N	2	A - 207	2026-05-17
3	2	3	BCT I/II A	A	60	0	t	\N	2026-04-15 06:10:03.146664	2026-05-04 02:08:49.555724	\N	2	A - 201	2026-05-17
5	3	3	BCE I/II	A	60	0	t	\N	2026-04-16 06:16:18.368442	2026-05-04 02:09:54.590869	\N	2	A - 204	2026-05-17
15	9	3	BCE II / II - A	A	60	0	t	\N	2026-04-23 05:27:20.2626	2026-05-04 02:10:02.444511	\N	3	A-401	2026-05-17
6	4	3	BEI I/II	A	60	0	t	\N	2026-04-16 06:16:43.942993	2026-05-04 02:51:55.856719	\N	2	A - 203	2026-05-17
16	9	3	BCE II / II - B	B	60	0	t	\N	2026-04-23 05:27:42.479773	2026-05-04 02:52:05.375065	\N	3	A-304	2026-05-17
17	10	3	BCE  III / II		60	0	t	\N	2026-04-23 05:28:16.444338	2026-05-04 02:52:12.747905	\N	3	A-307	2026-05-17
18	11	3	BCE IV/ I		60	0	t	\N	2026-04-23 05:28:33.457165	2026-05-04 02:52:20.941055	\N	3	A-301	2026-05-17
\.


--
-- Data for Name: days; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.days (id, name, day_number, is_working_day, created_at) FROM stdin;
8	Sunday	0	t	2026-04-15 06:04:43.071138
9	Monday	1	t	2026-04-15 06:04:43.071141
10	Tuesday	2	t	2026-04-15 06:04:43.071144
11	Wednesday	3	t	2026-04-15 06:04:43.071144
12	Thursday	4	t	2026-04-15 06:04:43.071144
\.


--
-- Data for Name: departments; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.departments (id, name, code, description, created_at, updated_at, deleted_at) FROM stdin;
1	Computer and Electronics Engineering Department	DoCE	\N	2026-04-15 04:57:10.052195	2026-04-15 04:57:10.052203	\N
3	Department of Civil Engineering	BCE	\N	2026-04-15 06:07:44.044716	2026-04-15 06:07:44.044721	\N
2	Engineering Science & Humanities Department	DESH	\N	2026-04-15 05:55:30.96582	2026-04-16 04:06:05.848267	\N
\.


--
-- Data for Name: in_app_notifications; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.in_app_notifications (id, title, body, url, tag, created_at) FROM stdin;
\.


--
-- Data for Name: periods; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.periods (id, shift_id, period_number, name, start_time, end_time, type, is_teaching_period, is_active, created_at, updated_at) FROM stdin;
21	3	1	Period 1	07:00:00	07:50:00	teaching	t	t	2026-04-15 06:04:43.078383	2026-04-15 06:04:43.078387
22	3	2	Period 2	07:50:00	08:40:00	teaching	t	t	2026-04-15 06:04:43.078387	2026-04-15 06:04:43.078387
23	3	3	Period 3	08:40:00	09:30:00	teaching	t	t	2026-04-15 06:04:43.078388	2026-04-15 06:04:43.078388
24	3	4	Period 4	09:30:00	10:20:00	teaching	t	t	2026-04-15 06:04:43.078388	2026-04-15 06:04:43.078388
25	3	5	Period 5	10:20:00	11:10:00	teaching	t	t	2026-04-15 06:04:43.078389	2026-04-15 06:04:43.078389
26	3	6	Period 6	11:10:00	12:00:00	teaching	t	t	2026-04-15 06:04:43.078389	2026-04-15 06:04:43.078389
27	3	7	Period 7	12:00:00	12:50:00	teaching	t	t	2026-04-15 06:04:43.07839	2026-04-15 06:04:43.07839
28	3	8	Period 8	12:50:00	13:40:00	teaching	t	t	2026-04-15 06:04:43.07839	2026-04-15 06:04:43.07839
29	3	9	Period 9	13:40:00	14:30:00	teaching	t	t	2026-04-15 06:04:43.078391	2026-04-15 06:04:43.078391
30	3	10	Period 10	14:30:00	15:20:00	teaching	t	t	2026-04-15 06:04:43.078391	2026-04-15 06:04:43.078391
\.


--
-- Data for Name: position_rates; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.position_rates (id, "position", rate) FROM stdin;
1	Part-Time Lecturer 1	750
\.


--
-- Data for Name: programmes; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.programmes (id, department_id, name, code, duration_years, description, created_at, updated_at, deleted_at) FROM stdin;
1	1	Computer Engineering	BCT	\N	\N	2026-04-15 04:57:28.713009	2026-04-15 04:57:28.713012	\N
2	3	Civil Engineering	BCE	\N	\N	2026-04-15 06:07:59.703979	2026-04-15 06:07:59.703983	\N
3	1	Electronics Information and Communication Engineering	BEIT	\N	\N	2026-04-15 06:08:46.793077	2026-04-15 06:08:46.793081	\N
\.


--
-- Data for Name: push_subscriptions; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.push_subscriptions (id, user_id, endpoint, p256dh, auth, created_at) FROM stdin;
1	1	https://fcm.googleapis.com/wp/ffUJVzygRB8:APA91bEZPVX3osg53-MdGTVOobg_dCBetYLsLIBppuGfOdG6l6NKCif1KEjj84pInQSLuBdsoZCUuw-sdVdqrGsiSunKcb66p2HDGVBRZ85jZ4l-k8Of0g5FzhjED5_cCa7z9uAiiYjd	BD1Xw4EMtFxzQ5_1aLhMDAgapfm2aad2UCFwGiTYaRg-BS3MHzzJnJO62gQ2uiwuA2MfWp1L_fXwTKd6ndxQgYA	vTH9YfceE31UC79W1iot2Q	2026-05-03 03:18:57.571207
3	1	https://fcm.googleapis.com/fcm/send/dqxsjPtSCyk:APA91bHQLg5nWV36Rkq9_2KYFei-PDyaI3QkTcjRWNd0i9prwgLrAOn_yYP30Lp1zKkyApKRChYnT07Y3DcPUig-LOtS80zAdALzTsFzl5rQtOjuwhrcTfFcIExIvJsDSRNEldHNBmum	BPWCY0ryC9WYuNEZCc_oQmYJQT_1hos_Xl79nTEbl2cViumwKetnrJKfAoOShXNwy6UKybKQ1ADMezxE8Hqap3Q	UdhCauzOIgVo9NVwac9x7Q	2026-05-12 05:11:13.250234
\.


--
-- Data for Name: rooms; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.rooms (id, name, room_number, building, capacity, type, facilities, is_active, created_at, updated_at, deleted_at, description, floor, room_type, is_available) FROM stdin;
4	BCT I/II BCT 'A'	A - 201	Block 'A'	48	classroom	{}	t	2026-04-15 08:26:52.153698	2026-04-15 08:26:52.153767	\N		1st	\N	t
5	Classroom	A - 203	Block 'A'	48	classroom	{}	t	2026-04-15 08:27:48.174589	2026-04-15 08:27:48.174592	\N		1st	\N	t
9	BCE I/II	A - 204	Block 'A'	48	classroom	{}	t	2026-04-15 08:29:38.82233	2026-04-15 08:29:38.822334	\N			\N	t
10	BCT 'B' I/II	A - 207	Block 'A'	48	classroom	{}	t	2026-04-15 08:30:11.55736	2026-04-15 08:30:11.557365	\N			\N	t
11		A - 102		\N		{}	t	2026-04-16 06:34:43.940026	2026-04-16 06:34:43.940033	\N			\N	t
17	Drawing Room	A - 103		\N	lab	{}	t	2026-04-16 06:35:50.342885	2026-04-16 06:35:50.342889	\N			\N	t
18	Class	A - 205		\N		{}	t	2026-04-16 06:36:19.783128	2026-04-16 06:36:19.783132	\N			\N	t
19	BCT A II/II	B-202	Block B	\N	classroom	{}	t	2026-04-21 05:25:49.83745	2026-04-21 05:25:49.837455	\N		First Floor	\N	t
20	BEI II/II	B-203	Block B	\N	classroom	{}	t	2026-04-21 05:26:26.347364	2026-04-21 05:26:26.347369	\N		First Floor	\N	t
1	BCT B II/II	B-204	Block B	\N	classroom	{}	t	2026-04-15 05:15:02.57795	2026-04-21 05:27:23.641735	\N		1st	\N	t
21	BCT A III/II	B-205	Block B	\N	classroom	{}	t	2026-04-21 05:28:00.03007	2026-04-21 05:28:00.030074	\N		1st	\N	t
22	BCT B III/II	B-304	Block B	\N	classroom	{}	t	2026-04-21 05:28:31.695218	2026-04-21 05:28:31.695223	\N		2nd 	\N	t
23	BCT A IV/I	B-303	Block B	\N	classroom	{}	t	2026-04-21 05:29:12.074663	2026-04-21 05:29:12.074668	\N		2nd	\N	t
24	BCT B IV/I	B-302	Block B	\N	classroom	{}	t	2026-04-21 05:29:32.133392	2026-04-21 05:29:32.133396	\N		2nd	\N	t
25	BEI  IV/I	B-305	Block B	\N	classroom	{}	t	2026-04-21 05:30:08.644968	2026-04-21 05:30:08.644972	\N		2nd	\N	t
39	BCE IV / I	A-301	Block 'A'	48	classroom	{}	t	2026-04-23 04:45:28.974176	2026-04-23 04:45:28.974384	\N	BCE IV / I	2nd Floor	\N	t
40	BCE III / II	A-307	Block 'A'	48	classroom	{}	t	2026-04-23 04:46:04.609775	2026-04-23 04:46:04.609778	\N	BCE III / II	2nd Floor	\N	t
41	BCE A II / II	A-401	Block 'A'	48	classroom	{}	t	2026-04-23 04:47:06.044102	2026-04-23 04:47:06.044107	\N	BCE A II / II	3rd Floor	\N	t
42	BCE B II / II	A-304	Block 'A'	48	classroom	{}	t	2026-04-23 04:48:04.863871	2026-04-23 04:48:04.863874	\N	BCE B II / II	3rd Floor	\N	t
44	Chemsitry Lab	Chemsitry Lab	LAB Block	\N		{}	t	2026-04-23 06:07:28.526459	2026-04-23 06:14:22.841561	\N			\N	t
46	Hydraulics Lab	Hydraulics Lab	LAB Block	\N		{}	t	2026-04-23 06:08:40.175125	2026-04-23 06:14:28.894828	\N			\N	t
49	RCC Lab	RCC Lab	LAB Block	\N		{}	t	2026-04-23 06:12:21.19766	2026-04-23 06:14:37.85634	\N			\N	t
45	Soil / Transportation Lab	Soil / Transportation Lab	LAB Block	\N		{}	t	2026-04-23 06:08:27.379257	2026-04-23 06:14:42.561142	\N			\N	t
47	Structure Lab	Structure Lab	LAB Block	\N		{}	t	2026-04-23 06:10:07.251158	2026-04-23 06:14:48.216054	\N			\N	t
48	TOS / SOM Lab	TOS / SOM Lab	LAB Block	\N		{}	t	2026-04-23 06:11:12.50869	2026-04-23 06:14:53.315249	\N			\N	t
36	Electronics Lab I	Electronics Lab I	LAB Block	\N	lab	{}	t	2026-04-21 05:35:11.172994	2026-04-26 04:39:57.099594	\N			\N	t
34	Electrical Lab I	Electrical Lab I	LAB Block	\N	lab	{}	t	2026-04-21 05:34:20.145434	2026-04-26 04:40:05.396581	\N			\N	t
26	Computer LAB I	Computer LAB I	LAB Block	\N	lab	{}	t	2026-04-21 05:31:47.931312	2026-04-26 04:40:14.072324	\N			\N	t
29	Computer LAB  II	Computer LAB  II	LAB Block	\N	lab	{}	t	2026-04-21 05:32:42.282011	2026-04-26 04:40:20.595384	\N			\N	t
37	Electronics Lab II	Electronics Lab II	LAB Block	\N	lab	{}	t	2026-04-21 05:35:28.474005	2026-04-26 04:40:29.49686	\N			\N	t
35	Electrical Lab II	Electrical Lab II	LAB Block	\N	lab	{}	t	2026-04-21 05:34:53.441928	2026-04-26 04:40:38.634046	\N			\N	t
32	Computer LAB V	Computer LAB V	LAB Block	\N	lab	{}	t	2026-04-21 05:33:38.544684	2026-04-26 04:40:51.676957	\N			\N	t
33	Computer LAB VI	Computer LAB VI	LAB Block	\N	lab	{}	t	2026-04-21 05:34:03.405948	2026-04-26 04:41:04.306614	\N			\N	t
38	Electronics Lab III	Electronics Lab III	LAB Block	\N	lab	{}	t	2026-04-21 05:36:04.443143	2026-04-26 04:41:19.002374	\N			\N	t
30	Computer LAB III	Computer LAB III	LAB Block	\N	lab	{}	t	2026-04-21 05:33:07.246714	2026-04-26 04:41:29.743235	\N			\N	t
31	Computer LAB IV	Computer LAB IV	LAB Block	\N	lab	{}	t	2026-04-21 05:33:23.112273	2026-04-26 04:41:39.180388	\N			\N	t
\.


--
-- Data for Name: semester_subjects; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.semester_subjects (id, semester_id, subject_id, periods_per_week, is_active, created_at, updated_at, deleted_at) FROM stdin;
1	2	7	3	t	2026-04-16 05:46:08.003789	2026-04-16 05:46:08.003807	\N
2	2	8	3	t	2026-04-16 05:46:10.270438	2026-04-16 05:46:10.270442	\N
3	2	9	3	t	2026-04-16 05:46:16.936545	2026-04-16 05:46:16.936548	\N
4	2	10	3	t	2026-04-16 05:46:18.81717	2026-04-16 05:46:18.817174	\N
5	2	11	3	t	2026-04-16 05:46:23.33003	2026-04-16 05:46:23.330034	\N
6	2	12	3	t	2026-04-16 05:46:25.019012	2026-04-16 05:46:25.019016	\N
7	4	7	3	t	2026-04-16 05:47:41.954599	2026-04-16 05:47:41.954602	\N
8	4	8	3	t	2026-04-16 05:47:43.204407	2026-04-16 05:47:43.204411	\N
9	4	9	3	t	2026-04-16 05:47:47.960803	2026-04-16 05:47:47.960808	\N
10	4	10	3	t	2026-04-16 05:47:49.253068	2026-04-16 05:47:49.253072	\N
11	4	11	3	t	2026-04-16 05:47:52.018264	2026-04-16 05:47:52.018267	\N
12	4	12	3	t	2026-04-16 05:47:53.483157	2026-04-16 05:47:53.483161	\N
20	1	13	3	t	2026-04-21 05:47:12.791972	2026-04-21 05:47:12.792018	\N
21	1	14	3	t	2026-04-21 05:47:17.427434	2026-04-21 05:47:17.427438	\N
22	1	15	3	t	2026-04-21 05:47:24.601808	2026-04-21 05:47:24.601815	\N
23	1	16	3	t	2026-04-21 05:47:29.072522	2026-04-21 05:47:29.072525	\N
24	1	17	3	t	2026-04-21 05:47:37.189777	2026-04-21 05:47:37.189781	\N
25	1	18	3	t	2026-04-21 05:47:41.939582	2026-04-21 05:47:41.939586	\N
26	5	13	3	t	2026-04-21 05:48:07.707864	2026-04-21 05:48:07.707867	\N
27	5	19	3	t	2026-04-21 05:48:12.02274	2026-04-21 05:48:12.022744	\N
28	5	14	3	t	2026-04-21 05:48:15.816821	2026-04-21 05:48:15.816824	\N
30	5	15	3	t	2026-04-21 05:48:24.770483	2026-04-21 05:48:24.770489	\N
31	5	21	3	t	2026-04-21 05:48:30.232685	2026-04-21 05:48:30.232689	\N
32	6	22	3	t	2026-04-21 05:48:43.057732	2026-04-21 05:48:43.057735	\N
33	6	23	3	t	2026-04-21 05:48:49.104807	2026-04-21 05:48:49.10481	\N
34	6	24	3	t	2026-04-21 05:48:53.272921	2026-04-21 05:48:53.272925	\N
35	6	25	3	t	2026-04-21 05:48:57.596753	2026-04-21 05:48:57.596759	\N
36	6	26	3	t	2026-04-21 05:49:01.744171	2026-04-21 05:49:01.744175	\N
37	8	36	3	t	2026-04-21 05:49:43.542162	2026-04-21 05:49:43.542165	\N
38	8	23	3	t	2026-04-21 05:49:47.629894	2026-04-21 05:49:47.629898	\N
39	8	30	3	t	2026-04-21 05:49:53.391119	2026-04-21 05:49:53.391123	\N
40	8	35	3	t	2026-04-21 05:50:01.050391	2026-04-21 05:50:01.050396	\N
41	8	38	3	t	2026-04-21 05:50:06.3182	2026-04-21 05:50:06.318204	\N
42	7	30	3	t	2026-04-21 05:50:26.926968	2026-04-21 05:50:26.926972	\N
43	7	31	3	t	2026-04-21 05:50:30.895381	2026-04-21 05:50:30.895385	\N
44	7	32	3	t	2026-04-21 05:50:38.087698	2026-04-21 05:50:38.087704	\N
45	7	33	3	t	2026-04-21 05:50:47.415187	2026-04-21 05:50:47.41519	\N
46	7	34	3	t	2026-04-21 05:50:54.155584	2026-04-21 05:50:54.155588	\N
47	7	35	3	t	2026-04-21 05:50:59.825689	2026-04-21 05:50:59.825693	\N
48	9	54	3	t	2026-04-23 05:48:27.586822	2026-04-23 05:48:27.586825	\N
49	9	55	3	t	2026-04-23 05:48:30.684683	2026-04-23 05:48:30.684686	\N
50	9	56	3	t	2026-04-23 05:48:33.004034	2026-04-23 05:48:33.004037	\N
51	9	50	3	t	2026-04-23 05:48:40.102007	2026-04-23 05:48:40.10201	\N
52	9	51	3	t	2026-04-23 05:48:47.423237	2026-04-23 05:48:47.423241	\N
53	9	53	3	t	2026-04-23 05:48:57.02085	2026-04-23 05:48:57.020853	\N
54	9	52	3	t	2026-04-23 05:49:15.124633	2026-04-23 05:49:15.124636	\N
55	10	46	3	t	2026-04-23 05:49:34.690535	2026-04-23 05:49:34.690538	\N
56	10	48	3	t	2026-04-23 05:49:42.279029	2026-04-23 05:49:42.279033	\N
57	10	45	3	t	2026-04-23 05:49:47.598372	2026-04-23 05:49:47.598375	\N
58	10	49	3	t	2026-04-23 05:50:00.353968	2026-04-23 05:50:00.353971	\N
59	10	47	3	t	2026-04-23 05:50:04.734587	2026-04-23 05:50:04.73459	\N
60	11	39	3	t	2026-04-23 05:50:17.678753	2026-04-23 05:50:17.678756	\N
61	11	40	3	t	2026-04-23 05:50:23.607495	2026-04-23 05:50:23.607498	\N
62	11	42	3	t	2026-04-23 05:50:27.521045	2026-04-23 05:50:27.521048	\N
63	11	41	3	t	2026-04-23 05:50:35.14989	2026-04-23 05:50:35.149893	\N
64	11	43	3	t	2026-04-23 05:50:37.736558	2026-04-23 05:50:37.736561	\N
65	11	44	3	t	2026-04-23 05:50:53.782459	2026-04-23 05:50:53.782463	\N
66	10	44	3	t	2026-04-23 05:51:06.714227	2026-04-23 05:51:06.71423	\N
67	5	20	3	t	2026-04-26 05:03:50.917398	2026-04-26 05:03:50.917401	\N
68	6	57	3	t	2026-04-30 06:46:56.504224	2026-04-30 06:46:56.504233	\N
69	3	2	3	t	2026-05-20 02:49:00.165355	2026-05-20 02:49:00.165359	\N
70	3	5	3	t	2026-05-20 02:49:05.152441	2026-05-20 02:49:05.152445	\N
71	3	1	3	t	2026-05-20 02:49:21.122498	2026-05-20 02:49:21.122501	\N
72	3	4	3	t	2026-05-20 02:49:27.195083	2026-05-20 02:49:27.195086	\N
73	3	6	3	t	2026-05-20 02:49:32.554244	2026-05-20 02:49:32.554248	\N
74	3	7	3	t	2026-05-20 02:49:42.442639	2026-05-20 02:49:42.442642	\N
75	7	59	3	t	2026-06-02 04:37:10.415876	2026-06-02 04:37:10.415879	\N
76	8	61	3	t	2026-06-24 08:25:57.040775	2026-06-24 08:25:57.040778	\N
\.


--
-- Data for Name: semesters; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.semesters (id, programme_id, name, semester_number, description, created_at, updated_at, deleted_at, academic_year, start_date, end_date, is_active) FROM stdin;
2	1	BCT I/II	2	\N	2026-04-15 06:09:21.378711	2026-04-15 06:09:21.378715	\N	\N	\N	\N	t
3	2	BCE I/II	2	\N	2026-04-16 05:46:50.528989	2026-04-16 05:46:50.528993	\N	\N	\N	\N	t
4	3	BEI I/II	2	\N	2026-04-16 05:47:29.850423	2026-04-16 05:47:29.850428	\N	\N	\N	\N	t
1	1	BCT II/II	4	\N	2026-04-15 05:08:14.898418	2026-04-21 05:36:45.598237	\N	\N	\N	\N	t
5	3	BEI II/II	4	\N	2026-04-21 05:37:21.11218	2026-04-21 05:37:21.112183	\N	\N	\N	\N	t
6	1	BCT III/II	6	\N	2026-04-21 05:37:56.844788	2026-04-21 05:37:56.844792	\N	\N	\N	\N	t
7	1	BCT IV/I	7	\N	2026-04-21 05:38:19.828013	2026-04-21 05:38:19.828017	\N	\N	\N	\N	t
8	3	BEI IV/I	7	\N	2026-04-21 05:38:32.663375	2026-04-21 05:38:32.66338	\N	\N	\N	\N	t
9	2	BCE II II	4	\N	2026-04-23 05:26:12.324379	2026-04-23 05:26:12.324384	\N	\N	\N	\N	t
10	2	BCE III / II	6	\N	2026-04-23 05:26:28.773606	2026-04-23 05:26:28.773609	\N	\N	\N	\N	t
11	2	BCE IV / I	7	\N	2026-04-23 05:26:40.08356	2026-04-23 05:26:40.083563	\N	\N	\N	\N	t
\.


--
-- Data for Name: shifts; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.shifts (id, name, description, start_time, end_time, working_days, period_duration, break_after_periods, break_durations, is_active, is_default, created_at, updated_at, deleted_at) FROM stdin;
1	KEC		07:00:00	15:20:00	{0,1,2,3,4}	50	{}	{}	t	f	2026-04-15 05:09:43.07529	2026-04-15 05:54:49.432154	2026-04-15 05:54:49.430403
2	shift1		07:00:00	15:20:00	{0,1,2,3,4}	50	{}	{}	t	t	2026-04-15 05:58:03.505789	2026-04-15 06:03:57.549358	2026-04-15 06:03:57.546589
3	shitf1		07:00:00	15:20:00	{0,1,2,3,4}	50	{}	{}	t	t	2026-04-15 06:04:43.054516	2026-04-15 06:04:43.05452	\N
\.


--
-- Data for Name: subjects; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.subjects (id, department_id, name, code, credit_hours, type, description, is_active, created_at, updated_at, deleted_at, is_lab) FROM stdin;
54	3	Soil Mechanics	ENCE 253	7	\N		t	2026-04-23 05:14:17.713142	2026-04-23 05:14:17.713145	\N	t
55	3	Water Supply Engineering	ENCE 254	5	\N		t	2026-04-23 05:14:36.715567	2026-04-23 05:14:36.715571	\N	t
56	3	Building Technology	ENCE 255	4	\N		t	2026-04-23 05:14:52.856949	2026-04-23 05:14:52.856952	\N	f
1	2	Engineering Physics 	ENSH152	20	\N		t	2026-04-16 04:06:37.71074	2026-04-16 06:42:23.440399	\N	t
5	2	Engineering Drawing	ENME158	20	\N		t	2026-04-16 04:08:39.500543	2026-04-16 06:42:31.691141	\N	t
7	2	Engineering Mathematics II	ENSH151	6	\N		t	2026-04-16 04:10:02.362408	2026-04-16 06:42:38.641468	\N	f
8	1	Electrical Circuits and Machines	ENEE154	12	\N		t	2026-04-16 04:10:43.825956	2026-04-16 06:42:45.126978	\N	t
2	3	Strength of Materials 	ENCE151	10	\N		t	2026-04-16 04:07:29.231492	2026-04-16 06:42:51.975262	\N	t
4	3	Gngineering Geology II	ENCE152	4	\N		t	2026-04-16 04:08:10.810824	2026-04-16 06:42:58.412734	\N	t
6	3	Engineering Survey I	ENCE153	15	\N		t	2026-04-16 04:09:10.535645	2026-04-16 06:43:05.560864	\N	t
10	2	Engineering Chemistry	ENSH153	12	\N		t	2026-04-16 04:12:34.890043	2026-04-16 06:43:20.302019	\N	t
11	1	Digital Logic	ENEX152	15	\N		t	2026-04-16 04:13:00.624918	2026-04-16 06:43:27.202926	\N	t
12	1	Electronic Device & Circuits	ENEX151	12	\N		t	2026-04-16 04:13:55.713355	2026-04-16 06:43:33.435007	\N	t
16	1	Data Structure and Algorithm	ENCT 252	4	\N		t	2026-04-21 04:45:06.348249	2026-04-21 04:45:06.348252	\N	t
17	1	Data Communication	ENCT 253	4	\N		t	2026-04-21 04:45:06.377131	2026-04-21 04:45:06.377134	\N	t
18	1	Operating System	ENCT 254	4	\N		t	2026-04-21 04:45:06.404827	2026-04-21 04:45:06.404832	\N	t
19	1	Discrete Structure	ENCT 251	4	\N		t	2026-04-21 04:45:06.432895	2026-04-21 04:45:06.432898	\N	f
22	1	Engineering Economics	ENCE 356	4	\N		t	2026-04-21 04:45:06.521076	2026-04-21 04:45:06.52108	\N	f
23	1	Artificial Intelligence	ENCT 351	4	\N		t	2026-04-21 04:45:06.55195	2026-04-21 04:45:06.551956	\N	t
27	1	ICT Project Management	ENCT 355	4	\N		t	2026-04-21 04:45:06.663058	2026-04-21 04:45:06.663061	\N	f
28	1	Communication Systems	ENEX 351	4	\N		t	2026-04-21 04:45:06.688145	2026-04-21 04:45:06.688148	\N	f
29	1	Telecommunication and Computer Networks	ENEX 352	4	\N		t	2026-04-21 04:45:06.712647	2026-04-21 04:45:06.71265	\N	f
30	1	Organization and Management	ME 708	4	\N		t	2026-04-21 04:45:06.741114	2026-04-21 04:45:06.741118	\N	f
31	1	EES	EX 701	4	\N		t	2026-04-21 04:45:06.768997	2026-04-21 04:45:06.769	\N	f
32	1	Project Management	CT 701	4	\N		t	2026-04-21 04:45:06.797667	2026-04-21 04:45:06.797671	\N	t
33	1	Computer Network	CT 702	4	\N		t	2026-04-21 04:45:06.824861	2026-04-21 04:45:06.824864	\N	t
34	1	Distributed System	CT 703	4	\N		t	2026-04-21 04:45:06.852961	2026-04-21 04:45:06.852963	\N	t
36	1	Rf and Micro.	XXX	4	\N		t	2026-04-21 04:45:06.911038	2026-04-21 04:45:06.911041	\N	t
38	1	Wireless Communication		4	\N		t	2026-04-21 04:45:57.108755	2026-04-21 04:45:57.108758	\N	f
39	3	Project Engineering	CE 701	3	\N		t	2026-04-23 05:03:02.341609	2026-04-23 05:03:02.341614	\N	f
41	3	Transportation Engineering II	CE 703	6	\N		t	2026-04-23 05:04:51.681522	2026-04-23 05:04:51.681526	\N	t
42	3	Hydropower Engineering	CE 704	7	\N		t	2026-04-23 05:05:17.476342	2026-04-23 05:05:17.476346	\N	f
43	3	Estimaing and Costing	CE 705	4	\N		t	2026-04-23 05:05:38.089438	2026-04-23 05:05:38.089442	\N	f
44	3	Elective I	CE 72	6	\N		t	2026-04-23 05:06:13.505582	2026-04-23 05:06:13.505586	\N	f
45	3	Irrigation and Drainage Engineering 	ENCE 354 	7	\N		t	2026-04-23 05:07:44.845472	2026-04-23 05:07:44.845476	\N	f
46	3	Design of RCC Structures	ENCE 352	7	\N		t	2026-04-23 05:08:33.371339	2026-04-23 05:08:33.371342	\N	t
47	3	Professional and Social Engineering	ENCE 355	4	\N		t	2026-04-23 05:09:03.453359	2026-04-23 05:09:03.453362	\N	f
48	3	Estimating and Costing	ENCE 351	4	\N		t	2026-04-23 05:09:29.086281	2026-04-23 05:09:29.086284	\N	f
49	3	Transportation Engineering II	ENCE 353 	6	\N		t	2026-04-23 05:10:09.36547	2026-04-23 05:10:09.365473	\N	t
50	3	Probability and Statistics	ENSH 253	4	\N		t	2026-04-23 05:12:51.048955	2026-04-23 05:12:51.048958	\N	f
51	3	Communication English	ENSH 251	3	\N		t	2026-04-23 05:13:13.411114	2026-04-23 05:13:13.411118	\N	t
52	3	Hydraulics	ENCE 251	7	\N		t	2026-04-23 05:13:39.027219	2026-04-23 05:13:39.027222	\N	t
53	3	Theory of Structures II	ENCE 252	7	\N		t	2026-04-23 05:13:58.418949	2026-04-23 05:13:58.418952	\N	t
40	3	Design of RCC Structures	CE 702	10	\N		t	2026-04-23 05:04:13.427223	2026-04-23 08:49:55.841758	\N	t
25	1	Simulation and Modeling	ENCT 353	4	\N		t	2026-04-21 04:45:06.608899	2026-04-26 05:22:22.028846	\N	t
26	1	Minor Project	ENCT 354	4	\N		t	2026-04-21 04:45:06.636028	2026-04-26 05:22:53.8647	\N	t
35	1	Digital Signal Analysis and Processing	CT 704	5	\N		t	2026-04-21 04:45:06.882182	2026-04-26 05:39:00.384051	\N	t
57	1	Elective II(New course)	ELEIINC	4	\N	this is elective for new course	t	2026-04-30 06:46:33.725142	2026-04-30 06:46:33.725149	\N	t
24	1	Software Engineering	ENCT 352	5	\N		t	2026-04-21 04:45:06.57997	2026-05-20 03:28:28.623268	\N	t
15	1	Electromagnetics	ENEX 254	5	\N		t	2026-04-21 04:45:06.319624	2026-05-20 03:29:30.512918	\N	t
21	1	Signals and Systems	ENEX 255	5	\N		t	2026-04-21 04:45:06.490599	2026-05-20 03:29:38.688885	\N	t
13	1	Numerical Methods	ENSH 252	5	\N		t	2026-04-21 04:45:06.235629	2026-05-20 03:29:50.944696	\N	t
14	1	Instrumentation	ENEX 252	6	\N		t	2026-04-21 04:45:06.28347	2026-05-20 03:30:37.004396	\N	t
20	1	Computer Organization & Architecture	ENEX 253	5	\N		t	2026-04-21 04:45:06.462301	2026-05-20 03:31:05.520762	\N	t
59	1	Data Mining	dm	4	\N		t	2026-06-02 04:36:45.745967	2026-06-02 04:36:45.74597	\N	f
9	1	Object Oriented Programming	ENCT151	4	\N		t	2026-04-16 04:12:08.363795	2026-06-07 01:33:26.116854	\N	t
61	1	Biomedical Instrumentation	Ex 725 03	4	\N		t	2026-06-24 08:25:35.459913	2026-06-24 08:25:35.459917	\N	t
62	3	Project Civil	CE 7	3	\N		t	2026-08-25 02:35:01.532336	2026-08-25 02:35:01.532341	\N	t
\.


--
-- Data for Name: teacher_effective_loads; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.teacher_effective_loads (id, teacher_id, effective_load, "position") FROM stdin;
3	11	20	
4	8	20	
5	2	20	
6	9	20	
7	10	20	
8	14	20	
9	17	20	
10	18	20	
11	20	20	
12	21	20	
13	22	20	
14	23	20	
15	24	20	
16	26	20	
17	27	20	
18	28	20	
19	29	20	
20	31	20	
21	32	20	
23	36	20	
24	37	20	
25	40	20	
26	41	20	
28	13	20	
29	15	20	
30	33	20	
46	62	20	
47	34	20	
48	5	20	
49	16	20	
50	30	20	
51	35	20	
53	38	20	
55	66	20	
56	67	20	
57	68	20	
58	70	20	
59	71	20	
60	72	20	
61	73	20	
62	65	20	
63	74	14	
64	63	0	
27	42	0	
31	43	0	
32	44	0	
33	45	0	
34	46	0	
35	47	0	
36	49	0	
37	50	0	
38	52	0	
39	53	0	
40	54	0	
41	55	0	
42	56	0	
43	57	0	
44	59	0	
52	48	0	
54	60	0	
1	1	16	Senior Lecturer
2	3	12	Associate Professor
65	75	0	Part-Time Lecturer 1
\.


--
-- Data for Name: teacher_subjects; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.teacher_subjects (id, teacher_id, subject_id, proficiency_level, preferred, created_at, updated_at) FROM stdin;
18	66	44	expert	f	2026-04-23 05:29:53.960878	2026-04-23 05:29:53.960881
19	66	41	expert	f	2026-04-23 05:30:01.752154	2026-04-23 05:30:01.752158
20	66	49	expert	f	2026-04-23 05:30:02.554858	2026-04-23 05:30:02.554861
21	67	40	expert	f	2026-04-23 05:30:22.738382	2026-04-23 05:30:22.738386
22	67	46	expert	f	2026-04-23 05:30:23.542411	2026-04-23 05:30:23.542415
23	5	43	expert	f	2026-04-23 05:30:33.855447	2026-04-23 05:30:33.855451
24	5	48	expert	f	2026-04-23 05:30:34.444109	2026-04-23 05:30:34.444113
25	5	56	expert	f	2026-04-23 05:30:38.059693	2026-04-23 05:30:38.059714
26	5	54	expert	f	2026-04-23 05:31:20.350042	2026-04-23 05:31:20.350045
27	16	6	expert	f	2026-04-23 05:32:17.892187	2026-04-23 05:32:17.89219
28	16	53	expert	f	2026-04-23 05:32:45.908396	2026-04-23 05:32:45.9084
29	16	49	expert	f	2026-04-23 05:33:04.779358	2026-04-23 05:33:04.779361
30	17	53	expert	f	2026-04-23 05:33:20.511678	2026-04-23 05:33:20.511681
31	17	2	expert	f	2026-04-23 05:33:23.525891	2026-04-23 05:33:23.525894
32	17	39	expert	f	2026-04-23 05:33:29.561414	2026-04-23 05:33:29.561417
33	17	6	expert	f	2026-04-23 05:33:32.592623	2026-04-23 05:33:32.592626
34	16	56	expert	f	2026-04-23 05:34:01.966774	2026-04-23 05:34:01.966777
35	18	6	expert	f	2026-04-23 05:34:14.436801	2026-04-23 05:34:14.436805
36	18	2	expert	f	2026-04-23 05:34:17.404668	2026-04-23 05:34:17.404672
37	18	53	expert	f	2026-04-23 05:34:20.636745	2026-04-23 05:34:20.636748
38	18	46	expert	f	2026-04-23 05:34:30.479715	2026-04-23 05:34:30.479718
39	70	55	expert	f	2026-04-23 05:35:00.061419	2026-04-23 05:35:00.061423
40	70	47	expert	f	2026-04-23 05:35:05.012719	2026-04-23 05:35:05.012723
41	70	6	expert	f	2026-04-23 05:35:07.994657	2026-04-23 05:35:07.99466
42	71	54	expert	f	2026-04-23 05:35:32.382711	2026-04-23 05:35:32.382714
43	71	41	expert	f	2026-04-23 05:35:35.771053	2026-04-23 05:35:35.771056
44	71	49	expert	f	2026-04-23 05:35:36.852374	2026-04-23 05:35:36.852378
45	72	42	expert	f	2026-04-23 05:35:59.810356	2026-04-23 05:35:59.81036
46	72	45	expert	f	2026-04-23 05:36:03.814333	2026-04-23 05:36:03.814337
47	72	40	expert	f	2026-04-23 05:37:35.09811	2026-04-23 05:37:35.098114
48	72	46	expert	f	2026-04-23 05:37:35.889774	2026-04-23 05:37:35.889777
49	72	55	expert	f	2026-04-23 05:37:39.318141	2026-04-23 05:37:39.318144
50	72	2	expert	f	2026-04-23 05:37:57.988585	2026-04-23 05:37:57.988589
51	72	54	expert	f	2026-04-23 05:38:13.263837	2026-04-23 05:38:13.263841
52	73	44	expert	f	2026-04-23 05:55:52.483631	2026-04-23 05:55:52.483634
75	38	20	expert	f	2026-04-27 05:32:47.930273	2026-04-27 05:32:47.930277
76	36	21	expert	f	2026-04-27 05:32:52.120893	2026-04-27 05:32:52.120897
77	40	19	expert	f	2026-04-27 05:33:13.576965	2026-04-27 05:33:13.576968
79	35	24	expert	f	2026-04-28 05:29:24.191288	2026-04-28 05:29:24.191291
80	26	22	expert	f	2026-04-28 05:33:29.269139	2026-04-28 05:33:29.269143
81	5	62	expert	f	2026-08-25 02:35:54.013943	2026-08-25 02:35:54.013948
\.


--
-- Data for Name: teachers; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.teachers (id, department_id, user_id, name, email, phone, employee_id, designation, qualification, max_periods_per_week, unavailable_days, is_active, created_at, updated_at, deleted_at, abbreviation, employment_type) FROM stdin;
1	1	2	Saroj Sharma	sarojsharma@kec.edu.np	\N	SS001			30	{}	t	2026-04-15 05:05:58.479382	2026-04-15 05:05:58.866287	\N	SS	full_time
3	1	\N	Rabindra Khati	\N	\N	RK001			12	{}	t	2026-04-15 06:11:24.411947	2026-04-15 06:11:24.411951	\N	RK	full_time
8	2	6	Santosh Rawal	santoshrawal@kec.edu.np	\N	K084			30	{}	t	2026-04-16 05:49:53.868118	2026-04-16 05:50:10.682445	\N	SR	full_time
9	2	7	Keshar Prasain	kesharprasain@kec.edu.np	\N	K189			30	{}	t	2026-04-16 05:57:39.752036	2026-04-16 05:57:39.956512	\N	KP	full_time
23	1	\N	Aryasupurna Timsina	\N	\N	K301			30	{}	t	2026-04-16 06:09:22.809917	2026-04-16 06:09:22.809921	\N	AT	full_time
27	1	\N	Bikal Devkota	\N	\N	K304			30	{}	t	2026-04-16 06:10:47.71531	2026-04-16 06:10:47.715315	\N	BD	full_time
28	1	\N	Saroj Thapa	\N	\N	K305			30	{}	t	2026-04-16 06:11:12.528236	2026-04-16 06:11:12.52824	\N	ST	full_time
31	2	\N	Deepak Gautam	\N	\N	K502			30	{}	t	2026-04-16 06:24:04.318989	2026-04-16 06:24:04.318993	\N	DG	full_time
17	3	\N	Sabin Paudyal	sabinpoudyal@kec.edu.np	\N	K188			30	{}	t	2026-04-16 06:06:33.55299	2026-05-14 02:05:09.452291	\N	SP	full_time
36	1	12	Sahaj Shakya	sahajshakya@kec.edu.np	9841194900	K111	Senior Lecturer	ME	30	{}	t	2026-04-21 05:22:46.170106	2026-04-21 06:15:35.726215	\N	SaS	full_time
37	1	13	Binod Maharjan	binodmaharjan@kec.edu.np	9849053214	K112	Senior Lecturer	ME	30	{}	t	2026-04-21 05:22:46.397941	2026-04-21 06:15:39.214576	\N	BM	full_time
40	1	16	Sumitra Gyawali	sumitragyawali@kec.edu.np	9864330518	K117	Lecturer	ME	30	{}	t	2026-04-21 05:22:47.072718	2026-04-21 06:15:40.912601	\N	SuG	full_time
41	1	17	Nirajan Acharya	nirajanacharya@kec.edu.np	9866845781	K118	Lecturer	ME	30	{}	t	2026-04-21 05:22:47.304036	2026-04-21 06:15:42.38918	\N	NA	full_time
33	1	9	Sujin Gwachha	sujingwachha@kec.edu.np	9849173980	K104	Senior Lecturer	ME	30	{}	t	2026-04-21 05:22:45.334987	2026-04-21 06:15:29.936862	\N	SG	full_time
43	1	\N	Pushpa Thapa	\N	9803524646	T002	Lecturer	ME	30	{}	t	2026-04-21 05:22:47.579524	2026-04-21 06:15:45.898985	\N	PT	part_time
45	1	\N	Hari Prasad Gwayali	\N	9840176012	T004	Lecturer	ME	30	{}	t	2026-04-21 05:22:47.639633	2026-04-21 06:15:50.260877	\N	HPG	part_time
49	1	\N	Ravi Poudel	\N	9801104105	T008	Lecturer	ME	30	{}	t	2026-04-21 05:22:47.812476	2026-04-21 06:16:02.428285	\N	RP	part_time
50	1	\N	Gopal Karna	\N	9811253199	T009	Lecturer	ME	30	{}	t	2026-04-21 05:22:47.843292	2026-04-21 06:16:04.578252	\N	GK	part_time
52	1	\N	Aakash Pandey	\N	9840504406	T011	Lecturer	ME	30	{}	t	2026-04-21 05:22:48.085044	2026-04-21 06:16:07.857969	\N	AP	part_time
53	1	\N	Milan Shrestha	\N	9851002489	T012	Lecturer	ME	30	{}	t	2026-04-21 05:22:48.117126	2026-04-21 06:16:09.136383	\N	MS	part_time
54	1	\N	Ujjwal Prajapati	\N	9841646280	T013	Lecturer	ME	30	{}	t	2026-04-21 05:22:48.146659	2026-04-21 06:16:10.444451	\N	UP	part_time
55	1	\N	Prashant Thapa	\N	9869028924	T014	Lecturer	ME	30	{}	t	2026-04-21 05:22:48.177206	2026-04-21 06:16:11.794472	\N	PT	part_time
59	1	\N	Dummy BCT	\N	9801717454	T018	Lecturer	ME	30	{}	t	2026-04-21 05:22:48.304436	2026-04-21 06:16:17.282828	\N	DBCT	part_time
34	1	10	Suman Shrestha	sumanshrestha@kec.edu.np	9803966908	K105	Lecturer	ME	30	{}	t	2026-04-21 05:22:45.711749	2026-04-21 06:17:21.833148	\N	SuS	full_time
5	3	4	Niman Maharjan	nimanmaharjan@kec.edu.np	\N	nm002	Senior Lecturer		30	{}	t	2026-04-15 06:20:58.709278	2026-04-23 04:53:35.518614	\N	NM	full_time
30	2	\N	Ashish KC	\N	\N	K501			30	{}	t	2026-04-16 06:23:43.944153	2026-04-26 04:30:05.254951	\N	AsKC	full_time
35	1	11	Nikita Subba	nikitasubba@kec.edu.np	9813786131	K108	Lecturer	ME	30	{}	t	2026-04-21 05:22:45.941789	2026-04-28 05:38:41.168811	\N	NS	full_time
48	1	\N	Saroj Shakya	\N	9851069309	T007	Lecturer	ME	30	{}	t	2026-04-21 05:22:47.771364	2026-04-28 05:52:53.353233	\N	SSK	part_time
22	1	\N	Rajesh Bhandari	rajeshbhandari@kec.edu.np	\N	K236			30	{}	t	2026-04-16 06:08:53.550912	2026-05-03 05:17:54.032407	\N	RB	full_time
29	1	\N	Dipen Manandhar	\N	9841576746	K306			30	{}	t	2026-04-16 06:11:44.044831	2026-05-04 02:07:43.806351	\N	DM	part_time
18	3	\N	Abhinesh Khatri	abhineshkhatri@kec.edu.np	\N	K199			30	{}	t	2026-04-16 06:06:52.476809	2026-05-14 02:05:32.79692	\N	AK	full_time
26	1	\N	Anuj Koirala	\N	\N	AK009			30	{}	t	2026-04-16 06:10:23.42811	2026-05-05 08:59:30.40777	\N	AnK	part_time
62	1	\N	Dummy BEL	\N	\N	T021			30	{}	t	2026-04-21 05:22:48.400512	2026-05-04 02:26:24.155744	\N	DBEL	full_time
20	1	\N	Shuvra Baral	shuvrabaral@kec.edu.np	\N	K197			30	{}	t	2026-04-16 06:08:06.42921	2026-05-21 01:12:14.093795	\N	SB	full_time
16	3	\N	Reeta Khadka	ritakhadka@kec.edu.np	\N	K138			30	{}	t	2026-04-16 06:06:15.60714	2026-05-14 02:06:01.765124	\N	RK	full_time
32	2	\N	Amita Sharma	\N	\N				30	{}	t	2026-04-16 06:44:40.93682	2026-05-18 02:42:18.13651	\N	AS	part_time
44	1	\N	Prof Dr Subarna Shakya	drss@ioe.edu.np	9851032303	T003	Professor	PhD	30	{}	t	2026-04-21 05:22:47.60926	2026-05-19 02:07:10.374768	\N	SuS	part_time
46	1	\N	Ashim Khadka	khadkaashim@gmail.com	9841287911	T005	Lecturer	ME	30	{}	t	2026-04-21 05:22:47.670311	2026-05-20 02:13:00.762864	\N	AK	part_time
13	2	\N	Deepak Das G	deepakdas@kec.edu.np	\N	K136			30	{}	t	2026-04-16 05:59:29.972602	2026-05-20 04:42:31.159151	\N	DDG	full_time
14	2	\N	Grishma Acharya	grishmaacharya@kec.edu.np	\N	K241			30	{}	t	2026-04-16 05:59:50.00826	2026-05-21 01:08:59.980926	\N	GA	full_time
11	2	\N	Rujan Timsina	rujantimsina@kec.edu.np	\N	K234			30	{}	t	2026-04-16 05:58:48.122306	2026-05-21 01:09:32.054498	\N	RT	full_time
10	2	\N	Nirmal Raj Bhandari	nirmalrajbhandari@kec.edu.np	\N	K233			30	{}	t	2026-04-16 05:58:16.746536	2026-05-21 01:11:11.822835	\N	NRB	full_time
56	1	\N	Sagar Khanal	sagarkhanal@kec.edu.np	\N	T015	Lecturer	ME	30	{}	t	2026-04-21 05:22:48.209245	2026-05-21 01:11:57.233617	\N	SagK	full_time
24	1	\N	Damodar Bhandari	damodarbhandari@kec.edu.np	\N	K302			30	{}	t	2026-04-16 06:09:41.189088	2026-05-21 01:12:33.111508	\N	DB	full_time
21	1	\N	Shree Bhadra Wagle	shreebhadra@kec.edu.np	\N	K287			30	{}	t	2026-04-16 06:08:28.660468	2026-05-21 01:13:05.689651	\N	SBW	full_time
15	2	\N	Krishna Prasad Gautam	kpgautam@kec.edu.np	9851212521	K139			30	{}	t	2026-04-16 06:00:20.057322	2026-06-02 02:14:28.299845	\N	KPG	full_time
42	1	\N	Astha Maharjan	aasthamrj01@gmail.com	984-3555019	T001	Lecturer	ME	30	{}	t	2026-04-21 05:22:47.549054	2026-06-03 01:47:29.995948	\N	AM	part_time
47	1	\N	Binod Wosti	binodwosti@kec.edu.np	9842343003	T006	Lecturer	ME	30	{}	t	2026-04-21 05:22:47.700182	2026-06-03 01:49:27.754563	\N	BW	part_time
57	1	\N	Deepak Bista	\N	9865630427	T016	Lecturer	ME	30	{}	t	2026-04-21 05:22:48.240131	2026-06-27 02:34:48.499059	\N	DB	full_time
2	2	3	Maha Datta Paudel	mahadatta@kec.edu.np	\N	K004	Professor	Master	30	{}	t	2026-04-15 05:53:38.343672	2026-06-28 08:46:23.211533	\N	MDP	full_time
38	1	14	Aliz Shrestha	alizshrestha@kec.edu.np	9819710255	K113	Lecturer	ME	30	{}	t	2026-04-21 05:22:46.627083	2026-04-21 06:14:22.308679	\N	AS	full_time
60	1	\N	Himalaya Pal	\N	9868806943	T019	Lecturer	ME	30	{}	t	2026-04-21 05:22:48.336551	2026-04-21 06:16:18.563658	\N	HP	part_time
73	3	\N	Dummy_Civil	\N	\N	Em2			30	{}	t	2026-04-23 05:55:34.749383	2026-04-23 05:55:34.749403	\N	D-Ele	full_time
74	1	\N	Anup KC	anupkc@kec.edu.np	\N	ANKC11			30	{}	t	2026-04-26 05:51:22.575242	2026-05-03 04:04:21.096817	\N	AnKC	full_time
63	1	\N	Gaurav Gautam	\N	\N	TEMP0067			30	{}	t	2026-04-21 06:33:05.329151	2026-05-04 02:24:24.214521	\N	GG	part_time
75	1	\N	Kabir Rajbansi	rajkabir234@gmail.com	\N	TMP111		9803367944	30	{}	t	2026-05-04 03:17:49.945782	2026-05-05 05:02:46.475426	\N	KR	part_time
66	3	\N	Sudeep Thapa	sudeepthapa@kec.edu.np	\N	C1	Junior Associate professor		30	{}	t	2026-04-23 04:52:19.565393	2026-05-14 02:06:13.807604	\N	ST	full_time
67	3	\N	Ima Nath Duwadi	induwadi@kec.edu.np	\N	C2			30	{}	t	2026-04-23 04:54:05.305403	2026-05-14 02:06:31.578718	\N	IND	full_time
70	3	\N	Kirti Dhungana	kirtidhungana@kec.edu.np	\N	C5			30	{}	t	2026-04-23 04:55:07.928614	2026-05-14 02:07:03.890744	\N	KD	full_time
71	3	\N	Srijan Subedi Chowi	srijansubedichowi@kec.edu.np	\N	C6			30	{}	t	2026-04-23 04:55:25.225021	2026-05-14 02:07:24.373228	\N	SSC	full_time
72	3	\N	Sagar Kharel	sagarkharel@kec.edu.np	\N	C7			30	{}	t	2026-04-23 04:55:38.332987	2026-05-14 02:07:36.713775	\N	SK	full_time
68	3	\N	Dr. Sahadeep Thapa	sthapa@kec.edu.np	\N	C3			30	{}	t	2026-04-23 04:54:30.183295	2026-05-14 02:07:47.107119	\N	Dr. ST	full_time
65	2	\N	Prem Bahadur KC	premkc@kec.edu.np	\N	K326			30	{}	t	2026-04-21 07:43:51.512251	2026-05-21 01:10:38.582315	\N	PBKC	full_time
76	1	\N	Krishna Chandra Poudel	\N	\N	T1234			30	{}	t	2026-06-24 08:28:00.577848	2026-06-24 08:28:00.577851	\N	KCP	part_time
77	3	\N	Anil Basnet	\N	\N	AB001		Master in Structure Engineering	30	{}	t	2026-06-27 02:36:36.050761	2026-06-27 02:38:03.142391	\N	AB	part_time
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: kec_admin
--

COPY public.users (id, email, password_hash, full_name, phone, role, permissions, is_active, last_login, created_at, updated_at, deleted_at) FROM stdin;
10	sumanshrestha@kec.edu.np	$2b$12$Ua6YAJqiDvQ2qvE2xokMJeNSjcrTlWV8ioytuV7MjXVtcG74KWkem	Suman Shrestha	\N	viewer	[]	t	\N	2026-04-21 05:22:45.722869	2026-04-21 05:22:45.722869	\N
25	rujantimsina@kec.edu.np	$2b$12$tMAZR9ACbmnYEo7Styo9v.uWpxxwUOeSgODSHZPglrq./aBDJ/eUe	Rujan Timsina	\N	viewer	[]	t	\N	2026-06-14 06:03:00.673452	2026-06-14 06:03:00.673452	\N
26	nirmalrajbhandari@kec.edu.np	$2b$12$fm5ZSShZ8UHV0qkewh64aObwoeKVvDvUVZdxbU1w8K.5BwZ8AD1Au	Nirmal Raj Bhandari	\N	viewer	[]	t	\N	2026-06-14 06:04:50.083443	2026-06-14 06:04:50.083443	\N
8	sudeepthapa@kec.edu.np	$2b$12$ZcTl96bCFm8tObfSjomWyu8UqEPeiiPxj1W53uVQ1d1Sm/y.QPGwm	Sudeep Thapa	\N	admin	[]	t	2026-04-26 07:36:40.398812	2026-04-16 09:14:31.178563	2026-04-26 07:36:40.21038	\N
16	sumitragyawali@kec.edu.np	$2b$12$CpF0vsQkmtrBuowng5z3KenvTF0jL2278.NoSuiL1xwMdUrdNr.Wi	Sumitra Gyawali	\N	viewer	[]	t	2026-06-07 03:01:13.503962	2026-04-21 05:22:47.082731	2026-06-07 03:01:13.314375	\N
1	anupkc@kec.edu.np	$2b$12$rxLlvIpS7jgVFtjdUGPQ0uqWz5z9AleirEIdO0wgejYVcseMBrTpm	Anup KC	\N	admin	[]	t	2026-08-23 08:09:39.364853	2026-04-15 04:38:58.167279	2026-08-23 08:09:39.176978	\N
5	sarojthapa@kec.edu.np	$2b$12$dvHV0Kl8fQWv8wglye/ENO5IrZYb96rZmdYjhh8A5qrpMj89.vPIO	Saroj Thapa	\N	viewer	[]	t	2026-06-04 09:28:07.238982	2026-04-16 05:27:14.643923	2026-06-04 09:28:07.047679	\N
24	premkc@kec.edu.np	$2b$12$dbYVZaCAX9zHgiB/VOyDteqUz/IaVXZw9eF2X4ZS1BRqLvh2OItcy	Prem Bahadur KC	\N	viewer	[]	t	2026-06-14 08:18:41.605343	2026-06-14 06:02:33.041704	2026-06-14 08:18:41.409515	\N
2	sarojsharma@kec.edu.np	$2b$12$/iBuOdBim8K0mMoeSktlteCL6wwbIL1TdhdzhKPMYte1lnA1Va1MS	Saroj Sharma	\N	admin	[]	t	2026-08-24 04:33:51.358887	2026-04-15 05:05:58.560379	2026-08-24 04:33:51.00808	\N
4	nimanmaharjan@kec.edu.np	$2b$12$Zeke3A2cMhFkbrA/h3CHFuuC723KcoAPnWJYKr/57L9HetDcpk.Em	Niman Maharjan	\N	admin	[]	t	2026-08-25 01:46:51.831328	2026-04-15 06:20:58.740874	2026-08-25 01:46:51.386797	\N
20	deepakdas@kec.edu.np	$2b$12$vACXCGnPjlXBxD1mW6BIBu2kE1iYxyx/BEN0xqTXaBSioNHysD7my	Deepak Das G	\N	viewer	[]	t	\N	2026-05-20 04:47:05.421911	2026-05-20 04:47:05.421911	\N
12	sahajshakya@kec.edu.np	$2b$12$MC0Oz1vtSzYkegZLDkF8zefb.B6Ray2N.nq0nOPis/9uNJtkiuHsK	Sahaj Shakya	\N	viewer	[]	t	2026-07-16 03:02:09.795323	2026-04-21 05:22:46.180257	2026-07-16 03:02:09.604103	\N
18	cr@kec.edu.np	$2b$12$fIh3JZR0S8Mfn1TPmjRHjeannziUvgIFIe3YYdBjAHQe.qiFtQt/C	class rep	\N	viewer	[]	t	2026-07-23 05:14:25.248877	2026-05-13 08:43:12.359515	2026-07-23 05:14:25.059526	\N
27	induwadi@kec.edu.np	$2b$12$hLhBpcwy01DYeQ6iYPfHwupf.2xliazmg7QiZVvv3LtDHiKe3H37m	Ima Nath Duwadi	\N	viewer	[]	t	2026-07-16 07:16:42.456802	2026-07-07 06:04:51.180779	2026-07-16 07:16:42.24291	\N
3	mahadatta@kec.edu.np	$2b$12$JkOZkkVT85igS//H0IE/v.DuPQPoWXHvuT6sSddiz19W7DSAOLj6y	Maha Datta Paudel	\N	admin	[]	t	2026-08-04 01:14:27.559463	2026-04-15 05:53:38.362058	2026-08-04 01:14:27.303145	\N
7	kesharprasain@kec.edu.np	$2b$12$ZmYldDpA42.hqbhUKYkUwOqxVuPeha9FVSdQuxbDVw8fnP393.XKq	Keshar Prasain	\N	admin	[]	t	2026-07-13 07:39:50.391933	2026-04-16 05:57:39.762658	2026-07-13 07:39:50.203339	\N
17	nirajanacharya@kec.edu.np	$2b$12$HcuEx.DxpAUixeQtVhrc9OlPNA0FjsaH6Ev2uxchsgelUuMew4N7e	Nirajan Acharya	\N	viewer	[]	t	2026-07-16 09:02:56.908713	2026-04-21 05:22:47.315683	2026-07-16 09:02:56.71981	\N
9	sujingwachha@kec.edu.np	$2b$12$pHwbT4bIyCQvTuXhPmMPUuA5fu0/qcAqIBoD3C4d.1DInNOvgz9Vy	Sujin Gwachha	\N	viewer	[]	t	2026-08-06 01:26:06.156203	2026-04-21 05:22:45.355267	2026-08-06 01:26:05.915869	\N
19	sagarkhanal@kec.edu.np	$2b$12$5qevGe3z01yI2T0IjhFek.WFvmGZfyEZPT0WbhiSQ4fRn2FL1NSD6	Sagar khanal	\N	viewer	[]	t	2026-08-06 01:53:27.854061	2026-05-20 03:07:24.045642	2026-08-06 01:53:27.659344	\N
11	nikitasubba@kec.edu.np	$2b$12$.4kuswak.mVyWrtodnUPcuGTnY3kdYpw9I0SRp0IQrboobrU9nKN.	Nikita Subba	\N	viewer	[]	t	2026-06-15 03:44:42.745505	2026-04-21 05:22:45.952139	2026-06-15 03:44:42.559083	\N
6	santoshrawal@kec.edu.np	$2b$12$pAwVE/hXeeEkWNZ2MUWQROhEmJ7L3yy0uhNJMVkTV0nkgrcGWQAb.	Santosh Rawal	\N	viewer	[]	t	2026-07-21 01:23:46.136641	2026-04-16 05:49:53.87969	2026-07-21 01:23:45.949417	\N
21	kpgautam@kec.edu.np	$2b$12$lKBY0lWOYqQGbBSdeJuVN.z7s3ITrAeUWwoKqv.AWxUNZOxHyVq4G	Krishna Prasad Gautam	\N	viewer	[]	t	2026-06-02 02:18:05.543498	2026-06-02 02:17:54.215306	2026-06-02 02:18:05.356971	\N
14	alizshrestha@kec.edu.np	$2b$12$NplpVmKwBugPs9QXUjsjfenXvXQBmSxF.8RuEgFyyq4UyMC9ACLzG	Aliz Shrestha	\N	viewer	[]	t	2026-06-07 01:41:31.442849	2026-04-21 05:22:46.636708	2026-06-07 01:41:31.247649	\N
22	abhineshkhatri@kec.edu.np	$2b$12$6GtV62HkoEuJxRt7n4xc0edmLQNS1NfKp.sqUX5mHkMjbDpRMb/ou	Abhinesh Khatri	\N	viewer	[]	t	\N	2026-06-14 06:00:11.98041	2026-06-14 06:00:11.98041	\N
23	grishmaacharya@kec.edu.np	$2b$12$8q5ZQ4PlInZlgBVbVyGtqO0XyTXM2vCwVk3v6wmsqXu1R/fW4o2mm	Grishma Acharya	\N	viewer	[]	t	\N	2026-06-14 06:01:40.531044	2026-06-14 06:01:40.531044	\N
\.


--
-- Name: calendar_events_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.calendar_events_id_seq', 17, true);


--
-- Name: class_period_overrides_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.class_period_overrides_id_seq', 1, false);


--
-- Name: class_routine_entries_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.class_routine_entries_id_seq', 39931, true);


--
-- Name: class_routines_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.class_routines_id_seq', 1, false);


--
-- Name: classes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.classes_id_seq', 18, true);


--
-- Name: days_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.days_id_seq', 12, true);


--
-- Name: departments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.departments_id_seq', 3, true);


--
-- Name: in_app_notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.in_app_notifications_id_seq', 606, true);


--
-- Name: periods_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.periods_id_seq', 30, true);


--
-- Name: position_rates_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.position_rates_id_seq', 1, true);


--
-- Name: programmes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.programmes_id_seq', 3, true);


--
-- Name: push_subscriptions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.push_subscriptions_id_seq', 3, true);


--
-- Name: rooms_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.rooms_id_seq', 50, true);


--
-- Name: semester_subjects_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.semester_subjects_id_seq', 76, true);


--
-- Name: semesters_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.semesters_id_seq', 11, true);


--
-- Name: shifts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.shifts_id_seq', 3, true);


--
-- Name: subjects_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.subjects_id_seq', 62, true);


--
-- Name: teacher_effective_loads_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.teacher_effective_loads_id_seq', 65, true);


--
-- Name: teacher_subjects_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.teacher_subjects_id_seq', 81, true);


--
-- Name: teachers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.teachers_id_seq', 77, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: kec_admin
--

SELECT pg_catalog.setval('public.users_id_seq', 27, true);


--
-- Name: calendar_events calendar_events_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.calendar_events
    ADD CONSTRAINT calendar_events_pkey PRIMARY KEY (id);


--
-- Name: class_period_overrides class_period_overrides_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_period_overrides
    ADD CONSTRAINT class_period_overrides_pkey PRIMARY KEY (id);


--
-- Name: class_routine_entries class_routine_entries_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routine_entries
    ADD CONSTRAINT class_routine_entries_pkey PRIMARY KEY (id);


--
-- Name: class_routines class_routines_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routines
    ADD CONSTRAINT class_routines_pkey PRIMARY KEY (id);


--
-- Name: classes classes_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.classes
    ADD CONSTRAINT classes_pkey PRIMARY KEY (id);


--
-- Name: days days_day_number_key; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.days
    ADD CONSTRAINT days_day_number_key UNIQUE (day_number);


--
-- Name: days days_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.days
    ADD CONSTRAINT days_pkey PRIMARY KEY (id);


--
-- Name: departments departments_name_key; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_name_key UNIQUE (name);


--
-- Name: departments departments_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_pkey PRIMARY KEY (id);


--
-- Name: in_app_notifications in_app_notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.in_app_notifications
    ADD CONSTRAINT in_app_notifications_pkey PRIMARY KEY (id);


--
-- Name: periods periods_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.periods
    ADD CONSTRAINT periods_pkey PRIMARY KEY (id);


--
-- Name: position_rates position_rates_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.position_rates
    ADD CONSTRAINT position_rates_pkey PRIMARY KEY (id);


--
-- Name: position_rates position_rates_position_key; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.position_rates
    ADD CONSTRAINT position_rates_position_key UNIQUE ("position");


--
-- Name: programmes programmes_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.programmes
    ADD CONSTRAINT programmes_pkey PRIMARY KEY (id);


--
-- Name: push_subscriptions push_subscriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.push_subscriptions
    ADD CONSTRAINT push_subscriptions_pkey PRIMARY KEY (id);


--
-- Name: rooms rooms_name_key; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.rooms
    ADD CONSTRAINT rooms_name_key UNIQUE (name);


--
-- Name: rooms rooms_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.rooms
    ADD CONSTRAINT rooms_pkey PRIMARY KEY (id);


--
-- Name: semester_subjects semester_subjects_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.semester_subjects
    ADD CONSTRAINT semester_subjects_pkey PRIMARY KEY (id);


--
-- Name: semesters semesters_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.semesters
    ADD CONSTRAINT semesters_pkey PRIMARY KEY (id);


--
-- Name: shifts shifts_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.shifts
    ADD CONSTRAINT shifts_pkey PRIMARY KEY (id);


--
-- Name: subjects subjects_code_key; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.subjects
    ADD CONSTRAINT subjects_code_key UNIQUE (code);


--
-- Name: subjects subjects_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.subjects
    ADD CONSTRAINT subjects_pkey PRIMARY KEY (id);


--
-- Name: teacher_effective_loads teacher_effective_loads_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.teacher_effective_loads
    ADD CONSTRAINT teacher_effective_loads_pkey PRIMARY KEY (id);


--
-- Name: teacher_effective_loads teacher_effective_loads_teacher_id_key; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.teacher_effective_loads
    ADD CONSTRAINT teacher_effective_loads_teacher_id_key UNIQUE (teacher_id);


--
-- Name: teacher_subjects teacher_subjects_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.teacher_subjects
    ADD CONSTRAINT teacher_subjects_pkey PRIMARY KEY (id);


--
-- Name: teachers teachers_email_key; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.teachers
    ADD CONSTRAINT teachers_email_key UNIQUE (email);


--
-- Name: teachers teachers_employee_id_key; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.teachers
    ADD CONSTRAINT teachers_employee_id_key UNIQUE (employee_id);


--
-- Name: teachers teachers_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.teachers
    ADD CONSTRAINT teachers_pkey PRIMARY KEY (id);


--
-- Name: class_routines unique_class_day_period; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routines
    ADD CONSTRAINT unique_class_day_period UNIQUE (class_id, day_id, period_id);


--
-- Name: class_period_overrides unique_class_period_override; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_period_overrides
    ADD CONSTRAINT unique_class_period_override UNIQUE (class_id, period_id);


--
-- Name: periods unique_period_per_shift; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.periods
    ADD CONSTRAINT unique_period_per_shift UNIQUE (shift_id, period_number);


--
-- Name: semester_subjects unique_semester_subject; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.semester_subjects
    ADD CONSTRAINT unique_semester_subject UNIQUE (semester_id, subject_id);


--
-- Name: teacher_subjects unique_teacher_subject; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.teacher_subjects
    ADD CONSTRAINT unique_teacher_subject UNIQUE (teacher_id, subject_id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: idx_calendar_events_dates; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX idx_calendar_events_dates ON public.calendar_events USING btree (start_date, end_date);


--
-- Name: idx_calendar_events_type; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX idx_calendar_events_type ON public.calendar_events USING btree (event_type);


--
-- Name: idx_class_routines_class; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX idx_class_routines_class ON public.class_routines USING btree (class_id);


--
-- Name: idx_class_routines_day; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX idx_class_routines_day ON public.class_routines USING btree (day_id);


--
-- Name: idx_class_routines_teacher; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX idx_class_routines_teacher ON public.class_routines USING btree (teacher_id);


--
-- Name: idx_classes_semester; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX idx_classes_semester ON public.classes USING btree (semester_id);


--
-- Name: idx_classes_shift; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX idx_classes_shift ON public.classes USING btree (shift_id);


--
-- Name: idx_periods_shift; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX idx_periods_shift ON public.periods USING btree (shift_id);


--
-- Name: idx_periods_teaching; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX idx_periods_teaching ON public.periods USING btree (is_teaching_period);


--
-- Name: idx_shifts_active; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX idx_shifts_active ON public.shifts USING btree (is_active) WHERE (deleted_at IS NULL);


--
-- Name: idx_shifts_default; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE UNIQUE INDEX idx_shifts_default ON public.shifts USING btree (is_default) WHERE ((is_default = true) AND (deleted_at IS NULL));


--
-- Name: idx_teachers_department; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX idx_teachers_department ON public.teachers USING btree (department_id);


--
-- Name: idx_teachers_email; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX idx_teachers_email ON public.teachers USING btree (email);


--
-- Name: idx_users_email; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX idx_users_email ON public.users USING btree (email);


--
-- Name: ix_class_routine_entries_id; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX ix_class_routine_entries_id ON public.class_routine_entries USING btree (id);


--
-- Name: ix_cre_class_day_period; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX ix_cre_class_day_period ON public.class_routine_entries USING btree (class_id, day_id, period_id);


--
-- Name: ix_cre_class_subject; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX ix_cre_class_subject ON public.class_routine_entries USING btree (class_id, subject_id);


--
-- Name: ix_cre_teacher_day; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX ix_cre_teacher_day ON public.class_routine_entries USING btree (lead_teacher_id, day_id);


--
-- Name: ix_in_app_notifications_created_at; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX ix_in_app_notifications_created_at ON public.in_app_notifications USING btree (created_at);


--
-- Name: ix_in_app_notifications_id; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX ix_in_app_notifications_id ON public.in_app_notifications USING btree (id);


--
-- Name: ix_position_rates_id; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX ix_position_rates_id ON public.position_rates USING btree (id);


--
-- Name: ix_push_subscriptions_endpoint; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE UNIQUE INDEX ix_push_subscriptions_endpoint ON public.push_subscriptions USING btree (endpoint);


--
-- Name: ix_push_subscriptions_id; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX ix_push_subscriptions_id ON public.push_subscriptions USING btree (id);


--
-- Name: ix_teacher_effective_loads_id; Type: INDEX; Schema: public; Owner: kec_admin
--

CREATE INDEX ix_teacher_effective_loads_id ON public.teacher_effective_loads USING btree (id);


--
-- Name: calendar_events calendar_events_class_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.calendar_events
    ADD CONSTRAINT calendar_events_class_id_fkey FOREIGN KEY (class_id) REFERENCES public.classes(id) ON DELETE CASCADE;


--
-- Name: calendar_events calendar_events_teacher_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.calendar_events
    ADD CONSTRAINT calendar_events_teacher_id_fkey FOREIGN KEY (teacher_id) REFERENCES public.teachers(id) ON DELETE SET NULL;


--
-- Name: class_period_overrides class_period_overrides_period_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_period_overrides
    ADD CONSTRAINT class_period_overrides_period_id_fkey FOREIGN KEY (period_id) REFERENCES public.periods(id) ON DELETE CASCADE;


--
-- Name: class_routine_entries class_routine_entries_assist_teacher_1_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routine_entries
    ADD CONSTRAINT class_routine_entries_assist_teacher_1_id_fkey FOREIGN KEY (assist_teacher_1_id) REFERENCES public.teachers(id) ON DELETE SET NULL;


--
-- Name: class_routine_entries class_routine_entries_assist_teacher_2_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routine_entries
    ADD CONSTRAINT class_routine_entries_assist_teacher_2_id_fkey FOREIGN KEY (assist_teacher_2_id) REFERENCES public.teachers(id) ON DELETE SET NULL;


--
-- Name: class_routine_entries class_routine_entries_assist_teacher_3_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routine_entries
    ADD CONSTRAINT class_routine_entries_assist_teacher_3_id_fkey FOREIGN KEY (assist_teacher_3_id) REFERENCES public.teachers(id) ON DELETE SET NULL;


--
-- Name: class_routine_entries class_routine_entries_class_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routine_entries
    ADD CONSTRAINT class_routine_entries_class_id_fkey FOREIGN KEY (class_id) REFERENCES public.classes(id);


--
-- Name: class_routine_entries class_routine_entries_day_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routine_entries
    ADD CONSTRAINT class_routine_entries_day_id_fkey FOREIGN KEY (day_id) REFERENCES public.days(id);


--
-- Name: class_routine_entries class_routine_entries_lead_teacher_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routine_entries
    ADD CONSTRAINT class_routine_entries_lead_teacher_id_fkey FOREIGN KEY (lead_teacher_id) REFERENCES public.teachers(id) ON DELETE SET NULL;


--
-- Name: class_routine_entries class_routine_entries_period_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routine_entries
    ADD CONSTRAINT class_routine_entries_period_id_fkey FOREIGN KEY (period_id) REFERENCES public.periods(id);


--
-- Name: class_routine_entries class_routine_entries_subject_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routine_entries
    ADD CONSTRAINT class_routine_entries_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES public.subjects(id);


--
-- Name: class_routines class_routines_class_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routines
    ADD CONSTRAINT class_routines_class_id_fkey FOREIGN KEY (class_id) REFERENCES public.classes(id) ON DELETE CASCADE;


--
-- Name: class_routines class_routines_day_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routines
    ADD CONSTRAINT class_routines_day_id_fkey FOREIGN KEY (day_id) REFERENCES public.days(id) ON DELETE CASCADE;


--
-- Name: class_routines class_routines_period_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routines
    ADD CONSTRAINT class_routines_period_id_fkey FOREIGN KEY (period_id) REFERENCES public.periods(id) ON DELETE CASCADE;


--
-- Name: class_routines class_routines_room_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routines
    ADD CONSTRAINT class_routines_room_id_fkey FOREIGN KEY (room_id) REFERENCES public.rooms(id) ON DELETE SET NULL;


--
-- Name: class_routines class_routines_semester_subject_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routines
    ADD CONSTRAINT class_routines_semester_subject_id_fkey FOREIGN KEY (semester_subject_id) REFERENCES public.semester_subjects(id) ON DELETE CASCADE;


--
-- Name: class_routines class_routines_teacher_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.class_routines
    ADD CONSTRAINT class_routines_teacher_id_fkey FOREIGN KEY (teacher_id) REFERENCES public.teachers(id) ON DELETE SET NULL;


--
-- Name: classes classes_department_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.classes
    ADD CONSTRAINT classes_department_id_fkey FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE SET NULL;


--
-- Name: classes classes_semester_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.classes
    ADD CONSTRAINT classes_semester_id_fkey FOREIGN KEY (semester_id) REFERENCES public.semesters(id) ON DELETE CASCADE;


--
-- Name: classes classes_shift_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.classes
    ADD CONSTRAINT classes_shift_id_fkey FOREIGN KEY (shift_id) REFERENCES public.shifts(id) ON DELETE SET NULL;


--
-- Name: periods periods_shift_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.periods
    ADD CONSTRAINT periods_shift_id_fkey FOREIGN KEY (shift_id) REFERENCES public.shifts(id) ON DELETE CASCADE;


--
-- Name: programmes programmes_department_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.programmes
    ADD CONSTRAINT programmes_department_id_fkey FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE CASCADE;


--
-- Name: push_subscriptions push_subscriptions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.push_subscriptions
    ADD CONSTRAINT push_subscriptions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: semester_subjects semester_subjects_semester_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.semester_subjects
    ADD CONSTRAINT semester_subjects_semester_id_fkey FOREIGN KEY (semester_id) REFERENCES public.semesters(id) ON DELETE CASCADE;


--
-- Name: semester_subjects semester_subjects_subject_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.semester_subjects
    ADD CONSTRAINT semester_subjects_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES public.subjects(id) ON DELETE CASCADE;


--
-- Name: semesters semesters_programme_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.semesters
    ADD CONSTRAINT semesters_programme_id_fkey FOREIGN KEY (programme_id) REFERENCES public.programmes(id) ON DELETE CASCADE;


--
-- Name: subjects subjects_department_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.subjects
    ADD CONSTRAINT subjects_department_id_fkey FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE SET NULL;


--
-- Name: teacher_effective_loads teacher_effective_loads_teacher_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.teacher_effective_loads
    ADD CONSTRAINT teacher_effective_loads_teacher_id_fkey FOREIGN KEY (teacher_id) REFERENCES public.teachers(id) ON DELETE CASCADE;


--
-- Name: teacher_subjects teacher_subjects_subject_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.teacher_subjects
    ADD CONSTRAINT teacher_subjects_subject_id_fkey FOREIGN KEY (subject_id) REFERENCES public.subjects(id) ON DELETE CASCADE;


--
-- Name: teacher_subjects teacher_subjects_teacher_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.teacher_subjects
    ADD CONSTRAINT teacher_subjects_teacher_id_fkey FOREIGN KEY (teacher_id) REFERENCES public.teachers(id) ON DELETE CASCADE;


--
-- Name: teachers teachers_department_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: kec_admin
--

ALTER TABLE ONLY public.teachers
    ADD CONSTRAINT teachers_department_id_fkey FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE SET NULL;


--
-- PostgreSQL database dump complete
--

\unrestrict CIkhlUVZXBBGyKtd8zmAWr3GdusVYuz3C57pIXty0PRN8CSYhGZm5bBXZdS8nv6

