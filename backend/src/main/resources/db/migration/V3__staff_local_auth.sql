ALTER TABLE users ADD COLUMN password_hash VARCHAR(255) NULL AFTER avatar_url;

INSERT IGNORE INTO users (firebase_uid, email, full_name, password_hash, role, status)
VALUES (
    'local:seed-admin-001',
    'admin@snidel.vn',
    'Quản trị viên SNIDEL',
    '$2a$10$Ddu2qeSecIJVBqTTp3XyquqZ/.LCiNHzMWFArvTuDKUPwXqHmO.hq',
    'ADMIN',
    'ACTIVE'
);

INSERT IGNORE INTO users (firebase_uid, email, full_name, password_hash, role, status)
VALUES (
    'local:seed-staff-001',
    'staff@snidel.vn',
    'Nhân viên SNIDEL',
    '$2a$10$zdt/36r5pZAOTGudzxV0zOVeC1xxhbBxK17n0eD3wI/q0qHK8K6R6',
    'STAFF',
    'ACTIVE'
);
