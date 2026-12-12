'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { extractApiErrorMessage, isFileWithinSizeLimit } from '@/lib/utils';
import { IconCheck, IconUpload } from '@/components/Icons';

/**
 * เนื้อหาหลักของหน้าชำระเงิน แสดง QR พร้อมเพย์ และฟอร์มอัปโหลดสลิปโอนเงิน
 */
function PaymentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const rentalId = searchParams.get('rentalId');
  const amount = searchParams.get('amount');

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    if (!rentalId || !amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      alert('ไม่พบข้อมูลการชำระเงิน กลับสู่หน้าแรก');
      router.push('/');
    }
  }, [rentalId, amount, router]);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  /**
   * ตรวจสอบขนาดไฟล์สลิป (ไม่เกิน 2 MB) และสร้างภาพตัวอย่าง
   */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selectedFile.type)) {
      alert('รองรับเฉพาะไฟล์ JPG, PNG และ WEBP ครับ');
      e.target.value = '';
      setFile(null);
      setPreview(null);
      return;
    }

    if (!isFileWithinSizeLimit(selectedFile)) {
      alert('ขนาดไฟล์สลิปต้องไม่เกิน 2 MB ครับ กรุณาเลือกรูปใหม่');
      e.target.value = '';
      setFile(null);
      setPreview(null);
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  /**
   * ส่งหลักฐานการโอนเงินไปยัง Backend เพื่อรอตรวจสอบ
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !rentalId || !amount) {
      alert('กรุณาแนบรูปสลิปโอนเงินก่อนกดยืนยัน');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('rentalId', rentalId);
      formData.append('amount', Number(amount).toString());
      formData.append('file', file);

      await api.post('/payment/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      alert('แจ้งชำระเงินสำเร็จ! สถานะของคุณคือ "รอตรวจสอบสลิป"');
      router.push('/history');
    } catch (error) {
      alert(extractApiErrorMessage(error, 'เกิดข้อผิดพลาดในการอัปโหลดสลิป'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!rentalId || !amount) return null;

  const qrData = JSON.stringify({
    type: 'BOOKRENT_DEMO_PAYMENT',
    rentalId,
    amount: Number(amount),
    currency: 'THB',
    status: 'UNPAID',
  });
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrData)}&margin=10`;

  return (
    <div className="min-h-screen bg-[#FFFFFF] py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-lg mx-auto">
        {/* Stepper */}
        <div className="flex items-center justify-center gap-3 mb-8 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 text-[#20A66A]">
            <span className="w-5 h-5 rounded-full bg-[#20A66A] text-[#FFFFFF] flex items-center justify-center">
              <IconCheck size={12} />
            </span>
            สรุปรายการ
          </span>
          <span className="w-8 h-px bg-[#E87518]" />
          <span className="inline-flex items-center gap-1.5 text-[#292522] font-semibold">
            <span className="w-5 h-5 rounded-full bg-[#E87518] text-[#FFFFFF] flex items-center justify-center text-[11px]">
              2
            </span>
            ชำระเงิน
          </span>
          <span className="w-8 h-px bg-[#EAE7E2]" />
          <span className="inline-flex items-center gap-1.5 text-[#78716C]">
            <span className="w-5 h-5 rounded-full border border-[#EAE7E2] text-[#78716C] flex items-center justify-center text-[11px]">
              3
            </span>
            รอตรวจสอบ
          </span>
        </div>

        <div className="border border-[#EAE7E2] rounded-2xl p-5 sm:p-8 bg-white shadow-[0_8px_32px_rgba(49,34,22,0.06)]">
          <div className="text-center pb-5 mb-6 border-b border-[#EAE7E2]">
            <span className="text-[11px] font-semibold tracking-[0.18em] text-[#C95D0B]">BOOKRENT DEMO PAYMENT</span>
            <h1 className="font-serif text-2xl font-semibold text-[#292522] mt-2">ชำระค่าเช่าหนังสือ</h1>
            <p className="mt-1 text-xs text-[#78716C] font-mono">รหัสรายการ: {rentalId}</p>
          </div>

          <div className="border border-[#EAE7E2] rounded-xl p-5 sm:p-6 text-center mb-6 bg-[#FFFEFC]">
            <p className="text-xs text-[#78716C]">ยอดชำระสุทธิ</p>
            <p className="mt-1 text-4xl font-bold text-[#C95D0B] tabular-nums">
              {Number(amount).toLocaleString('th-TH')}{' '}
              <span className="text-base font-normal text-[#78716C]">฿</span>
            </p>

            <div className="mt-5 inline-flex flex-col items-center bg-white p-3 sm:p-4 rounded-xl border border-[#EAE7E2]">
              <img src={qrUrl} alt="QR Code จำลองสำหรับทดสอบ ไม่ใช่ QR พร้อมเพย์" className="w-52 h-52 sm:w-56 sm:h-56 object-contain" />
              <p className="mt-3 text-sm font-semibold text-[#292522]">BookRent Demo QR</p>
              <p className="text-xs text-[#78716C] mt-0.5">สร้างจากยอดเงินและรหัสรายการนี้</p>
            </div>

            <div role="note" className="mt-4 rounded-lg border border-[#F2D58B] bg-[#FFF8E7] px-3.5 py-3 text-left text-xs leading-relaxed text-[#765313]">
              QR นี้เป็นข้อมูลจำลองเท่านั้น สแกนด้วยแอปธนาคารเพื่อชำระเงินจริงไม่ได้ และไม่มีการโอนเงินจริง
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs font-medium" aria-live="polite">
              <span className={`h-2 w-2 rounded-full ${paid ? 'bg-[#20A66A]' : 'bg-[#E87518]'}`} />
              <span className={paid ? 'text-[#168451]' : 'text-[#9A5A12]'}>
                {paid ? 'ชำระเงินสำเร็จ (จำลอง)' : 'รอชำระเงิน (จำลอง)'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setPaid(true)}
              disabled={paid}
              className="w-full mt-4 py-3 px-4 rounded-xl bg-[#238451] text-white text-sm font-semibold hover:bg-[#176B40] disabled:bg-[#E8E7E4] disabled:text-[#78716C] transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {paid ? 'จำลองการชำระเงินแล้ว' : 'จำลองการชำระเงินสำเร็จ'}
            </button>
            {paid && <p className="mt-2 text-xs text-[#168451]">ระบบทดลองยืนยันรายการนี้บนหน้าจอแล้ว</p>}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#292522] mb-2">
                แนบสลิป (สำหรับทดสอบ)
              </label>
              <label className="border border-dashed border-[#D6CEC0] rounded-md p-4 cursor-pointer hover:border-[#E87518] transition-colors flex flex-col items-center justify-center min-h-[180px] overflow-hidden">
                {preview ? (
                  <div className="w-full text-center">
                    <img
                      src={preview}
                      alt="Slip Preview"
                      className="max-h-60 mx-auto object-contain rounded"
                    />
                    <p className="mt-2 text-xs text-[#292522] underline">คลิกเพื่อเปลี่ยนรูปสลิป</p>
                  </div>
                ) : (
                  <div className="text-[#78716C] flex flex-col items-center py-6 text-center">
                    <div className="w-10 h-10 rounded-md bg-[#F7F3ED] text-[#292522] flex items-center justify-center mb-3">
                      <IconUpload size={18} />
                    </div>
                    <span className="text-sm font-medium text-[#292522]">
                      คลิกเพื่อเลือกรูปสลิปโอนเงิน
                    </span>
                    <span className="text-xs text-[#78716C] mt-1">
                      รองรับ JPG, PNG, WEBP ขนาดไม่เกิน 2 MB
                    </span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/jpeg, image/png, image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={!file || isSubmitting}
              className="w-full py-3 px-6 bg-[#E87518] text-white text-sm font-semibold rounded-xl hover:bg-[#C95D0B] transition-colors cursor-pointer disabled:bg-[#EAE7E2] disabled:text-[#78716C] disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'กำลังส่งข้อมูล...' : 'แจ้งชำระเงิน'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

/**
 * หน้า Payment ห่อหุ้มด้วย Suspense เพื่อรองรับ useSearchParams
 */
export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex justify-center items-center text-sm text-[#78716C]">
          กำลังเข้าสู่ระบบชำระเงิน...
        </div>
      }
    >
      <PaymentContent />
    </Suspense>
  );
}
