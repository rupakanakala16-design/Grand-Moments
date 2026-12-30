import type { BookingStatus, PaymentStatus } from "@/lib/types";

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const styles: Record<BookingStatus, string> = {
    Confirmed: "bg-[#F7F0DF] text-[#7A5C27] border-[#C6A15B]/60",
    Pending: "bg-[#FFFDF8] text-[#9A7738] border-[#E8D8B5]",
    "Temporarily Reserved": "bg-[#EDE0BE]/65 text-[#5C4419] border-[#C6A15B]/50",
    Rejected: "bg-[#F4E4E1] text-[#8A4E48] border-[#E6CFCB]",
    Cancelled: "bg-[#ECECEC] text-[#666360] border-[#D5D5D5]",
    Completed: "bg-[#E8F1EC] text-[#285E45] border-[#BBD6C7]",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium tracking-wide whitespace-nowrap ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const styles: Record<PaymentStatus, string> = {
    Paid: "bg-[#E8F1EC] text-[#285E45] border-[#BBD6C7]",
    Partial: "bg-[#F7F0DF] text-[#7A5C27] border-[#E8D8B5]",
    Unpaid: "bg-[#F4DCE5]/70 text-[#7A4458] border-[#E5C1CE]",
    "Refund Pending": "bg-[#EDE0BE] text-[#6A4F1C] border-[#DFC994]",
    Refunded: "bg-[#ECECEC] text-[#5E5B58] border-[#D5D5D5]",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium tracking-wide whitespace-nowrap ${styles[status]}`}
    >
      {status}
    </span>
  );
}
