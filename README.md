# Filter Hotmail Application

Ứng dụng quản lý và tìm kiếm profile email với giao diện web sử dụng FastAPI và PyWebView.

## Tính năng

- Hiển thị danh sách profile email
- Tìm kiếm theo profile ID, profile name và status
- Phân trang dữ liệu
- Xem chi tiết email trong cửa sổ riêng biệt (port 8000)
- Giao diện đẹp và responsive

## Cài đặt

1. Cài đặt dependencies:
```bash
pip install -r requirements.txt
```

## Chạy ứng dụng

1. Chạy ứng dụng chính:
```bash
python main.py
```

Ứng dụng sẽ mở cửa sổ chính trên port 7000.

## Cấu trúc dự án

```
filter_hotmail/
├── main.py                 # Ứng dụng chính (port 7000)
├── detail_window.py        # Cửa sổ detail (port 8000)
├── templates/
│   ├── main.html          # Giao diện chính
│   └── detail.html        # Giao diện detail
├── static/
│   └── src/
│       └── js/
│           └── main.js    # JavaScript chính
└── requirements.txt       # Dependencies
```

## Sử dụng

1. **Cửa sổ chính (port 7000)**: Hiển thị danh sách profile và chức năng tìm kiếm
2. **Cửa sổ detail (port 8000)**: Hiển thị chi tiết email khi nhấn nút "detail"

## API Endpoints

- `GET /`: Trang chính
- `GET /detail_mail`: Trang detail
- `GET /open_detail_window`: Mở cửa sổ detail mới
- `POST /search__action`: Tìm kiếm profile
- `GET /paginate_page/{page}`: Phân trang
- `GET /get_profile`: Lấy danh sách profile

## Lưu ý

- Đảm bảo port 7000 và 8000 không bị sử dụng bởi ứng dụng khác
- Cửa sổ detail sẽ tự động mở khi nhấn nút "detail" trong bảng
- Có thể đóng cửa sổ detail bằng nút "Back" hoặc đóng cửa sổ 