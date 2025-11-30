-- Migration: Create audit_log table for tracking admin actions
-- Description: This table stores all administrative actions for security and compliance

CREATE TABLE IF NOT EXISTS audit_log (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES usuario(id) ON DELETE SET NULL,
  action VARCHAR(50) NOT NULL CHECK (action IN ('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'APPROVE', 'REJECT')),
  entity_type VARCHAR(50) NOT NULL CHECK (entity_type IN ('empresa', 'usuario', 'noticia', 'servicio', 'sistema')),
  entity_id INTEGER,
  changes JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX idx_audit_log_user_id ON audit_log(user_id);
CREATE INDEX idx_audit_log_entity ON audit_log(entity_type, entity_id);
CREATE INDEX idx_audit_log_created_at ON audit_log(created_at DESC);
CREATE INDEX idx_audit_log_action ON audit_log(action);

-- Add comment for documentation
COMMENT ON TABLE audit_log IS 'Registro de auditoría de todas las acciones administrativas';
COMMENT ON COLUMN audit_log.changes IS 'Objeto JSON con los cambios realizados (before/after)';
