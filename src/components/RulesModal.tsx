import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export function RulesModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080A10]/82 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-sm border border-[#D9B66F]/40 bg-[#141824] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#D9B66F]/20 px-6 py-4">
              <h2 className="font-display text-2xl font-bold tracking-wider text-[#F1EBDD]">
                Hướng dẫn luật chơi
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng"
                className="cursor-pointer rounded-sm p-2 text-[#F1EBDD]/65 hover:bg-[#1F2435] hover:text-[#F1EBDD]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="gothic-scroll space-y-6 overflow-y-auto px-6 py-6 text-sm leading-relaxed text-[#F1EBDD]/85">
              <section>
                <h3 className="font-display text-lg font-bold text-[#D9B66F]">
                  01. Thứ tự gọi vai trò ban đêm
                </h3>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5">
                  <li>
                    <strong className="text-[#F1EBDD]">Cupid / Đứa trẻ hoang dã / Song trùng</strong> (Đêm 1): Ghép đôi định mệnh, chọn hình mẫu hoặc bản sao vai trò.
                  </li>
                  <li>
                    <strong className="text-[#F1EBDD]">Đàn Ma sói</strong> (Ma sói, Sói đầu đàn, Sói con, Sói trắng, Sói lớn xấu xa, Sói cô độc): Thống nhất nạn nhân. Sói đầu đàn có thể lây nhiễm 1 lần cả trận.
                  </li>
                  <li>
                    <strong className="text-[#F1EBDD]">Cô bé / Sói trắng / Sát nhân hàng loạt / Người thổi sáo</strong>: Hé mắt dò Sói, Sói trắng phản bội đêm chẵn, Sát nhân hạ sát độc lập, Thổi sáo mê hoặc tối đa 2 người.
                  </li>
                  <li>
                    <strong className="text-[#F1EBDD]">Bảo vệ / Hộ vệ / Mục sư</strong>: Bảo vệ chặn Sói; Hộ vệ chặn cả Sói lẫn Sát nhân; Mục sư rảy Nước thánh 1 lần toàn trận.
                  </li>
                  <li>
                    <strong className="text-[#F1EBDD]">Tiên tri / Gọi hồn / Thám tử</strong>: Soi bản chất người sống, gọi hồn người đã chết, hoặc đối chiếu 2 người cùng/khác phe.
                  </li>
                  <li>
                    <strong className="text-[#F1EBDD]">Phù thủy</strong>: Biết nạn nhân Sói (nếu còn bình cứu) và quyết định cứu hoặc dùng bình độc xuyên khiên.
                  </li>
                </ol>
              </section>

              <div className="gold-rule" />

              <section>
                <h3 className="font-display text-lg font-bold text-[#D9B66F]">
                  02. Quy tắc xử lý xung đột
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5">
                  <li>
                    Khiên của <strong className="text-[#F1EBDD]">Bảo vệ</strong> chặn đòn tấn công Sói nhưng <strong className="text-[#B83D4B]">không chặn được bình độc</strong> của Phù thủy.
                  </li>
                  <li>
                    <strong className="text-[#F1EBDD]">Già làng</strong> sống sót qua lần đầu bị Sói cắn không được bảo vệ; nếu đã được Bảo vệ/Cứu trong đêm đó thì không mất lớp khiên sinh mệnh.
                  </li>
                  <li>
                    Dao của <strong className="text-[#F1EBDD]">Sát nhân hàng loạt</strong> xuyên qua Bảo vệ thường, nhưng <strong className="text-[#D9B66F]">bị Hộ vệ chặn đứng</strong>.
                  </li>
                  <li>
                    Khi một nửa của <strong className="text-[#F1EBDD]">Cặp đôi</strong> ngã xuống, người còn lại chết theo ngay lập tức vì trái tim tan vỡ.
                  </li>
                  <li>
                    Nếu <strong className="text-[#F1EBDD]">Thợ săn</strong> chết (dù do Sói, Độc, Treo cổ hay Cặp đôi), game mở pha riêng để Thợ săn nổ phát súng cuối cùng.
                  </li>
                  <li>
                    Chủ phòng có thể bật chế độ <strong className="text-[#F1EBDD]">Bỏ phiếu kín</strong> và khóa quyền tự bỏ phiếu.
                  </li>
                </ul>
              </section>

              <div className="gold-rule" />

              <section>
                <h3 className="font-display text-lg font-bold text-[#D9B66F]">
                  03. Thứ tự ưu tiên điều kiện thắng
                </h3>
                <ol className="mt-2 list-decimal space-y-1 pl-5">
                  <li>Chán đời bị treo cổ ban ngày.</li>
                  <li>Người thổi sáo thôi miên toàn bộ người còn sống khác.</li>
                  <li>Cặp đôi khác phe là 2 người duy nhất còn sống.</li>
                  <li>Sát nhân hàng loạt hoặc Sói trắng là kẻ sống sót cuối cùng.</li>
                  <li>Phe Dân làng thắng khi toàn bộ Sói & Sát nhân bị tiêu diệt.</li>
                  <li>Phe Ma sói thắng khi số Sói có nanh sống ≥ số người còn lại (và thỏa luật Sói cô độc).</li>
                </ol>
              </section>

              <div className="gold-rule" />

              <section>
                <h3 className="font-display text-lg font-bold text-[#D9B66F]">
                  04. Phân quyền trò chuyện & bảo mật
                </h3>
                <p className="mt-2">
                  Mọi vai trò bí mật và hành động đêm được giữ hoàn toàn trên máy chủ. Người đã chết chỉ có thể trò chuyện trong kênh linh hồn và không thể bỏ phiếu hay nhắn vào kênh người sống. Kênh đàn Sói chỉ mở vào ban đêm cho các thành viên thuộc bầy Sói.
                </p>
              </section>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
