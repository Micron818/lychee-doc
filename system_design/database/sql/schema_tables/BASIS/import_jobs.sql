
DROP TABLE IF EXISTS lychee_erp.import_jobs CASCADE
;

CREATE TABLE lychee_erp.import_jobs
(
	id bigserial NOT NULL,
	tenant_id bigint NOT NULL,
	job_type varchar(64) NOT NULL,
	status varchar(20) NOT NULL,
	options_json jsonb NULL,
	locale varchar(16) NULL,
	source_file_name varchar(255) NULL,
	source_file_path varchar(512) NULL,
	source_file_size bigint NULL,
	error_report_file_name varchar(255) NULL,
	error_report_file_path varchar(512) NULL,
	error_report_file_size bigint NULL,
	total_rows integer NULL,
	success_rows integer NULL,
	failed_rows integer NULL,
	error_message varchar(500) NULL,
	execution_time_ms bigint NULL,
	expires_at timestamp without time zone NULL,
	created_at timestamp without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
	updated_at timestamp without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
	created_by bigint NULL,
	updated_by bigint NULL
)
;

ALTER TABLE lychee_erp.import_jobs ADD CONSTRAINT import_jobs_pkey
	PRIMARY KEY (id)
;

CREATE INDEX idx_import_jobs_tenant_created ON lychee_erp.import_jobs (tenant_id ASC, created_at DESC)
;

CREATE INDEX idx_import_jobs_tenant_created_by ON lychee_erp.import_jobs (tenant_id ASC, created_by ASC)
;

CREATE INDEX idx_import_jobs_tenant_status ON lychee_erp.import_jobs (tenant_id ASC, status ASC)
;
