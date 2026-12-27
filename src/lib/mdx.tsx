import fs from "node:fs";
import path from "node:path";

import { toString } from "hast-util-to-string";
import type { MDXComponents } from "mdx/types";
import { compileMDX } from "next-mdx-remote/rsc";
import { Children, isValidElement, type ReactNode } from "react";
import rehypeAutolinkHeadings, {
  type Options as AutolinkHeadingsOptions,
} from "rehype-autolink-headings";
import rehypePrettyCode, { type Options } from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { remarkAlert } from "remark-github-blockquote-alert";

import { BlogCodeBlock } from "@/components/blog-code-block";

const rootDirectory = path.join(process.cwd(), "src", "blogs");

const extractTextContent = (node: ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(extractTextContent).join("");
  }

  if (!isValidElement<{ children?: ReactNode }>(node)) {
    return "";
  }

  return extractTextContent(node.props.children);
};

export type MDXMeta = {
  title?: string;
  description?: string;
  date?: string;
};

// Everything not listed here renders as plain HTML, which `.markdown-body`
// styles the way GitHub does.
const components: MDXComponents = {
  p: ({ children, className, ...props }) => (
    <p className={className} {...props}>
      {className === "markdown-alert-title"
        ? // remark-github-blockquote-alert emits "NOTE"; GitHub shows "Note".
          Children.map(children, (child: ReactNode) =>
            typeof child === "string"
              ? child.charAt(0) + child.slice(1).toLowerCase()
              : child,
          )
        : children}
    </p>
  ),
  pre: ({ children, ...props }) => (
    <BlogCodeBlock code={extractTextContent(children).replace(/^ $/gm, "")}>
      <pre {...props}>{children}</pre>
    </BlogCodeBlock>
  ),
  a: ({ children, href, ...props }) => {
    const isExternal = Boolean(href?.startsWith("http"));
    return (
      <a
        href={href}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        {...props}
      >
        {children}
      </a>
    );
  },
};

const prettyCodeOptions: Partial<Options> = {
  theme: { light: "github-light-default", dark: "github-dark-default" },
  keepBackground: false,
  onVisitLine(node) {
    if (node.children.length === 0) {
      node.children = [{ type: "text", value: " " }];
    }
  },
};

const autolinkHeadingsOptions: AutolinkHeadingsOptions = {
  behavior: "prepend",
  properties: (heading) => ({
    ariaLabel: `Permalink: ${toString(heading)}`,
    className: ["anchor"],
  }),
  content: {
    type: "element",
    tagName: "span",
    properties: { className: ["octicon", "octicon-link"] },
    children: [],
  },
};

export const getBlogBySlug = async (slug: string) => {
  const realSlug = slug.replace(/\.mdx$/, "");
  const filePath = path.join(rootDirectory, `${realSlug}.mdx`);
  const fileContent = fs.readFileSync(filePath, { encoding: "utf8" });
  const { frontmatter, content } = await compileMDX<MDXMeta>({
    source: fileContent,
    options: {
      parseFrontmatter: true,
      mdxOptions: {
        remarkPlugins: [remarkGfm, remarkAlert],
        rehypePlugins: [
          rehypeSlug,
          [rehypeAutolinkHeadings, autolinkHeadingsOptions],
          [rehypePrettyCode, prettyCodeOptions],
        ],
      },
    },
    components,
  });
  return { meta: { ...frontmatter, slug: realSlug }, content };
};

export const getAllBlogsMeta = async () => {
  const files = fs.readdirSync(rootDirectory);
  const posts = await Promise.all(
    files.map(async (file) => {
      const { meta } = await getBlogBySlug(file);
      return meta;
    }),
  );
  const sorted = posts.toSorted((a, b) => {
    if (new Date(a.date ?? "") < new Date(b.date ?? "")) return 1;
    else return -1;
  });
  return sorted;
};

export const formatBlogDate = (date: string) => {
  const dateArray = date.split(" ");
  const month = dateArray[0];
  const day = dateArray[1];
  const year = dateArray[2];

  return `${month.slice(0, 3)} ${day} ${year}`;
};

export type AllBlogsMeta = Awaited<ReturnType<typeof getAllBlogsMeta>>;
