/**
 * TipTap 富文本编辑器：用于编辑磁贴文本/引言内容
 */
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Image from '@tiptap/extension-image';
import { useEffect } from 'react';

interface Props {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export default function TipTapEditor({ content, onChange, placeholder }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      Placeholder.configure({ placeholder: placeholder || '输入内容…' }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content || '');
    }
  }, [content, editor]);

  if (!editor) return null;

  return (
    <div className="tiptap-content">
      <div className="mb-2 flex flex-wrap gap-1 border-b border-tea-200 pb-2">
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`px-2 py-1 font-garamond text-xs ${editor.isActive('bold') ? 'bg-brown-900 text-tea-50' : 'text-tea-600 hover:text-brown-900'}`}
        >B</button>
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`px-2 py-1 font-garamond text-xs italic ${editor.isActive('italic') ? 'bg-brown-900 text-tea-50' : 'text-tea-600 hover:text-brown-900'}`}
        >I</button>
        <button
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`px-2 py-1 font-garamond text-xs ${editor.isActive('heading', { level: 2 }) ? 'bg-brown-900 text-tea-50' : 'text-tea-600 hover:text-brown-900'}`}
        >H2</button>
        <button
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={`px-2 py-1 font-garamond text-xs ${editor.isActive('heading', { level: 3 }) ? 'bg-brown-900 text-tea-50' : 'text-tea-600 hover:text-brown-900'}`}
        >H3</button>
        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`px-2 py-1 font-garamond text-xs ${editor.isActive('bulletList') ? 'bg-brown-900 text-tea-50' : 'text-tea-600 hover:text-brown-900'}`}
        >UL</button>
        <button
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`px-2 py-1 font-garamond text-xs ${editor.isActive('orderedList') ? 'bg-brown-900 text-tea-50' : 'text-tea-600 hover:text-brown-900'}`}
        >OL</button>
        <button
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`px-2 py-1 font-garamond text-xs ${editor.isActive('blockquote') ? 'bg-brown-900 text-tea-50' : 'text-tea-600 hover:text-brown-900'}`}
        >"</button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
