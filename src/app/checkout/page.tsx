'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import type { Book } from '@/lib/types';
import { getMockBookById } from '@/lib/mock-books';
import { extractApiErrorMessage, getRentalPriceByDays } from '@/lib/utils';
import { IconArrowLeft, IconBookOpen, IconCheck } from '@/components/Icons';

/**
 * เนื้อหาหลักของหน้ายืนยันรายการเช่า (Checkout)
 */
function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const bookId = searchParams.get('bookId');
  const days = searchParams.get('days');

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookId || !days) {
      setLoadError('กรุณาเลือกหนังสือและระยะเวลาเช่าจากหน้ารายการหนังสือหรือตะกร้าก่อน');
      setLoading(false);
      return;
    }

    const fetchBookInfo = async () => {
      try {
        const res = await api.get<Book>(`/books/${bookId}`);
        setBook(res.data);
      } catch (error) {
        console.error(error);
        const mockBook = getMockBookById(bookId);
        if (mockBook) setBook(mockBook);
        else setLoadError('ไม่พบข้อมูลหนังสือเล่มนี้ หรือไม่สามารถโหลดข้อมูลได้');
      } finally {
        setLoading(false);
      }
    };

    fetchBookInfo();
  }, [bookId, days, router]);

  /**
   * ส่งคำขอจองหนังสือไปยัง Backend และนำทางไปยังหน้าชำระเงิน
   */
  const handleConfirmRent = async () => {
    setIsSubmitting(true);
    try {
      const res = await api.post('/rentals/rent', {
        bookId,
        days: Number(days),
      });

      alert('จองหนังสือสำเร็จ! ไปหน้าชำระเงินกันต่อเลย');
      router.push(`/payment?rentalId=${res.data._id}&amount=${res.data.cost}`);
    } catch (error) {
      alert(extractApiErrorMessage(error, 'เกิดข้อผิดพลาดในการจอง กรุณาลองใหม่'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex justify-center items-center text-sm text-[#78716C]">
        กำลังเตรียมสรุปรายการเช่า...
      </div>
    );
  }

  if (loadError || !book || !days) {
    return (
      <div className="min-h-[60vh] bg-[#FFFEFC] px-4 py-16 flex items-center justify-center">
        <div className="w-full max-w-lg rounded-xl border border-[#EAE7E2] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF1DF] text-[#E87518]">
            <IconBookOpen size={22} />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[#292522]">ยังเปิดหน้ายืนยันการเช่าไม่ได้</h1>
          <p className="mt-3 text-sm leading-6 text-[#78716C]">
            {loadError ?? 'กรุณาเลือกหนังสือและระยะเวลาเช่าก่อนดำเนินการ'}
          </p>
          <div className="mt-6 flex flex-col-reverse justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => router.back()}
              className="rounded-md border border-[#EAE7E2] px-5 py-2.5 text-sm font-medium text-[#292522] transition-colors hover:border-[#E87518]"
            >
              ย้อนกลับ
            </button>
            <button
              type="button"
              onClick={() => router.push('/books')}
              className="rounded-md bg-[#E87518] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#C95D0B]"
            >
              เลือกหนังสือ
            </button>
          </div>
        </div>
      </div>
    );
  }

  const price = getRentalPriceByDays(book, days);
  const categoryText =
    Array.isArray(book.category) && book.category.length > 0
      ? book.category.slice(0, 2).join(' · ')
      : 'ทั่วไป';

  return (
    <div className="min-h-screen bg-[#FFFFFF] py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        {/* Stepper */}
        <div className="flex items-center justify-center gap-3 mb-8 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 text-[#292522] font-semibold">
            <span className="w-5 h-5 rounded-full bg-[#E87518] text-[#FFFFFF] flex items-center justify-center text-[11px]">
              1
            </span>
            สรุปรายการ
          </span>
          <span className="w-8 h-px bg-[#EAE7E2]" />
          <span className="inline-flex items-center gap-1.5 text-[#78716C]">
            <span className="w-5 h-5 rounded-full border border-[#EAE7E2] text-[#78716C] flex items-center justify-center text-[11px]">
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

        <div className="border border-[#EAE7E2] rounded-lg p-6 sm:p-8 bg-[#FFFFFF]">
          <div className="pb-5 mb-6 border-b border-[#EAE7E2]">
            <h1 className="font-serif text-2xl font-semibold text-[#292522]">ยืนยันรายการเช่า</h1>
            <p className="text-xs text-[#78716C] mt-1">
              ตรวจสอบรายละเอียดหนังสือและระยะเวลาเช่าก่อนดำเนินการชำระเงิน
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-6 sm:gap-8">
            <div className="w-40 sm:w-44 mx-auto sm:mx-0 shrink-0">
              <div className="aspect-[2/3] bg-[#F7F3ED] rounded-md overflow-hidden border border-[#EAE7E2]">
                {book.coverImage ? (
                  <img
                    src={book.coverImage}
                    alt={book.title}
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#78716C]">
                    <IconBookOpen size={24} />
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 flex flex-col">
              <span className="inline-block w-fit px-2 py-0.5 rounded border border-[#EAE7E2] text-[#78716C] text-[11px] mb-2">
                {categoryText}
              </span>
              <h2 className="text-xl font-semibold text-[#292522] leading-snug">{book.title}</h2>
              <p className="text-sm text-[#78716C] mt-1">ผู้แต่ง: {book.author}</p>

              <div className="mt-6 border border-[#EAE7E2] rounded-md p-5 space-y-3 bg-[#FFFEFC]">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-[#78716C]">ระยะเวลาเช่า</span>
                  <span className="font-semibold text-[#292522] tabular-nums">{days} วัน</span>
                </div>
                <div className="pt-3 border-t border-[#EAE7E2] flex justify-between items-baseline">
                  <span className="text-sm font-semibold text-[#292522]">ยอดชำระสุทธิ</span>
                  <span className="text-2xl font-semibold text-[#292522] tabular-nums">
                    {price} <span className="text-sm font-normal text-[#78716C]">฿</span>
                  </span>
                </div>
              </div>

              <div className="mt-auto pt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => router.back()}
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-[#FFFFFF] text-[#292522] border border-[#EAE7E2] text-sm font-medium rounded-md hover:border-[#E87518] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <IconArrowLeft size={16} />
                  ย้อนกลับ
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRent}
                  disabled={isSubmitting}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-6 bg-[#E87518] text-[#FFFFFF] text-sm font-medium rounded-md hover:bg-[#C95D0B] transition-colors cursor-pointer disabled:bg-[#EAE7E2] disabled:text-[#78716C] disabled:cursor-not-allowed"
                >
                  <IconCheck size={16} />
                  {isSubmitting ? 'กำลังดำเนินการ...' : 'ยืนยันการจองและไปชำระเงิน'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * หน้า Checkout ห่อหุ้มด้วย Suspense เพื่อรองรับ useSearchParams
 */
export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex justify-center items-center text-sm text-[#78716C]">
          กำลังเตรียมหน้าสรุปรายการ...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
