--
-- PostgreSQL database dump
--

\restrict gHKfqzGbRFAaxGXCGabDgzovmljcKJAhBmGj9CwNZbbEdEDqvVck5enoxd98VYx

-- Dumped from database version 18.4
-- Dumped by pg_dump version 18.4

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: alembic_version; Type: TABLE; Schema: public; Owner: agripredict_user
--

CREATE TABLE public.alembic_version (
    version_num character varying(32) NOT NULL
);


ALTER TABLE public.alembic_version OWNER TO agripredict_user;

--
-- Name: crop_yields; Type: TABLE; Schema: public; Owner: agripredict_user
--

CREATE TABLE public.crop_yields (
    id integer NOT NULL,
    crop_id integer NOT NULL,
    market_id integer NOT NULL,
    season character varying(50) NOT NULL,
    year integer NOT NULL,
    yield_quintals_per_acre double precision NOT NULL,
    CONSTRAINT ck_yield_positive CHECK ((yield_quintals_per_acre > (0)::double precision))
);


ALTER TABLE public.crop_yields OWNER TO agripredict_user;

--
-- Name: crop_yields_id_seq; Type: SEQUENCE; Schema: public; Owner: agripredict_user
--

CREATE SEQUENCE public.crop_yields_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.crop_yields_id_seq OWNER TO agripredict_user;

--
-- Name: crop_yields_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: agripredict_user
--

ALTER SEQUENCE public.crop_yields_id_seq OWNED BY public.crop_yields.id;


--
-- Name: crops; Type: TABLE; Schema: public; Owner: agripredict_user
--

CREATE TABLE public.crops (
    id integer NOT NULL,
    slug character varying(50) NOT NULL,
    name character varying(100) NOT NULL,
    seasons jsonb NOT NULL,
    duration_days integer NOT NULL,
    soil_preferences jsonb,
    weather_preferences jsonb,
    CONSTRAINT ck_crop_duration_positive CHECK ((duration_days > 0))
);


ALTER TABLE public.crops OWNER TO agripredict_user;

--
-- Name: crops_id_seq; Type: SEQUENCE; Schema: public; Owner: agripredict_user
--

CREATE SEQUENCE public.crops_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.crops_id_seq OWNER TO agripredict_user;

--
-- Name: crops_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: agripredict_user
--

ALTER SEQUENCE public.crops_id_seq OWNED BY public.crops.id;


--
-- Name: cultivation_costs; Type: TABLE; Schema: public; Owner: agripredict_user
--

CREATE TABLE public.cultivation_costs (
    id integer NOT NULL,
    crop_id integer NOT NULL,
    market_id integer NOT NULL,
    season character varying(50) NOT NULL,
    year integer NOT NULL,
    seeds numeric(10,2) NOT NULL,
    fertilizer numeric(10,2) NOT NULL,
    labor numeric(10,2) NOT NULL,
    irrigation numeric(10,2) NOT NULL,
    other numeric(10,2) NOT NULL,
    CONSTRAINT ck_costs_nonnegative CHECK (((seeds >= (0)::numeric) AND (fertilizer >= (0)::numeric) AND (labor >= (0)::numeric) AND (irrigation >= (0)::numeric) AND (other >= (0)::numeric)))
);


ALTER TABLE public.cultivation_costs OWNER TO agripredict_user;

--
-- Name: cultivation_costs_id_seq; Type: SEQUENCE; Schema: public; Owner: agripredict_user
--

CREATE SEQUENCE public.cultivation_costs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cultivation_costs_id_seq OWNER TO agripredict_user;

--
-- Name: cultivation_costs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: agripredict_user
--

ALTER SEQUENCE public.cultivation_costs_id_seq OWNED BY public.cultivation_costs.id;


--
-- Name: historical_prices; Type: TABLE; Schema: public; Owner: agripredict_user
--

CREATE TABLE public.historical_prices (
    id integer NOT NULL,
    crop_id integer NOT NULL,
    market_id integer NOT NULL,
    price_date date NOT NULL,
    min_price numeric(10,2) NOT NULL,
    max_price numeric(10,2) NOT NULL,
    modal_price numeric(10,2) NOT NULL,
    CONSTRAINT ck_price_nonnegative CHECK ((min_price >= (0)::numeric)),
    CONSTRAINT ck_price_order CHECK (((min_price <= modal_price) AND (modal_price <= max_price)))
);


