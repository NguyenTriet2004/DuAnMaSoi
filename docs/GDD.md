# THE LAST NIGHT – MA SÓI
## Tài liệu Thiết kế Trò chơi (GDD), Luồng Ván Chơi, Ma Trận Vai Trò & Đặc Tả Rule Engine

---

## 1. Tổng quan & Nguyên tắc Thiết kế

**THE LAST NIGHT – MA SÓI** là tựa game suy luận xã hội nhiều người chơi (Multiplayer Social Deduction) phong cách **Dark Fantasy / Gothic Village**, vận hành theo mô hình **Server-Authoritative Game Engine**:

- **Nguồn dữ liệu duy nhất (Single Source of Truth):** Máy chủ Express + Socket.IO giữ toàn bộ trạng thái trận đấu, vai trò bí mật, lượt hành động, bộ đếm thời gian và kết quả xử lý.
- **Bảo mật vai trò tuyệt đối:** Payload gửi về từng socket chỉ bao gồm góc nhìn (projection) hợp lệ của người chơi đó. Không bao giờ gửi danh sách `role` thực tế của người chơi khác trước khi trận đấu kết thúc (`GAME_OVER`).
- **Tự động hoàn toàn (Auto Game Master):** Không cần người làm quản trò. Engine tự động gọi vai trò, khóa hành động khi hết giờ, giải quyết xung đột theo thứ tự ưu tiên rõ ràng, kiểm tra điều kiện thắng và chuyển pha.
- **Narration AI tùy chọn:** Quản trò có thể làm giàu lời dẫn không khí bằng Gemini API phía server (`gemini-helium`), nhưng mọi phán quyết luật đều do Engine xác định 100% và luôn có kịch bản lời dẫn dự phòng tức thì để ván đấu không bao giờ bị nghẽn.

---

## 2. State Machine & Game Flow

```
LOBBY
  └─(Chủ phòng bắt đầu khi đủ người & khớp vai trò)─► ROLE_REVEAL (8s)
        └─► NIGHT (Chuỗi sub-step bí mật theo thứ tự vai trò còn sống)
              └─► DAY_ANNOUNCEMENT (Công bố thương vong + bình minh)
                    ├─(Nếu có người chết kích hoạt kỹ năng như Thợ săn)─► DEATH_RESOLUTION
                    ├─(Kiểm tra điều kiện thắng)─► GAME_OVER
                    └─► DISCUSSION (Thảo luận công khai, có thể bỏ phiếu sớm)
                          └─► VOTING (Bỏ phiếu treo cổ công khai/bí mật theo cấu hình)
                                └─► VOTE_RESULT (Công bố kết quả & xử lý hòa phiếu)
                                      ├─(Có người bị treo cổ + kỹ năng sau chết)─► DEATH_RESOLUTION
                                      ├─(Kiểm tra điều kiện thắng)─► GAME_OVER
                                      └─► NIGHT (Đêm tiếp theo)
```

### Quyền hành động theo pha
| Pha | Chat sống | Chat Sói | Chat chết | Hành động đêm | Bỏ phiếu | Kỹ năng Thợ săn |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `LOBBY` | Có | Không | Không | Không | Không | Không |
| `ROLE_REVEAL` | Không | Không | Không | Không | Không | Không |
| `NIGHT` | Không | Sói sống | Người chết | Đúng lượt vai trò | Không | Không |
| `DAY_ANNOUNCEMENT` | Không | Không | Người chết | Không | Không | Không |
| `DISCUSSION` | Người sống | Không | Người chết | Không | Không | Không |
| `VOTING` | Người sống | Không | Người chết | Không | Người sống | Không |
| `VOTE_RESULT` | Không | Không | Người chết | Không | Không | Không |
| `DEATH_RESOLUTION` | Không | Không | Người chết | Không | Không | Thợ săn vừa chết |
| `GAME_OVER` | Tất cả | Không | Không | Không | Không | Không |

---

## 3. Ma Trận Vai Trò (Role Matrix)

