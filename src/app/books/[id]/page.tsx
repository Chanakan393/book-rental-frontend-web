'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { RENTAL_DAYS_OPTIONS } from '@/lib/constants';
import type { Book } from '@/lib/types';
import { getMockBookById, withFastLocalCover } from '@/lib/mock-books';
import {
  addToCart,
  getFavoriteBookIds,
  getRentalPriceByDays,
  toggleFavoriteBookId,
} from '@/lib/utils';
import { IconArrowLeft, IconBookOpen, IconCheck } from '@/components/Icons';

/**
 * หน้ารายละเอียดหนังสือ พื้นหลังสีขาว #FFFFFF เน้นปกหนังสือ รายละเอียด และตัวเลือกวันเช่า
 */
export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDays, setSelectedDays] = useState<number>(3);
  const [isFavorite, setIsFavorite] = useState(false);

  // โหลดรายละเอียดหนังสือตาม ID จาก URL
  useEffect(() => {
    const fetchBook = async () => {
      try {
        const res = await api.get<Book>(`/books/${params.id}`);
        const normalized = withFastLocalCover(res.data);
        setBook(normalized);
        setIsFavorite(getFavoriteBookIds().includes(normalized._id));
      } catch {
        const mockBook = getMockBookById(String(params.id));
        if (mockBook) {
          setBook(mockBook);
          setIsFavorite(getFavoriteBookIds().includes(mockBook._id));
        } else {
          alert('ไม่พบข้อมูลหนังสือเล่มนี้');
          router.push('/');
        }
      } finally {
        setLoading(false);
      }
    };

    if (params.id) fetchBook();
  }, [params.id, router]);

  /**
   * ตรวจสอบสิทธิ์การเข้าสู่ระบบก่อนนำทางไปยังหน้ายืนยันการเช่า (Checkout)
   */
  const handleRent = (days: number) => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      alert('กรุณาเข้าสู่ระบบก่อนทำรายการยืมหนังสือ');
      router.push('/login');
      return;
    }
    router.push(`/checkout?bookId=${book?._id}&days=${days}`);
  };

  /**
   * เพิ่มหรือลบหนังสือเล่มนี้ออกจากรายการโปรด
   */
  const handleToggleFavorite = () => {
    if (!book) return;
    const next = toggleFavoriteBookId(book._id);
    setIsFavorite(next.includes(book._id));
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="h-6 w-32 bg-[#F7F3ED] rounded animate-pulse mb-6" />
        <div className="border border-[#EAE7E2] rounded-lg p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 animate-pulse">
          <div className="md:col-span-4 aspect-[2/3] bg-[#F7F3ED] rounded-md" />
          <div className="md:col-span-8 space-y-4">
            <div className="h-8 bg-[#F7F3ED] rounded w-3/4" />
            <div className="h-4 bg-[#F7F3ED] rounded w-1/3" />
            <div className="h-32 bg-[#F7F3ED] rounded mt-6" />
          </div>
        </div>
      </div>
    );
  }

  if (!book) return null;

  const isAvailable =
    book.stock?.available > 0 && String(book.status).toLowerCase() === 'available';
  const categories = Array.isArray(book.category)
    ? book.category
    : book.category
      ? [book.category]
      : [];
  const selectedPrice = getRentalPriceByDays(book, selectedDays);

  return (
    <div className="min-h-screen bg-[#FFFFFF] py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#78716C] hover:text-[#292522] mb-6 transition-colors cursor-pointer"
        >
          <IconArrowLeft size={16} />
          ย้อนกลับ
        </button>

        <div className="border border-[#EAE7E2] rounded-lg p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 bg-[#FFFFFF]">
          {/* ปกหนังสือ */}
          <div className="md:col-span-4">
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
                <div className="w-full h-full flex flex-col items-center justify-center text-[#78716C] gap-2">
                  <IconBookOpen size={30} />
                  <span className="text-xs">ไม่มีรูปหน้าปก</span>
                </div>
              )}
            </div>
          </div>

          {/* รายละเอียดหนังสือและราคาเช่า */}
          <div className="md:col-span-8 flex flex-col">
            {categories.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {categories.map((cat) => (
                  <span
                    key={cat}
                    className="px-2.5 py-1 rounded border border-[#EAE7E2] text-[#78716C] text-xs"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            )}

            <h1 className="font-serif text-2xl sm:text-4xl font-semibold text-[#292522] leading-tight tracking-tight">
              {book.title}
            </h1>
            <p className="mt-2 text-sm text-[#78716C]">
              ผู้แต่ง: <span className="font-semibold text-[#292522]">{book.author}</span>
            </p>

            {/* สถานะคลัง */}
            <div className="mt-5 flex flex-wrap items-center gap-3 pb-5 border-b border-[#EAE7E2]">
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  isAvailable ? 'text-[#20A66A]' : 'text-[#D9425D]'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isAvailable ? 'bg-[#20A66A]' : 'bg-[#D9425D]'
                  }`}
                />
                {isAvailable ? 'พร้อมให้เช่า' : 'หมดชั่วคราว'}
              </span>

              <span className="text-xs text-[#78716C] tabular-nums">
                คงเหลือ <strong className="text-[#292522]">{book.stock.available}</strong> /{' '}
                {book.stock.total} เล่ม
              </span>
            </div>

            {/* เรื่องย่อ */}
            <div className="mt-5 mb-8">
              <h2 className="text-xs font-semibold text-[#292522] uppercase tracking-wider mb-2">
                เรื่องย่อ / รายละเอียด
              </h2>
              <p className="text-sm text-[#78716C] leading-relaxed whitespace-pre-wrap max-w-[68ch]">
                {book.description || 'ไม่มีคำอธิบายสำหรับหนังสือเล่มนี้'}
              </p>
            </div>

            {/* ตัวเลือกระยะเวลาเช่า */}
            <div className="mt-auto pt-5 border-t border-[#EAE7E2]">
              <h2 className="text-xs font-semibold text-[#292522] uppercase tracking-wider mb-3">
                เลือกระยะเวลาที่ต้องการเช่า
              </h2>

              <div className="grid grid-cols-3 gap-3 mb-5">
                {RENTAL_DAYS_OPTIONS.map((day) => {
                  const price = getRentalPriceByDays(book, day);
                  const active = selectedDays === day;
                  return (
                    <button
                      key={day}
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => setSelectedDays(day)}
                      className={`relative p-3.5 rounded-md border text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        active
                          ? 'border-[#292522] bg-[#F7F3ED]'
                          : 'border-[#EAE7E2] bg-[#FFFFFF] hover:border-[#E87518]/50'
                      }`}
                    >
                      {active && (
                        <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-[#E87518] text-[#FFFFFF] flex items-center justify-center">
                          <IconCheck size={10} />
                        </span>
                      )}
                      <p className="text-xs text-[#78716C]">เช่า {day} วัน</p>
                      <p className="mt-1 text-lg font-semibold text-[#292522] tabular-nums">
                        {price} <span className="text-xs font-normal text-[#78716C]">฿</span>
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => handleRent(selectedDays)}
                  className="flex-1 py-3 px-5 bg-[#E87518] text-[#FFFFFF] text-sm font-medium rounded-md hover:bg-[#C95D0B] transition-colors cursor-pointer disabled:bg-[#EAE7E2] disabled:text-[#78716C] disabled:cursor-not-allowed"
                >
                  {isAvailable
                    ? `เช่าเลย ${selectedDays} วัน (${selectedPrice} ฿)`
                    : 'หนังสือหมดชั่วคราว'}
                </button>

                <button
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => {
                    addToCart({
                      bookId: book._id,
                      title: book.title,
                      author: book.author,
                      coverImage: book.coverImage,
                      days: selectedDays as 3 | 5 | 7,
                      pricing: book.pricing,
                    });
                    alert(`เพิ่ม "${book.title}" ลงในตะกร้าเช่าเรียบร้อยแล้ว`);
                  }}
                  className="px-4 py-3 border border-[#292522] text-[#292522] text-sm font-medium rounded-md hover:bg-[#F7F3ED] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  เพิ่มลงตะกร้า
                </button>

                <button
                  type="button"
                  onClick={handleToggleFavorite}
                  className={`px-4 py-3 border rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    isFavorite
                      ? 'border-[#D9425D] text-[#D9425D]'
                      : 'border-[#EAE7E2] text-[#292522] hover:border-[#E87518]'
                  }`}
                >
                  {isFavorite ? 'บันทึกแล้ว' : 'รายการโปรด'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
