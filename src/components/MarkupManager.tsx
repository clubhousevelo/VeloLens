import type { MarkupHandle, MarkupSelection } from '../hooks/useMarkup';
import type { VideoPlayerHandle } from '../hooks/useVideoPlayer';
import MarkupPopupByType from './MarkupPopupByType';

type Clip = { side: 1 | 2; markup: MarkupHandle; player: VideoPlayerHandle; live: boolean };

export default function MarkupManager({ clips, active, focus }: {
  clips: Clip[];
  active: 1 | 2;
  focus: (side: 1 | 2) => void;
}) {
  const current = clips.find(clip => clip.side === active)!;
  const selected = current.markup.state.selected;
  function inspect(clip: Clip, item: MarkupSelection, time?: number) {
    focus(clip.side);
    clip.markup.setHidden(false);
    clip.markup.setTool('none');
    clip.markup.setSelected(item);
    if (!clip.live && clip.player.state.mediaType === 'video' && time != null) {
      clip.player.pause();
      clip.player.scrub(time);
    }
  }
  return (
    <details className="shrink-0 max-h-[40vh] overflow-auto border-t border-slate-700 bg-slate-950 px-3 py-1 text-xs text-slate-200" data-markup-editor>
      <summary className="cursor-pointer py-1 font-semibold">Markup manager</summary>
      <div className="grid gap-3 py-2 sm:grid-cols-3">
        {clips.map(clip => {
          const { lines, angles, texts } = clip.markup.state;
          const items = [
            ...lines.map((x,i) => ({ ...x, type: 'line' as const, label: x.name || `Line ${i+1}` })),
            ...angles.map((x,i) => ({ ...x, type: 'angle' as const, label: x.name || `Angle ${i+1}` })),
            ...texts.map((x,i) => ({ ...x, type: 'text' as const, label: x.content || `Text ${i+1}` })),
          ].sort((a,b) => (a.timestamp ?? 0) - (b.timestamp ?? 0));
          return <section key={clip.side} className="min-w-0">
            <h3 className="truncate font-semibold">V{clip.side} · {clip.live ? 'Live camera' : clip.player.state.fileName || 'No clip'}</h3>
            {items.length === 0 && <p className="py-2 text-slate-400">No markup yet</p>}
            {items.map(item => <button key={item.id} aria-pressed={active === clip.side && selected?.id === item.id}
              className="flex w-full justify-between gap-2 rounded px-2 py-1 text-left hover:bg-slate-800 aria-pressed:bg-blue-900"
              onClick={() => inspect(clip, { type: item.type, id: item.id }, item.timestamp)}>
              <span className="truncate">{item.label}</span>
              <span className="shrink-0 text-slate-300">{item.timestamp != null && !clip.live && clip.player.state.mediaType === 'video' ? item.timestamp.toFixed(2) + ' s' : item.type}</span>
            </button>)}
          </section>;
        })}
        <section className="min-w-0"><h3 className="mb-1 font-semibold">Inspector · V{active}</h3>
          {selected ? <>
            <MarkupPopupByType markup={current.markup} type={selected.type} inspectOnly />
            <button className="mt-2 text-red-300" onClick={() => current.markup.removeItem(selected.type, selected.id)}>Delete selected {selected.type}</button>
          </> : <p className="text-slate-400">Select a markup to edit.</p>}
        </section>
      </div>
    </details>
  );
}
