-- V2__seed_dev_catalog.sql — Dev-only seed for SNIDEL x ASA & RUKA Store
-- Chỉ chạy ở profile dev (application-dev.yml), tuyệt đối không chạy ở prod.

INSERT INTO categories (name, slug, description, display_order, status)
VALUES
    ('Áo khoác & Blazer', 'outerwear', 'Áo khoác dạ, blazer và jacket phom dáng tinh tế.', 1, 'ACTIVE'),
    ('Áo len & Cardigan', 'knitwear', 'Thiết kế len dệt mềm mại và áo khoác len nhẹ.', 2, 'ACTIVE'),
    ('Đầm & Váy liền', 'dresses', 'Đầm dài và đầm midi phong cách Street x Formal.', 3, 'ACTIVE'),
    ('Chân váy', 'skirts', 'Chân váy xếp ly và chân váy dáng dài.', 4, 'ACTIVE');

INSERT INTO products (category_id, name, slug, edition_code, edit_label, description, styling_note, base_price, status)
VALUES
    (
        (SELECT id FROM categories WHERE slug = 'outerwear'),
        'Napoleon & Gobelin Duo Jacket',
        'napoleon-gobelin-duo',
        '1023',
        'DUO_EDIT',
        'Áo khoác dáng ngắn kết hợp họa tiết Gobelin cổ điển và hàng cúc kim loại tạo điểm nhấn Street x Formal.',
        'Phối cùng chân váy xếp ly hoặc quần ống suông tông Mocha/Ivory.',
        3490000,
        'ACTIVE'
    ),
    (
        (SELECT id FROM categories WHERE slug = 'dresses'),
        'Ribbon Tweed Mini Dress',
        'ribbon-tweed-mini-dress',
        '1023',
        'ASA_EDIT',
        'Đầm tweed ngắn đính nơ cổ thanh lịch thuộc bộ sưu tập MY SELECT của ASA.',
        'Kết hợp boots cổ cao hoặc giày Mary Jane cho buổi tối.',
        2890000,
        'ACTIVE'
    ),
    (
        (SELECT id FROM categories WHERE slug = 'knitwear'),
        'Holiday Cable Knit Cardigan',
        'holiday-cable-knit-cardigan',
        '1201',
        'RUKA_EDIT',
        'Cardigan len vặn thừng mềm mại, giữ ấm nhẹ nhàng cho mùa lễ hội HOLIDAY EDITION.',
        'Khoác ngoài đầm hai dây hoặc phối cùng áo cổ lọ mỏng.',
        2350000,
        'ACTIVE'
    ),
    (
        (SELECT id FROM categories WHERE slug = 'skirts'),
        'Satin Bias Pleated Skirt',
        'satin-bias-pleated-skirt',
        '1201',
        'DUO_EDIT',
        'Chân váy lụa satin cắt xéo rũ nhẹ, tạo hiệu ứng chuyển động tự nhiên khi di chuyển.',
        'Phối cùng cardigan len hoặc blazer dáng vừa.',
        2150000,
        'ACTIVE'
    );

INSERT INTO product_variants (product_id, sku, color_name, color_hex, size, price, compare_at_price, stock, status)
VALUES
    ((SELECT id FROM products WHERE slug = 'napoleon-gobelin-duo'), 'SN-1023-NGJ-IVR-F', 'Ivory', '#FAF7F2', 'FREE', 3490000, 3890000, 12, 'ACTIVE'),
    ((SELECT id FROM products WHERE slug = 'napoleon-gobelin-duo'), 'SN-1023-NGJ-MOC-F', 'Mocha', '#7A6658', 'FREE', 3490000, NULL, 8, 'ACTIVE'),
    ((SELECT id FROM products WHERE slug = 'ribbon-tweed-mini-dress'), 'SN-1023-RTD-BLS-S', 'Blush', '#EBC8CF', 'S', 2890000, 3190000, 10, 'ACTIVE'),
    ((SELECT id FROM products WHERE slug = 'ribbon-tweed-mini-dress'), 'SN-1023-RTD-BLS-M', 'Blush', '#EBC8CF', 'M', 2890000, 3190000, 6, 'ACTIVE'),
    ((SELECT id FROM products WHERE slug = 'holiday-cable-knit-cardigan'), 'SN-1201-HCK-LAV-F', 'Lavender', '#DDD4EC', 'FREE', 2350000, NULL, 15, 'ACTIVE'),
    ((SELECT id FROM products WHERE slug = 'holiday-cable-knit-cardigan'), 'SN-1201-HCK-IVR-F', 'Ivory', '#FAF7F2', 'FREE', 2350000, NULL, 9, 'ACTIVE'),
    ((SELECT id FROM products WHERE slug = 'satin-bias-pleated-skirt'), 'SN-1201-SBS-SKY-S', 'Sky', '#CBDCE8', 'S', 2150000, 2450000, 11, 'ACTIVE'),
    ((SELECT id FROM products WHERE slug = 'satin-bias-pleated-skirt'), 'SN-1201-SBS-SKY-M', 'Sky', '#CBDCE8', 'M', 2150000, 2450000, 0, 'ACTIVE');

INSERT INTO product_images (product_id, color_name, image_url, alt_text, is_primary, display_order)
VALUES
    ((SELECT id FROM products WHERE slug = 'napoleon-gobelin-duo'), 'Ivory', 'https://snidel.com/assets/snidel-1023-napoleon-ivory.jpg', 'Napoleon & Gobelin Duo Jacket Ivory', 1, 1),
    ((SELECT id FROM products WHERE slug = 'napoleon-gobelin-duo'), 'Mocha', 'https://snidel.com/assets/snidel-1023-napoleon-mocha.jpg', 'Napoleon & Gobelin Duo Jacket Mocha', 0, 2),
    ((SELECT id FROM products WHERE slug = 'ribbon-tweed-mini-dress'), 'Blush', 'https://snidel.com/assets/snidel-1023-ribbon-tweed-blush.jpg', 'Ribbon Tweed Mini Dress Blush', 1, 1),
    ((SELECT id FROM products WHERE slug = 'holiday-cable-knit-cardigan'), 'Lavender', 'https://snidel.com/assets/snidel-1201-cable-knit-lavender.jpg', 'Holiday Cable Knit Cardigan Lavender', 1, 1),
    ((SELECT id FROM products WHERE slug = 'satin-bias-pleated-skirt'), 'Sky', 'https://snidel.com/assets/snidel-1201-satin-skirt-sky.jpg', 'Satin Bias Pleated Skirt Sky', 1, 1);
