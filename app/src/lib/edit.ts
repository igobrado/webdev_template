import { editable, type Shapes } from '@/cms/protocol'
import { cleanEnding, lowerFirst, upperFirst, type Sentence } from './sentences'

/** `title` je usred rečenice pa počinje malim slovom, `ending` je nastavak rečenice bez točke. */
export const editShapes: Shapes = {
  title: { toSaved: upperFirst, toShown: lowerFirst },
  ending: { toSaved: cleanEnding, toShown: cleanEnding },
}

/** Odgovor je u usluzi, a zajedničko „Nešto drugo” na početnoj. */
export const editableAnswer = (
  { key, isOther }: Sentence,
  field: 'title' | 'explain' | 'prepare' | 'work' | 'done' | 'ending' | 'button',
  options?: Parameters<typeof editable>[2],
) =>
  isOther
    ? editable('home', `other.${field}`, options)
    : editable(`services/${key}`, field, options)
