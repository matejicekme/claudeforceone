import { decouperLiens } from '../lib/texte.ts'
import { LienExterne } from './LienExterne.tsx'

export function NoteAvecLiens({ note }: { note: string }) {
  return decouperLiens(note).map((fragment, index) =>
    fragment.type === 'lien' ? (
      <LienExterne key={index} href={fragment.url}>
        {fragment.site}
      </LienExterne>
    ) : (
      <span key={index}>{fragment.valeur}</span>
    ),
  )
}
