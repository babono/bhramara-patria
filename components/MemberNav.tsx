import Link from "next/link";
import { faArrowRightFromBracket } from "@fortawesome/free-solid-svg-icons";
import Icon from "@/components/Icon";
import { signOutAction } from "@/app/actions";
import type { Member } from "@/lib/members";

export default function MemberNav({ member, active }: { member: Member; active: "/tulis" | "/cerita-saya" | "/tinjau" }) {
  const items = [
    { href: "/tulis", label: "Tulis cerita" },
    { href: "/cerita-saya", label: "Cerita saya" },
    ...(member.reviewer ? [{ href: "/tinjau", label: "Tinjau" }] : []),
  ];
  return (
    <div className="member-nav">
      <nav aria-label="Akun">
        {items.map((item) => (
          <Link key={item.href} href={item.href} className="chip press" aria-current={item.href === active ? "page" : undefined}>
            {item.label}
          </Link>
        ))}
      </nav>
      <form action={signOutAction}>
        <span>{member.name}</span>
        <button type="submit" className="more">
          Keluar <Icon icon={faArrowRightFromBracket} size={14} />
        </button>
      </form>
    </div>
  );
}
