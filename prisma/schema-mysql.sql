-- Schema para MySQL/MariaDB — HostGator hospedagem compartilhada
-- Diferenças em relação a Postgres:
--   - AUTO_INCREMENT em vez de SERIAL
--   - ENUM nativo do MySQL para status (mais rígido que CHECK constraint)
--   - JSON nativo do MySQL 5.7+/MariaDB 10.2+ para guardar o payload do webhook
--   - CHARSET utf8mb4 para suportar acentuação e emojis sem problema

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE questions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  texto_pergunta TEXT NOT NULL,
  texto_resposta TEXT,
  categoria VARCHAR(100),                -- guarda a categoria detectada (auditoria/debug)
  status ENUM('pendente', 'pago', 'respondido', 'erro') NOT NULL DEFAULT 'pendente',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_questions_user FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE payments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  question_id INT UNSIGNED NOT NULL,
  mercadopago_payment_id VARCHAR(100),
  valor DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) NOT NULL,            -- valores que vêm direto do Mercado Pago (approved, pending, rejected...)
  webhook_payload JSON,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payments_question FOREIGN KEY (question_id) REFERENCES questions(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Índices úteis para consultas frequentes
CREATE INDEX idx_questions_user_id ON questions(user_id);
CREATE INDEX idx_questions_status ON questions(status);
CREATE INDEX idx_payments_question_id ON payments(question_id);
CREATE INDEX idx_payments_mp_payment_id ON payments(mercadopago_payment_id);
