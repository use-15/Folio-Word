import { BubbleMenu, type Editor } from '@tiptap/react';
import { AlignCenter, AlignLeft, AlignRight, Trash2, Type } from 'lucide-react';
import { useState } from 'react';

export function ImageFloatingBar({ editor }: { editor: Editor }) {
  const [editingMeta, setEditingMeta] = useState(false);
  const [altDraft, setAltDraft] = useState('');
  const [captionDraft, setCaptionDraft] = useState('');

  const attrs = editor.getAttributes('image') as {
    width?: string;
    align?: 'left' | 'center' | 'right';
    alt?: string;
    caption?: string;
  };

  return (
    <BubbleMenu
      editor={editor}
      tippyOptions={{ duration: 120, offset: [0, 8], placement: 'top' }}
      shouldShow={() => editor.isActive('image')}
      className="no-print flex flex-col gap-1.5 p-1.5 rounded-lg bg-white dark:bg-[#161b24] border border-[#e2e5eb] dark:border-[#262d3b] shadow-xl"
    >
      <div className="flex items-center gap-0.5">
        {(['25%', '50%', '75%', '100%'] as const).map((w) => (
          <button
            key={w}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor.chain().focus().updateAttributes('image', { width: w }).run()}
            className={`h-7 px-2 rounded text-[11.5px] font-mono tabular-nums ${
              attrs.width === w
                ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa] font-semibold'
                : 'text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]'
            }`}
          >
            {w}
          </button>
        ))}

        <span aria-hidden="true" className="h-4 w-px bg-[#e2e5eb] dark:bg-[#262d3b] mx-1" />

        {(
          [
            { id: 'left', icon: AlignLeft, label: 'Align left' },
            { id: 'center', icon: AlignCenter, label: 'Align center' },
            { id: 'right', icon: AlignRight, label: 'Align right' },
          ] as const
        ).map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            type="button"
            title={label}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor.chain().focus().updateAttributes('image', { align: id }).run()}
            className={`w-7 h-7 rounded inline-flex items-center justify-center ${
              (attrs.align || 'center') === id
                ? 'bg-[#eff4ff] dark:bg-[#1e293b] text-[#1d4ed8] dark:text-[#60a5fa]'
                : 'text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
          </button>
        ))}

        <span aria-hidden="true" className="h-4 w-px bg-[#e2e5eb] dark:bg-[#262d3b] mx-1" />

        <button
          type="button"
          title="Edit alt text & caption"
          onClick={() => {
            setAltDraft(attrs.alt || '');
            setCaptionDraft(attrs.caption || '');
            setEditingMeta((v) => !v);
          }}
          className="h-7 px-2 rounded inline-flex items-center gap-1 text-[11.5px] font-medium text-[#374151] dark:text-[#cbd5e1] hover:bg-[#f0f2f5] dark:hover:bg-[#1f2633]"
        >
          <Type className="w-3.5 h-3.5" />
          Caption
        </button>

        <button
          type="button"
          title="Delete image"
          onClick={() => editor.chain().focus().deleteSelection().run()}
          className="w-7 h-7 rounded inline-flex items-center justify-center text-[#dc2626] hover:bg-[#fef2f2] dark:hover:bg-red-950/30"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {editingMeta && (
        <div className="flex items-center gap-1.5 pt-1 border-t border-[#e2e5eb] dark:border-[#262d3b]">
          <input
            type="text"
            value={altDraft}
            onChange={(e) => setAltDraft(e.target.value)}
            placeholder="Alt text"
            className="w-28 h-7 px-2 text-[11.5px] rounded border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4]"
          />
          <input
            type="text"
            value={captionDraft}
            onChange={(e) => setCaptionDraft(e.target.value)}
            placeholder="Caption"
            className="w-32 h-7 px-2 text-[11.5px] rounded border border-[#e2e5eb] dark:border-[#262d3b] bg-white dark:bg-[#0e1117] text-[#141821] dark:text-[#e8ecf4]"
          />
          <button
            type="button"
            onClick={() => {
              editor.chain().focus().updateAttributes('image', { alt: altDraft, caption: captionDraft }).run();
              setEditingMeta(false);
            }}
            className="h-7 px-2 rounded bg-[#1d4ed8] text-white text-[11px] font-medium"
          >
            Save
          </button>
        </div>
      )}
    </BubbleMenu>
  );
}