ALTER TABLE public.historical_prices OWNER TO agripredict_user;

--
-- Name: historical_prices_id_seq; Type: SEQUENCE; Schema: public; Owner: agripredict_user
--

CREATE SEQUENCE public.historical_prices_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.historical_prices_id_seq OWNER TO agripredict_user;

--
-- Name: historical_prices_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: agripredict_user
--

ALTER SEQUENCE public.historical_prices_id_seq OWNED BY public.historical_prices.id;


--
-- Name: market_demand; Type: TABLE; Schema: public; Owner: agripredict_user
--

CREATE TABLE public.market_demand (
    id integer NOT NULL,
    crop_id integer NOT NULL,
    market_id integer NOT NULL,
    observation_date date NOT NULL,
    demand_index double precision NOT NULL,
    supply_index double precision NOT NULL,
    CONSTRAINT ck_demand_index_range CHECK (((demand_index >= (0)::double precision) AND (demand_index <= (100)::double precision))),
    CONSTRAINT ck_supply_index_range CHECK (((supply_index >= (0)::double precision) AND (supply_index <= (100)::double precision)))
);


ALTER TABLE public.market_demand OWNER TO agripredict_user;

--
-- Name: market_demand_id_seq; Type: SEQUENCE; Schema: public; Owner: agripredict_user
--

CREATE SEQUENCE public.market_demand_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.market_demand_id_seq OWNER TO agripredict_user;

--
-- Name: market_demand_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: agripredict_user
--

ALTER SEQUENCE public.market_demand_id_seq OWNED BY public.market_demand.id;


--
-- Name: markets; Type: TABLE; Schema: public; Owner: agripredict_user
--

CREATE TABLE public.markets (
    id integer NOT NULL,
    slug character varying(50) NOT NULL,
    name character varying(100) NOT NULL,
    state character varying(100) NOT NULL,
    district character varying(100) NOT NULL,
    latitude double precision,
    longitude double precision,
    is_synthetic boolean NOT NULL
);


ALTER TABLE public.markets OWNER TO agripredict_user;

--
-- Name: markets_id_seq; Type: SEQUENCE; Schema: public; Owner: agripredict_user
--

CREATE SEQUENCE public.markets_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.markets_id_seq OWNER TO agripredict_user;

--
-- Name: markets_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: agripredict_user
--

ALTER SEQUENCE public.markets_id_seq OWNED BY public.markets.id;


--
-- Name: predictions; Type: TABLE; Schema: public; Owner: agripredict_user
--

CREATE TABLE public.predictions (
    id integer NOT NULL,
    crop_id integer NOT NULL,
    market_id integer NOT NULL,
    as_of_date date NOT NULL,
    horizon_days integer NOT NULL,
    target_date date NOT NULL,
    predicted_price numeric(10,2) NOT NULL,
    lower_price numeric(10,2),
    upper_price numeric(10,2),
    model_version character varying(50) NOT NULL,
    input_snapshot jsonb,
    created_at timestamp with time zone NOT NULL
);


ALTER TABLE public.predictions OWNER TO agripredict_user;

--
-- Name: predictions_id_seq; Type: SEQUENCE; Schema: public; Owner: agripredict_user
--

CREATE SEQUENCE public.predictions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.predictions_id_seq OWNER TO agripredict_user;

--
-- Name: predictions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: agripredict_user
--

ALTER SEQUENCE public.predictions_id_seq OWNED BY public.predictions.id;


--
-- Name: recommendations; Type: TABLE; Schema: public; Owner: agripredict_user
--

CREATE TABLE public.recommendations (
    id integer NOT NULL,
    market_id integer NOT NULL,
    input_snapshot jsonb NOT NULL,
    ranked_results jsonb NOT NULL,
    model_version character varying(50) NOT NULL,
    created_at timestamp with time zone NOT NULL
);


ALTER TABLE public.recommendations OWNER TO agripredict_user;

--
-- Name: recommendations_id_seq; Type: SEQUENCE; Schema: public; Owner: agripredict_user
--

CREATE SEQUENCE public.recommendations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.recommendations_id_seq OWNER TO agripredict_user;

--
-- Name: recommendations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: agripredict_user
--

ALTER SEQUENCE public.recommendations_id_seq OWNED BY public.recommendations.id;


--
-- Name: soil_data; Type: TABLE; Schema: public; Owner: agripredict_user
--

