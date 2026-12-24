import { t } from '../langue/langue.ts'

export function AlerteStockage({ gardees }: { gardees: boolean }) {
  if (gardees) return null
  return (
    <p className="alerte" role="status">
      {t('Ce navigateur refuse de garder les cases cochées. Elles seront perdues à la fermeture de la page.')}
    </p>
  )
}
