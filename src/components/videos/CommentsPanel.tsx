import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IoPaperPlane, IoTrashOutline } from 'react-icons/io5';
import type { PublicComment } from '../../lib/follow';
import { useReactions } from '../../lib/reactions';
import { play } from '../../lib/sounds';
import { useStore } from '../../store/StoreContext';

const Round = ({ name, mine }: { name: string; mine?: boolean }) => (
  <span aria-hidden className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-[15px] font-extrabold ${mine ? 'bg-sun text-on-sun' : 'bg-sun-wash text-sun'}`}>{(name.trim()[0] ?? '?').toUpperCase()}</span>
);

/** Commentaires d'une vidéo ou d'une photo : les miens, puis ceux que l'équipe affiche. Écrire demande un compte. */
export function CommentsPanel({ id, others, fill = false }: { id: string; others: PublicComment[]; /** Prend la hauteur restante, la saisie reste en bas. */ fill?: boolean }) {
  const { account } = useStore();
  const { comments, addComment, removeComment } = useReactions();
  const [text, setText] = useState('');
  const mine = comments[id] ?? [];
  const own = new Set(mine.map((c) => c.id));
  const shown = new Set(others.map((c) => c.id));
  const rest = others.filter((c) => !own.has(c.id));
  const first = account?.name.trim().split(/\s+/)[0] ?? '';
  return (
    <div className={fill ? 'flex min-h-0 flex-1 flex-col' : ''}>
      <ul className={`space-y-4 ${fill ? 'no-scrollbar min-h-[60px] flex-1 overflow-y-auto pb-4' : 'pb-4'}`}>
        {mine.length + rest.length === 0 && <li className="text-[16px] text-fg-dim">Aucun commentaire pour l’instant. Soyez le premier à réagir.</li>}
        {[...mine].reverse().map((c) => (
          <li key={c.id} className="flex gap-3">
            <Round name={first || 'V'} mine />
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-bold text-fg">Vous{!shown.has(c.id) && <span className="font-medium text-fg-faint"> · envoyé à l’équipe</span>}</p>
              <p className="break-words text-[16px] leading-[1.45] text-fg-dim">{c.text}</p>
            </div>
            <button type="button" onClick={() => { play('close'); removeComment(id, c.id); }} aria-label={`Supprimer mon commentaire : ${c.text}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-fg-faint hover:bg-white/[0.08] hover:text-fg"><IoTrashOutline size={18} /></button>
          </li>
        ))}
        {rest.map((c) => (
          <li key={c.id} className="flex gap-3">
            <Round name={c.name} />
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-bold text-fg">{c.name}</p>
              <p className="break-words text-[16px] leading-[1.45] text-fg-dim">{c.text}</p>
            </div>
          </li>
        ))}
      </ul>
      {account ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            addComment(id, text);
            setText('');
            play('send');
          }}
        >
          <div className="flex items-center gap-3">
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="Ajouter un commentaire…" aria-label="Votre commentaire" className="h-12 min-w-0 flex-1 rounded-full border border-sun-line bg-white/[0.05] px-5 text-[16px] text-fg placeholder:text-fg-faint focus:border-sun focus:outline-none" />
            <button type="submit" disabled={!text.trim()} aria-label="Envoyer le commentaire" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-sun text-on-sun transition-opacity disabled:opacity-40"><IoPaperPlane size={19} /></button>
          </div>
          <p className="mt-2 text-[14px] leading-[1.4] text-fg-faint">Notre équipe lit chaque commentaire avant de l’afficher, signé de votre prénom{first && ` (${first})`}.</p>
        </form>
      ) : (
        <Link to="/compte" className="flex h-12 items-center justify-center rounded-full border border-sun-line bg-white/[0.05] px-5 text-[16px] font-bold text-fg hover:bg-white/[0.1]">Créer mon compte pour commenter</Link>
      )}
    </div>
  );
}
