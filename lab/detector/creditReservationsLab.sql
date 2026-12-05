-- Disposable PostgreSQL laboratory only. NOT a Supabase migration.
-- No customer accounts, actual prices, provider calls or production grants.
-- Fixture settlement inputs stand for an already verified delivery decision;
-- they do not authenticate providers or authorize a calibrated detector.
BEGIN;
CREATE SCHEMA detector_credit_lab;
REVOKE ALL ON SCHEMA detector_credit_lab FROM PUBLIC;
SET LOCAL search_path=detector_credit_lab,pg_catalog;

CREATE TABLE accounts (
  account_id text PRIMARY KEY,
  available bigint NOT NULL CHECK (available>=0)
);
CREATE TABLE budgets (
  budget_id text PRIMARY KEY,
  stopped boolean NOT NULL DEFAULT false,
  limit_nano bigint NOT NULL CHECK (limit_nano>0),
  gemini_reserve bigint NOT NULL CHECK (gemini_reserve>0),
  openai_reserve bigint NOT NULL CHECK (openai_reserve>0),
  reserved_nano bigint NOT NULL DEFAULT 0 CHECK (reserved_nano>=0 AND reserved_nano<=limit_nano),
  max_active integer NOT NULL CHECK (max_active>0),
  active integer NOT NULL DEFAULT 0 CHECK (active>=0 AND active<=max_active)
);
CREATE TABLE requests (
  request_id text PRIMARY KEY,
  account_id text NOT NULL REFERENCES accounts,
  budget_id text NOT NULL REFERENCES budgets,
  mode text NOT NULL CHECK (mode IN ('balanced','high_sensitivity')),
  credits bigint NOT NULL CHECK (credits>0),
  gemini_reserve bigint NOT NULL CHECK (gemini_reserve>0),
  openai_reserve bigint NOT NULL CHECK (openai_reserve>0),
  state text NOT NULL DEFAULT 'held' CHECK (state IN ('held','running','refunded','settled')),
  lease_until timestamptz NOT NULL,
  worker_id text,
  reason text,
  CHECK ((state='running' AND worker_id IS NOT NULL) OR state<>'running')
);
CREATE TABLE credit_events (
  request_id text NOT NULL REFERENCES requests,
  kind text NOT NULL CHECK (kind IN ('hold','refund','settle')),
  amount bigint NOT NULL CHECK (amount>=0),
  PRIMARY KEY(request_id,kind)
);
-- Lock order is budget -> request -> account for every mutation.
-- Request IDs must be issued by a trusted backend; duplicate IDs cannot
-- create a second debit. Budget policy is operator-controlled, not per user.
CREATE FUNCTION reserve_check(p_request text,p_account text,p_budget text,p_mode text,p_credits bigint,p_lease_seconds integer)
RETURNS text LANGUAGE plpgsql SET search_path=detector_credit_lab,pg_catalog AS $$
DECLARE b budgets%ROWTYPE; r requests%ROWTYPE; balance bigint; total numeric;
BEGIN
  IF p_request IS NULL OR length(p_request) NOT BETWEEN 1 AND 128
     OR p_account IS NULL OR p_budget IS NULL OR p_mode IS NULL
     OR p_mode NOT IN ('balanced','high_sensitivity')
     OR p_credits IS NULL OR p_credits<=0 OR p_lease_seconds IS NULL
     OR p_lease_seconds NOT BETWEEN 1 AND 600 THEN RETURN 'invalid'; END IF;
  SELECT * INTO b FROM budgets WHERE budget_id=p_budget FOR UPDATE;
  IF NOT FOUND THEN RETURN 'unknown_budget'; END IF;
  SELECT * INTO r FROM requests WHERE request_id=p_request FOR UPDATE;
  IF FOUND THEN
    IF (r.account_id,r.budget_id,r.mode,r.credits) IS DISTINCT FROM (p_account,p_budget,p_mode,p_credits)
       THEN RETURN 'idempotency_conflict'; END IF;
    RETURN 'existing_'||r.state;
  END IF;
  IF b.stopped THEN RETURN 'stopped'; END IF;
  IF b.active>=b.max_active THEN RETURN 'concurrency_limit'; END IF;
  total:=b.gemini_reserve::numeric+b.openai_reserve::numeric;
  IF total>b.limit_nano::numeric-b.reserved_nano THEN RETURN 'budget_limit'; END IF;
  SELECT available INTO balance FROM accounts WHERE account_id=p_account FOR UPDATE;
  IF NOT FOUND THEN RETURN 'unknown_account'; END IF;
  IF balance<p_credits THEN RETURN 'insufficient_credits'; END IF;
  -- Concurrent cross-budget reuse may hit the unique key; the subtransaction
  -- prevents all financial mutations from surviving an ID collision.
  BEGIN
    INSERT INTO requests(request_id,account_id,budget_id,mode,credits,gemini_reserve,openai_reserve,lease_until)
      VALUES(p_request,p_account,p_budget,p_mode,p_credits,b.gemini_reserve,b.openai_reserve,clock_timestamp()+make_interval(secs=>p_lease_seconds));
    UPDATE accounts SET available=available-p_credits WHERE account_id=p_account;
    UPDATE budgets SET reserved_nano=reserved_nano+total::bigint,active=active+1 WHERE budget_id=p_budget;
    INSERT INTO credit_events VALUES(p_request,'hold',p_credits);
  EXCEPTION WHEN unique_violation THEN RETURN 'idempotency_conflict';
  END;
  RETURN 'reserved';