CREATE TABLE public.soil_data (
    id integer NOT NULL,
    market_id integer NOT NULL,
    soil_type character varying(100) NOT NULL,
    ph double precision NOT NULL,
    suitability_metadata jsonb,
    CONSTRAINT ck_soil_ph_range CHECK (((ph >= (0)::double precision) AND (ph <= (14)::double precision)))
);


ALTER TABLE public.soil_data OWNER TO agripredict_user;

--
-- Name: soil_data_id_seq; Type: SEQUENCE; Schema: public; Owner: agripredict_user
--

CREATE SEQUENCE public.soil_data_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.soil_data_id_seq OWNER TO agripredict_user;

--
-- Name: soil_data_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: agripredict_user
--

ALTER SEQUENCE public.soil_data_id_seq OWNED BY public.soil_data.id;


--
-- Name: weather_data; Type: TABLE; Schema: public; Owner: agripredict_user
--

CREATE TABLE public.weather_data (
    id integer NOT NULL,
    market_id integer NOT NULL,
    observation_date date NOT NULL,
    temperature_c double precision NOT NULL,
    rainfall_mm double precision NOT NULL,
    humidity_pct double precision NOT NULL,
    CONSTRAINT ck_weather_humidity_range CHECK (((humidity_pct >= (0)::double precision) AND (humidity_pct <= (100)::double precision))),
    CONSTRAINT ck_weather_rainfall_nonnegative CHECK ((rainfall_mm >= (0)::double precision))
);


ALTER TABLE public.weather_data OWNER TO agripredict_user;

--
-- Name: weather_data_id_seq; Type: SEQUENCE; Schema: public; Owner: agripredict_user
--

CREATE SEQUENCE public.weather_data_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.weather_data_id_seq OWNER TO agripredict_user;

--
-- Name: weather_data_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: agripredict_user
--

ALTER SEQUENCE public.weather_data_id_seq OWNED BY public.weather_data.id;


--
-- Name: crop_yields id; Type: DEFAULT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.crop_yields ALTER COLUMN id SET DEFAULT nextval('public.crop_yields_id_seq'::regclass);


--
-- Name: crops id; Type: DEFAULT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.crops ALTER COLUMN id SET DEFAULT nextval('public.crops_id_seq'::regclass);


--
-- Name: cultivation_costs id; Type: DEFAULT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.cultivation_costs ALTER COLUMN id SET DEFAULT nextval('public.cultivation_costs_id_seq'::regclass);


--
-- Name: historical_prices id; Type: DEFAULT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.historical_prices ALTER COLUMN id SET DEFAULT nextval('public.historical_prices_id_seq'::regclass);


--
-- Name: market_demand id; Type: DEFAULT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.market_demand ALTER COLUMN id SET DEFAULT nextval('public.market_demand_id_seq'::regclass);


--
-- Name: markets id; Type: DEFAULT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.markets ALTER COLUMN id SET DEFAULT nextval('public.markets_id_seq'::regclass);


--
-- Name: predictions id; Type: DEFAULT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.predictions ALTER COLUMN id SET DEFAULT nextval('public.predictions_id_seq'::regclass);


--
-- Name: recommendations id; Type: DEFAULT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.recommendations ALTER COLUMN id SET DEFAULT nextval('public.recommendations_id_seq'::regclass);


--
-- Name: soil_data id; Type: DEFAULT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.soil_data ALTER COLUMN id SET DEFAULT nextval('public.soil_data_id_seq'::regclass);


--
-- Name: weather_data id; Type: DEFAULT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.weather_data ALTER COLUMN id SET DEFAULT nextval('public.weather_data_id_seq'::regclass);


--
-- Name: alembic_version alembic_version_pkc; Type: CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.alembic_version
    ADD CONSTRAINT alembic_version_pkc PRIMARY KEY (version_num);


--
-- Name: crop_yields crop_yields_pkey; Type: CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.crop_yields
    ADD CONSTRAINT crop_yields_pkey PRIMARY KEY (id);


--
-- Name: crops crops_pkey; Type: CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.crops
    ADD CONSTRAINT crops_pkey PRIMARY KEY (id);


--
-- Name: cultivation_costs cultivation_costs_pkey; Type: CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.cultivation_costs
    ADD CONSTRAINT cultivation_costs_pkey PRIMARY KEY (id);