| ID | Tên Vai Trò | Phe | Hành động Đêm | Giới hạn / Đặc điểm | Điều kiện Thắng |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `villager` | Dân làng | `VILLAGE` | Không | Thảo luận & bỏ phiếu ban ngày | Toàn bộ phe Sói bị loại |
| `seer` | Tiên tri | `VILLAGE` | Soi 1 người sống | Biết người đó thuộc nhóm Sói hay không (Kẻ phản bội hiển thị là Dân theo mặc định, cấu hình được) | Phe Dân thắng |
| `guard` | Bảo vệ | `VILLAGE` | Bảo vệ 1 người sống | Chặn 1 đòn tấn công Sói. Mặc định không bảo vệ cùng 1 người 2 đêm liên tiếp (`noConsecutiveGuard`) | Phe Dân thắng |
| `witch` | Phù thủy | `VILLAGE` | Cứu nạn nhân Sói / Đầu độc 1 người | 1 bình cứu + 1 bình độc cả trận. Mặc định được dùng 1 bình mỗi đêm (hoặc cả 2 tùy cấu hình) và không tự cứu tùy cấu hình | Phe Dân thắng |
| `hunter` | Thợ săn | `VILLAGE` | Không | Khi chết (do Sói cắn, bị độc, treo cổ hoặc lây từ cặp đôi) được bắn hạ 1 người sống | Phe Dân thắng |
| `cupid` | Cupid | `VILLAGE` | Chỉ Đêm 1: chọn 2 người | Hai người trở thành cặp đôi (`lovers`). Nếu 1 người chết, người còn lại chết theo (luật trái tim vỡ). Nếu cặp đôi khác phe (Dân + Sói) cùng sống sót cuối cùng, cặp đôi thắng riêng | Theo phe gốc hoặc Cặp đôi |
| `elder` | Già làng | `VILLAGE` | Không | Có 2 mạng khi bị Sói tấn công (lần đầu sống sót). Độc hoặc treo cổ vẫn chết ngay. Nếu phe Dân treo cổ Già làng, các chức năng Dân có thể mất năng lực nếu bật luật `elderPenalty` | Phe Dân thắng |
| `little_girl` | Cô bé | `VILLAGE` | Tùy chọn hé mắt Đêm (khi Sói thức) | Có tỉ lệ `35%` nhìn thấy bóng 1 Ma sói ngẫu nhiên, nhưng kèm rủi ro `30%` bị Sói phát hiện và cắn thay/ghi dấu nguy hiểm | Phe Dân thắng |
| `werewolf` | Ma sói | `WOLF` | Biểu quyết 1 mục tiêu | Cả đàn thống nhất 1 nạn nhân. Hòa phiếu Sói thì chọn ngẫu nhiên trong nhóm dẫn đầu | Số Sói sống ≥ số người không phải Sói sống (khi không có phe Sói Trắng/Cặp đôi cản) |
| `white_wolf` | Sói trắng | `SOLO` (ẩn trong bầy Sói) | Như Sói + Đêm chẵn (`2, 4, 6...`) có thể cắn thêm 1 Sói khác | Thức cùng đàn Sói nhưng mục tiêu thắng riêng: sống sót cuối cùng | Là người duy nhất còn sống (hoặc cùng phe cuối không còn ai khác) |
| `wolf_cub` | Sói con | `WOLF` | Thức cùng đàn Sói | Khi Sói con chết, đêm tiếp theo đàn Sói được phép chọn **2 nạn nhân** (`wolfEnraged = true`) | Phe Sói thắng |
| `traitor` | Kẻ phản bội | `WOLF` | Không (mặc định không biết mặt Sói hoặc biết tùy cấu hình `traitorKnowsWolves`) | Tiên tri soi ra `Không phải Sói`. Không tính vào điều kiện đếm Sói cắn đêm | Phe Sói thắng |
| `tanner` | Chán đời | `SOLO` | Không | Không có kỹ năng đêm | Thắng ngay lập tức nếu **bị dân làng treo cổ** ban ngày |

---

## 4. Đặc Tả Rule Engine & Thứ Tự Ưu Tiên Xử Lý Xung Đột

### 4.1 Thứ tự gọi Đêm (Night Sub-Phase Order)
1. `CUPID` — Chỉ chạy khi `dayNumber === 1` và có Cupid còn sống.
2. `WEREWOLF` — Gồm Ma sói, Sói con, Sói trắng còn sống (chọn 1 nạn nhân; 2 nạn nhân nếu `wolfDoubleKill`).
3. `LITTLE_GIRL` — Nếu bật & còn sống: chọn hé mắt hoặc ngủ yên.
4. `WHITE_WOLF` — Chỉ chạy vào đêm chẵn (`nightNumber % 2 === 0`) và còn ít nhất 1 Sói khác sống.
5. `GUARD` — Chọn 1 người sống để bảo vệ (không trùng `lastGuardedId` nếu `noConsecutiveGuard`).
6. `SEER` — Chọn 1 người sống để soi; server trả kết quả bí mật ngay cho Tiên tri.
7. `WITCH` — Nhận thông tin nạn nhân chính của Sói (nếu còn bình cứu & được phép thấy), quyết định cứu và/hoặc đầu độc.