END $$;
-- One dispatch claim only, no retries and no re-claim after expiry.
CREATE FUNCTION claim_check(p_request text,p_worker text)
RETURNS text LANGUAGE plpgsql SET search_path=detector_credit_lab,pg_catalog AS $$
DECLARE b budgets%ROWTYPE; r requests%ROWTYPE; k text;
BEGIN
  IF p_worker IS NULL OR length(p_worker) NOT BETWEEN 1 AND 128 THEN RETURN 'invalid'; END IF;
  SELECT budget_id INTO k FROM requests WHERE request_id=p_request;
  IF NOT FOUND THEN RETURN 'unknown_request'; END IF;
  SELECT * INTO b FROM budgets WHERE budget_id=k FOR UPDATE;
  SELECT * INTO r FROM requests WHERE request_id=p_request FOR UPDATE;
  IF r.state<>'held' THEN RETURN 'not_claimable'; END IF;
  IF b.stopped THEN RETURN 'stopped'; END IF;
  IF r.lease_until<=clock_timestamp() THEN RETURN 'expired'; END IF;
  UPDATE requests SET state='running',worker_id=p_worker WHERE request_id=p_request;
  RETURN 'claimed';
END $$;
-- Trusted fixture worker only. Refund any non-deliverable result; an expired
-- claim cannot settle. Provider spend reservation is never returned by this
-- function because failed or timed-out requests may still be billed.
CREATE FUNCTION finish_check(p_request text,p_worker text,p_gemini_ok boolean,p_openai_ok boolean,p_verified_delivery boolean)
RETURNS text LANGUAGE plpgsql SET search_path=detector_credit_lab,pg_catalog AS $$
DECLARE b budgets%ROWTYPE; r requests%ROWTYPE; k text; success boolean;
BEGIN
  SELECT budget_id INTO k FROM requests WHERE request_id=p_request;
  IF NOT FOUND THEN RETURN 'unknown_request'; END IF;
  SELECT * INTO b FROM budgets WHERE budget_id=k FOR UPDATE;
  SELECT * INTO r FROM requests WHERE request_id=p_request FOR UPDATE;
  IF r.worker_id IS DISTINCT FROM p_worker OR p_worker IS NULL THEN RETURN 'wrong_worker'; END IF;
  IF r.state IN ('refunded','settled') THEN RETURN 'existing_'||r.state; END IF;
  IF r.state<>'running' THEN RETURN 'not_running'; END IF;
  success:=p_gemini_ok IS TRUE AND p_openai_ok IS TRUE AND p_verified_delivery IS TRUE
    AND r.lease_until>clock_timestamp();
  IF success THEN
    UPDATE requests SET state='settled',reason='fixture_verified_delivery' WHERE request_id=p_request;
    INSERT INTO credit_events VALUES(p_request,'settle',r.credits);
  ELSE
    UPDATE accounts SET available=available+r.credits WHERE account_id=r.account_id;
    UPDATE requests SET state='refunded',reason='non_deliverable_or_expired' WHERE request_id=p_request;
    INSERT INTO credit_events VALUES(p_request,'refund',r.credits);
  END IF;
  UPDATE budgets SET active=active-1 WHERE budget_id=k;
  RETURN CASE WHEN success THEN 'settled' ELSE 'refunded' END;
END $$;
-- Recovery after crash or abandonment. No re-dispatch after timeout.
CREATE FUNCTION expire_check(p_request text)
RETURNS text LANGUAGE plpgsql SET search_path=detector_credit_lab,pg_catalog AS $$
DECLARE r requests%ROWTYPE; k text;
BEGIN
  SELECT budget_id INTO k FROM requests WHERE request_id=p_request;
  IF NOT FOUND THEN RETURN 'unknown_request'; END IF;
  PERFORM 1 FROM budgets WHERE budget_id=k FOR UPDATE;
  SELECT * INTO r FROM requests WHERE request_id=p_request FOR UPDATE;
  IF r.state IN ('refunded','settled') THEN RETURN 'existing_'||r.state; END IF;
  IF r.lease_until>clock_timestamp() THEN RETURN 'not_expired'; END IF;
  UPDATE accounts SET available=available+r.credits WHERE account_id=r.account_id;
  UPDATE requests SET state='refunded',reason='expired_lease' WHERE request_id=p_request;
  INSERT INTO credit_events VALUES(p_request,'refund',r.credits);
  UPDATE budgets SET active=active-1 WHERE budget_id=k;
  RETURN 'refunded';
END $$;
REVOKE ALL ON ALL TABLES IN SCHEMA detector_credit_lab FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA detector_credit_lab FROM PUBLIC;
COMMIT;
