import { faCircleCheck, faClock, faPenToSquare } from "@fortawesome/free-solid-svg-icons";
import Icon from "@/components/Icon";
import type { Story } from "@/lib/stories";

const ICONS = { Menunggu: faClock, "Perlu revisi": faPenToSquare, Terbit: faCircleCheck };

export default function StatusBadge({ status }: { status: Story["status"] }) {
  if (!status) return null;
  return (
    <span className="status" data-status={status}>
      <Icon icon={ICONS[status]} size={13} /> {status}
    </span>
  );
}