### 4.2 Độ Ưu Tiên Giải Quyết Xung Đột Ban Đêm (Night Resolution)
1. **Bảo vệ (`guardTarget`)** chặn đòn tấn công của Sói (`wolfTargets`) lên cùng mục tiêu.
   - Đòn **đầu độc của Phù thủy (`witchPoisonTarget`)** **XUYÊN QUA** lớp bảo vệ (bảo vệ chỉ chống răng nanh Sói).
2. **Bình cứu của Phù thủy (`witchSaveTarget`)** hủy đòn tấn công Sói lên nạn nhân đó.
   - Nếu 1 người vừa bị Sói tấn công (bị cứu/bảo vệ) vừa bị Phù thủy đầu độc → người đó **vẫn chết vì độc**.
3. **Già làng (`elder`)** bị Sói cắn:
   - Nếu còn lá chắn (`elderLives > 1`), không chết và giảm `elderLives` xuống `1`.
   - Nếu bị độc hoặc Sói trắng cắn lần 2 khi hết lá chắn → chết.
   - Nếu bị bảo vệ hoặc cứu trong đêm Sói cắn → không tốn lá chắn!
4. **Cơ chế Cặp Đôi (`lovers`):**
   - Thực hiện vòng lặp lan truyền (cascade): nếu A chết và A yêu B (còn sống), B cũng chết với nguyên nhân `LOVER_HEARTBREAK`.
5. **Thợ săn (`hunter`):**
   - Nếu Thợ săn chết (bởi Sói, Độc, Sói trắng, Treo cổ hoặc Lây từ cặp đôi), chuyển vào pha `DEATH_RESOLUTION` để Thợ săn chọn bắn 1 người sống (trừ khi chết ở pha kết thúc game).
   - Nếu nạn nhân của Thợ săn là một nửa cặp đôi → tiếp tục lan truyền `LOVER_HEARTBREAK`.
6. **Sói con (`wolf_cub`):**
   - Nếu Sói con chết (đêm hoặc ngày), đặt `pendingDoubleKill = true` cho đêm kế tiếp.

### 4.3 Hòa Phiếu Ban Ngày (`tieRule`)
- `no_lynch` (mặc định): Không ai bị treo cổ.
- `random`: Chọn ngẫu nhiên trong nhóm người có số phiếu cao nhất.
- `revote`: Mở 1 lượt bỏ phiếu lại nhanh trong nhóm hòa (nếu vẫn hòa thì không treo cổ).

### 4.4 Thứ Tự Kiểm Tra Điều Kiện Thắng (Win Priority)
1. **Chán đời (`TANNER`):** Thắng ngay nếu bị treo cổ ở pha `VOTE_RESULT`.
2. **Cặp đôi khác phe (`LOVERS`):** Nếu còn đúng 2 người sống và chính là cặp đôi khác phe (1 Dân/Solo + 1 Sói) → Cặp đôi thắng.
3. **Sói trắng (`WHITE_WOLF`):** Nếu còn đúng 1 người sống là Sói trắng (hoặc chỉ còn Sói trắng + các vai không đối kháng? Nghiêm ngặt: chỉ còn 1 người sống là Sói trắng) → Sói trắng thắng.
4. **Phe Dân làng (`VILLAGE`):** Không còn `werewolf`, `wolf_cub`, hoặc `white_wolf` nào còn sống.
5. **Phe Ma sói (`WOLF`):** Số Sói có nanh (`werewolf` + `wolf_cub` + `white_wolf`) ≥ số người không thuộc nhóm Sói có nanh còn sống (và không có `LOVERS` khác phe thắng).

*(Lưu ý: Nếu 2 điều kiện xảy ra cùng lúc, ưu tiên đúng theo thứ tự 1 → 5 để đảm bảo tính tất định.)*

---

## 5. Bảo Mật & Kiến Trúc Dữ Liệu

- Mỗi phòng có `roomCode` (6 ký tự chữ/số), `hostId`, `players[]`, `config` (RuleConfiguration), `phase`, `nightStep`, `log[]`, `chat[]`.
- Mọi thao tác client gửi lên đều kèm `playerId` + `sessionToken` (sinh bằng `crypto.randomBytes(24).toString('hex')` trên server, giữ trong bộ nhớ/storage của client để reconnect an toàn).
- `buildPlayerView(room, viewerId)` đảm bảo:
  - Không bao giờ tiết lộ `role` của người khác khi `phase !== 'GAME_OVER'`, ngoại trừ đồng bọn Sói (nếu không phải Kẻ phản bội bị ẩn).
  - Không bao giờ gửi hành động đêm của người chơi khác.
  - Chỉ gửi kênh chat mà người xem có quyền truy cập.
- Lịch sử trận đấu (`MatchRecord`) được lưu bền vững vào `data/match-history.json` (tự động tạo thư mục).
