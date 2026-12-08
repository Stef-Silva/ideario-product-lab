type Props = { name: string; size?: "sm" | "md" };

function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

function UserAvatar({ name, size = "md" }: Props) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-indigo-100 font-semibold text-indigo-700 ${size === "sm" ? "size-8 text-xs" : "size-10 text-sm"}`}
    >
      {getInitials(name)}
    </span>
  );
}

export default UserAvatar;
