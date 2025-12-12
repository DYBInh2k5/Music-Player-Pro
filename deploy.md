# Hướng dẫn Deploy Music Player lên GitHub Pages

## Bước 1: Tạo Repository trên GitHub

1. Đăng nhập GitHub và tạo repository mới
2. Đặt tên repository (ví dụ: `music-player-pro`)
3. Chọn Public repository
4. Không cần tạo README (vì đã có sẵn)

## Bước 2: Upload code lên GitHub

```bash
# Khởi tạo git repository
git init

# Thêm tất cả files
git add .

# Commit đầu tiên
git commit -m "Initial commit - Music Player Pro"

# Thêm remote origin
git remote add origin https://github.com/YOUR_USERNAME/music-player-pro.git

# Push code lên GitHub
git push -u origin main
```

## Bước 3: Kích hoạt GitHub Pages

1. Vào repository trên GitHub
2. Chọn tab **Settings**
3. Scroll xuống phần **Pages**
4. Trong **Source**, chọn **Deploy from a branch**
5. Chọn branch **main** và folder **/ (root)**
6. Nhấn **Save**

## Bước 4: Truy cập ứng dụng

Sau vài phút, ứng dụng sẽ có sẵn tại:
```
https://YOUR_USERNAME.github.io/music-player-pro/
```

## Tính năng có sẵn khi deploy

✅ **Nhạc mẫu tự động**: Khi mở lần đầu sẽ có sẵn 8 bài nhạc mẫu
✅ **Database local**: Sử dụng IndexedDB để lưu playlist
✅ **AI Music Generator**: Tạo nhạc tự động bằng Web Audio API
✅ **Tất cả tính năng**: Equalizer, visualizer, themes, search...

## Lưu ý quan trọng

### CORS và Audio Files
- Các file nhạc mẫu sử dụng URL từ các nguồn free music
- Một số URL có thể bị chặn CORS khi deploy
- Người dùng vẫn có thể upload nhạc từ máy tính

### Thay thế Audio URLs
Để có nhạc mẫu chất lượng tốt hơn, bạn có thể:

1. **Upload nhạc lên GitHub**:
   ```
   music-player-pro/
   ├── assets/
   │   └── music/
   │       ├── sample1.mp3
   │       ├── sample2.mp3
   │       └── sample3.mp3
   ```

2. **Cập nhật URLs trong `sample-music.js`**:
   ```javascript
   url: './assets/music/sample1.mp3'
   ```

3. **Sử dụng CDN**:
   - Upload lên Dropbox/Google Drive (public links)
   - Sử dụng free music hosting services
   - Internet Archive (archive.org)

### Tối ưu cho Production

1. **Minify files**:
   ```bash
   # Sử dụng tools như UglifyJS
   uglifyjs script.js -o script.min.js
   ```

2. **Compress images**:
   - Tối ưu placeholder images
   - Sử dụng WebP format

3. **Add Service Worker** (PWA):
   ```javascript
   // sw.js
   self.addEventListener('install', event => {
     event.waitUntil(
       caches.open('music-player-v1').then(cache => {
         return cache.addAll([
           '/',
           '/style.css',
           '/script.js',
           '/database.js',
           '/sample-music.js'
         ]);
       })
     );
   });
   ```

## Custom Domain (Optional)

1. Mua domain từ nhà cung cấp
2. Tạo file `CNAME` trong repository:
   ```
   yourdomain.com
   ```
3. Cấu hình DNS records tại nhà cung cấp domain

## Monitoring và Analytics

Thêm Google Analytics:
```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

## Backup và Version Control

```bash
# Tạo branch cho development
git checkout -b development

# Merge changes từ development về main
git checkout main
git merge development
git push origin main
```

Sau khi deploy, Music Player Pro sẽ hoạt động hoàn toàn độc lập với database local và nhạc mẫu có sẵn!