// Renders the server-collected table of contents for a blog article.
// Owns the anchor list markup for heading navigation.
// Does not scan the DOM or assign heading ids.
import type { TocItem } from "@/types/interfaces";

export default function TableOfContents({ items }: { items: TocItem[] }) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className="my-8 bg-gray-50 dark:bg-gray-900/50 rounded-xl p-6 border border-gray-200 dark:border-gray-800">
      <h2 className="text-xl font-semibold mb-4">Table of Contents</h2>
      <ul className="space-y-1">
        {items.map((item) => (
          <li
            key={item.id}
            style={{ marginLeft: item.level === 3 ? "2rem" : "0" }}
          >
            <a
              href={`#${item.id}`}
              className="font-bold text-blue-600 dark:text-blue-400 hover:underline text-base"
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