--
-- Name: historical_prices historical_prices_pkey; Type: CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.historical_prices
    ADD CONSTRAINT historical_prices_pkey PRIMARY KEY (id);


--
-- Name: market_demand market_demand_pkey; Type: CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.market_demand
    ADD CONSTRAINT market_demand_pkey PRIMARY KEY (id);


--
-- Name: markets markets_pkey; Type: CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.markets
    ADD CONSTRAINT markets_pkey PRIMARY KEY (id);


--
-- Name: predictions predictions_pkey; Type: CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.predictions
    ADD CONSTRAINT predictions_pkey PRIMARY KEY (id);


--
-- Name: recommendations recommendations_pkey; Type: CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.recommendations
    ADD CONSTRAINT recommendations_pkey PRIMARY KEY (id);


--
-- Name: soil_data soil_data_pkey; Type: CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.soil_data
    ADD CONSTRAINT soil_data_pkey PRIMARY KEY (id);


--
-- Name: cultivation_costs uq_costs_crop_market_season_year; Type: CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.cultivation_costs
    ADD CONSTRAINT uq_costs_crop_market_season_year UNIQUE (crop_id, market_id, season, year);


--
-- Name: market_demand uq_demand_crop_market_date; Type: CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.market_demand
    ADD CONSTRAINT uq_demand_crop_market_date UNIQUE (crop_id, market_id, observation_date);


--
-- Name: historical_prices uq_historical_prices_crop_market_date; Type: CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.historical_prices
    ADD CONSTRAINT uq_historical_prices_crop_market_date UNIQUE (crop_id, market_id, price_date);


--
-- Name: soil_data uq_soil_market_type; Type: CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.soil_data
    ADD CONSTRAINT uq_soil_market_type UNIQUE (market_id, soil_type);


--
-- Name: weather_data uq_weather_market_date; Type: CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.weather_data
    ADD CONSTRAINT uq_weather_market_date UNIQUE (market_id, observation_date);


--
-- Name: crop_yields uq_yield_crop_market_season_year; Type: CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.crop_yields
    ADD CONSTRAINT uq_yield_crop_market_season_year UNIQUE (crop_id, market_id, season, year);


--
-- Name: weather_data weather_data_pkey; Type: CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.weather_data
    ADD CONSTRAINT weather_data_pkey PRIMARY KEY (id);


--
-- Name: ix_crop_yields_id; Type: INDEX; Schema: public; Owner: agripredict_user
--

CREATE INDEX ix_crop_yields_id ON public.crop_yields USING btree (id);


--
-- Name: ix_crops_id; Type: INDEX; Schema: public; Owner: agripredict_user
--

CREATE INDEX ix_crops_id ON public.crops USING btree (id);


--
-- Name: ix_crops_slug; Type: INDEX; Schema: public; Owner: agripredict_user
--

CREATE UNIQUE INDEX ix_crops_slug ON public.crops USING btree (slug);


--
-- Name: ix_cultivation_costs_id; Type: INDEX; Schema: public; Owner: agripredict_user
--

CREATE INDEX ix_cultivation_costs_id ON public.cultivation_costs USING btree (id);


--
-- Name: ix_historical_prices_crop_market_date; Type: INDEX; Schema: public; Owner: agripredict_user
--

CREATE INDEX ix_historical_prices_crop_market_date ON public.historical_prices USING btree (crop_id, market_id, price_date DESC);


--
-- Name: ix_historical_prices_id; Type: INDEX; Schema: public; Owner: agripredict_user
--

CREATE INDEX ix_historical_prices_id ON public.historical_prices USING btree (id);


--
-- Name: ix_market_demand_id; Type: INDEX; Schema: public; Owner: agripredict_user
--

CREATE INDEX ix_market_demand_id ON public.market_demand USING btree (id);


--
-- Name: ix_markets_id; Type: INDEX; Schema: public; Owner: agripredict_user
--

CREATE INDEX ix_markets_id ON public.markets USING btree (id);


--
-- Name: ix_markets_slug; Type: INDEX; Schema: public; Owner: agripredict_user
--

CREATE UNIQUE INDEX ix_markets_slug ON public.markets USING btree (slug);


--
-- Name: ix_predictions_crop_market_created; Type: INDEX; Schema: public; Owner: agripredict_user
--

CREATE INDEX ix_predictions_crop_market_created ON public.predictions USING btree (crop_id, market_id, created_at DESC);


