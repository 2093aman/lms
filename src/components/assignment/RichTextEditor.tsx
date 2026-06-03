"use client";

import * as React from "react";
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Heading2,
  Link as LinkIcon,
  Unlink,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string, text: string) => void;
  placeholder?: string;
  minChars?: number;
  disabled?: boolean;
}

/** Tiptap rich text editor for assignment submissions (Phase 6.3). */
export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write your response here…",
  minChars = 50,
  disabled,
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Underline,
      Link.configure({ openOnClick: false, autolink: true }),
      Placeholder.configure({ placeholder }),
    ],
    editable: !disabled,
    content: value,
    immediatelyRender: false,
    onUpdate({ editor }) {
      onChange(editor.getHTML(), editor.getText());
    },
    editorProps: {
      attributes: {
        class:
          "min-h-[180px] max-w-none px-4 py-3 focus:outline-none prose prose-sm [&_p]:my-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-brand [&_a]:underline",
      },
    },
  });

  React.useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  if (!editor) {
    return (
      <div className="h-[230px] animate-pulse rounded-lg border border-input bg-white" />
    );
  }

  const text = editor.getText();
  const chars = text.length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const belowMin = chars > 0 && chars < minChars;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border bg-white",
        disabled ? "border-border opacity-60" : "border-input focus-within:ring-2 focus-within:ring-brand"
      )}
    >
      <Toolbar editor={editor} disabled={disabled} />
      <EditorContent editor={editor} />
      <div className="flex items-center justify-between border-t border-border bg-surface px-4 py-2 text-xs text-ink-secondary">
        <span className={cn(belowMin && "text-warning")}>
          {belowMin
            ? `At least ${minChars} characters required (${minChars - chars} to go)`
            : chars >= minChars
            ? "Minimum length met"
            : `Minimum ${minChars} characters`}
        </span>
        <span className="tabular-nums">
          {words} word{words === 1 ? "" : "s"} · {chars} char{chars === 1 ? "" : "s"}
        </span>
      </div>
    </div>
  );
}

function Toolbar({ editor, disabled }: { editor: Editor; disabled?: boolean }) {
  const buttons: {
    icon: LucideIcon;
    label: string;
    onClick: () => void;
    isActive: () => boolean;
  }[] = [
    {
      icon: Heading2,
      label: "Heading",
      onClick: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      isActive: () => editor.isActive("heading", { level: 2 }),
    },
    {
      icon: Bold,
      label: "Bold",
      onClick: () => editor.chain().focus().toggleBold().run(),
      isActive: () => editor.isActive("bold"),
    },
    {
      icon: Italic,
      label: "Italic",
      onClick: () => editor.chain().focus().toggleItalic().run(),
      isActive: () => editor.isActive("italic"),
    },
    {
      icon: UnderlineIcon,
      label: "Underline",
      onClick: () => editor.chain().focus().toggleUnderline().run(),
      isActive: () => editor.isActive("underline"),
    },
    {
      icon: List,
      label: "Bullet list",
      onClick: () => editor.chain().focus().toggleBulletList().run(),
      isActive: () => editor.isActive("bulletList"),
    },
    {
      icon: ListOrdered,
      label: "Numbered list",
      onClick: () => editor.chain().focus().toggleOrderedList().run(),
      isActive: () => editor.isActive("orderedList"),
    },
  ];

  const setLink = () => {
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Enter URL", previous || "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-border bg-surface/60 px-2 py-1.5">
      {buttons.map(({ icon: Icon, label, onClick, isActive }) => (
        <button
          key={label}
          type="button"
          onClick={onClick}
          aria-label={label}
          aria-pressed={isActive()}
          disabled={disabled}
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-md text-ink-secondary transition-colors",
            isActive()
              ? "bg-brand text-white"
              : "hover:bg-white hover:text-ink",
            disabled && "cursor-not-allowed opacity-50"
          )}
        >
          <Icon className="h-4 w-4" />
        </button>
      ))}
      <div className="mx-1 h-5 w-px bg-border" />
      <button
        type="button"
        onClick={setLink}
        aria-label="Link"
        aria-pressed={editor.isActive("link")}
        disabled={disabled}
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-md text-ink-secondary transition-colors",
          editor.isActive("link")
            ? "bg-brand text-white"
            : "hover:bg-white hover:text-ink",
          disabled && "cursor-not-allowed opacity-50"
        )}
      >
        <LinkIcon className="h-4 w-4" />
      </button>
      {editor.isActive("link") && (
        <button
          type="button"
          onClick={() => editor.chain().focus().unsetLink().run()}
          aria-label="Remove link"
          disabled={disabled}
          className="flex h-8 w-8 items-center justify-center rounded-md text-ink-secondary hover:bg-white hover:text-ink"
        >
          <Unlink className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
