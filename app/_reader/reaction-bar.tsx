import { reactionLabels } from "@/lib/utils/constants";

export function ReactionBar() {
  return (
    <section className="mt-10 flex flex-wrap gap-2">
      {reactionLabels.map((label) => (
        <button className="button-secondary min-h-9 px-3 text-sm" key={label} type="button">{label}</button>
      ))}
    </section>
  );
}