--
-- Name: ix_predictions_id; Type: INDEX; Schema: public; Owner: agripredict_user
--

CREATE INDEX ix_predictions_id ON public.predictions USING btree (id);


--
-- Name: ix_recommendations_created; Type: INDEX; Schema: public; Owner: agripredict_user
--

CREATE INDEX ix_recommendations_created ON public.recommendations USING btree (created_at DESC);


--
-- Name: ix_recommendations_id; Type: INDEX; Schema: public; Owner: agripredict_user
--

CREATE INDEX ix_recommendations_id ON public.recommendations USING btree (id);


--
-- Name: ix_soil_data_id; Type: INDEX; Schema: public; Owner: agripredict_user
--

CREATE INDEX ix_soil_data_id ON public.soil_data USING btree (id);


--
-- Name: ix_weather_data_id; Type: INDEX; Schema: public; Owner: agripredict_user
--

CREATE INDEX ix_weather_data_id ON public.weather_data USING btree (id);


--
-- Name: ix_weather_market_date; Type: INDEX; Schema: public; Owner: agripredict_user
--

CREATE INDEX ix_weather_market_date ON public.weather_data USING btree (market_id, observation_date DESC);


--
-- Name: crop_yields crop_yields_crop_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.crop_yields
    ADD CONSTRAINT crop_yields_crop_id_fkey FOREIGN KEY (crop_id) REFERENCES public.crops(id) ON DELETE CASCADE;


--
-- Name: crop_yields crop_yields_market_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.crop_yields
    ADD CONSTRAINT crop_yields_market_id_fkey FOREIGN KEY (market_id) REFERENCES public.markets(id) ON DELETE CASCADE;


--
-- Name: cultivation_costs cultivation_costs_crop_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.cultivation_costs
    ADD CONSTRAINT cultivation_costs_crop_id_fkey FOREIGN KEY (crop_id) REFERENCES public.crops(id) ON DELETE CASCADE;


--
-- Name: cultivation_costs cultivation_costs_market_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.cultivation_costs
    ADD CONSTRAINT cultivation_costs_market_id_fkey FOREIGN KEY (market_id) REFERENCES public.markets(id) ON DELETE CASCADE;


--
-- Name: historical_prices historical_prices_crop_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.historical_prices
    ADD CONSTRAINT historical_prices_crop_id_fkey FOREIGN KEY (crop_id) REFERENCES public.crops(id) ON DELETE CASCADE;


--
-- Name: historical_prices historical_prices_market_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.historical_prices
    ADD CONSTRAINT historical_prices_market_id_fkey FOREIGN KEY (market_id) REFERENCES public.markets(id) ON DELETE CASCADE;


--
-- Name: market_demand market_demand_crop_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.market_demand
    ADD CONSTRAINT market_demand_crop_id_fkey FOREIGN KEY (crop_id) REFERENCES public.crops(id) ON DELETE CASCADE;


--
-- Name: market_demand market_demand_market_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.market_demand
    ADD CONSTRAINT market_demand_market_id_fkey FOREIGN KEY (market_id) REFERENCES public.markets(id) ON DELETE CASCADE;


--
-- Name: predictions predictions_crop_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.predictions
    ADD CONSTRAINT predictions_crop_id_fkey FOREIGN KEY (crop_id) REFERENCES public.crops(id) ON DELETE CASCADE;


--
-- Name: predictions predictions_market_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.predictions
    ADD CONSTRAINT predictions_market_id_fkey FOREIGN KEY (market_id) REFERENCES public.markets(id) ON DELETE CASCADE;


--
-- Name: recommendations recommendations_market_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.recommendations
    ADD CONSTRAINT recommendations_market_id_fkey FOREIGN KEY (market_id) REFERENCES public.markets(id) ON DELETE CASCADE;


--
-- Name: soil_data soil_data_market_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.soil_data
    ADD CONSTRAINT soil_data_market_id_fkey FOREIGN KEY (market_id) REFERENCES public.markets(id) ON DELETE CASCADE;


--
-- Name: weather_data weather_data_market_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: agripredict_user
--

ALTER TABLE ONLY public.weather_data
    ADD CONSTRAINT weather_data_market_id_fkey FOREIGN KEY (market_id) REFERENCES public.markets(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict gHKfqzGbRFAaxGXCGabDgzovmljcKJAhBmGj9CwNZbbEdEDqvVck5enoxd98VYx

