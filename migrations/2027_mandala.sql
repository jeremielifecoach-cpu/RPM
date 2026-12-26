-- À exécuter une seule fois sur la base PostgreSQL de l'application avant activation.
CREATE TABLE IF NOT EXISTS mandala_cells (
  key text PRIMARY KEY,
  text text NOT NULL DEFAULT '',
  block_id text REFERENCES rpm_blocks(id) ON DELETE SET NULL,
  updated_at timestamp DEFAULT now()
);
CREATE INDEX IF NOT EXISTS mandala_cells_block_id_idx ON mandala_cells(block_id);
