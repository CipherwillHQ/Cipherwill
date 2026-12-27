// Parses CMS article HTML into React content with lazy images and heading ids.
// Owns the table-of-contents collection gathered from the same parse pass.
// Does not fetch article content or render page layout.
import parse, {
  domToReact,
  type HTMLReactParserOptions,
} from "html-react-parser";
import type { ReactNode } from "react";
import type { TocItem } from "@/types/interfaces";

// CMS images are generated at a uniform 1344x768 so layout space can be reserved.
const ARTICLE_IMAGE_WIDTH = 1344;
const ARTICLE_IMAGE_HEIGHT = 768;

// Structural shape of domhandler nodes; instanceof checks fail when the
// bundler duplicates domhandler, so traversal uses duck typing instead.
interface HtmlNodeShape {
  type: string;
  name?: string;
  attribs?: Record<string, string>;
  children?: HtmlNodeShape[];
  data?: string;
}

function collectText(node: HtmlNodeShape): string {
  let text = "";
  for (const child of node.children ?? []) {
    if (child.type === "text") {
      text += child.data ?? "";
    } else {
      text += collectText(child);
    }
  }
  return text;
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

function parseStyleString(style: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const declaration of style.split(";")) {
    const separatorIndex = declaration.indexOf(":");
    if (separatorIndex < 1) continue;
    const property = declaration.slice(0, separatorIndex).trim();
    const value = declaration.slice(separatorIndex + 1).trim();
    if (!property || !value) continue;
    const key = property.startsWith("--")
      ? property
      : property
          .replace(/^-ms-/i, "ms-")
          .replace(/-([a-z])/g, (_match, letter: string) =>
            letter.toUpperCase(),
          )
          .replace(/^ms/, "ms")
          .replace(/^webkit/, "Webkit")
          .replace(/^moz/, "Moz");
    result[key] = value;
  }
  return result;
}

function toReactAttribs(
  attribs: Record<string, string> | undefined,
): Record<string, string | Record<string, string>> {
  const { style, class: classAttribute, ...rest } = attribs ?? {};
  const result: Record<string, string | Record<string, string>> = { ...rest };
  if (classAttribute) result.className = classAttribute;
  if (style) result.style = parseStyleString(style);
  return result;
}

export default function parseArticleContent(html: string): {
  content: ReactNode;
  tocItems: TocItem[];
} {
  const tocItems: TocItem[] = [];
  const usedIds = new Set<string>();

  const options: HTMLReactParserOptions = {
    replace: (node) => {
      const element = node as unknown as HtmlNodeShape;
      if (element.type !== "tag") return undefined;

      if (element.name === "img") {
        return (
          <img
            {...toReactAttribs(element.attribs)}
            width={ARTICLE_IMAGE_WIDTH}
            height={ARTICLE_IMAGE_HEIGHT}
            loading="lazy"
            decoding="async"
          />
        );
      }

      if (element.name === "h2" || element.name === "h3") {
        const text = collectText(element).trim();
        const baseId =
          element.attribs?.id || slugifyHeading(text) || `toc-${tocItems.length}`;
        let id = baseId;
        let suffix = 2;
        while (usedIds.has(id)) {
          id = `${baseId}-${suffix}`;
          suffix += 1;
        }
        usedIds.add(id);
        tocItems.push({ id, text, level: element.name === "h2" ? 2 : 3 });

        const HeadingTag = element.name;
        return (
          <HeadingTag {...toReactAttribs(element.attribs)} id={id}>
            {domToReact(element.children as Parameters<typeof domToReact>[0], options)}
          </HeadingTag>
        );
      }

      return undefined;
    },
  };

  return { content: parse(html, options), tocItems };
}
