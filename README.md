# Xanh SM Driver 3D

Game lái xe mô phỏng tài xế Xanh SM chạy trực tiếp trên trình duyệt. Mọi mô hình, texture đường phố, biển hiệu và xe đều được dựng bằng Three.js, hình khối và CanvasTexture; không có GLB/GLTF, MP3/WAV, ảnh hoặc bước build.

## Chạy trực tiếp

Mở `index.html` trên máy chủ tĩnh:

```bash
python3 -m http.server 8000
```

Sau đó mở `http://localhost:8000`.

## GitHub Pages

Chọn repository → **Settings → Pages → Deploy from a branch → `main` → `/ (root)`**. Không cần npm, webpack hoặc build.

## Điều khiển

- Máy tính: `W/A/S/D` hoặc mũi tên, `Space` phanh, `H` còi, `C` đổi camera, `L` đèn pha.
- Điện thoại: vô-lăng bên trái, Ga/Phanh bên phải, nút còi và đèn pha.
- Các nút trên HUD đổi ngày/chiều/tối, mở cửa hàng, bật/tắt âm thanh và mở cài đặt.

Tiền, xe đã mua, số cuốc, đánh giá và cài đặt được lưu trong `localStorage`. Lần chạm đầu tiên trên điện thoại mở khóa `AudioContext`.
