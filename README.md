# Tĩnh Tâm • Niệm Phật và chép kinh

Ứng dụng web hỗ trợ trì niệm (đếm tràng hạt 108 biến), đọc & chép kinh, điểm danh công đức và cấp giấy chứng nhận.

## Tính năng chính
- **Trì niệm:** 12 danh hiệu & câu chú, vòng tràng hạt 108 hạt, tự ghi nhận, cho phép gõ không dấu, mục tiêu 1–108 vòng, nghe câu niệm, hồi hướng.
- **Đọc & chép kinh:** 4 bộ kinh lớn (*Kinh Vô Lượng Thọ, Kinh Địa Tạng, Kinh Vu Lan Báo Hiếu, Kinh Diệu Pháp Liên Hoa*), 4 bài kinh/kệ ngắn và thêm bài tự chọn; đối chiếu lỗi từng từ; đọc toàn bài kèm tô sáng đoạn đang đọc.
- **Âm thanh & giọng đọc:** Giọng chuẩn miền Nam (Hoài My) và miền Bắc (Nam Minh) qua `/api/tts`, tự động dự phòng bằng giọng thiết bị và eSpeak NG ngoại tuyến.
- **Công đức & Chứng nhận:** Điểm danh hằng ngày (+10 điểm), thưởng 108 biến/ngày (+108 điểm), Giấy chứng nhận công đức mỗi 10.800 biến (tải ảnh PNG), Chìa khóa mở kinh (+1 khi chép xong 100% một bộ kinh hoặc khi tạo tài khoản mới).
- **Giao diện ngày / đêm:** Nền hồ sen thủy mặc vẽ bằng Canvas tự chuyển cảnh ngày và đêm trăng sao.

## Chạy cục bộ (đầy đủ giọng chuẩn Nam/Bắc + lưu trữ SQLite + đăng nhập Google)
```bash
pip3 install -r requirements.txt
python3 server.py
```
Mở trình duyệt tại `http://localhost:8108`.

## Xuất bản tĩnh lên GitHub Pages
Toàn bộ phần trì niệm, đọc & chép kinh, điểm danh, giấy chứng nhận và giọng đọc eSpeak NG chạy trực tiếp trên trình duyệt (lưu vào `localStorage`) mà không cần backend:
1. Đẩy mã nguồn lên repository GitHub.
2. Vào **Settings → Pages → Build and deployment**, chọn **Deploy from a branch** (`main` / `/ (root)`).
